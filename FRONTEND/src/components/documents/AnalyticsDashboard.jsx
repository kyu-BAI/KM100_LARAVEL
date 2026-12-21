import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { RefreshCw, PieChart, PackageSearch, Info } from 'lucide-react';
import { RecordedEntriesSection } from './RecordedEntriesSection';
import ChartJsCanvas from '../charts/ChartJsCanvas';

export const ANALYTICS_VARIANTS = {
  sales: {
    key: 'sales',
    label: 'Sales',
    accent: '#10b981',
    accentDark: '#059669',
    accentSoft: 'rgba(16, 185, 129, 0.12)',
    accentSoftStrong: 'rgba(16, 185, 129, 0.2)',
    gradientTop: 'rgba(16, 185, 129, 0.28)',
    gradientBottom: 'rgba(16, 185, 129, 0.02)',
  },
  income: {
    key: 'income',
    label: 'Income',
    accent: '#10b981',
    accentDark: '#059669',
    accentSoft: 'rgba(16, 185, 129, 0.12)',
    accentSoftStrong: 'rgba(16, 185, 129, 0.2)',
    gradientTop: 'rgba(16, 185, 129, 0.28)',
    gradientBottom: 'rgba(16, 185, 129, 0.02)',
  },
  expenses: {
    key: 'expenses',
    label: 'Expenses',
    accent: '#ef4444',
    accentDark: '#dc2626',
    accentSoft: 'rgba(239, 68, 68, 0.10)',
    accentSoftStrong: 'rgba(239, 68, 68, 0.18)',
    gradientTop: 'rgba(239, 68, 68, 0.24)',
    gradientBottom: 'rgba(239, 68, 68, 0.02)',
  },
  consumables: {
    key: 'consumables',
    label: 'Consumables',
    accent: '#3b82f6',
    accentDark: '#4f46e5',
    accentSoft: 'rgba(59, 130, 246, 0.10)',
    accentSoftStrong: 'rgba(59, 130, 246, 0.18)',
    gradientTop: 'rgba(59, 130, 246, 0.24)',
    gradientBottom: 'rgba(59, 130, 246, 0.02)',
  }
};

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad2(v) { return String(v).padStart(2, '0'); }
function round2(v) { return Math.round((Number(v) || 0) * 100) / 100; }

export function parseYMD(value) {
  if (!value || typeof value !== 'string') return null;
  const m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return null;
  let y = Number(m[1]);
  let mo = Number(m[2]);
  let d = Number(m[3]);
  if (mo > 12 && d >= 1 && d <= 12) { const t = mo; mo = d; d = t; }
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return { year: y, month: mo, day: d };
}

export function keyFromParts(y, m, d) { return `${y}-${pad2(m)}-${pad2(d)}`; }
export function dateKeyOf(item) {
  const p = parseYMD(item?.receiptDate || item?.receipt_date || item?.scannedDate || item?.date);
  return p ? keyFromParts(p.year, p.month, p.day) : null;
}
function daysInMonthOf(year, month1) {
  return new Date(year, month1, 0).getDate();
}
export function formatShortDate(key) {
  const p = parseYMD(key);
  if (!p) return key || '';
  return `${MONTHS_SHORT[p.month - 1]} ${p.day}`;
}
export function formatLongDate(key) {
  const p = parseYMD(key);
  if (!p) return key || '';
  const dt = new Date(p.year, p.month - 1, p.day);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function todayKey() {
  const n = new Date();
  return keyFromParts(n.getFullYear(), n.getMonth() + 1, n.getDate());
}

function useLiveTodayKey() {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const sync = () => {
      const next = todayKey();
      setToday(prev => (prev === next ? prev : next));
    };
    const timer = setInterval(sync, 30000);
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', sync);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', sync);
    }
    return () => {
      clearInterval(timer);
      if (typeof window !== 'undefined') window.removeEventListener('focus', sync);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return today;
}

export function safeAmount(item) {
  const v = Number(item?.amount ?? item?.total);
  return Number.isFinite(v) ? round2(v) : 0;
}

