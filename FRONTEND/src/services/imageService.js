/**
 * Image processing utilities for KM100 receipt scanning and verification.
 * Ensures receipts are always saved upright in full resolution and provides
 * an authenticated, persistent in-memory blob cache for instantaneous viewing.
 */
import { API_BASE_URL, getAuthToken } from './api';

const MAX_CACHED_IMAGES = 150;
const receiptImageCache = new Map();
const inFlightImageFetches = new Map();

function isRenderableImageUri(value) {
  if (typeof value !== 'string') return false;
  const v = value.trim();
  if (!v) return false;
  return v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://') ||
    v.startsWith('blob:') || v.startsWith('/storage/') || v.startsWith('storage/');
}

function getBackendOrigin() {
  return (API_BASE_URL || '').replace(/\/api\/v1\/?$/, '');
}

function extractImageCandidate(itemOrUri) {
  if (!itemOrUri) return '';
  if (typeof itemOrUri === 'string') {
    return isRenderableImageUri(itemOrUri) ? itemOrUri.trim() : '';
  }
  if (isRenderableImageUri(itemOrUri.filePath)) return itemOrUri.filePath.trim();
  if (isRenderableImageUri(itemOrUri.file_path)) return itemOrUri.file_path.trim();
  if (isRenderableImageUri(itemOrUri.previewData?.image)) return itemOrUri.previewData.image.trim();
  if (isRenderableImageUri(itemOrUri.preview_data?.image)) return itemOrUri.preview_data.image.trim();
  return '';
}

function normalizeImageInfo(itemOrUri) {
  const candidate = extractImageCandidate(itemOrUri);
  if (!candidate) return { rawUrl: '', fetchUrl: '', cacheKey: '', isInline: false, isStorage: false };

  if (candidate.startsWith('data:') || candidate.startsWith('blob:')) {
    return { rawUrl: candidate, fetchUrl: candidate, cacheKey: '', isInline: true, isStorage: false };
  }

  const backendOrigin = getBackendOrigin();
  let normalized = candidate.replace(/\\/g, '/').trim();
  if (normalized.startsWith('storage/')) normalized = `/${normalized}`;
  normalized = normalized
    .replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, backendOrigin)
    .replace(/^\/?storage\//, `${backendOrigin}/storage/`);

  if (!/^(https?:|data:|blob:)/i.test(normalized) && normalized.startsWith('/')) {
    normalized = `${backendOrigin}${normalized}`;
  }

  const storageMatch = normalized.match(/\/storage\/(.+)$/);
  if (storageMatch) {
    const storagePath = storageMatch[1];
    return {
      rawUrl: normalized,
      fetchUrl: `${(API_BASE_URL || '').replace(/\/$/, '')}/files/${storagePath}`,
      cacheKey: `file:${storagePath}`,
      isInline: false,
      isStorage: true,
    };
  }

  return {
    rawUrl: normalized,
    fetchUrl: normalized,
    cacheKey: `url:${normalized}`,
    isInline: false,
    isStorage: false,
  };
}

function putCachedEntry(cacheKey, uri) {
  if (!cacheKey || !uri) return;
  if (receiptImageCache.has(cacheKey)) {
    receiptImageCache.delete(cacheKey);
  } else if (receiptImageCache.size >= MAX_CACHED_IMAGES) {
    const oldestKey = receiptImageCache.keys().next().value;
    const oldestUrl = receiptImageCache.get(oldestKey);
    receiptImageCache.delete(oldestKey);
    if (typeof oldestUrl === 'string' && oldestUrl.startsWith('blob:')) {
      try { URL.revokeObjectURL(oldestUrl); } catch {}
    }
  }
  receiptImageCache.set(cacheKey, uri);
}

/**
 * Seed the persistent image cache (e.g., right after scanning & saving a receipt)
 * so viewing it later resolves in 0ms without hitting the network.
 */
export function seedReceiptImageCache(rawUri, resolvedDataOrBlobUrl) {
  if (!rawUri || !resolvedDataOrBlobUrl) return;
  const info = normalizeImageInfo(rawUri);
  if (info.cacheKey) {
    putCachedEntry(info.cacheKey, resolvedDataOrBlobUrl);
  }
}

/**
 * Synchronously check whether an item or URI already has a ready-to-render image URI.
 */
export function getCachedReceiptImage(itemOrUri) {
  const info = normalizeImageInfo(itemOrUri);
  if (!info.rawUrl) return { uri: '', isReady: true, hasSource: false };
  if (info.isInline) return { uri: info.rawUrl, isReady: true, hasSource: true };
  if (info.cacheKey && receiptImageCache.has(info.cacheKey)) {
    const cached = receiptImageCache.get(info.cacheKey);
    // Refresh LRU position
    receiptImageCache.delete(info.cacheKey);
    receiptImageCache.set(info.cacheKey, cached);
    return { uri: cached, isReady: true, hasSource: true };
  }
  return { uri: '', isReady: false, hasSource: true };
}

