import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { CalendarDays, TrendingUp, Award, Package, Hash, DollarSign, Filter, X, Eye, Trash2, RefreshCw } from 'lucide-react';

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
function dateObjFromKey(key) {
  const p = parseYMD(key);
  if (!p) return null;
  return new Date(p.year, p.month - 1, p.day);
}
function addDays(key, delta) {
  const d = dateObjFromKey(key);
  if (!d) return key;
  d.setDate(d.getDate() + delta);
  return keyFromParts(d.getFullYear(), d.getMonth() + 1, d.getDate());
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
  if (top === 0 && bottom === 0) top = 1;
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

function buildDailySeries(items, rangeDays, anchorKey) {
  const end = anchorKey || todayKey();
  const start = addDays(end, -(rangeDays - 1));
  const totals = new Map();
  for (const it of items) {
    if (it.__dateKey < start || it.__dateKey > end) continue;
    totals.set(it.__dateKey, (totals.get(it.__dateKey) || 0) + (Number(it.__amount) || 0));
  }
  const points = [];
  for (let i = 0; i < rangeDays; i++) {
    const key = addDays(start, i);
    points.push({ key, label: formatShortDate(key), value: totals.get(key) || 0, longLabel: formatLongDate(key) });
  }
  return { points, start, end };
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

function defaultWindow(items, rangeDays) {
  const latest = items.length ? items[items.length - 1].__dateKey : todayKey();
  return buildDailySeries(items, rangeDays, latest);
}

export function KpiCard({ icon: Icon, label, value, hint, theme, accent, valueColor }) {
  return (
    <View style={{
      flex: 1,
      minWidth: 160,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      padding: 16,
      gap: 8,
      shadowColor: '#000',
      shadowOpacity: 0.03,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 }
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Text numberOfLines={1} style={{ flex: 1, fontSize: 11, fontWeight: '700', color: theme.muted, letterSpacing: 0.4, textTransform: 'uppercase' }}>
          {label}
        </Text>
        <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: accent.soft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color={accent.accent} />
        </View>
      </View>
      <Text numberOfLines={1} style={{ fontSize: 22, fontWeight: '800', color: valueColor || theme.pageText, fontVariant: ['tabular-nums'], letterSpacing: -0.3 }}>
        {value}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 11, color: theme.subtle }}>
        {hint}
      </Text>
    </View>
  );
}

function ChartCard({ title, subtitle, right, children, theme, style }) {
  return (
    <View style={{
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      padding: 16,
      gap: 12,
      shadowColor: '#000',
      shadowOpacity: 0.03,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 1 },
      ...(style || {})
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <View style={{ flex: 1, minWidth: 160, gap: 2 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: theme.pageText, letterSpacing: 0.1 }}>{title}</Text>
          {subtitle ? <Text style={{ fontSize: 11, color: theme.muted }}>{subtitle}</Text> : null}
        </View>
        {right ? <View style={{ flexShrink: 0 }}>{right}</View> : null}
      </View>
      {children}
    </View>
  );
}

function RangeToggle({ value, onChange, options, theme, accent }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: theme.softBgAlt, padding: 3, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder }}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 6,
              backgroundColor: active ? accent.accent : 'transparent'
            }}
            accessibilityRole="button"
            accessibilityLabel={`Show ${opt.label} range`}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: active ? '#ffffff' : theme.muted, fontVariant: ['tabular-nums'] }}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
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
  const W = 720;
  const H = 260;
  const pad = { top: 18, right: 18, bottom: 30, left: 52 };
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
      <View style={{ width: '100%', height: 260, position: 'relative' }}>
        {active ? (
          <TooltipBubble
            theme={theme}
            formatValue={formatValue}
            tooltip={{ xPct: (active.x / W) * 100, label: active.longLabel || active.label, value: active.value }}
          />
        ) : null}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="260" style={{ display: 'block' }}>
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