export function formatMoney(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  return `${sign}₱${abs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCompactMoney(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1000000) return `${sign}₱${(abs / 1000000).toFixed(abs % 1000000 === 0 ? 0 : 1)}M`;
  if (abs >= 1000) return `${sign}₱${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
  return `${sign}₱${abs.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function niceMax(value) {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const n = value / pow;
  let nice;
  if (n <= 1) nice = 1;
  else if (n <= 2) nice = 2;
  else if (n <= 2.5) nice = 2.5;
  else if (n <= 5) nice = 5;
  else nice = 10;
  return nice * pow;
}

/**
 * Signed axis bounds so Income net-loss days/months are not clamped to zero.
 * Returns a zero-anchored range when every value is positive (legacy behaviour).
 */
function buildAxis(values, count = 4) {
  const maxRaw = Math.max(0, ...values);
  const minRaw = Math.min(0, ...values);
  let top = maxRaw > 0 ? niceMax(maxRaw) : 0;
  let bottom = minRaw < 0 ? -niceMax(Math.abs(minRaw)) : 0;
  if (top === 0 && bottom === 0) top = 1000;
  const span = top - bottom;
  const ticks = [];
  for (let i = count; i >= 0; i--) ticks.push(bottom + (span / count) * i);
  return { top, bottom, span: span || 1, ticks };
}

function formatClock(timestamp) {
  if (!timestamp) return '';
  try {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return '';
  }
}

function useTheme(isLight) {
  return useMemo(() => ({
    isLight,
    pageText: isLight ? '#0f172a' : '#f8fafc',
    muted: isLight ? '#64748b' : '#94a3b8',
    subtle: isLight ? '#94a3b8' : '#64748b',
    cardBg: isLight ? '#ffffff' : '#1e293b',
    cardBorder: isLight ? '#e2e8f0' : '#334155',
    cardShadow: isLight ? '0 1px 2px rgba(15, 23, 42, 0.04)' : 'none',
    softBg: isLight ? '#f8fafc' : '#0f172a',
    softBgAlt: isLight ? '#f1f5f9' : '#162033',
    track: isLight ? '#e2e8f0' : '#334155',
    grid: isLight ? '#e2e8f0' : '#334155',
    axis: isLight ? '#64748b' : '#94a3b8',
    tooltipBg: isLight ? '#0f172a' : '#f8fafc',
    tooltipText: isLight ? '#f8fafc' : '#0f172a',
    tooltipMuted: isLight ? '#cbd5e1' : '#475569',
    danger: '#ef4444',
    dangerSoft: isLight ? '#fef2f2' : 'rgba(239,68,68,0.12)',
    success: '#10b981',
  }), [isLight]);
}

function normalizeItems(items) {
  const list = [];
  let undated = 0;
  for (const item of (items || [])) {
    const key = dateKeyOf(item);
    const amount = safeAmount(item);
    if (!key) { undated += 1; continue; }
    list.push({ ...item, __dateKey: key, __amount: amount });
  }
  list.sort((a, b) => (a.__dateKey < b.__dateKey ? -1 : a.__dateKey > b.__dateKey ? 1 : 0));
  return { list, undated };
}

function sum(items) {
  return round2(items.reduce((s, it) => s + (Number(it.__amount) || 0), 0));
}

/**
 * Every day of one calendar month (1..daysInMonth), always anchored on Day 1 and
 * ending on the month's real final day (28/29/30/31). Missing days are kept at 0
 * so the series has no gaps and its sum always equals the month total.
 */
export function buildMonthDailySeries(items, year, month1) {
  const daysInMonth = daysInMonthOf(year, month1);
  const totals = new Map();
  const counts = new Map();
  for (const it of items) {
    const p = parseYMD(it.__dateKey);
    if (!p || p.year !== year || p.month !== month1) continue;
    totals.set(it.__dateKey, round2((totals.get(it.__dateKey) || 0) + (Number(it.__amount) || 0)));
    counts.set(it.__dateKey, (counts.get(it.__dateKey) || 0) + 1);
  }
  const points = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const key = keyFromParts(year, month1, day);
    points.push({
      key,
      day,
      label: formatShortDate(key),
      value: totals.get(key) || 0,
      count: counts.get(key) || 0,
      longLabel: formatLongDate(key),
    });
  }
  return points;
}

/**
 * Split a month's daily points into 7-day panes anchored strictly at Day 1:
 * Pane 0 = Days 1–7, Pane 1 = Days 8–14, Pane 2 = Days 15–21, Pane 3 = Days 22–28,
 * and final pane clamped to 7 days so the chart geometry stays uniform.
 */
export function buildDailyWindows(points, size = 7) {
  if (!points.length) return [];
  const windows = [];
  for (let start = 0, i = 0; start < points.length; start += size, i++) {
    const windowStart = Math.min(start, Math.max(0, points.length - size));
    if (windows.length > 0 && windows[windows.length - 1].startIndex === windowStart) break;
    const slice = points.slice(windowStart, windowStart + size);
    const first = slice[0];
    const last = slice[slice.length - 1];
    windows.push({
      key: `d${i}`,
      startIndex: windowStart,
      rangeLabel: first && last ? `${first.label} – ${last.label}` : '',
      points: slice,
    });
  }
  return windows;
}

/**
 * Weekly buckets for one calendar month, anchored strictly from Day 1:
 * Days 1–7, 8–14, 15–21, 22–28, 29–end.
 */
export function buildMonthWeeklySeries(items, year, month1) {
  const daysInMonth = daysInMonthOf(year, month1);
  const buckets = [];
  for (let day = 1; day <= daysInMonth; day += 7) {
    const endDay = Math.min(day + 6, daysInMonth);
    const startKey = keyFromParts(year, month1, day);
    const endKey = keyFromParts(year, month1, endDay);
    buckets.push({
      key: startKey,
      startKey,
      endKey,
      startDay: day,
      endDay,
      label: formatShortDate(startKey),
      longLabel: `${formatShortDate(startKey)} – ${formatShortDate(endKey)}`,
      value: 0,
      count: 0,
    });
  }
  for (const it of items) {
    const p = parseYMD(it.__dateKey);
    if (!p || p.year !== year || p.month !== month1) continue;
    const bucket = buckets[Math.floor((p.day - 1) / 7)];
    if (bucket) {
      bucket.value = round2(bucket.value + (Number(it.__amount) || 0));
      bucket.count += 1;
    }
  }
  return buckets;
}

export function buildMonthlySeries(items, year) {
  const totals = Array.from({ length: 12 }, () => 0);
  const counts = Array.from({ length: 12 }, () => 0);
  for (const it of items) {
    const p = parseYMD(it.__dateKey);
    if (!p || p.year !== year) continue;
    totals[p.month - 1] = round2(totals[p.month - 1] + (Number(it.__amount) || 0));
    counts[p.month - 1] += 1;
  }
  return MONTHS_SHORT.map((label, idx) => ({
    key: `${year}-${pad2(idx + 1)}`,
    label,
    longLabel: `${label} ${year}`,
    month: idx + 1,
    monthIndex: idx,
    year,
    value: totals[idx],
    count: counts[idx],
  }));
}

export function buildBreakdown(items, getKey) {
  const map = new Map();
  const counts = new Map();
  let total = 0;
  for (const it of items) {
    const raw = getKey(it);
    const key = (raw && String(raw).trim()) ? String(raw).trim() : 'Unspecified';
    const amount = Number(it.__amount) || 0;
    map.set(key, round2((map.get(key) || 0) + amount));
    counts.set(key, (counts.get(key) || 0) + 1);
    total = round2(total + amount);
  }
  const entries = [...map.entries()]
    .map(([label, value]) => ({ label, value, count: counts.get(label) || 0 }))
    .sort((a, b) => b.value - a.value);
  return { entries, total };
}

export function buildTopItems(items, getLabel, getValue, limit = 6) {
  const map = new Map();
  for (const it of items) {
    const raw = getLabel(it);
    const label = (raw && String(raw).trim()) ? String(raw).trim() : 'Unnamed item';
    const normKey = label.toLowerCase();
    const value = Number(getValue(it)) || 0;
    const prev = map.get(normKey) || { label, value: 0, count: 0 };
    prev.value = round2(prev.value + value);
    prev.count += 1;
    map.set(normKey, prev);
  }
  return [...map.values()].sort((a, b) => b.value - a.value).slice(0, limit);
}

function monthLabel(year, month1) {
  const idx = Math.max(0, Math.min(11, (Number(month1) || 1) - 1));
  return `${MONTHS_SHORT[idx]} ${year}`;
}

export function KpiCard({ label, value, hint, theme, valueColor, cardStyle, compact = false }) {
  return (
    <View style={{
      flexGrow: 1,
      flexBasis: 0,
      minWidth: 0,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      padding: compact ? 12 : 16,
      gap: compact ? 6 : 8,
      shadowColor: '#000',
      shadowOpacity: 0.03,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 },
      ...(cardStyle || {})
    }}>
      <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '700', color: theme.muted, letterSpacing: 0.4, textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: compact ? 18 : 22, fontWeight: '800', color: valueColor || theme.pageText, fontVariant: ['tabular-nums'], letterSpacing: -0.3 }}>
        {value}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 11, color: theme.subtle }}>
        {hint}
      </Text>
    </View>
  );
}

// Words that must keep their capitals when cleaning underscored / uppercase labels.
const KEEP_ACRONYMS = new Set(['PETC', 'STC', 'KM100', 'VAT', 'BIR', 'OR', 'SI', 'SM', 'PH', 'POS', 'GCASH', 'ATM', 'IT', 'ID', 'KM', 'RG', 'BDO', 'BPI', 'LTO', 'MV']);

export function prettifyLabel(value) {
  if (value == null) return '';
  const cleaned = String(value).replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  return cleaned.split(' ').map((word) => {
    if (!word || word.length < 2) return word;
    const upper = word.toUpperCase();
    if (KEEP_ACRONYMS.has(upper)) return upper;
    const isAllCaps = word === upper && /[A-Z]/.test(word);
    if (!isAllCaps) return word;
    return word.charAt(0) + word.slice(1).toLowerCase();
  }).join(' ');
}

function toTitleCase(str) {
  const cleaned = String(str || '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  return cleaned.split(' ').map((word) => {
    const bare = word.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (bare && KEEP_ACRONYMS.has(bare) && word.toUpperCase() === word) {
      return word.toUpperCase();
    }
    return word.toLowerCase().replace(/\b([a-z0-9])/g, (_, ch) => ch.toUpperCase());
  }).join(' ');
}

function ChartCard({ title, infoTooltip, subtitle, right, children, theme, style }) {
  const [infoOpen, setInfoOpen] = useState(false);
  useEffect(() => {
    if (!infoOpen || typeof window === 'undefined') return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setInfoOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [infoOpen]);

  return (
    <View style={{
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      padding: 16,
      gap: 10,
      minWidth: 0,
      overflow: 'visible',
      shadowColor: '#000',
      shadowOpacity: 0.03,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 },
      ...(style || {})
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', position: 'relative', zIndex: 20 }}>
        <View style={{ flex: 1, minWidth: 160, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 14, fontWeight: '800', color: theme.pageText, letterSpacing: 0.1 }}>{title}</Text>
            {infoTooltip ? (
              <View
                style={{ position: 'relative' }}
                // @ts-ignore web hover
                onMouseEnter={() => setInfoOpen(true)}
                onMouseLeave={() => setInfoOpen(false)}
              >
                <TouchableOpacity
                  onPress={() => setInfoOpen(v => !v)}
                  onFocus={() => setInfoOpen(true)}
                  onBlur={() => setInfoOpen(false)}
                  accessibilityRole="button"
                  accessibilityLabel={`More info: ${infoTooltip}`}
                  accessibilityState={{ expanded: infoOpen }}
                  title={infoTooltip}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 9999,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: infoOpen ? theme.softBgAlt : 'transparent'
                  }}
                >
                  <Info size={13} color={infoOpen ? theme.pageText : theme.subtle} />
                </TouchableOpacity>
                {infoOpen ? (
                  <View
                    role="tooltip"
                    style={{
                      position: 'absolute',
                      top: 24,
                      left: 0,
                      width: 236,
                      backgroundColor: theme.tooltipBg,
                      borderRadius: 8,
                      paddingHorizontal: 10,
                      paddingVertical: 8,
                      borderWidth: 1,
                      borderColor: theme.isLight ? '#0f172a' : '#475569',
                      shadowColor: '#000',
                      shadowOpacity: 0.18,
                      shadowRadius: 10,
                      shadowOffset: { width: 0, height: 4 },
                      zIndex: 80
                    }}
                  >
                    <Text style={{ fontSize: 11, color: theme.tooltipText, lineHeight: 15 }}>{infoTooltip}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
          {subtitle ? <Text style={{ fontSize: 11, color: theme.muted }}>{subtitle}</Text> : null}
        </View>
        {right ? <View style={{ flexShrink: 0 }}>{right}</View> : null}
      </View>
      <View style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );
}

/**
 * Horizontal swipe & drag-to-pan pager shared by Daily Trend, Weekly Overview,
 * and Monthly Overview.
 *
 * Supports touch swipe, trackpad horizontal scroll, and desktop mouse drag
 * (using window-level mouseup/mousemove while dragging so releasing outside the
 * card never leaves drag stuck).
 */
function SwipePager({ pageKeys, activeKey, renderPage, onChangePage, onPanEnd, style }) {
  const [width, setWidth] = useState(0);
  const [grabbing, setGrabbing] = useState(false);
  const scrollRef = useRef(null);
  const scrollXRef = useRef(0);
  const lockUntilRef = useRef(0);
  const settleTimerRef = useRef(null);
  const dragRef = useRef(null);
  const touchRef = useRef(null);
  const snapStyleRef = useRef(null);
  const count = Math.max(pageKeys.length, 1);
  const activeIndex = Math.max(0, Math.min(count - 1, pageKeys.indexOf(activeKey)));

  const scrollTo = (x, animated = false) => {
    scrollXRef.current = x;
    scrollRef.current?.scrollTo({ x, y: 0, animated });
  };

  // Recentre synchronously (before paint) whenever the parent switches page.
  useLayoutEffect(() => {
    if (!width) return undefined;
    lockUntilRef.current = Date.now() + 360;
    scrollTo(activeIndex * width, false);
    const raf = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(() => scrollTo(activeIndex * width, false))
      : null;
    return () => {
      if (raf != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    };
  }, [width, activeIndex, activeKey]);

  useEffect(() => () => {
    clearTimeout(settleTimerRef.current);
    const node = scrollRef.current?.getScrollableNode?.();
    if (node && snapStyleRef.current != null) node.style.scrollSnapType = snapStyleRef.current;
  }, []);

  const settleAt = (x, velocityDx = 0) => {
    if (!width) return;
    let page;
    const deltaFromActive = x - activeIndex * width;
    if (Math.abs(velocityDx) > 36 || Math.abs(deltaFromActive) > width * 0.22) {
      if (deltaFromActive > 0) page = Math.min(count - 1, activeIndex + 1);
      else if (deltaFromActive < 0) page = Math.max(0, activeIndex - 1);
      else page = activeIndex;
    } else {
      page = Math.max(0, Math.min(count - 1, Math.round(x / width)));
    }
    if (page === activeIndex) {
      lockUntilRef.current = Date.now() + 300;
      scrollTo(page * width, true);
      return;
    }
    scrollTo(page * width, true);
    onChangePage?.(page);
  };

  const handleScroll = (event) => {
    const x = event?.nativeEvent?.contentOffset?.x || 0;
    scrollXRef.current = x;
    if (dragRef.current || Date.now() < lockUntilRef.current) return;
    clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => settleAt(x), 110);
  };

  const handleMouseDown = (event) => {
    if (event?.button !== undefined && event.button !== 0) return;
    if (count <= 1) return;
    clearTimeout(settleTimerRef.current);
    dragRef.current = {
      startX: event.clientX,
      lastX: event.clientX,
      startScroll: scrollXRef.current,
      moved: false,
    };
    setGrabbing(true);
    const node = scrollRef.current?.getScrollableNode?.();
    if (node) {
      if (snapStyleRef.current == null) snapStyleRef.current = node.style.scrollSnapType || '';
      node.style.scrollSnapType = 'none';
    }
  };

  useEffect(() => {
    if (!grabbing || typeof window === 'undefined') return undefined;
    const onMove = (event) => {
      const drag = dragRef.current;
      if (!drag || !width) return;
      const dx = event.clientX - drag.startX;
      drag.lastX = event.clientX;
      if (Math.abs(dx) > 4) drag.moved = true;
      const maxX = Math.max(0, (count - 1) * width);
      scrollTo(Math.max(0, Math.min(maxX, drag.startScroll - dx)), false);
    };
    const onUp = (event) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      setGrabbing(false);
      const node = scrollRef.current?.getScrollableNode?.();
      if (node && snapStyleRef.current != null) node.style.scrollSnapType = snapStyleRef.current;
      if (!drag.moved) return;
      onPanEnd?.();
      const endClientX = event?.clientX ?? drag.lastX ?? drag.startX;
      const dx = endClientX - drag.startX;
      const clampedX = Math.max(0, Math.min((count - 1) * width, drag.startScroll - dx));
      settleAt(clampedX, -dx * 0.25);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grabbing, width, count, activeIndex]);

  const handleTouchStart = (e) => {
    const t = e?.nativeEvent?.touches?.[0] || e?.touches?.[0];
    if (!t) return;
    touchRef.current = { startX: t.pageX ?? t.clientX ?? 0, moved: false };
  };

  const handleTouchMove = (e) => {
    const tr = touchRef.current;
    const t = e?.nativeEvent?.touches?.[0] || e?.touches?.[0];
    if (!tr || !t) return;
    const x = t.pageX ?? t.clientX ?? 0;
    if (Math.abs(x - tr.startX) > 8) tr.moved = true;
  };

  const handleTouchEnd = () => {
    const tr = touchRef.current;
    touchRef.current = null;
    if (tr?.moved) onPanEnd?.();
  };

  return (
    <View
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={[
        { width: '100%', minWidth: 0, overflow: 'hidden', position: 'relative' },
        { userSelect: 'none', cursor: count > 1 ? (grabbing ? 'grabbing' : 'grab') : 'default', touchAction: 'pan-x pan-y' },
        style,
      ]}
    >
      {width > 0 ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={{ width: '100%' }}
        >
          {pageKeys.map((key, index) => (
            <View key={key} style={{ width }}>
              {renderPage(index)}
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={{ width: '100%' }}>{renderPage(activeIndex)}</View>
      )}
    </View>
  );
}

function EmptyChart({ theme, message }) {
  return (
    <View style={{ minHeight: 180, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: theme.softBg, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, borderStyle: 'dashed' }}>
      <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'center' }}>{message || 'No data recorded for this period yet.'}</Text>
    </View>
  );
}

function TooltipBubble({ tooltip, theme, formatValue }) {
  if (!tooltip) return null;
  const align = tooltip.xPct > 72 ? 'right' : tooltip.xPct < 28 ? 'left' : 'center';
  const left = align === 'left' ? 0 : align === 'right' ? undefined : `${tooltip.xPct}%`;
  const right = align === 'right' ? 0 : undefined;
  const transform = align === 'center' ? [{ translateX: -80 }] : undefined;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left, right, transform, width: 160, zIndex: 20 }}>
      <View style={{ backgroundColor: theme.tooltipBg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: theme.isLight ? '#0f172a' : '#475569', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }}>
        <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: theme.tooltipMuted, marginBottom: 2 }}>{tooltip.label}</Text>
        <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: theme.tooltipText, fontVariant: ['tabular-nums'] }}>{formatValue(tooltip.value)}</Text>
      </View>
    </View>
  );
}

function hexToRgba(hex, alpha) {
  const clean = String(hex || '#10b981').replace('#', '');
  if (clean.length !== 6) return `rgba(16, 185, 129, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function SmoothAreaChart({ points, theme, accent, onSelect, selectedKey, formatValue }) {
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const pointsRef = useRef(points);
  pointsRef.current = points;
  const accentRef = useRef(accent);
  accentRef.current = accent;

  const labelEvery = points.length > 14 ? Math.ceil(points.length / 8) : points.length > 8 ? 2 : 1;
  const selectedIndex = useMemo(() => points.findIndex(p => p.key === selectedKey), [points, selectedKey]);
  const peakIndex = useMemo(() => {
    let bestIdx = -1;
    let bestVal = 0;
    points.forEach((p, i) => {
      const v = Number(p.value) || 0;
      if (v > bestVal) { bestVal = v; bestIdx = i; }
    });
    return bestIdx;
  }, [points]);

  const crosshairPlugin = useMemo(() => ({
    id: 'kmCrosshairGlow',
    beforeDatasetsDraw(chart) {
      const active = chart.tooltip?.getActiveElements?.() || [];
      if (!active.length) return;
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const x = active[0].element?.x;
      if (!Number.isFinite(x)) return;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = hexToRgba(accentRef.current.accent, 0.45);
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();
      ctx.restore();
    },
    beforeDatasetDraw(chart, args) {
      if (args.index !== 0) return;
      const { ctx } = chart;
      ctx.save();
      ctx.shadowColor = hexToRgba(accentRef.current.accent, 0.28);
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
    },
    afterDatasetDraw(chart, args) {
      if (args.index !== 0) return;
      const { ctx, chartArea } = chart;
      ctx.restore();

      const pts = pointsRef.current;
      if (pts.length > 0 && pts.length <= 10) {
        const meta = chart.getDatasetMeta(0);
        if (!meta?.data) return;
        ctx.save();
        ctx.font = '700 9.5px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        meta.data.forEach((ptEl, idx) => {
          const v = Number(pts[idx]?.value) || 0;
          if (v <= 0) return;
          ctx.fillStyle = accentRef.current.accentDark;
          ctx.fillText(formatCompactMoney(v), ptEl.x, Math.max(chartArea.top + 10, ptEl.y - 10));
        });
        ctx.restore();
      }
    },
  }), []);

  const data = useMemo(() => ({
    labels: points.map(p => p.label),
    datasets: [
      {
        label: accent.label,
        data: points.map(p => Number(p.value) || 0),
        borderColor: accent.accent,
        borderWidth: 3,
        tension: 0.38,
        fill: true,
        backgroundColor: (context) => {
          const { chart } = context;
          const { ctx, chartArea } = chart;
          if (!chartArea) return accent.gradientTop;
          const grad = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          grad.addColorStop(0, hexToRgba(accent.accent, 0.34));
          grad.addColorStop(0.55, hexToRgba(accent.accent, 0.11));
          grad.addColorStop(1, hexToRgba(accent.accent, 0.0));
          return grad;
        },
        pointRadius: points.map((p, i) => {
          if (i === selectedIndex) return 6;
          if (i === peakIndex) return 5;
          return (Number(p.value) || 0) > 0 ? 3.5 : 2;
        }),
        pointHoverRadius: 7,
        pointBorderWidth: points.map((_, i) => (i === selectedIndex || i === peakIndex ? 2.5 : 1.5)),
        pointBorderColor: points.map((_, i) => (i === selectedIndex || i === peakIndex ? accent.accentDark : theme.cardBg)),
        pointBackgroundColor: points.map((_, i) => (i === selectedIndex || i === peakIndex ? '#ffffff' : accent.accent)),
      },
    ],
  }), [points, selectedIndex, peakIndex, accent, theme.cardBg]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 520, easing: 'easeOutQuart' },
    interaction: { mode: 'index', intersect: false },
    onClick: (_event, elements) => {
      if (!elements || !elements.length) return;
      const idx = elements[0].index;
      const pt = pointsRef.current[idx];
      if (pt && onSelectRef.current) onSelectRef.current(pt);
    },
    onHover: (event, elements) => {
      const target = event?.native?.target;
      if (target) target.style.cursor = elements?.length ? 'pointer' : 'default';
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.tooltipSub || '#cbd5e1',
        bodyColor: theme.tooltipText || '#ffffff',
        padding: 11,
        cornerRadius: 10,
        displayColors: false,
        titleFont: { size: 11, weight: '600' },
        bodyFont: { size: 13.5, weight: '800' },
        callbacks: {
          title: (items) => {
            const idx = items?.[0]?.dataIndex ?? -1;
            const pt = pointsRef.current[idx];
            return pt ? (pt.longLabel || pt.label) : '';
          },
          label: (ctx) => formatValue(ctx.parsed?.y ?? 0),
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: theme.axis,
          font: { size: 10, weight: '500' },
          maxRotation: 0,
          autoSkip: false,
          callback: (_val, index) => {
            if (index === 0 || index === pointsRef.current.length - 1 || index % labelEvery === 0) {
              return pointsRef.current[index]?.label ?? '';
            }
            return '';
          },
        },
      },
      y: {
        beginAtZero: true,
        grace: '16%',
        border: { display: false, dash: [4, 4] },
        grid: {
          color: theme.grid,
        },
        ticks: {
          color: theme.axis,
          font: { size: 10 },
          maxTicksLimit: 5,
          callback: (value) => formatCompactMoney(Number(value) || 0),
        },
      },
    },
  }), [theme, labelEvery, formatValue]);

  if (!points.length) return <EmptyChart theme={theme} message="No daily data available." />;

  return (
    <View style={{ width: '100%' }}>
      <ChartJsCanvas
        type="line"
        data={data}
        options={options}
        plugins={[crosshairPlugin]}
        height={230}
        accessibilityLabel={`${accent.label} daily trend chart`}
      />
    </View>
  );
}

