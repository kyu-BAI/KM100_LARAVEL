import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import {
  Filter,
  X,
  Eye,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  SearchX,
  Check,
  Loader2,
} from 'lucide-react';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Emerald/Slate default palette matching the Sales by Source donut chart.
const DEFAULT_SOURCE_PALETTE = ['#10b981', '#64748b', '#14b8a6', '#94a3b8', '#0ea5e9'];

const DEFAULT_ACCENT = {
  key: 'sales',
  label: 'Sales',
  accent: '#10b981',
  accentDark: '#059669',
  accentSoft: 'rgba(16, 185, 129, 0.12)',
  accentSoftStrong: 'rgba(16, 185, 129, 0.2)',
};

function buildFallbackTheme(isLight = true) {
  return {
    isLight,
    pageText: isLight ? '#0f172a' : '#f8fafc',
    muted: isLight ? '#64748b' : '#94a3b8',
    subtle: isLight ? '#94a3b8' : '#64748b',
    cardBg: isLight ? '#ffffff' : '#1e293b',
    cardBorder: isLight ? '#e2e8f0' : '#334155',
    softBg: isLight ? '#f8fafc' : '#0f172a',
    softBgAlt: isLight ? '#f1f5f9' : '#162033',
    danger: '#ef4444',
    dangerSoft: isLight ? '#fef2f2' : 'rgba(239,68,68,0.12)',
    success: '#10b981',
  };
}

// Words that must keep their capitals when a raw underscore string is cleaned.
const KEEP_ACRONYMS = new Set([
  'PETC', 'STC', 'KM100', 'VAT', 'BIR', 'OR', 'SI', 'SM', 'PH',
  'POS', 'GCASH', 'ATM', 'IT', 'ID', 'KM', 'RG', 'BDO', 'BPI',
]);

/**
 * "Scanned_SALES_#2-2108" -> "Scanned Sales #2-2108".
 * Replaces underscores with spaces, collapses runs of whitespace, and
 * sentence-cases all-caps words unless they are known acronyms.
 */
export function defaultPrettifyLabel(value) {
  if (value == null) return '';
  const cleaned = String(value).replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  return cleaned.split(' ').map((word) => {
    if (!word || word.length < 2) return word;
    const isAllCaps = word === word.toUpperCase() && /[A-Z]/.test(word);
    if (!isAllCaps || KEEP_ACRONYMS.has(word)) return word;
    return word.charAt(0) + word.slice(1).toLowerCase();
  }).join(' ');
}