function MonthlyBarChart({ points, theme, accent, selectedKey, onSelect, formatValue }) {
  const [hover, setHover] = useState(null);
  const W = 720;
  const H = 260;
  const pad = { top: 18, right: 16, bottom: 30, left: 52 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const { bottom, span, ticks } = buildAxis(points.map(p => p.value), 4);
  const hasNegative = bottom < 0;
  const groupW = innerW / Math.max(points.length, 1);
  const barW = Math.min(38, groupW * 0.56);
  const yFor = (v) => pad.top + innerH - (((v - bottom) / span) * innerH);
  const baselineY = yFor(0);

  const activeIndex = hover != null ? hover : points.findIndex(p => p.key === selectedKey);
  const active = activeIndex >= 0 ? { ...points[activeIndex], x: pad.left + activeIndex * groupW + groupW / 2, y: yFor(points[activeIndex].value) } : null;

  return (
    <View style={{ width: '100%' }}>
      <View style={{ width: '100%', height: 260, position: 'relative' }}>
        {active ? (
          <TooltipBubble
            theme={theme}
            formatValue={formatValue}
            tooltip={{ xPct: (active.x / W) * 100, label: active.longLabel || active.label, value: active.value }}
          />
        ) : null}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="260" style={{ display: 'block' }}>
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
                  x={xCenter - barW / 2}
                  y={pad.top}
                  width={barW}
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
                  rx={6}
                  fill={fill}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => onSelect && onSelect(p)}
                />
                <text x={xCenter} y={H - 6} textAnchor="middle" fontSize="10" fill={(isActive || isSelected) ? accent.accentDark : theme.axis} fontWeight={(isActive || isSelected) ? '700' : '400'} style={{ fontFamily: 'System, -apple-system, sans-serif' }}>
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      </View>
    </View>
  );
}