function BarChart({ points, theme, accent, selectedKey, onSelect, formatValue, labelStep = 1 }) {
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const pointsRef = useRef(points);
  pointsRef.current = points;
  const accentRef = useRef(accent);
  accentRef.current = accent;

  const hasNegative = useMemo(() => points.some(p => (Number(p.value) || 0) < 0), [points]);
  const selectedIndex = useMemo(() => points.findIndex(p => p.key === selectedKey), [points, selectedKey]);
  const { avgPositive, positiveCount, peakIndex } = useMemo(() => {
    let sumPos = 0;
    let countPos = 0;
    let bestIdx = -1;
    let bestVal = 0;
    points.forEach((p, i) => {
      const v = Number(p.value) || 0;
      if (v > 0) {
        sumPos += v;
        countPos += 1;
        if (v > bestVal) { bestVal = v; bestIdx = i; }
      }
    });
    return {
      avgPositive: countPos > 0 ? sumPos / countPos : 0,
      positiveCount: countPos,
      peakIndex: bestIdx,
    };
  }, [points]);
  const avgRef = useRef(avgPositive);
  avgRef.current = avgPositive;
  const posCountRef = useRef(positiveCount);
  posCountRef.current = positiveCount;
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const barExtrasPlugin = useMemo(() => ({
    id: 'kmBarEnhancements',
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea } = chart;
      const meta = chart.getDatasetMeta(0);
      if (!chartArea || !meta?.data?.length) return;
      const trackColor = themeRef.current.isLight ? 'rgba(241, 245, 249, 0.9)' : 'rgba(30, 41, 59, 0.65)';
      ctx.save();
      ctx.fillStyle = trackColor;
      meta.data.forEach((barEl) => {
        const w = Math.max(barEl.width || 14, 10);
        const x = barEl.x - w / 2;
        const y = chartArea.top;
        const h = chartArea.bottom - chartArea.top;
        const r = Math.min(7, w / 2);
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
      });
      ctx.restore();
    },
    afterDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales?.y) return;

      // Dashed average line only when 2+ bars have active positive data
      const avg = avgRef.current;
      if (avg > 0 && posCountRef.current >= 2) {
        const y = scales.y.getPixelForValue(avg);
        if (y >= chartArea.top && y <= chartArea.bottom) {
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.15;
          ctx.strokeStyle = hexToRgba(accentRef.current.accentDark, 0.48);
          ctx.moveTo(chartArea.left, y);
          ctx.lineTo(chartArea.right, y);
          ctx.stroke();

          ctx.setLineDash([]);
          const label = `AVG ${formatCompactMoney(avg)}`;
          ctx.font = '700 9px system-ui, -apple-system, sans-serif';
          const tw = ctx.measureText(label).width + 10;
          const bx = chartArea.right - tw - 2;
          const by = Math.max(chartArea.top + 2, y - 16);
          ctx.fillStyle = themeRef.current.isLight ? '#ffffff' : '#0f172a';
          ctx.beginPath();
          ctx.roundRect(bx, by, tw, 14, 4);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(accentRef.current.accentDark, 0.35);
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = accentRef.current.accentDark;
          ctx.textAlign = 'center';
          ctx.fillText(label, bx + tw / 2, by + 10);
          ctx.restore();
        }
      }

      // Compact value labels above bars on Weekly Overview (<= 6 bars) or sparse Monthly (<= 3 active bars)
      const pts = pointsRef.current;
      if (pts.length > 0 && (pts.length <= 6 || posCountRef.current <= 3)) {
        const meta = chart.getDatasetMeta(0);
        if (!meta?.data) return;
        ctx.save();
        ctx.font = '700 9.5px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        meta.data.forEach((barEl, idx) => {
          const v = Number(pts[idx]?.value) || 0;
          if (v <= 0) return;
          ctx.fillStyle = accentRef.current.accentDark;
          ctx.fillText(formatCompactMoney(v), barEl.x, Math.max(chartArea.top + 10, barEl.y - 6));
        });
        ctx.restore();
      }
    },
  }), []);

  const data = useMemo(() => ({
    labels: points.map(p => p.label),
    datasets: [
      {
        label: accent.label,
        data: points.map(p => Number(p.value) || 0),
        backgroundColor: (context) => {
          const idx = context.dataIndex;
          const pt = points[idx];
          const val = Number(pt?.value) || 0;
          const { ctx, chartArea } = context.chart;
          const isPrimary = idx === selectedIndex || (selectedIndex === -1 && idx === peakIndex);

          if (!chartArea) {
            return isPrimary ? accent.accent : hexToRgba(accent.accent, 0.55);
          }

          const grad = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          if (isPrimary) {
            grad.addColorStop(0, accent.accentDark);
            grad.addColorStop(0.55, accent.accent);
            grad.addColorStop(1, hexToRgba(accent.accent, 0.78));
            return grad;
          }
          if (hasNegative) {
            const c = val >= 0 ? '#10b981' : '#ef4444';
            grad.addColorStop(0, hexToRgba(c, 0.90));
            grad.addColorStop(1, hexToRgba(c, 0.55));
            return grad;
          }
          if (val > 0) {
            grad.addColorStop(0, hexToRgba(accent.accent, 0.78));
            grad.addColorStop(1, hexToRgba(accent.accent, 0.42));
            return grad;
          }
          return 'transparent';
        },
        hoverBackgroundColor: accent.accentDark,
        borderColor: points.map((p, i) => {
          const isPrimary = i === selectedIndex || (selectedIndex === -1 && i === peakIndex);
          return isPrimary ? accent.accentDark : (Number(p.value) > 0 ? hexToRgba(accent.accent, 0.65) : 'transparent');
        }),
        borderWidth: points.map((p, i) => {
          const isPrimary = i === selectedIndex || (selectedIndex === -1 && i === peakIndex);
          return isPrimary ? 1.5 : (Number(p.value) > 0 ? 1 : 0);
        }),
        borderRadius: 7,
        borderSkipped: false,
        minBarLength: 4,
        maxBarThickness: points.length <= 6 ? 34 : 22,
      },
    ],
  }), [points, selectedIndex, peakIndex, hasNegative, accent]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 480, easing: 'easeOutQuart' },
    interaction: { mode: 'index', intersect: false },
    onClick: (_event, elements) => {
      if (!elements || !elements.length) return;
      const idx = elements[0].index;
      const pt = pointsRef.current[idx];
      if (pt && onSelectRef.current) onSelectRef.current(pt);
    },
    onHover: (event, elements) => {
      const target = event?.native?.target;
      if (target) target.style.cursor = elements?.length ? 'pointer' : 'default';
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.tooltipSub || '#cbd5e1',
        bodyColor: theme.tooltipText || '#ffffff',
        padding: 11,
        cornerRadius: 10,
        displayColors: false,
        titleFont: { size: 11, weight: '600' },
        bodyFont: { size: 13.5, weight: '800' },
        callbacks: {
          title: (items) => {
            const idx = items?.[0]?.dataIndex ?? -1;
            const pt = pointsRef.current[idx];
            return pt ? (pt.longLabel || pt.label) : '';
          },
          label: (ctx) => formatValue(ctx.parsed?.y ?? 0),
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: (ctx) => (ctx.index === selectedIndex ? accent.accentDark : theme.axis),
          font: (ctx) => ({ size: 10, weight: ctx.index === selectedIndex ? '800' : '500' }),
          maxRotation: 0,
          autoSkip: false,
          callback: (_val, index) => {
            if (((pointsRef.current.length - 1 - index) % labelStep) === 0) {
              return pointsRef.current[index]?.label ?? '';
            }
            return '';
          },
        },
      },
      y: {
        beginAtZero: true,
        grace: '16%',
        border: { display: false, dash: [4, 4] },
        grid: {
          color: theme.grid,
        },
        ticks: {
          color: theme.axis,
          font: { size: 10 },
          maxTicksLimit: 5,
          callback: (value) => formatCompactMoney(Number(value) || 0),
        },
      },
    },
  }), [theme, accent.accentDark, selectedIndex, labelStep, formatValue]);

  return (
    <View style={{ width: '100%' }}>
      <ChartJsCanvas
        type="bar"
        data={data}
        options={options}
        plugins={[barExtrasPlugin]}
        height={230}
        accessibilityLabel={`${accent.label} bar chart`}
      />
    </View>
  );
}

