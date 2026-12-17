import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, useWindowDimensions } from 'react-native';
import { Filter, X, Eye, Trash2, RefreshCw, PieChart, PackageSearch, Search, ChevronDown, ChevronUp, ArrowUp, ArrowDown, ArrowUpDown, SearchX, Check, Info } from 'lucide-react';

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
  const p = parseYMD(item?.receiptDate || item?.scannedDate || item?.date);
  return p ? keyFromParts(p.year, p.month, p.day) : null;
}
function daysInMonthOf(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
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
  return Number.isFinite(v) ? v : 0;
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

function sum(items) { return items.reduce((s, it) => s + (Number(it.__amount) || 0), 0); }

/**
 * Every day of one calendar month, always starting on the 1st and ending on the
 * month's real last day (28/29/30/31). Missing days are kept at 0 so the series
 * has no gaps, and its total always equals the month total shown elsewhere.
 */
function buildMonthDailySeries(items, year, monthIndex) {
  const month = monthIndex + 1;
  const daysInMonth = daysInMonthOf(year, monthIndex);
  const totals = new Map();
  for (const it of items) {
    const p = parseYMD(it.__dateKey);
    if (!p || p.year !== year || p.month !== month) continue;
    totals.set(it.__dateKey, (totals.get(it.__dateKey) || 0) + (Number(it.__amount) || 0));
  }
  const points = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const key = keyFromParts(year, month, day);
    points.push({ key, label: formatShortDate(key), value: totals.get(key) || 0, longLabel: formatLongDate(key) });
  }
  return points;
}

/**
 * Split a month's daily points into fixed-size panes (the daily swipe viewport).
 * The last pane is clamped so it always holds a full window instead of a stub.
 */
function buildDailyWindows(points, size = 7) {
  if (!points.length) return [];
  const windows = [];
  for (let start = 0, i = 0; start < points.length; start += size, i++) {
    const windowStart = Math.min(start, Math.max(0, points.length - size));
    windows.push({ key: `d${i}`, startIndex: windowStart, points: points.slice(windowStart, windowStart + size) });
  }
  return windows;
}

/**
 * Weekly buckets for one calendar month, counted from the 1st: 1–7, 8–14, …
 * The last bucket is clipped to the month's final day, and each bucket sums
 * only the records that fall inside its own range.
 */
function buildMonthWeeklySeries(items, year, monthIndex) {
  const month = monthIndex + 1;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const buckets = [];
  for (let day = 1; day <= daysInMonth; day += 7) {
    const startKey = keyFromParts(year, month, day);
    const endKey = keyFromParts(year, month, Math.min(day + 6, daysInMonth));
    buckets.push({
      key: startKey,
      startKey,
      endKey,
      label: formatShortDate(startKey),
      longLabel: `${formatShortDate(startKey)} – ${formatShortDate(endKey)}`,
      value: 0,
    });
  }
  for (const it of items) {
    const p = parseYMD(it.__dateKey);
    if (!p || p.year !== year || p.month !== month) continue;
    const bucket = buckets[Math.floor((p.day - 1) / 7)];
    if (bucket) bucket.value += (Number(it.__amount) || 0);
  }
  return buckets;
}

function buildMonthlySeries(items, year) {
  const totals = Array.from({ length: 12 }, () => 0);
  for (const it of items) {
    const p = parseYMD(it.__dateKey);
    if (!p || p.year !== year) continue;
    totals[p.month - 1] += (Number(it.__amount) || 0);
  }
  return MONTHS_SHORT.map((label, idx) => ({
    key: `${year}-${pad2(idx + 1)}`,
    label,
    longLabel: `${label} ${year}`,
    monthIndex: idx,
    year,
    value: totals[idx]
  }));
}

function buildBreakdown(items, getKey) {
  const map = new Map();
  let total = 0;
  for (const it of items) {
    const raw = getKey(it);
    const key = (raw && String(raw).trim()) ? String(raw).trim() : 'Unspecified';
    const amount = Number(it.__amount) || 0;
    map.set(key, (map.get(key) || 0) + amount);
    total += amount;
  }
  const entries = [...map.entries()].map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  return { entries, total };
}

function buildTopItems(items, getLabel, getValue, limit = 6) {
  const map = new Map();
  for (const it of items) {
    const label = (getLabel(it) && String(getLabel(it)).trim()) ? String(getLabel(it)).trim() : 'Unnamed item';
    const value = Number(getValue(it)) || 0;
    const prev = map.get(label) || { label, value: 0, count: 0 };
    prev.value += value;
    prev.count += 1;
    map.set(label, prev);
  }
  return [...map.values()].sort((a, b) => b.value - a.value).slice(0, limit);
}

function monthLabel(year, monthIndex) {
  return `${MONTHS_SHORT[monthIndex]} ${year}`;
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

function toTitleCase(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/\b([a-z0-9])/g, (_, ch) => ch.toUpperCase());
}