export function defaultFormatCurrency(value) {
  const n = Number(value);
  const safe = Number.isFinite(n) ? n : 0;
  const rounded = Math.round(safe * 100) / 100;
  const abs = Math.abs(rounded);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}₱${abs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function pad2(v) {
  return String(v).padStart(2, '0');
}

function parseYMD(value) {
  if (!value || typeof value !== 'string') return null;
  const m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return null;
  let y = Number(m[1]);
  let mo = Number(m[2]);
  let d = Number(m[3]);
  if (mo > 12 && d >= 1 && d <= 12) {
    const t = mo;
    mo = d;
    d = t;
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return { year: y, month: mo, day: d };
}

function defaultFormatLongDate(key) {
  const p = parseYMD(key);
  if (!p) return key || '';
  const dt = new Date(p.year, p.month - 1, p.day);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function resolveDateKey(item) {
  if (!item) return '';
  if (typeof item.__dateKey === 'string' && item.__dateKey) return item.__dateKey;
  const raw = item.receiptDate || item.receipt_date || item.date || item.scannedDate || item.scanned_date;
  const p = parseYMD(raw);
  return p ? `${p.year}-${pad2(p.month)}-${pad2(p.day)}` : '';
}

function resolveAmount(item) {
  if (!item) return 0;
  const raw = item.__amount ?? item.amount ?? item.total ?? item.previewData?.amount;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

function entryDateParts(dateKey) {
  const p = parseYMD(dateKey);
  if (!p) return { main: '—', sub: '' };
  const dt = new Date(p.year, p.month - 1, p.day);
  return {
    main: `${MONTHS_SHORT[p.month - 1]} ${p.day}, ${p.year}`,
    sub: WEEKDAY_SHORT[dt.getDay()],
  };
}

function normalizeCompare(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stripRedundantSourceText(text, sourceLabel) {
  if (!text) return '';
  const cleaned = String(text).trim();
  if (!sourceLabel) return cleaned;
  const normText = normalizeCompare(cleaned);
  const normSrc = normalizeCompare(sourceLabel);
  if (!normSrc || normText === normSrc) return '';
  return cleaned;
}

function entryTitleOf(item, prettify, sourceLabel) {
  const candidates = [
    item?.title,
    item?.itemName,
    item?.particulars,
    item?.description,
    item?.fileName,
    item?.file_name,
    item?.establishment,
    item?.source,
  ];
  for (const candidate of candidates) {
    const pretty = prettify(candidate);
    if (pretty) return pretty;
  }
  return prettify(sourceLabel) || 'Entry';
}

function entryMetaOf(item, title, sourceLabel, prettify) {
  const normTitle = normalizeCompare(title);
  const normSource = normalizeCompare(sourceLabel);

  const ref =
    item?.reference ||
    item?.orSiNo ||
    item?.or_number ||
    item?.previewData?.orSiNo ||
    item?.previewData?.or_si_no ||
    item?.itemNo ||
    item?.previewData?.itemNo;

  const refPretty = ref ? prettify(ref) : '';
  const hasNewRef = refPretty && !normTitle.includes(normalizeCompare(refPretty));

  const rawDesc = item?.description || item?.notes || '';
  const strippedDesc = stripRedundantSourceText(prettify(rawDesc), sourceLabel);
  const normDesc = normalizeCompare(strippedDesc);
  const hasNewDesc =
    Boolean(strippedDesc) &&
    normDesc !== normTitle &&
    normDesc !== normSource &&
    !normTitle.includes(normDesc);

  if (hasNewRef && hasNewDesc) {
    return `Ref ${refPretty} • ${strippedDesc}`;
  }
  if (hasNewRef) {
    return `Ref ${refPretty}`;
  }
  if (hasNewDesc) {
    return strippedDesc;
  }
  return '';
}

// Badge colours keep WCAG AA contrast against tinted backgrounds in both themes,
// covering the Emerald/Slate donut palette plus branch/category accents.
const SOURCE_BADGE_TONES = {
  '#10b981': {
    light: { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0', dot: '#10b981' },
    dark: { bg: 'rgba(16,185,129,0.16)', fg: '#6ee7b7', border: 'rgba(16,185,129,0.36)', dot: '#34d399' },
  },
  '#059669': {
    light: { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0', dot: '#059669' },
    dark: { bg: 'rgba(5,150,105,0.18)', fg: '#6ee7b7', border: 'rgba(16,185,129,0.36)', dot: '#34d399' },
  },
  '#64748b': {
    light: { bg: '#f1f5f9', fg: '#334155', border: '#cbd5e1', dot: '#64748b' },
    dark: { bg: 'rgba(100,116,139,0.22)', fg: '#cbd5e1', border: 'rgba(148,163,184,0.38)', dot: '#94a3b8' },
  },
  '#475569': {
    light: { bg: '#f1f5f9', fg: '#334155', border: '#cbd5e1', dot: '#475569' },
    dark: { bg: 'rgba(71,85,105,0.25)', fg: '#cbd5e1', border: 'rgba(148,163,184,0.38)', dot: '#94a3b8' },
  },
  '#14b8a6': {
    light: { bg: '#f0fdfa', fg: '#0f766e', border: '#99f6e4', dot: '#14b8a6' },
    dark: { bg: 'rgba(20,184,166,0.16)', fg: '#5eead4', border: 'rgba(20,184,166,0.36)', dot: '#2dd4bf' },
  },
  '#0d9488': {
    light: { bg: '#f0fdfa', fg: '#0f766e', border: '#99f6e4', dot: '#0d9488' },
    dark: { bg: 'rgba(13,148,136,0.18)', fg: '#5eead4', border: 'rgba(20,184,166,0.36)', dot: '#2dd4bf' },
  },
  '#94a3b8': {
    light: { bg: '#f8fafc', fg: '#475569', border: '#e2e8f0', dot: '#94a3b8' },
    dark: { bg: 'rgba(148,163,184,0.16)', fg: '#cbd5e1', border: 'rgba(148,163,184,0.34)', dot: '#94a3b8' },
  },
  '#cbd5e1': {
    light: { bg: '#f8fafc', fg: '#475569', border: '#e2e8f0', dot: '#94a3b8' },
    dark: { bg: 'rgba(148,163,184,0.16)', fg: '#cbd5e1', border: 'rgba(148,163,184,0.34)', dot: '#cbd5e1' },
  },
  '#0ea5e9': {
    light: { bg: '#f0f9ff', fg: '#0369a1', border: '#bae6fd', dot: '#0ea5e9' },
    dark: { bg: 'rgba(14,165,233,0.18)', fg: '#7dd3fc', border: 'rgba(14,165,233,0.4)', dot: '#38bdf8' },
  },
  '#3b82f6': {
    light: { bg: '#eff6ff', fg: '#1d4ed8', border: '#bfdbfe', dot: '#3b82f6' },
    dark: { bg: 'rgba(59,130,246,0.18)', fg: '#93c5fd', border: 'rgba(59,130,246,0.4)', dot: '#60a5fa' },
  },
  '#6366f1': {
    light: { bg: '#eef2ff', fg: '#4338ca', border: '#c7d2fe', dot: '#6366f1' },
    dark: { bg: 'rgba(99,102,241,0.18)', fg: '#a5b4fc', border: 'rgba(99,102,241,0.4)', dot: '#818cf8' },
  },
  '#8b5cf6': {
    light: { bg: '#f5f3ff', fg: '#6d28d9', border: '#ddd6fe', dot: '#8b5cf6' },
    dark: { bg: 'rgba(139,92,246,0.18)', fg: '#c4b5fd', border: 'rgba(139,92,246,0.4)', dot: '#a78bfa' },
  },
  '#f59e0b': {
    light: { bg: '#fffbeb', fg: '#b45309', border: '#fde68a', dot: '#f59e0b' },
    dark: { bg: 'rgba(245,158,11,0.18)', fg: '#fcd34d', border: 'rgba(245,158,11,0.4)', dot: '#fbbf24' },
  },
  '#f97316': {
    light: { bg: '#fff7ed', fg: '#c2410c', border: '#fed7aa', dot: '#f97316' },
    dark: { bg: 'rgba(249,115,22,0.18)', fg: '#fdba74', border: 'rgba(249,115,22,0.4)', dot: '#fb923c' },
  },
  '#ef4444': {
    light: { bg: '#fef2f2', fg: '#b91c1c', border: '#fecaca', dot: '#ef4444' },
    dark: { bg: 'rgba(239,68,68,0.18)', fg: '#fca5a5', border: 'rgba(239,68,68,0.4)', dot: '#f87171' },
  },
  '#e11d48': {
    light: { bg: '#fff1f2', fg: '#be123c', border: '#fecdd3', dot: '#e11d48' },
    dark: { bg: 'rgba(225,29,72,0.18)', fg: '#fda4af', border: 'rgba(225,29,72,0.4)', dot: '#fb7185' },
  },
};

function hexToRgb(hex) {
  if (typeof hex !== 'string') return null;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function sourceBadgeTone(color, isLight = true) {
  const key = typeof color === 'string' ? color.trim().toLowerCase() : '';
  const preset = SOURCE_BADGE_TONES[key];
  if (preset) return isLight ? preset.light : preset.dark;

  const rgb = hexToRgb(key);
  if (rgb) {
    const { r, g, b } = rgb;
    if (isLight) {
      return {
        bg: `rgba(${r}, ${g}, ${b}, 0.10)`,
        fg: '#1e293b',
        border: `rgba(${r}, ${g}, ${b}, 0.28)`,
        dot: key,
      };
    }
    return {
      bg: `rgba(${r}, ${g}, ${b}, 0.18)`,
      fg: '#e2e8f0',
      border: `rgba(${r}, ${g}, ${b}, 0.40)`,
      dot: key,
    };
  }

  const fallback = SOURCE_BADGE_TONES['#64748b'];
  return isLight ? fallback.light : fallback.dark;
}

function buildMonthLabelFallback(selectedYear, selectedMonth) {
  const y = Number(selectedYear);
  const m = Number(selectedMonth);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return 'Selected Month';
  // Support 1..12 calendar month (or 0 for January if 0-indexed is passed alongside selectedMonthIndex)
  const monthIdx = m >= 1 && m <= 12 ? m - 1 : Math.max(0, Math.min(11, m));
  return `${MONTHS_LONG[monthIdx]} ${y}`;
}

function lookupColorInMapOrObject(sourceColors, key, prettify) {
  if (!sourceColors || !key) return null;
  if (typeof sourceColors.get === 'function') {
    const direct = sourceColors.get(key);
    if (direct) return direct;
    const pretty = prettify(key);
    if (pretty && sourceColors.get(pretty)) return sourceColors.get(pretty);
    const targetLower = String(key).toLowerCase();
    for (const [k, v] of sourceColors.entries()) {
      if (String(k).toLowerCase() === targetLower) return v;
    }
    return null;
  }
  if (typeof sourceColors === 'object') {
    if (sourceColors[key]) return sourceColors[key];
    const pretty = prettify(key);
    if (pretty && sourceColors[pretty]) return sourceColors[pretty];
    const targetLower = String(key).toLowerCase();
    for (const k of Object.keys(sourceColors)) {
      if (k.toLowerCase() === targetLower) return sourceColors[k];
    }
  }
  return null;
}

const TABULAR_NUMS_STYLE = {
  fontVariant: ['tabular-nums'],
  fontVariantNumeric: 'tabular-nums',
};

export function RecordedEntriesSection({
  entries,
  items,
  selectedYear,
  selectedMonth,
  monthLabelText,
  drill = null,
  onClearDrill,
  theme: themeProp,
  isLight = true,
  accent: accentProp,
  palette,
  sourceColors,
  getSourceKey,
  sourceKeyOf,
  onSelectItem,
  onViewItem,
  onDeleteItem,
  isAdmin = false,
  isMobile = false,
  loading = false,
  defaultOpen = false,
  formatCurrency,
  formatMoney,
  formatLongDate: formatLongDateProp,
  prettifyLabel: prettifyLabelProp,
  renderRecordedEntries,
  renderCustomTable,
  onVisibleItemsChange,
  onVisibleEntriesChange,
  scopeKey = '',
}) {
  const theme = useMemo(() => themeProp || buildFallbackTheme(isLight), [themeProp, isLight]);
  const accent = accentProp || DEFAULT_ACCENT;
  const formatAmt = formatCurrency || formatMoney || defaultFormatCurrency;
  const formatLong = formatLongDateProp || defaultFormatLongDate;
  const prettify = prettifyLabelProp || defaultPrettifyLabel;
  const handleSelectRow = onSelectItem || onViewItem;
  const customRenderer = renderRecordedEntries || renderCustomTable;

  const rawList = entries ?? items ?? [];

  // Normalize entries so both client-normalized items (`__dateKey`, `__amount`)
  // and backend analytics `recorded_entries` (`date`, `amount`, `source`) work seamlessly.
  const normalizedEntries = useMemo(() => (
    (Array.isArray(rawList) ? rawList : []).map((it) => {
      const __dateKey = resolveDateKey(it);
      const __amount = resolveAmount(it);
      if (it && it.__dateKey === __dateKey && it.__amount === __amount) return it;
      return { ...it, __dateKey, __amount };
    })
  ), [rawList]);

  const resolveSource = useCallback((item) => {
    const extractor = getSourceKey || sourceKeyOf;
    if (typeof extractor === 'function') {
      const val = extractor(item);
      if (val && String(val).trim()) return String(val).trim();
    }
    const fallback = item?.source || item?.establishment || item?.supplier || item?.entity || item?.category || 'Unspecified';
    return String(fallback).trim() || 'Unspecified';
  }, [getSourceKey, sourceKeyOf]);

  const resolvedMonthLabel = monthLabelText || buildMonthLabelFallback(selectedYear, selectedMonth);
  const activePeriodLabel = drill?.label || resolvedMonthLabel;

  const [entrySearch, setEntrySearch] = useState('');
  const [entrySource, setEntrySource] = useState('all');
  const [entrySourceOpen, setEntrySourceOpen] = useState(false);
  const [activeOptionIdx, setActiveOptionIdx] = useState(0);
  const [entrySort, setEntrySort] = useState({ key: 'date', dir: 'desc' });
  const [recordedOpen, setRecordedOpen] = useState(Boolean(defaultOpen));

  const isCollapsibleRecorded = !customRenderer;
  const recordedVisible = !isCollapsibleRecorded || recordedOpen;

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [menuCoords, setMenuCoords] = useState(null);

  const listboxId = useId();
  const sectionRegionId = useId();

  // Reset search & source filter whenever the shared selectedYear / selectedMonth, scope, or drill changes.
  const drillIdentity = drill ? `${drill.type}:${drill.key || ''}:${drill.startKey || ''}` : 'month';
  useEffect(() => {
    setEntrySearch('');
    setEntrySource('all');
    setEntrySourceOpen(false);
  }, [selectedYear, selectedMonth, scopeKey, drillIdentity]);

  // Distinct source options sorted by count descending (matching Donut slice priority).
  const sourceStats = useMemo(() => {
    const map = new Map();
    for (const it of normalizedEntries) {
      const key = resolveSource(it);
      const prev = map.get(key) || { key, count: 0, total: 0 };
      prev.count += 1;
      prev.total += Number(it.__amount) || 0;
      map.set(key, prev);
    }
    return [...map.values()].sort((a, b) => (b.total - a.total) || (b.count - a.count));
  }, [normalizedEntries, resolveSource]);

  const recordedSourceOptions = useMemo(() => sourceStats.map((s) => s.key), [sourceStats]);
  const allDropdownOptions = useMemo(() => ['all', ...recordedSourceOptions], [recordedSourceOptions]);

  // Build fallback Emerald/Slate color map matching the donut chart palette order.
  const donutPalette = useMemo(() => {
    if (Array.isArray(palette) && palette.length > 0) return palette;
    return DEFAULT_SOURCE_PALETTE;
  }, [palette]);

  const fallbackColorMap = useMemo(() => {
    const map = new Map();
    sourceStats.slice(0, 5).forEach((stat, idx) => {
      map.set(stat.key, donutPalette[idx % donutPalette.length]);
    });
    return map;
  }, [sourceStats, donutPalette]);

  const getSourceColor = useCallback((sourceKey) => {
    const explicit = lookupColorInMapOrObject(sourceColors, sourceKey, prettify);
    if (explicit) return explicit;
    return fallbackColorMap.get(sourceKey) || '#94a3b8';
  }, [sourceColors, prettify, fallbackColorMap]);

  // Position the portal dropdown cleanly below (or above if near viewport bottom) the trigger button,
  // eliminating any z-index / overflow clipping or overlap clash with Hide entries & table headers.
  const updateMenuPosition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const node = triggerRef.current;
    if (!node || typeof node.getBoundingClientRect !== 'function') return;
    const rect = node.getBoundingClientRect();
    const menuWidth = Math.max(224, rect.width);
    const viewportW = window.innerWidth || 1024;
    const viewportH = window.innerHeight || 768;

    let left = isMobile ? rect.left : rect.right - menuWidth;
    if (left + menuWidth > viewportW - 12) left = Math.max(12, viewportW - menuWidth - 12);
    if (left < 12) left = 12;

    const estimatedHeight = Math.min(272, allDropdownOptions.length * 36 + 12);
    const spaceBelow = viewportH - rect.bottom - 12;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight + 16;

    setMenuCoords({
      top: openUpward ? Math.max(12, rect.top - estimatedHeight - 6) : rect.bottom + 6,
      left,
      minWidth: menuWidth,
    });
  }, [isMobile, allDropdownOptions.length]);

  useEffect(() => {
    if (!entrySourceOpen || typeof window === 'undefined') return undefined;
    updateMenuPosition();

    const currentIdx = Math.max(0, allDropdownOptions.indexOf(entrySource));
    setActiveOptionIdx(currentIdx);

    const onPointerDown = (e) => {
      const target = e.target;
      const trig = triggerRef.current;
      const menu = menuRef.current;
      if (trig && typeof trig.contains === 'function' && trig.contains(target)) return;
      if (menu && typeof menu.contains === 'function' && menu.contains(target)) return;
      setEntrySourceOpen(false);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setEntrySourceOpen(false);
        if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
          triggerRef.current.focus();
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveOptionIdx((idx) => (idx + 1) % allDropdownOptions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveOptionIdx((idx) => (idx - 1 + allDropdownOptions.length) % allDropdownOptions.length);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setActiveOptionIdx(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setActiveOptionIdx(Math.max(0, allDropdownOptions.length - 1));
      } else if (e.key === 'Enter') {
        const chosen = allDropdownOptions[activeOptionIdx];
        if (chosen !== undefined) {
          e.preventDefault();
          setEntrySource(chosen);
          setEntrySourceOpen(false);
          if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
            triggerRef.current.focus();
          }
        }
      }
    };

    const onReposition = () => updateMenuPosition();

    window.addEventListener('mousedown', onPointerDown, true);
    window.addEventListener('touchstart', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);

    return () => {
      window.removeEventListener('mousedown', onPointerDown, true);
      window.removeEventListener('touchstart', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [entrySourceOpen, updateMenuPosition, allDropdownOptions, entrySource, activeOptionIdx]);

  // Close dropdown if section is collapsed
  useEffect(() => {
    if (!recordedVisible && entrySourceOpen) {
      setEntrySourceOpen(false);
    }
  }, [recordedVisible, entrySourceOpen]);

  const visibleRecordedItems = useMemo(() => {
    const q = entrySearch.trim().toLowerCase();
    let list = entrySource === 'all'
      ? normalizedEntries
      : normalizedEntries.filter((it) => resolveSource(it) === entrySource);

    if (q) {
      list = list.filter((it) => {
        const fields = [
          it.title,
          it.itemName,
          it.particulars,
          it.description,
          it.fileName,
          it.file_name,
          it.reference,
          it.orSiNo,
          it.or_number,
          it.itemNo,
          it.notes,
          it.previewData?.orSiNo,
          it.previewData?.or_si_no,
          resolveSource(it),
          it.__dateKey,
        ];
        return fields.some((val) => String(val || '').toLowerCase().includes(q));
      });
    }

    const dir = entrySort.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (entrySort.key === 'amount') {
        const diff = (Number(a.__amount) || 0) - (Number(b.__amount) || 0);
        if (diff !== 0) return diff * dir;
      } else if (entrySort.key === 'source') {
        const sa = prettify(resolveSource(a)).toLowerCase();
        const sb = prettify(resolveSource(b)).toLowerCase();
        if (sa !== sb) return sa.localeCompare(sb) * dir;
      } else if (entrySort.key === 'description') {
        const ta = entryTitleOf(a, prettify, resolveSource(a)).toLowerCase();
        const tb = entryTitleOf(b, prettify, resolveSource(b)).toLowerCase();
        if (ta !== tb) return ta.localeCompare(tb) * dir;
      } else {
        const ka = a.__dateKey || '';
        const kb = b.__dateKey || '';
        if (ka !== kb) return (ka < kb ? -1 : 1) * dir;
      }
      const dateCmp = (a.__dateKey || '') < (b.__dateKey || '') ? 1 : ((a.__dateKey || '') > (b.__dateKey || '') ? -1 : 0);
      if (dateCmp !== 0) return dateCmp;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  }, [normalizedEntries, entrySearch, entrySource, entrySort, resolveSource, prettify]);

  useEffect(() => {
    onVisibleItemsChange?.({
      items: visibleRecordedItems,
      periodLabel: activePeriodLabel,
    });
    onVisibleEntriesChange?.(visibleRecordedItems);
  }, [visibleRecordedItems, activePeriodLabel, onVisibleItemsChange, onVisibleEntriesChange]);

  const handleEntrySort = useCallback((key) => {
    setEntrySort((prev) => {
      if (prev.key === key) {
        return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      }
      const defaultDir = key === 'description' || key === 'source' ? 'asc' : 'desc';
      return { key, dir: defaultDir };
    });
  }, []);

  const isFiltered = Boolean(entrySearch.trim()) || entrySource !== 'all';
  const selectedSourceLabel = entrySource === 'all' ? 'All Sources' : prettify(entrySource);

  const renderDropdownMenuContent = (isPortaled) => (
    <View
      ref={menuRef}
      role="listbox"
      id={listboxId}
      aria-label="Filter entries by source"
      style={
        isPortaled
          ? {
              position: 'fixed',
              top: menuCoords?.top ?? 0,
              left: menuCoords?.left ?? 0,
              minWidth: menuCoords?.minWidth ?? 224,
              maxWidth: 300,
              maxHeight: 272,
              backgroundColor: theme.cardBg,
              borderWidth: 1,
              borderColor: theme.cardBorder,
              borderRadius: 10,
              paddingVertical: 4,
              shadowColor: '#000',
              shadowOpacity: 0.18,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 8 },
              zIndex: 9999,
            }
          : {
              position: 'absolute',
              top: 38,
              right: isMobile ? undefined : 0,
              left: isMobile ? 0 : undefined,
              minWidth: 224,
              maxWidth: 300,
              maxHeight: 272,
              backgroundColor: theme.cardBg,
              borderWidth: 1,
              borderColor: theme.cardBorder,
              borderRadius: 10,
              paddingVertical: 4,
              shadowColor: '#000',
              shadowOpacity: 0.18,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 8 },
              zIndex: 9999,
            }
      }
    >
      <ScrollView style={{ maxHeight: 262 }} showsVerticalScrollIndicator={true}>
        {allDropdownOptions.map((option, idx) => {
          const label = option === 'all' ? 'All Sources' : prettify(option);
          const isSelected = entrySource === option;
          const isHighlighted = activeOptionIdx === idx;
          const dotColor = option === 'all' ? accent.accent : getSourceColor(option);
          const stat = option === 'all'
            ? normalizedEntries.length
            : (sourceStats.find((s) => s.key === option)?.count ?? 0);

          return (
            <TouchableOpacity
              key={`src-opt-${option}`}
              role="option"
              aria-selected={isSelected}
              onPress={() => {
                setEntrySource(option);
                setEntrySourceOpen(false);
              }}
              onMouseEnter={() => setActiveOptionIdx(idx)}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${label} (${stat} ${stat === 1 ? 'entry' : 'entries'})`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                backgroundColor: isSelected
                  ? (theme.isLight ? '#f1f5f9' : theme.softBg)
                  : isHighlighted
                    ? (theme.isLight ? '#f8fafc' : theme.softBgAlt)
                    : 'transparent',
              }}
            >
              <View style={{ width: 14, alignItems: 'center', justifyContent: 'center' }}>
                {isSelected ? <Check size={13} color={accent.accentDark} /> : null}
              </View>
              <View
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 9999,
                  backgroundColor: dotColor || '#94a3b8',
                  flexShrink: 0,
                }}
              />
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 12,
                  fontWeight: isSelected ? '800' : '600',
                  color: theme.pageText,
                }}
              >
                {label}
              </Text>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '600',
                  color: theme.subtle,
                  ...TABULAR_NUMS_STYLE,
                }}
              >
                {stat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const canPortal = typeof document !== 'undefined' && Boolean(document.body) && Boolean(menuCoords);

  return (
    <View
      role="region"
      aria-label={`Recorded entries for ${activePeriodLabel}`}
      style={{
        borderWidth: 1,
        borderColor: theme.cardBorder,
        borderRadius: 12,
        backgroundColor: theme.cardBg,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 1 },
      }}
    >
      {/* Toolbar / Header */}
      <View
        style={{
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: recordedVisible ? 1 : 0,
          borderBottomColor: theme.cardBorder,
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Title + Active Month/Drill Badge + Count */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', minWidth: 0 }}>
          <Text accessibilityRole="heading" style={{ fontSize: 14, fontWeight: '800', color: theme.pageText }}>
            Recorded Entries
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: accent.accentSoft,
              borderWidth: 1,
              borderColor: accent.accentSoftStrong,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 9999,
            }}
          >
            <Filter size={12} color={accent.accentDark} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: accent.accentDark }}>
              {activePeriodLabel}
            </Text>
          </View>
          <Text style={{ fontSize: 11, color: theme.muted, ...TABULAR_NUMS_STYLE }}>
            {`${visibleRecordedItems.length} of ${normalizedEntries.length}`}
          </Text>
          {loading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Loader2 size={12} color={theme.subtle} />
              <Text style={{ fontSize: 11, color: theme.subtle }}>Syncing…</Text>
            </View>
          ) : null}
        </View>

        {/* Right: Search + Source Filter Dropdown + Drill Clear + Hide/Show Toggle */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            justifyContent: isMobile ? 'flex-start' : 'flex-end',
            width: isMobile ? '100%' : undefined,
          }}
        >
          {recordedVisible ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                justifyContent: isMobile ? 'flex-start' : 'flex-end',
                width: isMobile ? '100%' : undefined,
              }}
            >
              {/* Search Box */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  borderWidth: 1,
                  borderColor: theme.cardBorder,
                  borderRadius: 8,
                  paddingHorizontal: 9,
                  height: 32,
                  backgroundColor: theme.softBg,
                  minWidth: isMobile ? 0 : 196,
                  flex: isMobile ? 1 : undefined,
                }}
              >
                <Search size={13} color={theme.muted} />
                <TextInput
                  value={entrySearch}
                  onChangeText={setEntrySearch}
                  onKeyDown={(e) => {
                    if (e?.key === 'Escape' && entrySearch) {
                      e.stopPropagation();
                      setEntrySearch('');
                    }
                  }}
                  placeholder="Search entries…"
                  placeholderTextColor={theme.subtle}
                  accessibilityLabel="Search entries by description, reference number, date, or source"
                  style={{
                    height: 30,
                    flex: 1,
                    minWidth: 0,
                    fontSize: 12,
                    color: theme.pageText,
                    outlineStyle: 'none',
                  }}
                />
                {entrySearch ? (
                  <TouchableOpacity
                    onPress={() => setEntrySearch('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search query"
                    title="Clear search"
                    style={{ padding: 3, borderRadius: 4 }}
                  >
                    <X size={12} color={theme.muted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* All Sources Filter Dropdown */}
              <View style={{ position: 'relative' }}>
                <TouchableOpacity
                  ref={triggerRef}
                  onPress={() => setEntrySourceOpen((open) => !open)}
                  onKeyDown={(e) => {
                    if (e?.key === 'ArrowDown' || e?.key === 'Enter' || e?.key === ' ') {
                      if (!entrySourceOpen) {
                        e.preventDefault();
                        setEntrySourceOpen(true);
                      }
                    } else if (e?.key === 'Escape' && entrySourceOpen) {
                      e.preventDefault();
                      setEntrySourceOpen(false);
                    }
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={entrySourceOpen}
                  aria-controls={entrySourceOpen ? listboxId : undefined}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by source, current selection: ${selectedSourceLabel}`}
                  accessibilityState={{ expanded: entrySourceOpen }}
                  title="Filter by source"
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    height: 32,
                    paddingHorizontal: 10,
                    borderWidth: 1,
                    borderColor: entrySource === 'all' ? theme.cardBorder : accent.accentSoftStrong,
                    borderRadius: 8,
                    backgroundColor: entrySource === 'all' ? theme.softBg : accent.accentSoft,
                  }}
                >
                  {entrySource !== 'all' ? (
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 9999,
                        backgroundColor: getSourceColor(entrySource),
                        flexShrink: 0,
                      }}
                    />
                  ) : null}
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: entrySource === 'all' ? theme.muted : accent.accentDark,
                      maxWidth: 150,
                    }}
                  >
                    {selectedSourceLabel}
                  </Text>
                  <ChevronDown
                    size={13}
                    color={entrySource === 'all' ? theme.muted : accent.accentDark}
                    style={{
                      transform: entrySourceOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 140ms ease',
                    }}
                  />
                </TouchableOpacity>

                {entrySourceOpen
                  ? (canPortal
                      ? createPortal(renderDropdownMenuContent(true), document.body)
                      : renderDropdownMenuContent(false))
                  : null}
              </View>

              {/* Active Day/Week Drill Reset */}
              {drill && onClearDrill ? (
                <TouchableOpacity
                  onPress={onClearDrill}
                  accessibilityRole="button"
                  accessibilityLabel={`Clear period filter (${drill.label}) and show all of ${resolvedMonthLabel}`}
                  title={`Back to ${resolvedMonthLabel}`}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    height: 32,
                    paddingHorizontal: 10,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: theme.cardBorder,
                    backgroundColor: theme.softBgAlt,
                  }}
                >
                  <X size={12} color={theme.muted} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>Show All</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* Hide / Show Entries Toggle */}
          {isCollapsibleRecorded ? (
            <TouchableOpacity
              onPress={() => setRecordedOpen((open) => !open)}
              aria-expanded={recordedVisible}
              aria-controls={sectionRegionId}
              accessibilityRole="button"
              accessibilityLabel={recordedVisible ? 'Hide recorded entries table' : 'Show recorded entries table'}
              accessibilityState={{ expanded: recordedVisible }}
              title={recordedVisible ? 'Hide recorded entries' : 'Show recorded entries'}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                height: 32,
                paddingHorizontal: 11,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: theme.cardBorder,
                backgroundColor: theme.softBgAlt,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>
                {recordedVisible ? 'Hide entries' : 'Show entries'}
              </Text>
              {recordedVisible ? (
                <ChevronUp size={13} color={theme.muted} />
              ) : (
                <ChevronDown size={13} color={theme.muted} />
              )}
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Body: Custom Renderer or Default 5-Column Ledger Table */}
      {recordedVisible ? (
        <View id={sectionRegionId}>
          {customRenderer ? (
            customRenderer({
              items: visibleRecordedItems,
              drill,
              theme,
              accent,
              formatMoney: formatAmt,
              formatLongDate: formatLong,
              clearDrill: () => onClearDrill?.(),
            })
          ) : (
            <RecordedEntriesLedgerTable
              items={visibleRecordedItems}
              totalCount={normalizedEntries.length}
              theme={theme}
              accent={accent}
              onSelectRow={handleSelectRow}
              onDeleteItem={onDeleteItem}
              isAdmin={isAdmin}
              isMobile={isMobile}
              sortKey={entrySort.key}
              sortDir={entrySort.dir}
              onSort={handleEntrySort}
              resolveSource={resolveSource}
              getSourceColor={getSourceColor}
              formatAmt={formatAmt}
              prettify={prettify}
              isFiltered={isFiltered}
              onClearFilters={() => {
                setEntrySearch('');
                setEntrySource('all');
              }}
              periodLabel={activePeriodLabel}
            />
          )}
        </View>
      ) : null}
    </View>
  );
}

function RecordedEntriesLedgerTable({
  items,
  totalCount,
  theme,
  accent,
  onSelectRow,
  onDeleteItem,
  isAdmin,
  isMobile,
  sortKey,
  sortDir,
  onSort,
  resolveSource,
  getSourceColor,
  formatAmt,
  prettify,
  isFiltered,
  onClearFilters,
  periodLabel,
}) {
  const [hoverId, setHoverId] = useState(null);
  const [focusId, setFocusId] = useState(null);

  // Sum in integer centavos where possible to prevent floating-point drift on Peso totals.
  const totalAmount = useMemo(() => {
    const centavos = items.reduce((sum, it) => sum + Math.round((Number(it.__amount) || 0) * 100), 0);
    return centavos / 100;
  }, [items]);

  // Balanced 5-column layout proportions
  const colDate = { width: 132, flexShrink: 0 };
  const colDesc = { flex: 2.25, minWidth: 210 };
  const colSource = { flex: 1.2, minWidth: 156 };
  const colAmount = { width: 144, flexShrink: 0 };
  const colAction = { width: 88, flexShrink: 0 };

  const headerTextBase = {
    fontSize: 10.5,
    fontWeight: '800',
    color: theme.muted,
    letterSpacing: 0.65,
    textTransform: 'uppercase',
  };

  const renderSortIcon = (key) => {
    if (sortKey !== key) return <ArrowUpDown size={11} color={theme.subtle} />;
    return sortDir === 'asc'
      ? <ArrowUp size={11} color={accent.accentDark} />
      : <ArrowDown size={11} color={accent.accentDark} />;
  };

  const sortAriaOf = (key) => (sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none');

  const renderSortableHeader = ({ key, label, colStyle, alignRight = false }) => {
    const ariaSort = sortAriaOf(key);
    const isActive = sortKey === key;
    return (
      <View
        role="columnheader"
        aria-sort={ariaSort}
        style={{
          ...colStyle,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: alignRight ? 'flex-end' : 'flex-start',
        }}
      >
        <TouchableOpacity
          onPress={() => onSort(key)}
          onKeyDown={(e) => {
            if (e?.key === 'Enter' || e?.key === ' ') {
              e.preventDefault();
              onSort(key);
            }
          }}
          accessibilityRole="button"
          accessibilityLabel={`Sort by ${label}, currently ${ariaSort === 'none' ? 'unsorted' : ariaSort}`}
          title={`Sort by ${label}`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingVertical: 2,
            borderRadius: 4,
          }}
        >
          <Text
            style={[
              headerTextBase,
              isActive && { color: accent.accentDark },
              alignRight && { textAlign: 'right' },
            ]}
          >
            {label}
          </Text>
          {renderSortIcon(key)}
        </TouchableOpacity>
      </View>
    );
  };

  const headerRow = (
    <View
      role="row"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingLeft: 16,
        paddingRight: 16,
        paddingVertical: 10,
        backgroundColor: theme.softBg,
        borderBottomWidth: 1,
        borderBottomColor: theme.cardBorder,
      }}
    >
      {renderSortableHeader({ key: 'date', label: 'DATE', colStyle: colDate })}
      {renderSortableHeader({ key: 'description', label: 'DESCRIPTION', colStyle: colDesc })}
      {renderSortableHeader({ key: 'source', label: 'SOURCE', colStyle: colSource })}
      {renderSortableHeader({ key: 'amount', label: 'AMOUNT', colStyle: colAmount, alignRight: true })}
      <View role="columnheader" style={{ ...colAction, alignItems: 'flex-end' }}>
        <Text style={[headerTextBase, { textAlign: 'right' }]}>ACTION</Text>
      </View>
    </View>
  );

  const bodyRows = items.length ? (
    items.map((item, idx) => {
      const rawSource = resolveSource(item);
      const sourceLabel = prettify(rawSource) || 'Unspecified';
      const title = entryTitleOf(item, prettify, sourceLabel);
      const meta = entryMetaOf(item, title, sourceLabel, prettify);
      const date = entryDateParts(item.__dateKey);
      const sourceColor = getSourceColor(rawSource);
      const tone = sourceBadgeTone(sourceColor, theme.isLight);
      const amount = Number(item.__amount) || 0;
      const rowId = item.id || `${item.__dateKey || 'row'}-${idx}`;
      const isHover = hoverId === rowId;
      const isFocused = focusId === rowId;
      const isInteractive = typeof onSelectRow === 'function';

      return (
        <View
          key={rowId}
          role="row"
          tabIndex={isInteractive ? 0 : undefined}
          aria-label={`${date.main}, ${title}, ${sourceLabel}, ${formatAmt(amount)}`}
          onClick={isInteractive ? () => onSelectRow(item) : undefined}
          onMouseEnter={() => setHoverId(rowId)}
          onMouseLeave={() => setHoverId((prev) => (prev === rowId ? null : prev))}
          onFocus={() => setFocusId(rowId)}
          onBlur={() => setFocusId((prev) => (prev === rowId ? null : prev))}
          onKeyDown={(e) => {
            if (!isInteractive) return;
            // Only trigger row activation when the row itself holds focus, not a child action button.
            if (e.target !== e.currentTarget) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectRow(item);
            }
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            paddingRight: 16,
            paddingLeft: 13,
            paddingVertical: 13,
            borderTopWidth: idx === 0 ? 0 : 1,
            borderTopColor: theme.cardBorder,
            borderLeftWidth: 3,
            borderLeftColor: isFocused ? accent.accent : 'transparent',
            backgroundColor: isFocused
              ? theme.softBgAlt
              : isHover
                ? theme.softBg
                : 'transparent',
            cursor: isInteractive ? 'pointer' : 'default',
            outlineStyle: 'none',
            transition: 'background-color 120ms ease',
          }}
        >
          {/* 1. DATE */}
          <View role="cell" style={colDate}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                color: theme.pageText,
                ...TABULAR_NUMS_STYLE,
              }}
            >
              {date.main}
            </Text>
            {date.sub ? (
              <Text style={{ fontSize: 10.5, color: theme.subtle, marginTop: 2 }}>
                {date.sub}
              </Text>
            ) : null}
          </View>

          {/* 2. DESCRIPTION */}
          <View role="cell" style={[colDesc, { minWidth: 0 }]}>
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12.5,
                fontWeight: '700',
                color: theme.pageText,
              }}
            >
              {title}
            </Text>
            {meta ? (
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 10.5,
                  color: theme.subtle,
                  marginTop: 2,
                }}
              >
                {meta}
              </Text>
            ) : null}
          </View>

          {/* 3. SOURCE BADGE */}
          <View role="cell" style={[colSource, { minWidth: 0 }]}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                alignSelf: 'flex-start',
                maxWidth: '100%',
                paddingHorizontal: 9,
                paddingVertical: 3.5,
                borderRadius: 9999,
                backgroundColor: tone.bg,
                borderWidth: 1,
                borderColor: tone.border,
              }}
            >
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 9999,
                  backgroundColor: tone.dot || sourceColor || '#64748b',
                  flexShrink: 0,
                }}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: tone.fg,
                }}
              >
                {sourceLabel}
              </Text>
            </View>
          </View>

          {/* 4. AMOUNT */}
          <View role="cell" style={[colAmount, { alignItems: 'flex-end' }]}>
            <Text
              style={{
                fontSize: 12.5,
                fontWeight: '800',
                color: amount < 0 ? theme.danger : theme.pageText,
                textAlign: 'right',
                ...TABULAR_NUMS_STYLE,
              }}
            >
              {formatAmt(amount)}
            </Text>
          </View>

          {/* 5. ACTION */}
          <View
            role="cell"
            style={{
              ...colAction,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 6,
            }}
          >
            {isInteractive ? (
              <TouchableOpacity
                onPress={(e) => {
                  e?.stopPropagation?.();
                  onSelectRow(item);
                }}
                onKeyDown={(e) => {
                  if (e?.key === 'Enter' || e?.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onSelectRow(item);
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={`View receipt details for ${title}`}
                title="View entry details"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.cardBorder,
                  backgroundColor: theme.softBgAlt,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Eye size={13} color={theme.muted} />
              </TouchableOpacity>
            ) : null}

            {isAdmin && onDeleteItem ? (
              <TouchableOpacity
                onPress={(e) => {
                  e?.stopPropagation?.();
                  onDeleteItem(item.id, title);
                }}
                onKeyDown={(e) => {
                  if (e?.key === 'Enter' || e?.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onDeleteItem(item.id, title);
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={`Delete entry ${title}`}
                title="Delete entry"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.isLight ? '#fecaca' : 'rgba(239,68,68,0.35)',
                  backgroundColor: theme.dangerSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Trash2 size={13} color={theme.danger} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      );
    })
  ) : (
    <View
      role="row"
      style={{
        paddingVertical: 40,
        paddingHorizontal: 24,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      <View
        role="cell"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 9999,
            backgroundColor: theme.softBgAlt,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SearchX size={18} color={theme.subtle} />
        </View>
        <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.muted, textAlign: 'center' }}>
          {isFiltered
            ? 'No entries match your search or source filter.'
            : `No recorded entries for ${periodLabel}.`}
        </Text>
        {isFiltered ? (
          <TouchableOpacity
            onPress={onClearFilters}
            accessibilityRole="button"
            accessibilityLabel="Clear search and source filters"
            style={{
              marginTop: 4,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: theme.cardBorder,
              backgroundColor: theme.softBgAlt,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.pageText }}>
              Reset filters
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={{ fontSize: 11, color: theme.subtle, textAlign: 'center' }}>
            Select another month from Monthly Overview to view its ledger.
          </Text>
        )}
      </View>
    </View>
  );

  // Summary Footer Row: aligns total under the AMOUNT column with tabular-nums precision.
  const footerRow = (
    <View
      role="row"
      aria-label={`Summary: Showing ${items.length} of ${totalCount} entries, total ${formatAmt(totalAmount)}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingLeft: 16,
        paddingRight: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.cardBorder,
        backgroundColor: theme.softBg,
        borderBottomLeftRadius: 11,
        borderBottomRightRadius: 11,
      }}
    >
      <View role="cell" style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontSize: 11.5,
            fontWeight: '600',
            color: theme.muted,
            ...TABULAR_NUMS_STYLE,
          }}
        >
          {`Showing ${items.length} of ${totalCount} ${totalCount === 1 ? 'entry' : 'entries'}`}
        </Text>
      </View>

      <View
        role="cell"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
          minWidth: 144,
          flexShrink: 0,
        }}
      >
        <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted, textTransform: 'uppercase', letterSpacing: 0.4 }}>
          Total
        </Text>
        <Text
          style={{
            fontSize: 13,
            fontWeight: '800',
            color: totalAmount < 0 ? theme.danger : theme.pageText,
            textAlign: 'right',
            ...TABULAR_NUMS_STYLE,
          }}
        >
          {formatAmt(totalAmount)}
        </Text>
      </View>

      <View role="cell" style={colAction} />
    </View>
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={isMobile}
      contentContainerStyle={{ minWidth: isMobile ? 780 : '100%' }}
    >
      <View
        role="table"
        aria-label={`Recorded entries ledger for ${periodLabel}`}
        style={{ flex: 1, minWidth: isMobile ? 780 : undefined }}
      >
        {headerRow}
        {bodyRows}
        {footerRow}
      </View>
    </ScrollView>
  );
}

export { defaultPrettifyLabel as prettifyLabel };
export default React.memo(RecordedEntriesSection);