// Cohesive Emerald/Slate source palettes: the leading source uses the primary
// accent (Emerald for sales/income), followed by cool Slate & Teal steps so
// badges in Recorded Entries and slices in the Donut always match cleanly.
export const SOURCE_PALETTES = {
  sales: ['#10b981', '#475569', '#0d9488', '#64748b', '#059669'],
  income: ['#10b981', '#475569', '#0d9488', '#64748b', '#059669'],
  expenses: ['#ef4444', '#475569', '#f97316', '#64748b', '#dc2626'],
  consumables: ['#3b82f6', '#475569', '#0d9488', '#64748b', '#2563eb'],
};
const OTHER_SLICE_COLOR = '#94a3b8';
// Small sources still get a readable wedge, and every slice keeps a crisp gap.
const MIN_SLICE_DEG = 7;
const SLICE_GAP_DEG = 2.6;

const BAR_FILLS = {
  sales: { lead: 'rgba(16, 185, 129, 0.16)', rest: 'rgba(16, 185, 129, 0.08)', leadBorder: 'rgba(16, 185, 129, 0.28)' },
  income: { lead: 'rgba(16, 185, 129, 0.16)', rest: 'rgba(16, 185, 129, 0.08)', leadBorder: 'rgba(16, 185, 129, 0.28)' },
  expenses: { lead: 'rgba(239, 68, 68, 0.15)', rest: 'rgba(239, 68, 68, 0.08)', leadBorder: 'rgba(239, 68, 68, 0.26)' },
  consumables: { lead: 'rgba(59, 130, 246, 0.15)', rest: 'rgba(59, 130, 246, 0.08)', leadBorder: 'rgba(59, 130, 246, 0.26)' },
};