function ChartCard({ title, infoTooltip, subtitle, right, children, theme, style }) {
  const [infoOpen, setInfoOpen] = useState(false);
  return (
    <View style={{
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      padding: 16,
      gap: 10,
      minWidth: 0,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOpacity: 0.03,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 },
      ...(style || {})
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', position: 'relative', zIndex: 10 }}>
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
                  accessibilityRole="button"
                  accessibilityLabel={infoTooltip}
                  title={infoTooltip}
                  style={{ padding: 2, borderRadius: 9999 }}
                >
                  <Info size={13} color={theme.subtle} />
                </TouchableOpacity>
                {infoOpen ? (
                  <View style={{
                    position: 'absolute',
                    top: 22,
                    left: 0,
                    width: 220,
                    backgroundColor: theme.tooltipBg,
                    borderRadius: 8,
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                    borderWidth: 1,
                    borderColor: theme.isLight ? '#0f172a' : '#475569',
                    shadowColor: '#000',
                    shadowOpacity: 0.16,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 4 },
                    zIndex: 50
                  }}>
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
      {children}
    </View>
  );
}

/**
 * Horizontal pager shared by the three overview charts.
 *
 * Swiping (touch or trackpad) snaps page to page through CSS scroll-snap, and
 * desktop users can click-and-drag the chart itself (grab/grabbing cursor, no
 * text selection). Page changes are reported to the parent, which owns the
 * selected period; the pager re-centres on the active page before paint so the
 * swipe never leaves it stranded on an edge page.
 */
function SwipePager({ pageKeys, activeKey, renderPage, onChangePage, onPanEnd, style }) {
  const [width, setWidth] = useState(0);
  const [grabbing, setGrabbing] = useState(false);
  const scrollRef = useRef(null);
  const scrollXRef = useRef(0);
  const lockUntilRef = useRef(0);
  const settleTimerRef = useRef(null);
  const dragRef = useRef(null);
  const snapStyleRef = useRef(null);
  const count = Math.max(pageKeys.length, 1);
  const activeIndex = Math.max(0, Math.min(count - 1, pageKeys.indexOf(activeKey)));

  const scrollTo = (x) => {
    scrollXRef.current = x;
    scrollRef.current?.scrollTo({ x, y: 0, animated: false });
  };

  // Recentre synchronously (before paint) whenever the parent switches page.
  useLayoutEffect(() => {
    if (!width) return;
    lockUntilRef.current = Date.now() + 400;
    scrollTo(activeIndex * width);
    const raf = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(() => scrollTo(activeIndex * width))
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

  const settleAt = (x) => {
    if (!width) return;
    const page = Math.max(0, Math.min(count - 1, Math.round(x / width)));
    if (page === activeIndex) {
      lockUntilRef.current = Date.now() + 300;
      scrollTo(page * width);
      return;
    }
    onChangePage?.(page);
  };

  const handleScroll = (event) => {
    const x = event?.nativeEvent?.contentOffset?.x || 0;
    scrollXRef.current = x;
    if (dragRef.current || Date.now() < lockUntilRef.current) return;
    clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => settleAt(x), 120);
  };

  const handleMouseDown = (event) => {
    if (event?.button !== undefined && event.button !== 0) return;
    dragRef.current = { startX: event.clientX, startScroll: scrollXRef.current, moved: false };
    setGrabbing(true);
    // Let the pointer drag the strip freely; snap is restored on mouseup.
    const node = scrollRef.current?.getScrollableNode?.();
    if (node) {
      if (snapStyleRef.current == null) snapStyleRef.current = node.style.scrollSnapType || '';
      node.style.scrollSnapType = 'none';
    }
  };

  const handleMouseMove = (event) => {
    const drag = dragRef.current;
    if (!drag || !width) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 3) drag.moved = true;
    const maxX = Math.max(0, (count - 1) * width);
    scrollTo(Math.max(0, Math.min(maxX, drag.startScroll - dx)));
  };

  const finishDrag = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setGrabbing(false);
    const node = scrollRef.current?.getScrollableNode?.();
    if (node && snapStyleRef.current != null) node.style.scrollSnapType = snapStyleRef.current;
    if (!drag.moved) return;
    // A drag must not also count as a click on a bar/point underneath.
    onPanEnd?.();
    const dx = (event?.clientX ?? drag.startX) - drag.startX;
    settleAt(Math.max(0, Math.min((count - 1) * width, drag.startScroll - dx)));
  };

  return (
    <View
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={finishDrag}
      onMouseLeave={finishDrag}
      style={[{ width: '100%', minWidth: 0, overflow: 'hidden', position: 'relative' }, { userSelect: 'none', cursor: grabbing ? 'grabbing' : 'grab' }, style]}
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

function SmoothAreaChart({ points, theme, accent, onSelect, selectedKey, formatValue, valueFormatter }) {
  const [hover, setHover] = useState(null);
  const W = 420;
  const H = 260;
  const pad = { top: 18, right: 14, bottom: 30, left: 46 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const values = points.map(p => p.value);
  const { bottom, span, ticks } = buildAxis(values, 4);
  const hasNegative = bottom < 0;
  const xFor = (i) => pad.left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const yFor = (v) => pad.top + innerH - (((v - bottom) / span) * innerH);
  const baselineY = yFor(0);

  const coords = points.map((p, i) => ({ x: xFor(i), y: yFor(p.value), ...p, index: i }));
  const lineD = coords.reduce((d, pt, i) => {
    if (i === 0) return `M ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
    const prev = coords[i - 1];
    const cx = ((prev.x + pt.x) / 2).toFixed(2);
    return d + ` C ${cx} ${prev.y.toFixed(2)}, ${cx} ${pt.y.toFixed(2)}, ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
  }, '');
  const areaD = lineD
    ? `${lineD} L ${coords[coords.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${coords[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
    : '';

  const activeIndex = hover != null ? hover : coords.findIndex(c => c.key === selectedKey);
  const active = activeIndex >= 0 ? coords[activeIndex] : null;
  const labelEvery = points.length > 14 ? Math.ceil(points.length / 8) : points.length > 8 ? 2 : 1;

  if (!points.length) return <EmptyChart theme={theme} message="No daily data available." />;

  return (
    <View style={{ width: '100%' }}>
      <View style={{ width: '100%', position: 'relative' }}>
        {active ? (
          <TooltipBubble
            theme={theme}
            formatValue={formatValue}
            tooltip={{ xPct: (active.x / W) * 100, label: active.longLabel || active.label, value: active.value }}
          />
        ) : null}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={230} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: 230, display: 'block' }}>
          <defs>
            <linearGradient id={`areaFill-${accent.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent.gradientTop} />
              <stop offset="100%" stopColor={accent.gradientBottom} />
            </linearGradient>
          </defs>

          {ticks.map((t, i) => {
            const y = yFor(t);
            return (
              <g key={`tick-${i}`}>
                <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke={theme.grid} strokeDasharray="4 4" strokeWidth="1" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill={theme.axis} style={{ fontFamily: 'System, -apple-system, sans-serif' }}>
                  {formatCompactMoney(t).replace('₱', '₱')}
                </text>
              </g>
            );
          })}

          {hasNegative ? (
            <line x1={pad.left} x2={W - pad.right} y1={baselineY} y2={baselineY} stroke={theme.axis} strokeWidth="1.4" strokeOpacity="0.7" />
          ) : null}

          {areaD ? <path d={areaD} fill={`url(#areaFill-${accent.key})`} /> : null}
          {lineD ? <path d={lineD} fill="none" stroke={accent.accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /> : null}

          {coords.map((pt, i) => {
            const showLabel = i === 0 || i === coords.length - 1 || i % labelEvery === 0;
            const isActive = activeIndex === i;
            const isSelected = selectedKey === pt.key;
            return (
              <g key={pt.key}>
                {showLabel ? (
                  <text x={pt.x} y={H - 6} textAnchor="middle" fontSize="10" fill={theme.axis} style={{ fontFamily: 'System, -apple-system, sans-serif' }}>
                    {pt.label}
                  </text>
                ) : null}
                {(isActive || isSelected) ? (
                  <line x1={pt.x} x2={pt.x} y1={pad.top} y2={pad.top + innerH} stroke={accent.accent} strokeDasharray="4 4" strokeOpacity="0.35" />
                ) : null}
                <circle cx={pt.x} cy={pt.y} r={isActive || isSelected ? 4.5 : 3} fill={isActive || isSelected ? accent.accentDark : accent.accent} stroke={theme.cardBg} strokeWidth="2" />
                <rect
                  x={pt.x - Math.max(10, innerW / Math.max(points.length, 1) / 2)}
                  y={pad.top}
                  width={Math.max(20, innerW / Math.max(points.length, 1))}
                  height={innerH + 20}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => onSelect && onSelect(pt)}
                />
              </g>
            );
          })}
        </svg>
      </View>
    </View>
  );
}

function BarChart({ points, theme, accent, selectedKey, onSelect, formatValue, labelStep = 1 }) {
  const [hover, setHover] = useState(null);
  const W = 420;
  const H = 260;
  const pad = { top: 18, right: 12, bottom: 30, left: 46 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const { bottom, span, ticks } = buildAxis(points.map(p => p.value), 4);
  const hasNegative = bottom < 0;
  const groupW = innerW / Math.max(points.length, 1);
  const barW = Math.min(20, groupW * 0.62);
  const yFor = (v) => pad.top + innerH - (((v - bottom) / span) * innerH);
  const baselineY = yFor(0);

  const activeIndex = hover != null ? hover : points.findIndex(p => p.key === selectedKey);
  const active = activeIndex >= 0 ? { ...points[activeIndex], x: pad.left + activeIndex * groupW + groupW / 2, y: yFor(points[activeIndex].value) } : null;

  return (
    <View style={{ width: '100%' }}>
      <View style={{ width: '100%', position: 'relative' }}>
        {active ? (
          <TooltipBubble
            theme={theme}
            formatValue={formatValue}
            tooltip={{ xPct: (active.x / W) * 100, label: active.longLabel || active.label, value: active.value }}
          />
        ) : null}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={230} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: 230, display: 'block' }}>
          {ticks.map((t, i) => {
            const y = yFor(t);
            return (
              <g key={`mt-${i}`}>
                <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke={theme.grid} strokeDasharray="4 4" strokeWidth="1" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill={theme.axis} style={{ fontFamily: 'System, -apple-system, sans-serif' }}>
                  {formatCompactMoney(t)}
                </text>
              </g>
            );
          })}

          {hasNegative ? (
            <line x1={pad.left} x2={W - pad.right} y1={baselineY} y2={baselineY} stroke={theme.axis} strokeWidth="1.4" strokeOpacity="0.7" />
          ) : null}

          {points.map((p, i) => {
            const xCenter = pad.left + i * groupW + groupW / 2;
            const y = yFor(p.value);
            const isActive = activeIndex === i;
            const isSelected = selectedKey === p.key;
            const positive = p.value > 0;
            const barTop = positive ? y : baselineY;
            const barHeight = Math.max(Math.abs(baselineY - y), p.value !== 0 ? 2 : 0);
            const signedFill = hasNegative ? (positive ? '#10b981' : '#ef4444') : undefined;
            const fill = (isActive || isSelected)
              ? accent.accent
              : signedFill || (positive ? (theme.isLight ? '#cbd5e1' : '#475569') : (theme.isLight ? '#e2e8f0' : '#334155'));
            return (
              <g key={p.key}>
                <rect
                  x={xCenter - Math.max(barW, groupW) / 2}
                  y={pad.top}
                  width={Math.max(barW, groupW)}
                  height={innerH}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => onSelect && onSelect(p)}
                />
                <rect
                  x={xCenter - barW / 2}
                  y={barTop}
                  width={barW}
                  height={barHeight}
                  rx={4}
                  fill={fill}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => onSelect && onSelect(p)}
                />
                {((points.length - 1 - i) % labelStep) === 0 ? (
                  <text x={xCenter} y={H - 6} textAnchor="middle" fontSize="9.5" fill={(isActive || isSelected) ? accent.accentDark : theme.axis} fontWeight={(isActive || isSelected) ? '700' : '400'} style={{ fontFamily: 'System, -apple-system, sans-serif' }}>
                    {p.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </View>
    </View>
  );
}

// High-contrast source colours: the leader is always the branch accent, the
// runner-up is deliberately a different hue, never a second green.
export const SOURCE_PALETTES = {
  sales: ['#10b981', '#64748b', '#14b8a6', '#94a3b8', '#0ea5e9'],
  income: ['#10b981', '#64748b', '#14b8a6', '#94a3b8', '#0ea5e9'],
  expenses: ['#ef4444', '#64748b', '#f97316', '#94a3b8', '#e11d48'],
  consumables: ['#3b82f6', '#64748b', '#14b8a6', '#94a3b8', '#6366f1'],
};
const OTHER_SLICE_COLOR = '#94a3b8';
// Small sources still get a readable wedge, and every slice keeps a visible gap.
const MIN_SLICE_DEG = 7;
const SLICE_GAP_DEG = 2.4;

const BAR_FILLS = {
  sales: { lead: 'rgba(16, 185, 129, 0.12)', rest: 'rgba(16, 185, 129, 0.07)' },
  income: { lead: 'rgba(16, 185, 129, 0.12)', rest: 'rgba(16, 185, 129, 0.07)' },
  expenses: { lead: 'rgba(239, 68, 68, 0.12)', rest: 'rgba(239, 68, 68, 0.07)' },
  consumables: { lead: 'rgba(59, 130, 246, 0.12)', rest: 'rgba(59, 130, 246, 0.07)' },
};

function polarPoint(cx, cy, radius, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function arcPath(cx, cy, radius, startDeg, endDeg) {
  const start = polarPoint(cx, cy, radius, startDeg);
  const end = polarPoint(cx, cy, radius, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Donut slices for the breakdown card. The top 5 sources keep their own colour
 * and every other source is folded into a muted "Other" wedge. Sweeps are
 * scaled so each slice clears MIN_SLICE_DEG, which keeps a 1.5% source visible
 * and easy to hover; the legend always shows the exact percentage.
 */
function buildDonutSlices(entries, colors) {
  const display = entries.slice(0, 5).map((entry, idx) => ({
    ...entry,
    color: entry.color || colors[idx % colors.length] || OTHER_SLICE_COLOR
  }));
  const otherValue = entries.slice(5).reduce((s, e) => s + e.value, 0);
  if (otherValue > 0) display.push({ label: 'Other', value: otherValue, color: OTHER_SLICE_COLOR });
  const sliceTotal = display.reduce((s, e) => s + Math.max(0, Number(e.value) || 0), 0);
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

  const size = 148;
  const strokeW = 13;
  const center = size / 2;
  const radius = (size - strokeW) / 2;
  const active = hover != null ? slices[hover] : null;

  return (
    <View style={{ flex: 1, flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: isMobile ? 14 : 20, paddingVertical: 4 }}>
      <View style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ display: 'block' }}>
          <circle cx={center} cy={center} r={radius} fill="none" stroke={theme.softBgAlt} strokeWidth={strokeW} />
          {slices.map((slice) => {
            const sweep = Math.max(slice.end - slice.start, 0.1);
            const gap = Math.min(SLICE_GAP_DEG, sweep * 0.22);
            const a0 = slice.start + gap / 2;
            const a1 = slice.end - gap / 2;
            const isActive = hover === slice.index;
            const path = arcPath(center, center, radius, a0, a1);
            return (
              <g key={`${slice.label}-${slice.index}`}>
                <path
                  d={path}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isActive ? strokeW + 3 : strokeW}
                  strokeLinecap="butt"
                  opacity={hover == null || isActive ? 1 : 0.45}
                  style={{ transition: 'stroke-width 140ms ease, opacity 140ms ease' }}
                />
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={strokeW + 12}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover(slice.index)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => setHover(hover === slice.index ? null : slice.index)}
                />
              </g>
            );
          })}
        </svg>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 }}>
          {active ? (
            <>
              <Text numberOfLines={1} style={{ fontSize: 9.5, fontWeight: '700', color: theme.muted, letterSpacing: 0.4, textTransform: 'uppercase' }}>
                {active.label}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '800', color: active.color, fontVariant: ['tabular-nums'], letterSpacing: -0.3, marginTop: 1 }}>
                {formatValue(active.value)}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: theme.subtle, fontVariant: ['tabular-nums'], marginTop: 1 }}>
                {`${active.pct.toFixed(1)}%`}
              </Text>
            </>
          ) : (
            <>
              <Text numberOfLines={1} style={{ fontSize: 18, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], letterSpacing: -0.4 }}>
                {formatCompactMoney(total)}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: theme.subtle, marginTop: 2 }}>
                {`Total ${accent.label}`}
              </Text>
            </>
          )}
        </View>
      </View>

      <View style={{ flex: 1, minWidth: 0, width: isMobile ? '100%' : undefined, gap: 4 }}>
        {slices.map((slice) => {
          const isActive = hover === slice.index;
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
                gap: 8,
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 8,
                backgroundColor: isActive ? (theme.isLight ? '#f8fafc' : theme.softBg) : 'transparent',
                transition: 'background-color 120ms ease'
              }}
              accessibilityRole="button"
              accessibilityLabel={`${slice.label}: ${formatValue(slice.value)} (${slice.pct.toFixed(1)} percent)`}
            >
              <View style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: slice.color, flexShrink: 0 }} />
              <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 12, fontWeight: isActive ? '700' : '600', color: isActive ? theme.pageText : theme.muted }}>
                {slice.label}
              </Text>
              <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9999, backgroundColor: theme.softBgAlt }}>
                <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted, fontVariant: ['tabular-nums'] }}>
                  {`${slice.pct.toFixed(1)}%`}
                </Text>
              </View>
              <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], minWidth: 84, textAlign: 'right' }}>
                {formatValue(slice.value)}
              </Text>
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
  const withUnits = showUnits && items.some(i => Number(i.count) > 0);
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
    <View style={{ flex: 1, gap: 6, paddingTop: 2, position: 'relative' }}>
      {sorted.map((item, idx) => {
        const metric = metricOf(item);
        const pct = Math.max(4, Math.min(100, (metric / maxMetric) * 100));
        const isActive = hover === idx;
        const qty = Number(item.count) || 0;
        const fillBg = idx === 0 ? fills.lead : fills.rest;
        return (
          <View
            key={`${item.label}-${idx}`}
            // @ts-ignore web hover
            onMouseEnter={() => setHover(idx)}
            onMouseLeave={() => setHover(null)}
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: isActive ? theme.cardBorder : 'transparent',
              backgroundColor: theme.softBg,
              paddingHorizontal: 10,
              paddingVertical: 9,
              transition: 'border-color 120ms ease'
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
                borderRadius: 8,
                transition: 'width 260ms ease'
              }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, position: 'relative', zIndex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: idx === 0 ? accent.accentDark : theme.subtle, fontVariant: ['tabular-nums'], minWidth: 20 }}>
                {`#${idx + 1}`}
              </Text>
              <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 12.5, fontWeight: idx === 0 ? '700' : '600', color: theme.pageText }}>
                {toTitleCase(item.label)}
              </Text>
              {withUnits && qty > 0 ? (
                <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9999, backgroundColor: theme.softBgAlt, borderWidth: 1, borderColor: theme.cardBorder }}>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted, fontVariant: ['tabular-nums'] }}>{`${qty}x`}</Text>
                </View>
              ) : null}
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'], minWidth: 78, textAlign: 'right' }}>
                {formatValue(item.value)}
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
  // Recorded entries table: search, source filter and column sort.
  const [entrySearch, setEntrySearch] = useState('');
  const [entrySource, setEntrySource] = useState('all');
  const [entrySourceOpen, setEntrySourceOpen] = useState(false);
  const sourceDropdownRef = useRef(null);
  useEffect(() => {
    if (!entrySourceOpen || typeof window === 'undefined') return undefined;
    const onPointerDown = (e) => {
      const el = sourceDropdownRef.current;
      if (el && typeof el.contains === 'function' && el.contains(e.target)) return;
      setEntrySourceOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setEntrySourceOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [entrySourceOpen]);
  const [entrySort, setEntrySort] = useState({ key: 'date', dir: 'desc' });
  // The ledger starts collapsed so the charts stay the focus; one click opens it.
  const [recordedOpen, setRecordedOpen] = useState(false);
  const isCollapsibleRecorded = !renderRecordedEntries;
  const recordedVisible = !isCollapsibleRecorded || recordedOpen;

  const { list: normalized, undated } = useMemo(() => normalizeItems(items), [items]);
  const todayK = useLiveTodayKey();
  const todayParts = parseYMD(todayK);

  const [selectedMonth, setSelectedMonth] = useState(() => ({ year: todayParts.year, month: todayParts.month - 1 }));

  useEffect(() => {
    const tp = parseYMD(todayK);
    setSelectedMonth({ year: tp.year, month: tp.month - 1 });
    // Clear any day/week/month drill so a branch or variant switch never shows stale entries.
    setDrill(null);
  }, [variant, scopeLabel, todayK]);

  const selectedYearItems = useMemo(() => normalized.filter(it => {
    const p = parseYMD(it.__dateKey);
    return p && p.year === selectedMonth.year;
  }), [normalized, selectedMonth.year]);

  const selectedMonthKey = `${selectedMonth.year}-${pad2(selectedMonth.month + 1)}`;
  const selectedMonthItems = useMemo(() => selectedYearItems.filter(it => {
    const p = parseYMD(it.__dateKey);
    return p && p.month === selectedMonth.month + 1;
  }), [selectedYearItems, selectedMonth.month]);

  const isViewingCurrentYear = Boolean(todayParts && selectedMonth.year === todayParts.year);

  // The three charts derive from this one dataset + one selected month:
  // daily = every day of that month, weekly = weeks from the 1st, monthly = 12
  // months of that year. Same keys, same amounts, so totals always reconcile.
  const dailyPoints = useMemo(
    () => buildMonthDailySeries(selectedMonthItems, selectedMonth.year, selectedMonth.month),
    [selectedMonthItems, selectedMonth.year, selectedMonth.month]
  );
  const dailyWindows = useMemo(() => buildDailyWindows(dailyPoints, 7), [dailyPoints]);
  const dailyPageKeys = useMemo(() => dailyWindows.map((w) => w.key), [dailyWindows]);

  const defaultDailyPage = useMemo(() => {
    if (!dailyWindows.length) return 0;
    const isCurrentMonth = todayParts && selectedMonth.year === todayParts.year && selectedMonth.month === todayParts.month - 1;
    if (isCurrentMonth) {
      const idx = dailyWindows.findIndex(w => w.points.some(p => p.key === todayK));
      if (idx >= 0) return idx;
    }
    let latestInMonth = null;
    for (const it of selectedMonthItems) {
      if (!latestInMonth || it.__dateKey > latestInMonth) latestInMonth = it.__dateKey;
    }
    if (latestInMonth) {
      const idx = dailyWindows.findIndex(w => w.points.some(p => p.key === latestInMonth));
      if (idx >= 0) return idx;
    }
    return 0;
  }, [dailyWindows, selectedMonth.year, selectedMonth.month, todayK, todayParts, selectedMonthItems]);

  const [dailyPage, setDailyPage] = useState(defaultDailyPage);
  const panGuardRef = useRef(0);

  // Default Daily Trend to the window containing today (or latest recorded day in other months).
  useEffect(() => {
    setDailyPage(defaultDailyPage);
  }, [selectedMonth.year, selectedMonth.month, defaultDailyPage]);

  // A different month, branch or drill would leave a stale search/source filter.
  useEffect(() => {
    setEntrySearch('');
    setEntrySource('all');
    setEntrySourceOpen(false);
  }, [selectedMonth.year, selectedMonth.month, scopeLabel, variant, drill]);

  const dailyActiveIndex = Math.max(0, Math.min(dailyPage, Math.max(dailyPageKeys.length - 1, 0)));
  const moveDailyPage = (delta) => {
    setDailyPage(Math.max(0, Math.min(Math.max(dailyPageKeys.length - 1, 0), dailyActiveIndex + delta)));
  };

  const markPan = () => { panGuardRef.current = Date.now(); };

  const shiftMonth = (delta) => {
    setSelectedMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
    setDrill(null);
  };

  const weekYear = selectedMonth.year;
  const weekMonthIndex = selectedMonth.month;

  // Three swipeable pages: previous month, selected month, next month. Weeks
  // always start on the 1st, so one page holds every week of that month.
  const weekPages = useMemo(() => (
    [-1, 0, 1].map((offset) => {
      const d = new Date(weekYear, weekMonthIndex + offset, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      return { key: `${year}-${month}`, year, month, points: buildMonthWeeklySeries(normalized, year, month) };
    })
  ), [normalized, weekYear, weekMonthIndex]);

  // The weekly < > buttons step through this month's weeks (1–7, 8–14, …)
  // instead of moving the shared month/year, so the dashboard never jumps to
  // another year while you are reading a week.
  const weeklyBuckets = weekPages[1]?.points || [];
  const [weekIndex, setWeekIndex] = useState(0);
  useEffect(() => { setWeekIndex(0); }, [weekYear, weekMonthIndex]);

  const moveWeek = (delta) => {
    const last = Math.max(weeklyBuckets.length - 1, 0);
    const next = Math.max(0, Math.min(last, weekIndex + delta));
    if (next === weekIndex) return;
    setWeekIndex(next);
    const bucket = weeklyBuckets[next];
    if (bucket) onSelectWeek(bucket);
  };

  const handleSelectWeek = (pt) => {
    onSelectWeek(pt);
    const idx = weeklyBuckets.findIndex((bucket) => bucket.startKey === pt.startKey);
    if (idx >= 0) setWeekIndex(idx);
  };

  // Three swipeable pages of 12 months, so swiping the monthly chart can roll
  // the shared selected year forwards/backwards without label crowding.
  const monthPages = useMemo(() => (
    [-1, 0, 1].map((offset) => {
      const year = weekYear + offset;
      return { key: `y${year}`, year, points: buildMonthlySeries(normalized, year) };
    })
  ), [normalized, weekYear]);

  const selectMonthPage = (page) => {
    const target = monthPages[page];
    if (!target || target.year === selectedMonth.year) return;
    setSelectedMonth((prev) => ({ ...prev, year: target.year }));
    setDrill(null);
  };

  useEffect(() => {
    onPeriodChange?.({ year: selectedMonth.year, month: selectedMonth.month, drill });
  }, [selectedMonth.year, selectedMonth.month, drill, onPeriodChange]);

  const monthTotal = useMemo(() => sum(selectedMonthItems), [selectedMonthItems]);
  const yearTotal = useMemo(() => sum(selectedYearItems), [selectedYearItems]);
  const todayTotal = useMemo(() => sum(normalized.filter(it => it.__dateKey === todayK)), [normalized, todayK]);

  const monthDayTotals = useMemo(() => {
    const map = new Map();
    for (const it of selectedMonthItems) {
      map.set(it.__dateKey, (map.get(it.__dateKey) || 0) + (Number(it.__amount) || 0));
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
  const avgPerActiveDay = activeDaysCount > 0 ? monthTotal / activeDaysCount : 0;

  const breakdown = useMemo(() => {
    const custom = typeof breakdownOverride === 'function'
      ? breakdownOverride(selectedMonthItems)
      : breakdownOverride;
    if (custom && Array.isArray(custom.entries)) return custom;
    return buildBreakdown(selectedMonthItems, getBreakdownKey || ((it) => it.establishment || it.category || it.supplier || 'Unspecified'));
  }, [selectedMonthItems, getBreakdownKey, breakdownOverride]);
  const ranked = useMemo(() => {
    const custom = typeof rankedItemsOverride === 'function'
      ? rankedItemsOverride(selectedMonthItems)
      : rankedItemsOverride;
    if (Array.isArray(custom)) return custom;
    return buildTopItems(selectedMonthItems, getRankedLabel || ((it) => it.title || it.itemName || it.particulars || it.description || it.establishment || 'Unnamed'), getRankedValue || ((it) => Number(it.__amount) || 0), 6);
  }, [selectedMonthItems, getRankedLabel, getRankedValue, rankedItemsOverride]);

  const recordedItems = useMemo(() => {
    if (!drill) {
      // default to latest month in view
      return [...selectedMonthItems].sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
    }
    if (drill.type === 'day') {
      return normalized.filter(it => it.__dateKey === drill.key).sort((a, b) => (b.__amount || 0) - (a.__amount || 0));
    }
    if (drill.type === 'week') {
      return normalized.filter(it => it.__dateKey >= drill.startKey && it.__dateKey <= drill.endKey)
        .sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
    }
    if (drill.type === 'month') {
      const [y, m] = drill.key.split('-').map(Number);
      return normalized.filter(it => {
        const p = parseYMD(it.__dateKey);
        return p && p.year === y && p.month === m;
      }).sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
    }
    return normalized;
  }, [drill, normalized, selectedMonthItems]);

  // The SOURCE column, its colour and the source filter all read the same key
  // the donut uses, so a badge colour never disagrees with its slice.
  const recordedSourceKey = (it) => {
    const raw = (getBreakdownKey || ((x) => x.establishment || x.supplier || x.entity || 'Unspecified'))(it);
    return (raw && String(raw).trim()) ? String(raw).trim() : 'Unspecified';
  };

  const recordedSourceOptions = useMemo(() => {
    const counts = new Map();
    for (const it of recordedItems) {
      const key = recordedSourceKey(it);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([label]) => label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordedItems]);

  const recordedSourceColors = useMemo(() => {
    const palette = SOURCE_PALETTES[accent.key] || SOURCE_PALETTES.sales;
    const map = new Map();
    (breakdown.entries || []).slice(0, 5).forEach((entry, idx) => map.set(entry.label, palette[idx % palette.length]));
    return map;
  }, [breakdown, accent.key]);

  const visibleRecordedItems = useMemo(() => {
    const q = entrySearch.trim().toLowerCase();
    const searchable = [
      (it) => it.title,
      (it) => it.description,
      (it) => it.fileName,
      (it) => it.orSiNo,
      (it) => it.itemNo,
      (it) => it.notes,
      (it) => it.previewData?.orSiNo,
      (it) => it.previewData?.or_si_no,
      (it) => recordedSourceKey(it),
    ];
    let list = entrySource === 'all' ? recordedItems : recordedItems.filter(it => recordedSourceKey(it) === entrySource);
    if (q) list = list.filter(it => searchable.some(get => String(get(it) || '').toLowerCase().includes(q)));
    const dir = entrySort.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (entrySort.key === 'amount') {
        const diff = (Number(a.__amount) || 0) - (Number(b.__amount) || 0);
        if (diff !== 0) return diff * dir;
      } else {
        const ka = a.__dateKey || '';
        const kb = b.__dateKey || '';
        if (ka !== kb) return (ka < kb ? -1 : 1) * dir;
      }
      return (a.__dateKey || '') < (b.__dateKey || '') ? 1 : -1;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordedItems, entrySearch, entrySource, entrySort]);

  useEffect(() => {
    onVisibleItemsChange?.({
      items: visibleRecordedItems,
      periodLabel: drill ? drill.label : monthLabel(selectedMonth.year, selectedMonth.month)
    });
  }, [visibleRecordedItems, drill, selectedMonth.year, selectedMonth.month, onVisibleItemsChange]);

  const handleEntrySort = (key) => {
    setEntrySort(prev => (prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'desc' }));
  };

  // The pill always names the shared month; a drill replaces it with the exact day/week.
  const defaultDrillLabel = monthLabel(selectedMonth.year, selectedMonth.month);
  const drillLabel = drill ? drill.label : defaultDrillLabel;

  // A drag on any chart must not also register as a click on a bar/point.
  const canSelect = () => Date.now() - panGuardRef.current >= 300;

  const onSelectDay = (pt) => {
    if (!canSelect()) return;
    setDrill({ type: 'day', key: pt.key, label: formatLongDate(pt.key) });
  };
  const onSelectWeek = (pt) => {
    if (!canSelect()) return;
    setDrill({
      type: 'week',
      key: pt.startKey,
      startKey: pt.startKey,
      endKey: pt.endKey,
      label: `${formatShortDate(pt.startKey)} – ${formatShortDate(pt.endKey)}`,
    });
  };
  const onSelectMonth = (pt) => {
    if (!canSelect()) return;
    setSelectedMonth({ year: pt.year, month: pt.monthIndex });
    setDrill({ type: 'month', key: pt.key, label: `${MONTHS_SHORT[pt.monthIndex]} ${pt.year}` });
  };

  const kpis = kpiOverrides || [
    {
      key: 'month',
      label: 'Month Total',
      value: formatMoney(monthTotal),
      hint: `${monthLabel(selectedMonth.year, selectedMonth.month)} • ${selectedMonthItems.length} entries`,
      valueColor: accent.accentDark,
    },
    {
      key: 'today',
      label: isViewingCurrentYear ? 'Today' : `Year Total (${selectedMonth.year})`,
      value: formatMoney(isViewingCurrentYear ? todayTotal : yearTotal),
      hint: isViewingCurrentYear
        ? formatLongDate(todayK)
        : `${selectedYearItems.length} ${selectedYearItems.length === 1 ? 'entry' : 'entries'} in ${selectedMonth.year}`,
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

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <View style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: accent.accent }} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: theme.pageText }}>
              {accent.label} Analytics
            </Text>
            {scopeLabel ? <Text style={{ fontSize: 12, color: theme.muted }}>• {scopeLabel}</Text> : null}
          </View>
          {lastSyncedAt ? (
            <Text style={{ fontSize: 11, color: theme.subtle }}>
              {`Updated ${formatClock(lastSyncedAt)}`}
            </Text>
          ) : null}
        </View>
        {onRefresh ? (
          <TouchableOpacity
            onPress={onRefresh}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            accessibilityRole="button"
            accessibilityLabel="Refresh analytics"
          >
            <RefreshCw size={13} color={theme.muted} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>{isSyncing ? 'Syncing…' : 'Refresh'}</Text>
          </TouchableOpacity>
        ) : null}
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
          subtitle={`${monthLabel(selectedMonth.year, selectedMonth.month)} • daily totals • swipe to explore`}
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
          subtitle="Weeks from the 1st • arrows step weeks • swipe to change month"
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
          subtitle="Click or tap a month to select • swipe to change year"
          right={(
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TouchableOpacity
                onPress={() => setSelectedMonth(m => ({ ...m, year: m.year - 1 }))}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
                accessibilityRole="button"
                accessibilityLabel="Previous year"
              >
                <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700' }}>‹</Text>
              </TouchableOpacity>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.pageText, minWidth: 44, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{selectedMonth.year}</Text>
              <TouchableOpacity
                onPress={() => setSelectedMonth(m => ({ ...m, year: m.year + 1 }))}
                style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
                accessibilityRole="button"
                accessibilityLabel="Next year"
              >
                <Text style={{ fontSize: 14, color: theme.muted, fontWeight: '700' }}>›</Text>
              </TouchableOpacity>
            </View>
          )}
          theme={theme}
          style={{ flex: isMobile ? undefined : 1, minWidth: isMobile ? 0 : 300 }}
        >
          <SwipePager
            pageKeys={monthPages.map((page) => page.key)}
            activeKey={`y${selectedMonth.year}`}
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

      {!hideBreakdown || !hideRanked ? (
        <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 12, alignItems: 'stretch' }}>
          {!hideBreakdown ? (
            <ChartCard
              title={breakdownLabel || (variant === 'expenses' ? 'Expenses by Category' : variant === 'consumables' ? 'Consumables by Supplier' : `${accent.label} by Source`)}
              subtitle={`${monthLabel(selectedMonth.year, selectedMonth.month)} • share of total`}
              theme={theme}
              style={{ flex: 1, minWidth: 0, display: 'flex' }}
            >
              <DonutBreakdown
                entries={breakdown.entries}
                total={breakdown.total}
                theme={theme}
                accent={accent}
                formatValue={formatMoney}
                monthLabelText={monthLabel(selectedMonth.year, selectedMonth.month)}
                isMobile={isMobile}
                emptyNoun={accent.label.toLowerCase()}
              />
            </ChartCard>
          ) : null}

          {!hideRanked ? (
            <ChartCard
              title={rankedLabel || (variant === 'expenses' ? 'Top Expenses' : variant === 'consumables' ? 'Most Used Consumables' : variant === 'income' ? 'Top Income Sources' : 'Top Selling Items')}
              infoTooltip={rankedValueLabel}
              subtitle={monthLabel(selectedMonth.year, selectedMonth.month)}
              right={rankedUnits ? (
                <View style={{ flexDirection: 'row', backgroundColor: theme.softBgAlt, borderRadius: 8, padding: 2, borderWidth: 1, borderColor: theme.cardBorder }}>
                  {[{ key: 'revenue', label: 'Revenue' }, { key: 'units', label: 'Units' }].map((opt) => {
                    const isOn = rankedSort === opt.key;
                    return (
                      <TouchableOpacity
                        key={opt.key}
                        onPress={() => setRankedSort(opt.key)}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 6,
                          backgroundColor: isOn ? theme.cardBg : 'transparent',
                          shadowColor: '#000',
                          shadowOpacity: isOn ? 0.06 : 0,
                          shadowRadius: 3,
                          shadowOffset: { width: 0, height: 1 }
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Rank by ${opt.label}`}
                        accessibilityState={{ selected: isOn }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: '700', color: isOn ? theme.pageText : theme.muted }}>{opt.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : null}
              theme={theme}
              style={{ flex: 1, minWidth: 0, display: 'flex' }}
            >
              <RankedBarChart
                items={ranked}
                theme={theme}
                accent={accent}
                formatValue={formatMoney}
                sortMode={rankedSort}
                showUnits={rankedUnits}
                monthLabelText={monthLabel(selectedMonth.year, selectedMonth.month)}
                emptyNoun={rankedUnits ? 'products' : 'entries'}
              />
            </ChartCard>
          ) : null}
        </View>
      ) : null}

      {!hideRecorded ? (
        <View
          role="region"
          aria-label="Recorded entries"
          style={{
            borderWidth: 1,
            borderColor: theme.cardBorder,
            borderRadius: 12,
            backgroundColor: theme.cardBg,
            shadowColor: '#000',
            shadowOpacity: 0.03,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 1 }
          }}
        >
          <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: recordedVisible ? 1 : 0, borderBottomColor: theme.cardBorder, flexWrap: 'wrap', borderRadius: 11, position: 'relative', zIndex: 50, overflow: 'visible' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', minWidth: 0 }}>
              <Text accessibilityRole="heading" style={{ fontSize: 14, fontWeight: '800', color: theme.pageText }}>Recorded Entries</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: accent.accentSoft, borderWidth: 1, borderColor: accent.accentSoftStrong, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999 }}>
                <Filter size={12} color={accent.accentDark} />
                <Text style={{ fontSize: 11, fontWeight: '700', color: accent.accentDark }}>{drillLabel}</Text>
              </View>
              <Text style={{ fontSize: 11, color: theme.muted, fontVariant: ['tabular-nums'] }}>
                {visibleRecordedItems.length} of {recordedItems.length}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: isMobile ? 'flex-start' : 'flex-end', width: isMobile ? '100%' : undefined }}>
              <View style={{ display: recordedVisible ? 'flex' : 'none', flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: isMobile ? 'flex-start' : 'flex-end', width: isMobile ? '100%' : undefined }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: theme.cardBorder, borderRadius: 8, paddingHorizontal: 8, backgroundColor: theme.softBg, minWidth: isMobile ? 0 : 180, width: isMobile ? '100%' : undefined }}>
                <Search size={13} color={theme.muted} />
                <TextInput
                  value={entrySearch}
                  onChangeText={setEntrySearch}
                  placeholder="Search entries"
                  placeholderTextColor={theme.subtle}
                  accessibilityLabel="Search entries by description, reference number or source"
                  style={{ height: 30, flex: 1, minWidth: 0, fontSize: 12, color: theme.pageText }}
                />
                {entrySearch ? (
                  <TouchableOpacity
                    onPress={() => setEntrySearch('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    title="Clear search"
                    style={{ padding: 2 }}
                  >
                    <X size={12} color={theme.muted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View ref={sourceDropdownRef} style={{ position: 'relative', zIndex: 60 }}>
                <TouchableOpacity
                  onPress={() => setEntrySourceOpen(open => !open)}
                  onKeyDown={(e) => { if (e?.key === 'Escape') setEntrySourceOpen(false); }}
                  accessibilityRole="button"
                  accessibilityLabel={`Source filter: ${entrySource === 'all' ? 'All Sources' : prettifyLabel(entrySource)}`}
                  accessibilityState={{ expanded: entrySourceOpen }}
                  title="Filter by source"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 10, borderWidth: 1, borderColor: entrySource === 'all' ? theme.cardBorder : accent.accentSoftStrong, borderRadius: 8, backgroundColor: entrySource === 'all' ? theme.softBg : accent.accentSoft }}
                >
                  <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: entrySource === 'all' ? theme.muted : accent.accentDark, maxWidth: 150 }}>
                    {entrySource === 'all' ? 'All Sources' : prettifyLabel(entrySource)}
                  </Text>
                  <ChevronDown size={13} color={entrySource === 'all' ? theme.muted : accent.accentDark} />
                </TouchableOpacity>

                {entrySourceOpen ? (
                  <View style={{ position: 'absolute', top: 36, right: isMobile ? undefined : 0, left: isMobile ? 0 : undefined, minWidth: 210, maxHeight: 264, backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder, borderRadius: 10, paddingVertical: 4, shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, zIndex: 100 }}>
                    <ScrollView style={{ maxHeight: 256 }} showsVerticalScrollIndicator={true}>
                      {['all', ...recordedSourceOptions].map((option) => {
                        const label = option === 'all' ? 'All Sources' : prettifyLabel(option);
                        const isOn = entrySource === option;
                        return (
                          <TouchableOpacity
                            key={`src-${option}`}
                            onPress={() => { setEntrySource(option); setEntrySourceOpen(false); }}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isOn }}
                            accessibilityLabel={`Show entries from ${label}`}
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: isOn ? theme.softBg : 'transparent' }}
                          >
                            <View style={{ width: 12 }}>
                              {isOn ? <Check size={12} color={accent.accentDark} /> : null}
                            </View>
                            <Text numberOfLines={1} style={{ flex: 1, fontSize: 12, fontWeight: isOn ? '800' : '600', color: theme.pageText }}>{label}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                ) : null}
              </View>

              {drill ? (
                <TouchableOpacity
                  onPress={() => setDrill(null)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt }}
                  accessibilityRole="button"
                  accessibilityLabel="Clear the selected period filter"
                  title="Back to the whole month"
                >
                  <X size={12} color={theme.muted} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>Show All</Text>
                </TouchableOpacity>
              ) : null}
              </View>

              {isCollapsibleRecorded ? (
                <TouchableOpacity
                  onPress={() => setRecordedOpen(open => !open)}
                  accessibilityRole="button"
                  accessibilityLabel={recordedVisible ? 'Hide recorded entries' : 'Show recorded entries'}
                  accessibilityState={{ expanded: recordedVisible }}
                  title={recordedVisible ? 'Hide recorded entries' : 'Show recorded entries'}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>{recordedVisible ? 'Hide entries' : 'Show entries'}</Text>
                  {recordedVisible ? <ChevronUp size={13} color={theme.muted} /> : <ChevronDown size={13} color={theme.muted} />}
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {recordedVisible ? (renderRecordedEntries
            ? renderRecordedEntries({ items: visibleRecordedItems, drill, theme, accent, formatMoney, formatLongDate, clearDrill: () => setDrill(null) })
            : (
              <DefaultRecordedEntries
                items={visibleRecordedItems}
                totalCount={recordedItems.length}
                theme={theme}
                accent={accent}
                onViewItem={onViewItem}
                onDeleteItem={onDeleteItem}
                isAdmin={isAdmin}
                isMobile={isMobile}
                sortKey={entrySort.key}
                sortDir={entrySort.dir}
                onSort={handleEntrySort}
                sourceKeyOf={recordedSourceKey}
                sourceColorOf={(key) => recordedSourceColors.get(key)}
                isFiltered={Boolean(entrySearch.trim()) || entrySource !== 'all'}
                monthLabelText={monthLabel(selectedMonth.year, selectedMonth.month)}
              />
            )) : null}
        </View>
      ) : null}

      {undated > 0 ? (
        <Text style={{ fontSize: 10, color: theme.subtle }}>
          {undated} record{undated === 1 ? '' : 's'} without a readable date were excluded from charts.
        </Text>
      ) : null}
    </View>
  );
}

// Words that must keep their capitals when a raw underscore string is cleaned.
const KEEP_ACRONYMS = new Set(['PETC', 'STC', 'KM100', 'VAT', 'BIR', 'OR', 'SI', 'SM', 'PH', 'POS', 'GCASH', 'ATM', 'IT', 'ID', 'KM', 'RG', 'BDO', 'BPI']);

/**
 * "Scanned_SALES_#2-2108" -> "Scanned Sales #2-2108". Underscores become
 * spaces, runs of spaces collapse, and all-caps words are sentence-cased
 * unless they are a known acronym such as PETC.
 */
function prettifyLabel(value) {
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

// Badge colours keep AA contrast against their tinted background in both themes.
const SOURCE_BADGE_TONES = {
  '#10b981': { light: { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0' }, dark: { bg: 'rgba(16,185,129,0.16)', fg: '#6ee7b7', border: 'rgba(16,185,129,0.35)' } },
  '#6366f1': { light: { bg: '#eef2ff', fg: '#4338ca', border: '#c7d2fe' }, dark: { bg: 'rgba(99,102,241,0.18)', fg: '#a5b4fc', border: 'rgba(99,102,241,0.4)' } },
  '#f59e0b': { light: { bg: '#fffbeb', fg: '#b45309', border: '#fde68a' }, dark: { bg: 'rgba(245,158,11,0.18)', fg: '#fcd34d', border: 'rgba(245,158,11,0.4)' } },
  '#0ea5e9': { light: { bg: '#f0f9ff', fg: '#0369a1', border: '#bae6fd' }, dark: { bg: 'rgba(14,165,233,0.18)', fg: '#7dd3fc', border: 'rgba(14,165,233,0.4)' } },
  '#8b5cf6': { light: { bg: '#f5f3ff', fg: '#6d28d9', border: '#ddd6fe' }, dark: { bg: 'rgba(139,92,246,0.18)', fg: '#c4b5fd', border: 'rgba(139,92,246,0.4)' } },
  '#ef4444': { light: { bg: '#fef2f2', fg: '#b91c1c', border: '#fecaca' }, dark: { bg: 'rgba(239,68,68,0.18)', fg: '#fca5a5', border: 'rgba(239,68,68,0.4)' } },
  '#f97316': { light: { bg: '#fff7ed', fg: '#c2410c', border: '#fed7aa' }, dark: { bg: 'rgba(249,115,22,0.18)', fg: '#fdba74', border: 'rgba(249,115,22,0.4)' } },
  '#3b82f6': { light: { bg: '#eff6ff', fg: '#1d4ed8', border: '#bfdbfe' }, dark: { bg: 'rgba(59,130,246,0.18)', fg: '#93c5fd', border: 'rgba(59,130,246,0.4)' } },
  '#94a3b8': { light: { bg: '#f1f5f9', fg: '#475569', border: '#e2e8f0' }, dark: { bg: 'rgba(148,163,184,0.18)', fg: '#cbd5e1', border: 'rgba(148,163,184,0.4)' } },
};

function sourceBadgeTone(color, isLight) {
  const tone = SOURCE_BADGE_TONES[color] || SOURCE_BADGE_TONES['#94a3b8'];
  return isLight ? tone.light : tone.dark;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function entryDateParts(dateKey) {
  const p = parseYMD(dateKey);
  if (!p) return { main: '—', sub: '' };
  const dt = new Date(p.year, p.month - 1, p.day);
  return { main: `${MONTHS_SHORT[p.month - 1]} ${p.day}, ${p.year}`, sub: WEEKDAY_SHORT[dt.getDay()] };
}

function entryTitleOf(item) {
  const raw = item.title || item.itemName || item.particulars || item.description || item.fileName || item.establishment || 'Entry';
  return prettifyLabel(raw) || 'Entry';
}

// A second line only appears when it adds information the title does not hold.
function entryMetaOf(item, title) {
  const ref = item.orSiNo || item.previewData?.orSiNo || item.previewData?.or_si_no || item.itemNo || item.previewData?.itemNo;
  if (ref && !title.toLowerCase().includes(String(ref).toLowerCase())) return `Ref ${prettifyLabel(ref)}`;
  const description = prettifyLabel(item.description || item.notes || '');
  if (description && description.toLowerCase() !== title.toLowerCase()) return description;
  return '';
}

function DefaultRecordedEntries({
  items,
  totalCount,
  theme,
  accent,
  onViewItem,
  onDeleteItem,
  isAdmin,
  isMobile,
  sortKey,
  sortDir,
  onSort,
  sourceKeyOf,
  sourceColorOf,
  isFiltered,
  monthLabelText
}) {
  const [hoverId, setHoverId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const total = items.reduce((sum, it) => sum + (Number(it.__amount) || 0), 0);
  const colDate = { width: 128, flexShrink: 0 };
  const colDesc = { flex: 2.2, minWidth: 200 };
  const colSource = { flex: 1.15, minWidth: 150 };
  const colAmount = { width: 140, flexShrink: 0 };
  const colAction = { width: 88, flexShrink: 0 };
  const headerCell = { fontSize: 10, fontWeight: '800', color: theme.muted, letterSpacing: 0.6, textTransform: 'uppercase' };

  const sortIcon = (key) => {
    if (sortKey !== key) return <ArrowUpDown size={11} color={theme.subtle} />;
    return sortDir === 'asc' ? <ArrowUp size={11} color={accent.accentDark} /> : <ArrowDown size={11} color={accent.accentDark} />;
  };

  const sortAria = (key) => (sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none');

  const header = (
    <View role="row" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingRight: 16, paddingVertical: 10, backgroundColor: theme.softBg, borderBottomWidth: 1, borderBottomColor: theme.cardBorder }}>
      <TouchableOpacity
        role="columnheader"
        aria-sort={sortAria('date')}
        onPress={() => onSort('date')}
        accessibilityRole="button"
        accessibilityLabel={`Sort by date, currently ${sortAria('date')}`}
        title="Sort by date"
        style={{ ...colDate, flexDirection: 'row', alignItems: 'center', gap: 4 }}
      >
        <Text style={headerCell}>Date</Text>
        {sortIcon('date')}
      </TouchableOpacity>
      <View role="columnheader" style={colDesc}>
        <Text style={headerCell}>Description</Text>
      </View>
      <View role="columnheader" style={colSource}>
        <Text style={headerCell}>Source</Text>
      </View>
      <TouchableOpacity
        role="columnheader"
        aria-sort={sortAria('amount')}
        onPress={() => onSort('amount')}
        accessibilityRole="button"
        accessibilityLabel={`Sort by amount, currently ${sortAria('amount')}`}
        title="Sort by amount"
        style={{ ...colAmount, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}
      >
        <Text style={[headerCell, { textAlign: 'right' }]}>Amount</Text>
        {sortIcon('amount')}
      </TouchableOpacity>
      <View role="columnheader" style={colAction}>
        <Text style={[headerCell, { textAlign: 'right' }]}>Action</Text>
      </View>
    </View>
  );

  const body = items.length ? items.map((item, idx) => {
    const title = entryTitleOf(item);
    const meta = entryMetaOf(item, title);
    const date = entryDateParts(item.__dateKey);
    const sourceLabel = prettifyLabel(sourceKeyOf(item)) || 'Unspecified';
    const sourceColor = sourceColorOf(sourceKeyOf(item));
    const tone = sourceBadgeTone(sourceColor, theme.isLight);
    const amount = Number(item.__amount) || 0;
    const rowId = item.id || `${item.__dateKey}-${idx}`;
    const isHover = hoverId === rowId;
    const isFocused = focusId === rowId;
    return (
      <TouchableOpacity
        key={rowId}
        role="row"
        tabIndex={0}
        onPress={() => onViewItem && onViewItem(item)}
        onMouseEnter={() => setHoverId(rowId)}
        onMouseLeave={() => setHoverId(null)}
        onFocus={() => setFocusId(rowId)}
        onBlur={() => setFocusId(null)}
        onKeyDown={(e) => {
          if (e?.key === 'Enter' || e?.key === ' ') {
            e?.preventDefault?.();
            onViewItem && onViewItem(item);
          }
        }}
        accessibilityRole="button"
        accessibilityLabel={`Open entry details for ${title}, ${formatMoney(amount)}, ${sourceLabel}`}
        title="View entry details"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingRight: 16,
          paddingLeft: 13,
          paddingVertical: 14,
          borderTopWidth: idx === 0 ? 0 : 1,
          borderTopColor: theme.cardBorder,
          // A reserved left accent doubles as the keyboard focus indicator.
          borderLeftWidth: 3,
          borderLeftColor: isFocused ? accent.accent : 'transparent',
          backgroundColor: isFocused ? theme.softBgAlt : (isHover ? theme.softBg : 'transparent')
        }}
      >
        <View role="cell" style={colDate}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.pageText, fontVariant: ['tabular-nums'] }}>{date.main}</Text>
          {date.sub ? <Text style={{ fontSize: 10, color: theme.subtle, marginTop: 2 }}>{date.sub}</Text> : null}
        </View>

        <View role="cell" style={[colDesc, { minWidth: 0 }]}>
          <Text numberOfLines={1} style={{ fontSize: 12.5, fontWeight: '700', color: theme.pageText }}>{title}</Text>
          {meta ? <Text numberOfLines={1} style={{ fontSize: 10, color: theme.subtle, marginTop: 2 }}>{meta}</Text> : null}
        </View>

        <View role="cell" style={[colSource, { minWidth: 0 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', maxWidth: '100%', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 9999, backgroundColor: tone.bg, borderWidth: 1, borderColor: tone.border }}>
            <View style={{ width: 6, height: 6, borderRadius: 9999, backgroundColor: sourceColor || '#94a3b8', flexShrink: 0 }} />
            <Text numberOfLines={1} style={{ fontSize: 10.5, fontWeight: '700', color: tone.fg }}>{sourceLabel}</Text>
          </View>
        </View>

        <View role="cell" style={[colAmount, { alignItems: 'flex-end' }]}>
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: amount < 0 ? theme.danger : theme.pageText, fontVariant: ['tabular-nums'] }}>
            {formatMoney(amount)}
          </Text>
        </View>

        <View role="cell" style={{ ...colAction, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
          {onViewItem ? (
            <TouchableOpacity
              onPress={(e) => { e?.stopPropagation?.(); onViewItem(item); }}
              style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}
              accessibilityRole="button"
              accessibilityLabel={`View entry details for ${title}`}
              title="View entry details"
            >
              <Eye size={13} color={theme.muted} />
            </TouchableOpacity>
          ) : null}
          {isAdmin && onDeleteItem ? (
            <TouchableOpacity
              onPress={(e) => { e?.stopPropagation?.(); onDeleteItem(item.id, title); }}
              style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: isLightColor(theme) ? '#fecaca' : 'rgba(239,68,68,0.35)', backgroundColor: theme.dangerSoft, alignItems: 'center', justifyContent: 'center' }}
              accessibilityRole="button"
              accessibilityLabel={`Delete entry ${title}`}
              title="Delete entry"
            >
              <Trash2 size={13} color={theme.danger} />
            </TouchableOpacity>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  }) : (
    <View style={{ paddingVertical: 36, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <View style={{ width: 40, height: 40, borderRadius: 9999, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }}>
        <SearchX size={17} color={theme.subtle} />
      </View>
      <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted, textAlign: 'center' }}>
        {isFiltered ? 'No entries match your search or source filter.' : `No recorded entries for ${monthLabelText}.`}
      </Text>
      {isFiltered ? <Text style={{ fontSize: 11, color: theme.subtle, textAlign: 'center' }}>Clear the search or pick All Sources.</Text> : null}
    </View>
  );

  const footer = (
    <View role="row" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingRight: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: theme.cardBorder, backgroundColor: theme.softBg, borderBottomLeftRadius: 11, borderBottomRightRadius: 11 }}>
      <Text style={{ flex: 1, fontSize: 11, color: theme.muted, fontVariant: ['tabular-nums'] }}>
        {`Showing ${items.length} of ${totalCount} entries`}
      </Text>
      <Text style={{ width: 140, flexShrink: 0, textAlign: 'right', fontSize: 12, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'] }}>
        {`Total: ${formatMoney(total)}`}
      </Text>
      <View style={{ width: 88, flexShrink: 0 }} />
    </View>
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={isMobile} contentContainerStyle={{ minWidth: isMobile ? 760 : '100%' }}>
      <View role="table" aria-label="Recorded entries ledger" style={{ flex: 1, minWidth: isMobile ? 760 : undefined }}>
        {header}
        {body}
        {footer}
      </View>
    </ScrollView>
  );
}

function isLightColor(theme) { return !!theme.isLight; }
