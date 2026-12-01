// Google Gemini Vision AI OCR Service
// Secure proxy integration with Laravel Backend OCR API.
// Private API keys are managed server-side and never exposed to browser bundles.

import { api } from './api';
import { isLaravelDriver } from './backendAdapter';

/**
 * Returns active Gemini API key:
 * Always returns empty string since API calls are proxied securely through the backend.
 */
export function getGeminiApiKey() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.removeItem('petc_gemini_api_key');
    } catch {
      // ignore localStorage errors
    }
  }
  return '';
}

export function setCustomGeminiApiKey(_key) {
  // no-op: keys are managed securely on the backend server
}

/**
 * Tests whether OCR / Gemini AI service is available.
 */
export async function testGeminiApiKey() {
  try {
    const res = await api.checkGeminiHealth();
    return { ok: res?.success === true, message: 'Backend Gemini AI service is verified and online.' };
  } catch (err) {
    return { ok: false, error: err.data?.message || err.message || 'Cannot connect to backend Gemini AI service.' };
  }
}

/**
 * Built-in browser OCR fallback (Tesseract.js) used ONLY when offline
 * or if the primary Gemini AI backend is unreachable.
 */
async function runBuiltInOcrFallback(imageSource, onProgress) {
  try {
    if (onProgress) onProgress(0.45, 'Offline/Fallback: Reading receipt with built-in OCR...');
    const { createWorker } = await import('tesseract.js');
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(imageSource);
    await worker.terminate();

    const lines = (text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const establishment = lines.find(l => l.length >= 3 && !/^\d+$/.test(l)) || '';

    // Extract total amount (prefer lines with TOTAL / AMOUNT / DUE, else largest currency number)
    let amount = 0;
    const totalLine = lines.find(l => /(total|amount\s*due|grand\s*total|net\s*amount)/i.test(l));
    const amtMatch = (totalLine || text).match(/(?:₱|PHP|P)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})|\d+\.\d{2})/i);
    if (amtMatch) {
      amount = parseFloat(amtMatch[1].replace(/,/g, '')) || 0;
    }

    // Extract date (YYYY-MM-DD or MM/DD/YYYY)
    let receiptDate = '';
    const isoDate = text.match(/\b(20\d{2}[-/]\d{1,2}[-/]\d{1,2})\b/);
    const usDate = text.match(/\b(\d{1,2}[-/]\d{1,2}[-/]20\d{2})\b/);
    if (isoDate) {
      receiptDate = isoDate[1].replace(/\//g, '-');
    } else if (usDate) {
      const parts = usDate[1].split(/[-/]/);
      receiptDate = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
    }

    // Extract OR / SI / Invoice number
    let orNumber = '';
    const orMatch = text.match(/(?:OR|SI|INV|INVOICE|RECEIPT)\s*(?:#|NO\.?|NUMBER)?\s*[:\-]?\s*([A-Z0-9\-]{4,})/i);
    if (orMatch) {
      orNumber = orMatch[1].trim();
    }

    if (onProgress) onProgress(0.95, 'Built-in OCR complete.');
    return {
      isReceipt: true,
      rejectionReason: '',
      establishment,
      receiptDate,
      description: '',
      amount,
      orNumber,
      lineItems: [],
      rawOcrText: text || '',
    };
  } catch (err) {
    console.warn('Built-in OCR fallback error:', err);
    return null;
  }
}

/**
 * Runs receipt recognition on an image:
 * Primary: Google Gemini Vision AI via Laravel REST API (/api/v1/ocr/process).
 * Fallback: Built-in Tesseract.js OCR when offline or if Gemini AI is unreachable.
 */
export async function runOcrOnImage(imageSource, onProgress, receiptType = null) {
  try {
    if (onProgress) onProgress(0.15, 'Preparing receipt image for AI analysis...');

    // If offline, immediately use built-in OCR
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return await runBuiltInOcrFallback(imageSource, onProgress);
    }

    if (isLaravelDriver()) {
      if (onProgress) onProgress(0.35, 'Analyzing receipt with Gemini Vision AI...');

      try {
        const payload = {
          image: imageSource,
          receipt_type: receiptType?.name || null,
        };

        const response = await api.post('/ocr/process', payload);

        if (response && response.success && response.data) {
          if (onProgress) onProgress(0.95, 'Receipt details verified with Gemini AI!');
          const d = response.data;
          return {
            isReceipt: true,
            rejectionReason: '',
            establishment: d.establishment || '',
            receiptDate: d.receipt_date || '',
            description: d.description || '',
            amount: typeof d.amount === 'number' ? d.amount : parseFloat(d.amount) || 0,
            orNumber: d.or_number || '',
            lineItems: Array.isArray(d.line_items) ? d.line_items : [],
            rawOcrText: JSON.stringify(d, null, 2),
          };
        }
      } catch (err) {
        console.warn('Backend Gemini OCR error, falling back to built-in OCR:', err);
      }
    }

    // Fallback to built-in OCR if Gemini AI failed or was unavailable
    return await runBuiltInOcrFallback(imageSource, onProgress);

    // Direct Gemini Vision API fallback only if explicit key is supplied
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return {
        isReceipt: false,
        rejectionReason: 'No OCR processing service is configured. Please ensure Laravel backend is running.',
        establishment: '',
        receiptDate: '',
        description: '',
        amount: 0,
        orNumber: '',
        lineItems: [],
        rawOcrText: '',
      };
    }

    return {
      isReceipt: false,
      rejectionReason: 'Legacy direct browser OCR is deprecated. Please use the secure Laravel backend proxy.',
      establishment: '',
      receiptDate: '',
      description: '',
      amount: 0,
      orNumber: '',
      lineItems: [],
      rawOcrText: '',
    };
  } catch (err) {
    console.warn('Gemini OCR processing error:', err);
    return {
      isReceipt: false,
      rejectionReason: 'Receipt scanning failed: ' + (err.message || 'Unknown network error'),
      establishment: '',
      receiptDate: '',
      description: '',
      amount: 0,
      orNumber: '',
      lineItems: [],
      rawOcrText: '',
    };
  }
}