function polarPoint(cx, cy, radius, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function arcPath(cx, cy, radius, startDeg, endDeg) {
  const clampedSweep = Math.min(359.8, Math.max(0.1, endDeg - startDeg));
  const actualEnd = startDeg + clampedSweep;
  const start = polarPoint(cx, cy, radius, startDeg);
  const end = polarPoint(cx, cy, radius, actualEnd);
  const large = clampedSweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Donut slices for the Sales by Source card. Top 5 sources keep distinct
 * Emerald/Slate colours and remaining sources fold into a muted Slate "Other" slice.
 */
function buildDonutSlices(entries, colors) {
  const display = entries.slice(0, 5).map((entry, idx) => ({
    ...entry,
    color: entry.color || colors[idx % colors.length] || OTHER_SLICE_COLOR
  }));
  const otherEntries = entries.slice(5);
  const otherValue = round2(otherEntries.reduce((s, e) => s + (Number(e.value) || 0), 0));
  const otherCount = otherEntries.reduce((s, e) => s + (Number(e.count) || 0), 0);
  if (otherValue > 0) display.push({ label: 'Other', value: otherValue, count: otherCount, color: OTHER_SLICE_COLOR });
  const sliceTotal = round2(display.reduce((s, e) => s + Math.max(0, Number(e.value) || 0), 0));
  const boosted = display.map(e => (sliceTotal > 0 ? Math.max((Math.max(0, e.value) / sliceTotal) * 360, MIN_SLICE_DEG) : 0));
  const boostedSum = boosted.reduce((s, v) => s + v, 0);
  let cursor = 0;
  return {
    sliceTotal,
    slices: display.map((entry, idx) => {
      const sweep = boostedSum > 0 ? (boosted[idx] / boostedSum) * 360 : 0;
      const slice = {
        ...entry,
        pct: sliceTotal > 0 ? ((Math.max(0, entry.value) / sliceTotal) * 100) : 0,
        start: cursor,
        end: cursor + sweep,
        index: idx
      };
      cursor += sweep;
      return slice;
    })
  };
}

function CardEmptyState({ theme, title, hint, Icon }) {
  return (
    <View style={{ flex: 1, minHeight: 200, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 28, paddingHorizontal: 16 }}>
      <View style={{ width: 44, height: 44, borderRadius: 9999, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}>
        {Icon ? <Icon size={18} color={theme.subtle} /> : null}
      </View>
      <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted, textAlign: 'center' }}>{title}</Text>
      {hint ? <Text style={{ fontSize: 11, color: theme.subtle, textAlign: 'center' }}>{hint}</Text> : null}
    </View>
  );
}

function DonutBreakdown({ entries, total, theme, accent, formatValue, monthLabelText, isMobile, emptyNoun }) {
  const [hover, setHover] = useState(null);
  const colors = SOURCE_PALETTES[accent.key] || SOURCE_PALETTES.sales;
  const { slices, sliceTotal } = useMemo(
    () => buildDonutSlices((entries || []).filter(e => (Number(e.value) || 0) > 0), colors),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries, accent.key]
  );
  const safeTotal = sliceTotal > 0 ? sliceTotal : 0;

  if (!slices.length || safeTotal <= 0 || !(total > 0)) {
    return (
      <CardEmptyState
        theme={theme}
        Icon={PieChart}
        title={`No ${emptyNoun || 'records'} recorded for ${monthLabelText}`}
        hint="Pick another month to see its breakdown."
      />
    );
  }

  // Refined Chart.js doughnut ring with soft shadow, inner track, and center KPI overlay
  const size = 156;
  const active = hover != null ? slices[hover] : null;
  const singleSlice = slices.length === 1;

  const donutShadowPlugin = useMemo(() => ({
    id: 'kmDonutShadow',
    beforeDatasetDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
    },
    afterDatasetDraw(chart) {
      chart.ctx.restore();
    },
  }), []);

  const donutData = useMemo(() => ({
    labels: slices.map(s => prettifyLabel(s.label) || 'Unspecified'),
    datasets: [
      {
        data: slices.map(s => Math.max(0, Number(s.value) || 0)),
        backgroundColor: slices.map((s) => {
          if (hover == null || hover === s.index) return s.color;
          return hexToRgba(s.color, 0.35);
        }),
        hoverBackgroundColor: slices.map(s => s.color),
        borderWidth: 0,
        hoverOffset: 7,
        spacing: singleSlice ? 0 : 4,
        borderRadius: singleSlice ? 0 : 6,
      },
    ],
  }), [slices, hover, singleSlice]);

  const donutOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 550, easing: 'easeOutQuart' },
    layout: { padding: 6 },
    cutout: '75%',
    onHover: (event, elements) => {
      const target = event?.native?.target;
      if (target) target.style.cursor = elements?.length ? 'pointer' : 'default';
      if (elements && elements.length > 0) {
        const idx = elements[0].index;
        setHover(prev => (prev === idx ? prev : idx));
      } else {
        setHover(prev => (prev !== null ? null : prev));
      }
    },
    onClick: (_event, elements) => {
      if (!elements || !elements.length) return;
      const idx = elements[0].index;
      setHover(prev => (prev === idx ? null : idx));
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
  }), []);

  return (
    <View style={{ flex: 1, flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: isMobile ? 16 : 22, paddingVertical: 4 }}>
      <View style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <ChartJsCanvas
          type="doughnut"
          data={donutData}
          options={donutOptions}
          plugins={[donutShadowPlugin]}
          updateMode="none"
          width={size}
          height={size}
          accessibilityLabel={`${accent.label} breakdown doughnut chart`}
        />
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 }}>
          {active ? (
            <>
              <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], letterSpacing: -0.3 }}>
                {`${active.pct.toFixed(1)}%`}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: theme.muted, marginTop: 2, maxWidth: size - 44, textAlign: 'center' }}>
                {prettifyLabel(active.label)}
              </Text>
            </>
          ) : (
            <>
              <Text numberOfLines={1} style={{ fontSize: 17, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], letterSpacing: -0.4 }}>
                {formatCompactMoney(total)}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: theme.subtle, marginTop: 2, letterSpacing: 0.2 }}>
                {accent.label}
              </Text>
            </>
          )}
        </View>
      </View>

      <View style={{ flex: 1, minWidth: 0, width: isMobile ? '100%' : undefined, gap: 6 }}>
        {slices.map((slice, idx) => {
          const isActive = hover === slice.index;
          const displayLabel = prettifyLabel(slice.label) || 'Unspecified';
          return (
            <TouchableOpacity
              key={`legend-${slice.label}-${slice.index}`}
              activeOpacity={0.85}
              onPress={() => setHover(hover === slice.index ? null : slice.index)}
              // @ts-ignore web hover
              onMouseEnter={() => setHover(slice.index)}
              onMouseLeave={() => setHover(null)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                paddingVertical: 7,
                paddingHorizontal: 10,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: isActive ? theme.cardBorder : (idx === 0 && hover == null ? (theme.isLight ? '#f1f5f9' : 'rgba(148,163,184,0.12)') : 'transparent'),
                backgroundColor: isActive ? theme.softBg : (idx === 0 && hover == null ? (theme.isLight ? '#f8fafc' : 'rgba(15,23,42,0.35)') : 'transparent'),
                transition: 'background-color 120ms ease, border-color 120ms ease'
              }}
              accessibilityRole="button"
              accessibilityLabel={`${displayLabel}: ${formatValue(slice.value)} (${slice.pct.toFixed(1)} percent)`}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                <View style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: slice.color, flexShrink: 0 }} />
                <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 12, fontWeight: isActive ? '700' : '600', color: theme.pageText }}>
                  {displayLabel}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <View style={{ minWidth: 46, alignItems: 'center', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9999, backgroundColor: theme.softBgAlt }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted, fontVariant: ['tabular-nums'] }}>
                    {`${slice.pct.toFixed(1)}%`}
                  </Text>
                </View>
                <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], minWidth: 86, textAlign: 'right' }}>
                  {formatValue(slice.value)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function RankedBarChart({ items, theme, accent, formatValue, sortMode = 'revenue', showUnits = false, monthLabelText, emptyNoun }) {
  const [hover, setHover] = useState(null);
  const fills = BAR_FILLS[accent.key] || BAR_FILLS.sales;
  const hasAnyCount = Array.isArray(items) && items.some(i => Number(i.count) > 0);
  const withUnits = showUnits && hasAnyCount;
  const metricOf = (item) => (withUnits && sortMode === 'units' ? (Number(item.count) || 0) : (Number(item.value) || 0));
  const sorted = useMemo(
    () => [...(items || [])].filter(i => (Number(i.value) || 0) > 0).sort((a, b) => metricOf(b) - metricOf(a)).slice(0, 5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, sortMode, withUnits]
  );
  const totalValue = (items || []).reduce((s, i) => s + Math.max(0, Number(i.value) || 0), 0);
  const maxMetric = Math.max(...sorted.map(metricOf), 1);
  const active = hover != null ? sorted[hover] : null;

  if (!sorted.length) {
    return (
      <CardEmptyState
        theme={theme}
        Icon={PackageSearch}
        title={`No ${emptyNoun || 'items'} recorded for ${monthLabelText}`}
        hint="Pick another month to see its ranking."
      />
    );
  }

  const activeQty = active ? Number(active.count) || 0 : 0;
  const activeShare = active && totalValue > 0 ? (Math.max(0, Number(active.value) || 0) / totalValue) * 100 : 0;

  return (
    <View style={{ flex: 1, gap: 7, paddingTop: 2, position: 'relative' }}>
      {sorted.map((item, idx) => {
        const metric = metricOf(item);
        const pct = Math.max(5, Math.min(100, (metric / maxMetric) * 100));
        const isActive = hover === idx;
        const qty = Number(item.count) || 0;
        const fillBg = idx === 0 ? fills.lead : fills.rest;
        const displayName = toTitleCase(item.label) || 'Unnamed Item';
        return (
          <View
            key={`${item.label}-${idx}`}
            // @ts-ignore web hover
            onMouseEnter={() => setHover(idx)}
            onMouseLeave={() => setHover(null)}
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 9,
              borderWidth: 1,
              borderColor: isActive ? (idx === 0 ? fills.leadBorder : theme.cardBorder) : (theme.isLight ? '#f1f5f9' : 'rgba(51,65,85,0.5)'),
              backgroundColor: theme.softBg,
              paddingHorizontal: 11,
              paddingVertical: 9,
              transition: 'border-color 140ms ease, background-color 140ms ease'
            }}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                width: `${pct}%`,
                backgroundColor: fillBg,
                borderTopLeftRadius: 8,
                borderBottomLeftRadius: 8,
                borderTopRightRadius: pct > 97 ? 8 : 4,
                borderBottomRightRadius: pct > 97 ? 8 : 4,
                transition: 'width 260ms ease'
              }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, position: 'relative', zIndex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: idx === 0 ? accent.accentDark : theme.subtle, fontVariant: ['tabular-nums'], minWidth: 20 }}>
                {`#${idx + 1}`}
              </Text>
              <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 12.5, fontWeight: idx === 0 ? '700' : '600', color: theme.pageText }}>
                {displayName}
              </Text>
              {qty > 0 ? (
                <View style={{
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 9999,
                  backgroundColor: theme.isLight ? '#f1f5f9' : '#1e293b',
                  borderWidth: 1,
                  borderColor: theme.isLight ? '#e2e8f0' : '#334155',
                  flexShrink: 0,
                }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted, fontVariant: ['tabular-nums'] }}>
                    {withUnits ? `${qty} ${qty === 1 ? 'unit' : 'units'}` : `${qty}x`}
                  </Text>
                </View>
              ) : null}
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], minWidth: 82, textAlign: 'right' }}>
                {withUnits && sortMode === 'units' ? `${qty.toLocaleString()} ${qty === 1 ? 'unit' : 'units'}` : formatValue(item.value)}
              </Text>
            </View>
          </View>
        );
      })}

      {active ? (
        <View style={{ marginTop: 4, backgroundColor: theme.tooltipBg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: theme.isLight ? '#0f172a' : '#475569', alignSelf: 'flex-start', maxWidth: '100%' }}>
          <Text numberOfLines={1} style={{ fontSize: 10.5, color: theme.tooltipText, fontVariant: ['tabular-nums'] }}>
            {`${toTitleCase(active.label)} • ${formatValue(active.value)}${activeQty > 0 ? ` • ${activeQty}x (${formatValue(active.value / activeQty)} avg)` : ''} • ${activeShare.toFixed(1)}%`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function AnalyticsDashboard({
  variant = 'sales',
  items = [],
  isLight = true,
  isMobile = false,
  scopeLabel = '',
  palette = null,
  onViewItem,
  onDeleteItem,
  isAdmin = false,
  hideBreakdown = false,
  hideRanked = false,
  hideRecorded = false,
  breakdownLabel,
  rankedLabel,
  rankedValueLabel,
  // Enables the Revenue | Units toggle when ranked rows carry real quantities.
  rankedUnits = false,
  getBreakdownKey,
  getRankedLabel,
  getRankedValue,
  renderRecordedEntries,
  kpiOverrides = null,
  // Optional row-3 overrides so callers can feed richer groupings than the raw rows:
  // either a value or a function receiving the selected month's items.
  breakdownOverride,
  rankedItemsOverride,
  // Unified header controls (Refresh lives here so callers don't render a duplicate header).
  headerNote,
  onRefresh,
  onPeriodChange,
  onVisibleItemsChange,
  isSyncing = false,
  lastSyncedAt = null,
}) {
  const accent = ANALYTICS_VARIANTS[variant] || ANALYTICS_VARIANTS.sales;
  const theme = useTheme(isLight);
  const { width: winWidth } = useWindowDimensions();
  const isPhone = winWidth < 600;
  const isNarrowPhone = winWidth < 380;
  const isTablet = winWidth >= 600 && winWidth < 960;
  const kpiCardStyle = isNarrowPhone
    ? { flexBasis: '100%', minWidth: '100%', flexGrow: 0 }
    : (isPhone || isTablet)
      ? { flexBasis: '47%', minWidth: 140, flexGrow: 1 }
      : { flexBasis: 0, minWidth: 0, flexGrow: 1 };

  const [drill, setDrill] = useState(null); // { type: 'day'|'week'|'month', key, label }
  const [rankedSort, setRankedSort] = useState('revenue'); // 'revenue' | 'units'

  const { list: normalized, undated } = useMemo(() => normalizeItems(items), [items]);
  const todayK = useLiveTodayKey();
  const todayParts = parseYMD(todayK);

  // Single shared date state across all KPIs, charts, and RecordedEntriesSection:
  // selectedYear (YYYY) and selectedMonth (1..12, 1-based calendar month).
  const [selectedYear, setSelectedYear] = useState(() => todayParts.year);
  const [selectedMonth, setSelectedMonth] = useState(() => todayParts.month);

  useEffect(() => {
    const tp = parseYMD(todayK);
    setSelectedYear(tp.year);
    setSelectedMonth(tp.month);
    // Clear any day/week/month drill so a branch or variant switch never shows stale entries.
    setDrill(null);
  }, [variant, scopeLabel, todayK]);

  const setSharedYearMonth = (year, month1) => {
    const d = new Date(year, month1 - 1, 1);
    setSelectedYear(d.getFullYear());
    setSelectedMonth(d.getMonth() + 1);
    setDrill(null);
  };

  const shiftMonth = (delta) => {
    const d = new Date(selectedYear, (selectedMonth - 1) + delta, 1);
    setSelectedYear(d.getFullYear());
    setSelectedMonth(d.getMonth() + 1);
    setDrill(null);
  };

  const shiftYear = (delta) => {
    setSelectedYear(prev => prev + delta);
    setDrill(null);
  };

  const selectedYearItems = useMemo(() => normalized.filter(it => {
    const p = parseYMD(it.__dateKey);
    return p && p.year === selectedYear;
  }), [normalized, selectedYear]);

  const selectedMonthKey = `${selectedYear}-${pad2(selectedMonth)}`;
  const monthLabelText = monthLabel(selectedYear, selectedMonth);

  // Single filtered dataset for selectedYear + selectedMonth:
  // sum(dailyPoints) === sum(weeklyBuckets) === monthlySeries[selectedMonth-1]
  // === breakdown.total === sum(recordedEntries) === monthTotal.
  const selectedMonthItems = useMemo(() => selectedYearItems.filter(it => {
    const p = parseYMD(it.__dateKey);
    return p && p.month === selectedMonth;
  }), [selectedYearItems, selectedMonth]);

  const isViewingCurrentYear = Boolean(todayParts && selectedYear === todayParts.year);

  const dailyPoints = useMemo(
    () => buildMonthDailySeries(selectedMonthItems, selectedYear, selectedMonth),
    [selectedMonthItems, selectedYear, selectedMonth]
  );
  const dailyWindows = useMemo(() => buildDailyWindows(dailyPoints, 7), [dailyPoints]);
  const dailyPageKeys = useMemo(() => dailyWindows.map((w) => w.key), [dailyWindows]);

  // Strict Requirement 3: Anchor Daily Trend to Day 1 of the selected month (page 0 = Days 1–7).
  const [dailyPage, setDailyPage] = useState(0);
  const panGuardRef = useRef(0);

  useEffect(() => {
    setDailyPage(0);
  }, [selectedYear, selectedMonth]);

  const dailyActiveIndex = Math.max(0, Math.min(dailyPage, Math.max(dailyPageKeys.length - 1, 0)));
  const activeDailyWindow = dailyWindows[dailyActiveIndex];
  const moveDailyPage = (delta) => {
    setDailyPage(Math.max(0, Math.min(Math.max(dailyPageKeys.length - 1, 0), dailyActiveIndex + delta)));
  };

  const markPan = () => { panGuardRef.current = Date.now(); };

  // Three swipeable pages for Weekly Overview: previous month, selected month, next month.
  const weekPages = useMemo(() => (
    [-1, 0, 1].map((offset) => {
      const d = new Date(selectedYear, (selectedMonth - 1) + offset, 1);
      const y = d.getFullYear();
      const m1 = d.getMonth() + 1;
      return { key: `${y}-${pad2(m1)}`, year: y, month: m1, points: buildMonthWeeklySeries(normalized, y, m1) };
    })
  ), [normalized, selectedYear, selectedMonth]);

  const weeklyBuckets = weekPages[1]?.points || [];
  const [weekIndex, setWeekIndex] = useState(0);
  useEffect(() => { setWeekIndex(0); }, [selectedYear, selectedMonth]);

  // Three swipeable pages of 12 months (Jan–Dec) so dragging/swiping Monthly Overview pans years smoothly.
  const monthPages = useMemo(() => (
    [-1, 0, 1].map((offset) => {
      const y = selectedYear + offset;
      return { key: `y${y}`, year: y, points: buildMonthlySeries(normalized, y) };
    })
  ), [normalized, selectedYear]);

  const selectMonthPage = (page) => {
    const target = monthPages[page];
    if (!target || target.year === selectedYear) return;
    setSelectedYear(target.year);
    setDrill(null);
  };

  useEffect(() => {
    // Keep 0-based `month` + 1-based `monthNumber` for full compatibility with callers like ComputedIncomeView.
    onPeriodChange?.({
      year: selectedYear,
      month: selectedMonth - 1,
      monthNumber: selectedMonth,
      monthKey: selectedMonthKey,
      drill,
    });
  }, [selectedYear, selectedMonth, selectedMonthKey, drill, onPeriodChange]);

  const monthTotal = useMemo(() => sum(selectedMonthItems), [selectedMonthItems]);
  const yearTotal = useMemo(() => sum(selectedYearItems), [selectedYearItems]);
  const todayTotal = useMemo(() => sum(normalized.filter(it => it.__dateKey === todayK)), [normalized, todayK]);

  const monthDayTotals = useMemo(() => {
    const map = new Map();
    for (const it of selectedMonthItems) {
      map.set(it.__dateKey, round2((map.get(it.__dateKey) || 0) + (Number(it.__amount) || 0)));
    }
    return map;
  }, [selectedMonthItems]);

  const bestDay = useMemo(() => {
    let best = null;
    for (const [key, value] of monthDayTotals.entries()) {
      if (!best || value > best.value) best = { key, value };
    }
    return best;
  }, [monthDayTotals]);

  const activeDaysCount = monthDayTotals.size;
  const avgPerActiveDay = activeDaysCount > 0 ? round2(monthTotal / activeDaysCount) : 0;

  const breakdown = useMemo(() => {
    const custom = typeof breakdownOverride === 'function'
      ? breakdownOverride(selectedMonthItems)
      : breakdownOverride;
    if (custom && Array.isArray(custom.entries)) return custom;
    return buildBreakdown(
      selectedMonthItems,
      getBreakdownKey || ((it) => it.establishment || it.category || it.supplier || it.entity || 'Unspecified')
    );
  }, [selectedMonthItems, getBreakdownKey, breakdownOverride]);

  const ranked = useMemo(() => {
    const custom = typeof rankedItemsOverride === 'function'
      ? rankedItemsOverride(selectedMonthItems)
      : rankedItemsOverride;
    if (Array.isArray(custom)) return custom;
    return buildTopItems(
      selectedMonthItems,
      getRankedLabel || ((it) => it.title || it.itemName || it.particulars || it.description || it.establishment || 'Unnamed'),
      getRankedValue || ((it) => Number(it.__amount) || 0),
      6
    );
  }, [selectedMonthItems, getRankedLabel, getRankedValue, rankedItemsOverride]);

  // Enable Revenue | Units toggle whenever the caller asks for units OR ranked items carry unit quantities.
  const canToggleUnits = Boolean(rankedUnits) && ranked.some(r => Number(r.count) > 0);

  // Recorded entries strictly reflect selectedYear + selectedMonth (or an active day/week drill inside that month).
  const recordedItems = useMemo(() => {
    if (!drill || drill.type === 'month') {
      return [...selectedMonthItems].sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
    }
    if (drill.type === 'day') {
      return selectedMonthItems
        .filter(it => it.__dateKey === drill.key)
        .sort((a, b) => (b.__amount || 0) - (a.__amount || 0));
    }
    if (drill.type === 'week') {
      return selectedMonthItems
        .filter(it => it.__dateKey >= drill.startKey && it.__dateKey <= drill.endKey)
        .sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
    }
    return [...selectedMonthItems].sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
  }, [drill, selectedMonthItems]);

  // When hideRecorded is true, still notify parent export handler of the active month's items.
  useEffect(() => {
    if (!hideRecorded) return;
    onVisibleItemsChange?.({
      items: recordedItems,
      periodLabel: drill ? drill.label : monthLabelText,
    });
  }, [hideRecorded, recordedItems, drill, monthLabelText, onVisibleItemsChange]);

  // Shared source key & Emerald/Slate colour map so Donut slices and RecordedEntriesSection badges always match.
  const recordedSourceKey = (it) => {
    const raw = (getBreakdownKey || ((x) => x.establishment || x.supplier || x.entity || 'Unspecified'))(it);
    return (raw && String(raw).trim()) ? String(raw).trim() : 'Unspecified';
  };

  const sourcePalette = SOURCE_PALETTES[accent.key] || SOURCE_PALETTES.sales;
  const recordedSourceColors = useMemo(() => {
    const record = {};
    (breakdown.entries || []).slice(0, 5).forEach((entry, idx) => {
      record[entry.label] = entry.color || sourcePalette[idx % sourcePalette.length];
    });
    return record;
  }, [breakdown.entries, sourcePalette]);

  // A drag on any chart must not also register as a click on a bar/point.
  const canSelect = () => Date.now() - panGuardRef.current >= 260;

  const onSelectDay = (pt) => {
    if (!canSelect()) return;
    setDrill(prev => (prev?.type === 'day' && prev.key === pt.key
      ? null
      : { type: 'day', key: pt.key, label: formatLongDate(pt.key) }));
  };

  const onSelectWeek = (pt) => {
    if (!canSelect()) return;
    setDrill(prev => (prev?.type === 'week' && prev.key === pt.startKey
      ? null
      : {
        type: 'week',
        key: pt.startKey,
        startKey: pt.startKey,
        endKey: pt.endKey,
        label: `${formatShortDate(pt.startKey)} – ${formatShortDate(pt.endKey)}`,
      }));
  };

  const moveWeek = (delta) => {
    const last = Math.max(weeklyBuckets.length - 1, 0);
    const next = Math.max(0, Math.min(last, weekIndex + delta));
    if (next === weekIndex) return;
    setWeekIndex(next);
    const bucket = weeklyBuckets[next];
    if (bucket) {
      setDrill({
        type: 'week',
        key: bucket.startKey,
        startKey: bucket.startKey,
        endKey: bucket.endKey,
        label: `${formatShortDate(bucket.startKey)} – ${formatShortDate(bucket.endKey)}`,
      });
    }
  };

  const handleSelectWeek = (pt) => {
    onSelectWeek(pt);
    const idx = weeklyBuckets.findIndex((bucket) => bucket.startKey === pt.startKey);
    if (idx >= 0) setWeekIndex(idx);
  };

  const onSelectMonth = (pt) => {
    if (!canSelect()) return;
    const nextMonth1 = pt.month ?? (pt.monthIndex + 1);
    setSharedYearMonth(pt.year, nextMonth1);
  };

  const kpis = kpiOverrides || [
    {
      key: 'month',
      label: 'Month Total',
      value: formatMoney(monthTotal),
      hint: `${monthLabelText} • ${selectedMonthItems.length} ${selectedMonthItems.length === 1 ? 'entry' : 'entries'}`,
      valueColor: accent.accentDark,
    },
    {
      key: 'today',
      label: isViewingCurrentYear ? 'Today' : `Year Total (${selectedYear})`,
      value: formatMoney(isViewingCurrentYear ? todayTotal : yearTotal),
      hint: isViewingCurrentYear
        ? formatLongDate(todayK)
        : `${selectedYearItems.length} ${selectedYearItems.length === 1 ? 'entry' : 'entries'} in ${selectedYear}`,
      valueColor: theme.pageText,
    },
    {
      key: 'avg',
      label: 'Daily Average',
      value: formatMoney(avgPerActiveDay),
      hint: activeDaysCount ? `Across ${activeDaysCount} active day${activeDaysCount === 1 ? '' : 's'}` : 'No active days this month',
      valueColor: theme.pageText,
    },
    {
      key: 'best',
      label: variant === 'expenses' ? 'Highest Day' : 'Best Day',
      value: formatMoney(bestDay?.value || 0),
      hint: bestDay ? formatLongDate(bestDay.key) : 'No entries this month',
      valueColor: theme.pageText,
    },
  ];

  const rankedInfoTooltip = rankedValueLabel || (
    variant === 'sales'
      ? 'Aggregated from itemized receipt lines for the selected month when available.'
      : undefined
  );

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <View style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: accent.accent }} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: theme.pageText }}>
              {accent.label} Analytics
            </Text>
            {scopeLabel ? <Text style={{ fontSize: 12, color: theme.muted }}>• {scopeLabel}</Text> : null}
            {headerNote ? <Text style={{ fontSize: 11, color: theme.subtle }}>• {headerNote}</Text> : null}
          </View>
          {lastSyncedAt ? (
            <Text style={{ fontSize: 11, color: theme.subtle }}>
              {`Updated ${formatClock(lastSyncedAt)}`}
            </Text>
          ) : null}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Shared Month / Year Navigator (< Month Year >) syncing every chart & table */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 3, borderRadius: 9, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}>
            <TouchableOpacity
              onPress={() => shiftMonth(-1)}
              style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              title="Previous month"
            >
              <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700', lineHeight: 16 }}>‹</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 12, fontWeight: '800', color: theme.pageText, minWidth: 74, textAlign: 'center', fontVariant: ['tabular-nums'], paddingHorizontal: 4 }}>
              {monthLabelText}
            </Text>
            <TouchableOpacity
              onPress={() => shiftMonth(1)}
              style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
              accessibilityRole="button"
              accessibilityLabel="Next month"
              title="Next month"
            >
              <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700', lineHeight: 16 }}>›</Text>
            </TouchableOpacity>
          </View>

          {onRefresh ? (
            <TouchableOpacity
              onPress={onRefresh}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 34, borderRadius: 9, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
              accessibilityRole="button"
              accessibilityLabel="Refresh analytics"
            >
              <RefreshCw size={13} color={theme.muted} />
              <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>{isSyncing ? 'Syncing…' : 'Refresh'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {kpis.map((kpi) => (
          <KpiCard
            key={kpi.key}
            label={kpi.label}
            value={kpi.value}
            hint={kpi.hint}
            theme={theme}
            valueColor={kpi.valueColor}
            cardStyle={kpiCardStyle}
            compact={isPhone}
          />
        ))}
      </View>

      <View style={{ flexDirection: isMobile ? 'column' : 'row', flexWrap: 'wrap', gap: 12, alignItems: 'stretch' }}>
        <ChartCard
          title="Daily Trend"
          subtitle={`${activeDailyWindow?.rangeLabel || monthLabelText} • swipe or drag`}
          right={(
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TouchableOpacity
                onPress={() => moveDailyPage(-1)}
                disabled={dailyActiveIndex <= 0}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center', opacity: dailyActiveIndex <= 0 ? 0.4 : 1 }}
                accessibilityRole="button"
                accessibilityLabel="Previous days"
              >
                <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700' }}>‹</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => moveDailyPage(1)}
                disabled={dailyActiveIndex >= dailyPageKeys.length - 1}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center', opacity: dailyActiveIndex >= dailyPageKeys.length - 1 ? 0.4 : 1 }}
                accessibilityRole="button"
                accessibilityLabel="Next days"
              >
                <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700' }}>›</Text>
              </TouchableOpacity>
            </View>
          )}
          theme={theme}
          style={{ flex: isMobile ? undefined : 1, minWidth: isMobile ? 0 : 300 }}
        >
          <SwipePager
            pageKeys={dailyPageKeys}
            activeKey={dailyPageKeys[dailyActiveIndex] || 'd0'}
            onChangePage={(page) => setDailyPage(page)}
            onPanEnd={markPan}
            renderPage={(index) => (
              <SmoothAreaChart
                points={dailyWindows[index]?.points || []}
                theme={theme}
                accent={accent}
                onSelect={onSelectDay}
                selectedKey={drill?.type === 'day' ? drill.key : null}
                formatValue={formatMoney}
              />
            )}
          />
        </ChartCard>

        <ChartCard
          title="Weekly Overview"
          subtitle={`${monthLabelText} • 7-day buckets • swipe month`}
          right={(
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TouchableOpacity
                onPress={() => moveWeek(-1)}
                disabled={weekIndex <= 0}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center', opacity: weekIndex <= 0 ? 0.4 : 1 }}
                accessibilityRole="button"
                accessibilityLabel="Previous week"
              >
                <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700' }}>‹</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => moveWeek(1)}
                disabled={weekIndex >= weeklyBuckets.length - 1}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center', opacity: weekIndex >= weeklyBuckets.length - 1 ? 0.4 : 1 }}
                accessibilityRole="button"
                accessibilityLabel="Next week"
              >
                <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700' }}>›</Text>
              </TouchableOpacity>
            </View>
          )}
          theme={theme}
          style={{ flex: isMobile ? undefined : 1, minWidth: isMobile ? 0 : 300 }}
        >
          <SwipePager
            pageKeys={weekPages.map((page) => page.key)}
            activeKey={weekPages[1].key}
            onChangePage={(page) => shiftMonth(page - 1)}
            onPanEnd={markPan}
            renderPage={(index) => (
              <BarChart
                points={weekPages[index].points}
                theme={theme}
                accent={accent}
                selectedKey={drill?.type === 'week' ? drill.key : null}
                onSelect={handleSelectWeek}
                formatValue={formatMoney}
              />
            )}
          />
        </ChartCard>

        <ChartCard
          title="Monthly Overview"
          subtitle="Click a month bar to filter • drag or swipe year"
          right={(
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <TouchableOpacity
                onPress={() => shiftMonth(-1)}
                style={{ width: 26, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                title="Previous month"
              >
                <Text style={{ fontSize: 13, color: theme.muted, fontWeight: '700' }}>‹</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => shiftYear(-1)}
                onLongPress={() => shiftYear(-1)}
                style={{ paddingHorizontal: 6, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}
                accessibilityRole="button"
                accessibilityLabel={`Selected period ${monthLabelText}, click to step back one year`}
                title="Click to step back 1 year"
              >
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.pageText, textAlign: 'center', fontVariant: ['tabular-nums'] }}>
                  {monthLabelText}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => shiftMonth(1)}
                style={{ width: 26, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
                accessibilityRole="button"
                accessibilityLabel="Next month"
                title="Next month"
              >
                <Text style={{ fontSize: 13, color: theme.muted, fontWeight: '700' }}>›</Text>
              </TouchableOpacity>
            </View>
          )}
          theme={theme}
          style={{ flex: isMobile ? undefined : 1, minWidth: isMobile ? 0 : 300 }}
        >
          <SwipePager
            pageKeys={monthPages.map((page) => page.key)}
            activeKey={`y${selectedYear}`}
            onChangePage={selectMonthPage}
            onPanEnd={markPan}
            renderPage={(index) => (
              <BarChart
                points={monthPages[index].points}
                theme={theme}
                accent={accent}
                selectedKey={selectedMonthKey}
                onSelect={onSelectMonth}
                formatValue={formatMoney}
              />
            )}
          />
        </ChartCard>
      </View>

      {!hideRecorded ? (
        <RecordedEntriesSection
          entries={recordedItems}
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          monthLabelText={monthLabelText}
          drill={drill}
          onClearDrill={() => setDrill(null)}
          theme={theme}
          accent={accent}
          palette={palette || sourcePalette}
          sourceColors={recordedSourceColors}
          getSourceKey={recordedSourceKey}
          onSelectItem={onViewItem}
          onViewItem={onViewItem}
          onDeleteItem={onDeleteItem}
          isAdmin={isAdmin}
          isMobile={isMobile}
          loading={isSyncing}
          defaultOpen={false}
          formatCurrency={formatMoney}
          formatLongDate={formatLongDate}
          prettifyLabel={prettifyLabel}
          renderRecordedEntries={renderRecordedEntries}
          onVisibleItemsChange={onVisibleItemsChange}
          scopeKey={`${variant}:${scopeLabel}`}
        />
      ) : null}

      {undated > 0 ? (
        <Text style={{ fontSize: 10, color: theme.subtle }}>
          {undated} record{undated === 1 ? '' : 's'} without a readable date were excluded from charts.
        </Text>
      ) : null}
    </View>
  );
}