/**
 * Fetch and cache a receipt image once per session with concurrency deduping.
 */
export async function fetchReceiptImageWithCache(itemOrUri) {
  const info = normalizeImageInfo(itemOrUri);
  if (!info.rawUrl) return '';
  if (info.isInline) return info.rawUrl;

  if (info.cacheKey && receiptImageCache.has(info.cacheKey)) {
    return receiptImageCache.get(info.cacheKey);
  }

  if (info.cacheKey && inFlightImageFetches.has(info.cacheKey)) {
    return inFlightImageFetches.get(info.cacheKey);
  }

  const promise = (async () => {
    try {
      const headers = { 'ngrok-skip-browser-warning': 'true' };
      const token = getAuthToken();
      if (token && info.isStorage) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(info.fetchUrl, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      putCachedEntry(info.cacheKey, blobUrl);
      return blobUrl;
    } catch {
      return info.isStorage ? '' : info.rawUrl;
    } finally {
      if (info.cacheKey) inFlightImageFetches.delete(info.cacheKey);
    }
  })();

  if (info.cacheKey) {
    inFlightImageFetches.set(info.cacheKey, promise);
  }
  return promise;
}

/**
 * Prefetch a single item's receipt image silently (safe to call on hover/touch).
 */
export function prefetchReceiptImageForItem(item) {
  const { isReady, hasSource } = getCachedReceiptImage(item);
  if (hasSource && !isReady) {
    fetchReceiptImageWithCache(item).catch(() => {});
  }
}

/**
 * Quietly warm recent receipt images in small batches so opening a receipt viewer is 0ms.
 */
export function prefetchReceiptImages(items, maxCount = 10) {
  if (!Array.isArray(items) || items.length === 0) return;
  const targets = [];
  for (const item of items) {
    if (targets.length >= maxCount) break;
    const { isReady, hasSource } = getCachedReceiptImage(item);
    if (hasSource && !isReady) targets.push(item);
  }
  if (targets.length === 0) return;

  let cursor = 0;
  const worker = async () => {
    while (cursor < targets.length) {
      const next = targets[cursor++];
      await fetchReceiptImageWithCache(next);
    }
  };
  // Stagger slightly so interactive UI always gets priority
  setTimeout(() => {
    const concurrency = Math.min(2, targets.length);
    for (let i = 0; i < concurrency; i++) {
      worker();
    }
  }, 150);
}

/**
 * Physically rotates a base64 or URL image by the specified degrees (90, 180, 270)
 * and returns the new upright base64 data URL.
 * 
 * @param {string} dataUrl - The base64 or object URL of the receipt image
 * @param {number} degrees - Degrees to rotate (default 90 clockwise)
 * @param {number} quality - Output JPEG quality (0.1 - 1.0, default 0.85)
 * @returns {Promise<string>} - Resolves to the rotated base64 data URL
 */
export function rotateImageDataUrl(dataUrl, degrees = 90, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!dataUrl) return resolve(dataUrl);

    const ImgConstructor = typeof window !== 'undefined' && window.Image ? window.Image : Image;
    const img = new ImgConstructor();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const normalizedDeg = ((degrees % 360) + 360) % 360;
        if (normalizedDeg === 0) return resolve(dataUrl);

        const is90or270 = normalizedDeg === 90 || normalizedDeg === 270;
        const canvas = document.createElement('canvas');
        canvas.width = is90or270 ? img.height : img.width;
        canvas.height = is90or270 ? img.width : img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(dataUrl);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Move rotation origin to center of canvas
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((normalizedDeg * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        const rotatedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(rotatedDataUrl);
      } catch (err) {
        console.warn('Image rotation error:', err);
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Checks if an image is in landscape mode (width > height) and automatically rotates
 * it 90 degrees clockwise to portrait orientation if desirable.
 */
export function autoOrientToPortrait(dataUrl, quality = 0.85) {
  return new Promise((resolve) => {
    if (!dataUrl) return resolve(dataUrl);

    const ImgConstructor = typeof window !== 'undefined' && window.Image ? window.Image : Image;
    const img = new ImgConstructor();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // If image is landscape (wider than tall), rotate 90° clockwise to make it upright portrait
      if (img.width > img.height * 1.1) {
        rotateImageDataUrl(dataUrl, 90, quality).then(resolve);
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