function StackedBreakdown({ entries, total, theme, accent, formatValue }) {
  const [hover, setHover] = useState(null);
  const palette = [accent.accent, accent.accentDark, theme.isLight ? '#93c5fd' : '#60a5fa', theme.isLight ? '#cbd5e1' : '#64748b', theme.isLight ? '#e2e8f0' : '#475569'];
  // For expenses use warm neutrals but keep accent as first; for others keep blue/slate neutrals.
  const colors = accent.key === 'expenses'
    ? [accent.accent, '#f87171', '#fca5a5', '#cbd5e1', '#94a3b8', '#e2e8f0']
    : accent.key === 'consumables'
      ? [accent.accent, '#6366f1', '#93c5fd', '#cbd5e1', '#94a3b8', '#e2e8f0']
      : [accent.accent, '#34d399', '#6ee7b7', '#cbd5e1', '#94a3b8', '#e2e8f0'];

  const display = entries.slice(0, 5);
  const otherValue = entries.slice(5).reduce((s, e) => s + e.value, 0);
  if (otherValue > 0) display.push({ label: 'Other', value: otherValue });
  const safeTotal = total > 0 ? total : display.reduce((s, e) => s + e.value, 0);

  if (!display.length || safeTotal <= 0) {
    return <EmptyChart theme={theme} message="No breakdown data recorded yet." />;
  }

  let cursor = 0;
  const segments = display.map((entry, idx) => {
    const pct = (entry.value / safeTotal) * 100;
    const seg = { ...entry, pct, left: cursor, color: entry.color || colors[idx % colors.length], index: idx };
    cursor += pct;
    return seg;
  });

  const active = hover != null ? segments[hover] : null;

  return (
    <View style={{ gap: 14 }}>
      <View style={{ position: 'relative', paddingTop: active ? 44 : 0 }}>
        {active ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: Math.max(0, Math.min(active.left, 70)) + '%', transform: [{ translateX: -60 }] }}>
            <View style={{ backgroundColor: theme.tooltipBg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: theme.isLight ? '#0f172a' : '#475569', minWidth: 140 }}>
              <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: theme.tooltipMuted, marginBottom: 2 }}>{active.label}</Text>
              <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: theme.tooltipText, fontVariant: ['tabular-nums'] }}>{formatValue(active.value)}</Text>
              <Text style={{ fontSize: 10, color: theme.tooltipMuted, marginTop: 2, fontVariant: ['tabular-nums'] }}>{active.pct.toFixed(1)}%</Text>
            </View>
          </View>
        ) : null}
        <View style={{ height: 28, borderRadius: 9999, overflow: 'hidden', flexDirection: 'row', backgroundColor: theme.track, borderWidth: 1, borderColor: theme.cardBorder }}>
          {segments.map((seg, idx) => (
            <TouchableOpacity
              key={seg.label + idx}
              activeOpacity={0.9}
              onPress={() => setHover(hover === idx ? null : idx)}
              // @ts-ignore web hover
              onMouseEnter={() => setHover(idx)}
              onMouseLeave={() => setHover(null)}
              style={{ width: `${Math.max(seg.pct, 0)}%`, height: '100%', backgroundColor: seg.color, borderRightWidth: idx < segments.length - 1 ? 2 : 0, borderRightColor: theme.cardBg }}
              accessibilityRole="button"
              accessibilityLabel={`${seg.label}: ${formatValue(seg.value)} (${seg.pct.toFixed(1)} percent)`}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        {segments.map((seg, idx) => (
          <View key={seg.label + idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: seg.color }} />
            <Text numberOfLines={1} style={{ flex: 1, fontSize: 12, color: theme.pageText, fontWeight: '600' }}>{seg.label}</Text>
            <Text style={{ fontSize: 12, color: theme.muted, fontVariant: ['tabular-nums'], minWidth: 44, textAlign: 'right' }}>{seg.pct.toFixed(1)}%</Text>
            <Text style={{ fontSize: 12, color: theme.pageText, fontWeight: '700', fontVariant: ['tabular-nums'], minWidth: 92, textAlign: 'right' }}>{formatValue(seg.value)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function RankedBarList({ items, theme, accent, formatValue, valueLabel }) {
  if (!items.length) {
    return <EmptyChart theme={theme} message="No ranked items for this period yet." />;
  }
  const max = Math.max(...items.map(i => Math.abs(i.value)), 1);
  return (
    <View style={{ gap: 12 }}>
      {items.map((item, idx) => {
        const pct = Math.max(0, Math.min(100, (Math.abs(item.value) / max) * 100));
        const barColor = item.value < 0 ? theme.danger : accent.accent;
        return (
          <View key={item.label + idx} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                <Text style={{ width: 18, fontSize: 11, fontWeight: '700', color: theme.subtle, fontVariant: ['tabular-nums'] }}>{idx + 1}</Text>
                <Text numberOfLines={1} style={{ flex: 1, fontSize: 12, fontWeight: '700', color: theme.pageText }}>{item.label}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                {item.count != null ? <Text style={{ fontSize: 10, color: theme.muted, fontVariant: ['tabular-nums'] }}>{item.count}x</Text> : null}
                <Text style={{ fontSize: 12, fontWeight: '800', color: theme.pageText, fontVariant: ['tabular-nums'] }}>{formatValue(item.value)}</Text>
              </View>
            </View>
            <View style={{ height: 8, borderRadius: 9999, backgroundColor: theme.track, overflow: 'hidden' }}>
              <View style={{ width: `${pct}%`, height: '100%', borderRadius: 9999, backgroundColor: barColor }} />
            </View>
          </View>
        );
      })}
      {valueLabel ? <Text style={{ fontSize: 10, color: theme.muted, marginTop: 2 }}>{valueLabel}</Text> : null}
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
  isSyncing = false,
  lastSyncedAt = null,
}) {
  const accent = ANALYTICS_VARIANTS[variant] || ANALYTICS_VARIANTS.sales;
  const theme = useTheme(isLight);
  const [rangeDays, setRangeDays] = useState(14);
  const [drill, setDrill] = useState(null); // { type: 'day'|'month', key, label }

  const { list: normalized, undated } = useMemo(() => normalizeItems(items), [items]);
  const latestKey = normalized.length ? normalized[normalized.length - 1].__dateKey : todayKey();
  const latestParts = parseYMD(latestKey) || parseYMD(todayKey());

  const [selectedMonth, setSelectedMonth] = useState({ year: latestParts.year, month: latestParts.month - 1 });

  useEffect(() => {
    const lp = parseYMD(latestKey) || parseYMD(todayKey());
    setSelectedMonth((prev) => {
      // keep user selection if it still has data context? anchor to latest on data source change
      return { year: lp.year, month: lp.month - 1 };
    });
    // Clear any day/month drill so a branch or variant switch never shows stale entries.
    setDrill(null);
  }, [latestKey, variant, scopeLabel]);

  const dailySeries = useMemo(() => buildDailySeries(normalized, rangeDays, latestKey), [normalized, rangeDays, latestKey]);
  const monthlySeries = useMemo(() => buildMonthlySeries(normalized, selectedMonth.year), [normalized, selectedMonth.year]);

  const selectedMonthKey = `${selectedMonth.year}-${pad2(selectedMonth.month + 1)}`;
  const selectedMonthItems = useMemo(() => normalized.filter(it => {
    const p = parseYMD(it.__dateKey);
    return p && p.year === selectedMonth.year && p.month === selectedMonth.month + 1;
  }), [normalized, selectedMonth]);

  const monthTotal = useMemo(() => sum(selectedMonthItems), [selectedMonthItems]);
  const todayK = todayKey();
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
    if (drill.type === 'month') {
      const [y, m] = drill.key.split('-').map(Number);
      return normalized.filter(it => {
        const p = parseYMD(it.__dateKey);
        return p && p.year === y && p.month === m;
      }).sort((a, b) => (a.__dateKey < b.__dateKey ? 1 : -1));
    }
    return normalized;
  }, [drill, normalized, selectedMonthItems]);

  const defaultDrillLabel = `${monthLabel(selectedMonth.year, selectedMonth.month)} (latest month)`;
  const drillLabel = drill ? drill.label : defaultDrillLabel;

  const onSelectDay = (pt) => {
    setDrill({ type: 'day', key: pt.key, label: formatLongDate(pt.key) });
  };
  const onSelectMonth = (pt) => {
    setSelectedMonth({ year: pt.year, month: pt.monthIndex });
    setDrill({ type: 'month', key: pt.key, label: `${MONTHS_SHORT[pt.monthIndex]} ${pt.year}` });
  };

  const kpis = kpiOverrides || [
    {
      key: 'month',
      icon: CalendarDays,
      label: 'Month Total',
      value: formatMoney(monthTotal),
      hint: `${monthLabel(selectedMonth.year, selectedMonth.month)} • ${selectedMonthItems.length} entries`,
      valueColor: accent.accentDark,
    },
    {
      key: 'today',
      icon: TrendingUp,
      label: 'Today',
      value: formatMoney(todayTotal),
      hint: formatLongDate(todayK),
      valueColor: theme.pageText,
    },
    {
      key: 'avg',
      icon: ActivityIcon,
      label: 'Daily Average',
      value: formatMoney(avgPerActiveDay),
      hint: activeDaysCount ? `Across ${activeDaysCount} active day${activeDaysCount === 1 ? '' : 's'}` : 'No active days this month',
      valueColor: theme.pageText,
    },
    {
      key: 'best',
      icon: Award,
      label: variant === 'expenses' ? 'Highest Day' : 'Best Day',
      value: formatMoney(bestDay?.value || 0),
      hint: bestDay ? formatLongDate(bestDay.key) : 'No entries this month',
      valueColor: theme.pageText,
    },
  ];

  const rangeOptions = [
    { value: 7, label: '7D' },
    { value: 14, label: '14D' },
    { value: 30, label: '30D' },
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
          <Text style={{ fontSize: 11, color: theme.subtle }}>
            {headerNote ? `${headerNote} ` : ''}Defaults to the latest recorded date. Click a chart point or bar to filter the recorded entries below.
            {lastSyncedAt ? ` • Updated ${formatClock(lastSyncedAt)}` : ''}
          </Text>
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
            icon={kpi.icon}
            label={kpi.label}
            value={kpi.value}
            hint={kpi.hint}
            theme={theme}
            accent={accent}
            valueColor={kpi.valueColor}
          />
        ))}
      </View>

      <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 12, alignItems: 'stretch' }}>
        <ChartCard
          title="Daily Trend"
          subtitle={`${formatShortDate(dailySeries.start)} – ${formatShortDate(dailySeries.end)} • anchored to latest record`}
          right={<RangeToggle value={rangeDays} onChange={setRangeDays} options={rangeOptions} theme={theme} accent={accent} />}
          theme={theme}
          style={{ flex: isMobile ? undefined : 1.85, minWidth: 0 }}
        >
          <SmoothAreaChart
            points={dailySeries.points}
            theme={theme}
            accent={accent}
            onSelect={onSelectDay}
            selectedKey={drill?.type === 'day' ? drill.key : null}
            formatValue={formatMoney}
          />
        </ChartCard>

        <ChartCard
          title="Monthly Overview"
          subtitle={`${selectedMonth.year} • click a month to drill down`}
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
          style={{ flex: isMobile ? undefined : 1, minWidth: 0 }}
        >
          <MonthlyBarChart
            points={monthlySeries}
            theme={theme}
            accent={accent}
            selectedKey={selectedMonthKey}
            onSelect={onSelectMonth}
            formatValue={formatMoney}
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
              style={{ flex: 1, minWidth: 0 }}
            >
              <StackedBreakdown entries={breakdown.entries} total={breakdown.total} theme={theme} accent={accent} formatValue={formatMoney} />
            </ChartCard>
          ) : null}

          {!hideRanked ? (
            <ChartCard
              title={rankedLabel || (variant === 'expenses' ? 'Top Expenses' : variant === 'consumables' ? 'Most Used Consumables' : variant === 'income' ? 'Top Income Sources' : 'Top Selling Items')}
              subtitle={`${monthLabel(selectedMonth.year, selectedMonth.month)} • ranked by amount`}
              theme={theme}
              style={{ flex: 1, minWidth: 0 }}
            >
              <RankedBarList items={ranked} theme={theme} accent={accent} formatValue={formatMoney} valueLabel={rankedValueLabel} />
            </ChartCard>
          ) : null}
        </View>
      ) : null}

      {!hideRecorded ? (
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: theme.pageText }}>Recorded Entries</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: accent.accentSoft, borderWidth: 1, borderColor: accent.accentSoftStrong, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9999 }}>
                <Filter size={12} color={accent.accentDark} />
                <Text style={{ fontSize: 11, fontWeight: '700', color: accent.accentDark }}>{drillLabel}</Text>
              </View>
              <Text style={{ fontSize: 11, color: theme.muted, fontVariant: ['tabular-nums'] }}>{recordedItems.length} item{recordedItems.length === 1 ? '' : 's'}</Text>
            </View>
            {drill ? (
              <TouchableOpacity
                onPress={() => setDrill(null)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt }}
                accessibilityRole="button"
                accessibilityLabel="Clear entry filter"
              >
                <X size={12} color={theme.muted} />
                <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>Show All</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {renderRecordedEntries
            ? renderRecordedEntries({ items: recordedItems, drill, theme, accent, formatMoney, formatLongDate, clearDrill: () => setDrill(null) })
            : <DefaultRecordedEntries items={recordedItems} theme={theme} accent={accent} onViewItem={onViewItem} onDeleteItem={onDeleteItem} isAdmin={isAdmin} />}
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

function ActivityIcon({ size = 14, color = '#64748b' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}

function DefaultRecordedEntries({ items, theme, accent, onViewItem, onDeleteItem, isAdmin }) {
  if (!items.length) {
    return (
      <View style={{ padding: 24, borderRadius: 12, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.cardBg, alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' }}>
        <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'center' }}>No recorded entries for this filter.</Text>
      </View>
    );
  }
  return (
    <View style={{ borderRadius: 12, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.cardBg, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: theme.softBg, borderBottomWidth: 1, borderBottomColor: theme.cardBorder, gap: 12 }}>
        <Text style={{ width: 110, fontSize: 10, fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: 0.4 }}>Date</Text>
        <Text style={{ flex: 1, fontSize: 10, fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: 0.4 }}>Description</Text>
        <Text style={{ width: 120, fontSize: 10, fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: 0.4, textAlign: 'right' }}>Amount</Text>
        <Text style={{ width: 72, fontSize: 10, fontWeight: '800', color: theme.muted, textTransform: 'uppercase', letterSpacing: 0.4, textAlign: 'right' }}>Action</Text>
      </View>
      {items.map((item, idx) => {
        const title = item.title || item.itemName || item.particulars || item.description || item.establishment || 'Entry';
        const sub = [item.establishment, item.supplier].filter(Boolean).filter(v => v !== title).join(' • ');
        return (
          <View key={item.id || item.__dateKey + '-' + idx} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: idx === items.length - 1 ? 0 : 1, borderBottomColor: theme.cardBorder, gap: 12, backgroundColor: theme.cardBg }}>
            <Text style={{ width: 110, fontSize: 12, color: theme.muted, fontVariant: ['tabular-nums'] }}>{formatShortDate(item.__dateKey)}</Text>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: theme.pageText }}>{title}</Text>
              {sub ? <Text numberOfLines={1} style={{ fontSize: 10, color: theme.subtle, marginTop: 2 }}>{sub}</Text> : null}
            </View>
            <Text style={{ width: 120, fontSize: 12, fontWeight: '800', color: theme.pageText, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{formatMoney(item.__amount || 0)}</Text>
            <View style={{ width: 72, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
              {onViewItem ? (
                <TouchableOpacity onPress={() => onViewItem(item)} style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: theme.cardBorder, backgroundColor: theme.softBgAlt, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel={`View ${title}`}>
                  <Eye size={13} color={theme.muted} />
                </TouchableOpacity>
              ) : null}
              {isAdmin && onDeleteItem ? (
                <TouchableOpacity onPress={() => onDeleteItem(item.id, title)} style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: isLightColor(theme) ? '#fecaca' : 'rgba(239,68,68,0.35)', backgroundColor: theme.dangerSoft, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel={`Delete ${title}`}>
                  <Trash2 size={13} color={theme.danger} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function isLightColor(theme) { return !!theme.isLight; }
