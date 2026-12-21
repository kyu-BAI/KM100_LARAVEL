import React, { useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { Calendar, ChevronRight, ChevronUp, ChevronDown, Minus } from 'lucide-react';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import { classifyLedgerItem, formatCompactMoney, formatMoney, parseYMD } from '../../utils/incomeAnalytics';
import ChartJsCanvas from '../charts/ChartJsCanvas';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const COLORS = {
  moneyIn: '#10b981',
  moneyInDark: '#059669',
  moneyInSoft: '#ecfdf5',
  moneyInBorder: '#a7f3d0',
  moneyOut: '#ef4444',
  moneyOutDark: '#dc2626',
  moneyOutSoft: '#fef2f2',
  moneyOutBorder: '#fecaca',
  profit: '#10b981',
  profitSoft: '#ecfdf5',
  profitBorder: '#a7f3d0',
  supplies: '#4f46e5',
  suppliesSoft: '#eef2ff',
  suppliesBorder: '#c7d2fe',
  amber: '#f59e0b',
  amberDark: '#d97706',
  indigo: '#4f46e5',
  slate: '#64748b',
  slateLight: '#94a3b8',
  grid: '#e2e8f0',
  gridDark: '#334155'
};

const FOLDER_DEFS = [
  {
    key: 'sales',
    label: 'Money In (Sales)',
    color: COLORS.moneyIn,
    soft: COLORS.moneyInSoft,
    border: COLORS.moneyInBorder,
    accent: COLORS.moneyIn
  },
  {
    key: 'income',
    label: 'Profit (Net)',
    color: COLORS.profit,
    soft: COLORS.profitSoft,
    border: COLORS.profitBorder,
    accent: COLORS.moneyIn,
    derived: true
  },
  {
    key: 'expenses',
    label: 'Money Out (Expenses)',
    color: COLORS.moneyOut,
    soft: COLORS.moneyOutSoft,
    border: COLORS.moneyOutBorder,
    accent: COLORS.moneyOut
  },
  {
    key: 'consumables',
    label: 'Supplies Value',
    color: COLORS.supplies,
    soft: COLORS.suppliesSoft,
    border: COLORS.suppliesBorder,
    accent: COLORS.supplies
  }
];

const COMPANY_BRANCHES = [
  { key: 'petc', label: BRANDS.petc.name, color: BRANDS.petc.palette.primary },
  { key: 'knoah', label: BRANDS.knoahMari.name, color: BRANDS.knoahMari.palette.primary },
  { key: 'red', label: BRANDS.redGoose.name, color: BRANDS.redGoose.palette.primary },
  { key: 'stc', label: BRANDS.stc.name, color: BRANDS.stc.palette.primary }
];

const COMPANY_KEY_MAP = {
  petc: 'petc',
  knoah: 'knoahMari',
  red: 'redGoose',
  stc: 'stc'
};

function normalizeCompanyKey(entity = '') {
  const e = String(entity || '').toLowerCase();
  if (e.includes('knoah')) return 'knoah';
  if (e.includes('red')) return 'red';
  if (e.includes('stc')) return 'stc';
  if (e.includes('petc')) return 'petc';
  return 'petc';
}

function niceAxisMax(value) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const base = 10 ** Math.floor(Math.log10(value));
  const n = value / base;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * base;
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function itemDateKey(item) {
  return parseYMD(item?.receiptDate || item?.scannedDate || item?.createdAt || '');
}

function amountOf(item) {
  const value = Number(item?.amount);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function categoryOf(item) {
  return `${item?.category || ''} ${item?.categoryId || ''}`.toLowerCase();
}

function folderOfItem(item) {
  const kind = classifyLedgerItem(item);
  if (kind) return kind;
  if (categoryOf(item).includes('consumable')) return 'consumables';
  return null;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function formatPct(value) {
  if (!Number.isFinite(value)) return '0.0%';
  return `${Math.abs(value).toFixed(1)}%`;
}

function formatPesoFull(value) {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? '-' : '';
  return `${sign}₱${Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function prevMonthKey(ymKey) {
  const [yStr, mStr] = ymKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m) return null;
  if (m === 1) return `${y - 1}-12`;
  return `${y}-${pad2(m - 1)}`;
}

function getMargin(sales, profit) {
  if (!Number.isFinite(sales) || sales <= 0) return null;
  return (profit / sales) * 100;
}

function getExpenseRatio(sales, expenses) {
  if (!Number.isFinite(sales) || sales <= 0) return null;
  return (expenses / sales) * 100;
}

function useSummaryTheme(isLight) {
  return useMemo(() => ({
    cardBg: isLight ? '#ffffff' : '#1e293b',
    cardBorder: isLight ? '#e5e2dc' : '#334155',
    softBg: isLight ? '#f8faf8' : '#0f172a',
    panelBg: isLight ? '#fcfcfa' : '#162033',
    textPrimary: isLight ? '#1f2937' : '#f8fafc',
    textMuted: isLight ? '#64748b' : '#94a3b8',
    textSoft: isLight ? '#94a3b8' : '#64748b',
    track: isLight ? '#eef2f7' : '#243247',
    grid: isLight ? '#e7eaf0' : '#334155',
    shadow: isLight ? '0 1px 2px rgba(15, 23, 42, 0.05), 0 6px 16px rgba(15, 23, 42, 0.03)' : '0 1px 3px rgba(0, 0, 0, 0.35)',
    tooltipBg: isLight ? '#1f2937' : '#f8fafc',
    tooltipText: isLight ? '#f8fafc' : '#0f172a'
  }), [isLight]);
}

function computeDelta(current, previous) {
  if (!Number.isFinite(previous) || previous === 0) {
    if (Number.isFinite(current) && current > 0) return { kind: 'new' };
    return { kind: 'none' };
  }
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  return { kind: 'pct', pct, up: pct >= 0 };
}

function TrendPill({ delta, invert = false, theme }) {
  // invert: for Money Out, decrease is good (green), increase is bad (red)
  if (!delta || delta.kind === 'none') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, backgroundColor: theme.track }}>
        <Minus size={10} color={theme.textMuted} />
        <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textMuted, fontVariant: ['tabular-nums'] }}>No prior data</Text>
      </View>
    );
  }
  if (delta.kind === 'new') {
    const newColor = invert ? theme.textMuted : COLORS.moneyInDark;
    const newBg = invert ? theme.track : '#ecfdf5';
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, backgroundColor: newBg }}>
        <ChevronUp size={10} color={newColor} />
        <Text style={{ fontSize: 10, fontWeight: '700', color: newColor, fontVariant: ['tabular-nums'] }}>New activity</Text>
      </View>
    );
  }
  const isUp = delta.up;
  const isGood = invert ? !isUp : isUp;
  const color = isGood ? COLORS.moneyInDark : COLORS.moneyOutDark;
  const bg = isGood ? '#ecfdf5' : '#fef2f2';
  const Icon = isUp ? ChevronUp : ChevronDown;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, backgroundColor: bg }}>
      <Icon size={10} color={color} />
      <Text style={{ fontSize: 10, fontWeight: '700', color, fontVariant: ['tabular-nums'] }}>
        {`${formatPct(delta.pct)} vs. last mo`}
      </Text>
    </View>
  );
}

function KpiCard({ folder, count, theme, onOpenFolder, delta, ratioLabel, ratioTone, cardBasis = 0, cardMinWidth = 0 }) {
  const isProfit = folder.key === 'income';
  const isExpense = folder.key === 'expenses';
  const displayValue = folder.derived
    ? formatMoney(folder.total)
    : formatMoney(folder.total);
  const valueColor = folder.derived
    ? (folder.total < 0 ? COLORS.moneyOutDark : folder.total === 0 ? theme.textMuted : COLORS.moneyInDark)
    : folder.key === 'expenses'
      ? (folder.total > 0 ? COLORS.moneyOutDark : theme.textPrimary)
      : folder.key === 'sales'
        ? (folder.total > 0 ? COLORS.moneyInDark : theme.textPrimary)
        : theme.textPrimary;

  return (
    <TouchableOpacity
      onPress={() => onOpenFolder?.(folder)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${folder.label} folder`}
      title={`Open ${folder.label}`}
      style={{
        flexBasis: cardBasis,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: cardMinWidth,
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: theme.cardBorder,
        backgroundColor: theme.cardBg,
        boxShadow: theme.shadow,
        gap: 10,
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: theme.textMuted, flex: 1, letterSpacing: 0.1 }}>
          {folder.label}
        </Text>
        <View style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, backgroundColor: theme.softBg, borderWidth: 1, borderColor: theme.cardBorder }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textMuted, fontVariant: ['tabular-nums'] }}>
            {folder.derived ? 'Sales − Expenses' : `${count} ${count === 1 ? 'file' : 'files'}`}
          </Text>
        </View>
      </View>

      <Text
        numberOfLines={1}
        style={{
          fontSize: 24,
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          color: valueColor,
          letterSpacing: -0.5
        }}
      >
        {displayValue}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <TrendPill delta={delta} invert={isExpense} theme={theme} />
        {ratioLabel ? (
          <Text style={{ fontSize: 10.5, fontWeight: '700', color: ratioTone || theme.textMuted, fontVariant: ['tabular-nums'] }}>
            {ratioLabel}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
function ChartTooltip({ x, y, point, theme }) {
  if (!point) return null;
  const isDarkTooltip = theme.tooltipBg !== '#ffffff';
  const moneyInColor = isDarkTooltip ? '#34d399' : '#059669';
  const moneyOutColor = isDarkTooltip ? '#f87171' : '#dc2626';
  const netPositiveColor = isDarkTooltip ? '#a5b4fc' : '#4f46e5';
  const netValue = round2(point.moneyIn - point.moneyOut);
  const lines = [
    { label: 'In', value: point.moneyIn, color: moneyInColor },
    { label: 'Out', value: point.moneyOut, color: moneyOutColor },
    { label: 'Net', value: netValue, color: netValue < 0 ? moneyOutColor : netPositiveColor }
  ];
  const tooltipW = 150;
  const tooltipH = 72;
  const left = Math.min(Math.max(8, x - tooltipW / 2), 800 - tooltipW - 8);
  const top = Math.max(0, y - tooltipH - 12);
  return (
    <g transform={`translate(${left}, ${top})`}>
      <rect x="0" y="0" width={tooltipW} height={tooltipH} rx="8" fill={theme.tooltipBg} opacity="0.96" />
      <text x="10" y="16" fontSize="10" fontWeight="700" fill={theme.tooltipText}>{point.labelFull || point.label}</text>
      {lines.map((l, i) => (
        <g key={l.label} transform={`translate(10, ${32 + i * 14})`}>
          <text fontSize="9.5" fill={theme.tooltipText} opacity="0.8">{l.label}</text>
          <text x={tooltipW - 20} textAnchor="end" fontSize="9.5" fontWeight="700" fill={l.color} style={{ fontVariantNumeric: 'tabular-nums' }}>{formatPesoFull(l.value)}</text>
        </g>
      ))}
    </g>
  );
}

function MoneyFlowCard({ monthly, selectedMonthKey, selectedMonthLabel, onSelectMonth, theme, isLight, cardBasis = 0, cardMinWidth = 0, isStacked = false, isFullWidth = false }) {
  const latestWithData = [...monthly].reverse().find(p => p.moneyIn > 0 || p.moneyOut > 0) || monthly[monthly.length - 1] || null;
  const [hoveredKey, setHoveredKey] = useState(null);

  const effectiveKey = selectedMonthKey || hoveredKey || latestWithData?.key;
  const activePoint = monthly.find(p => p.key === effectiveKey) || latestWithData;

  const monthlyRef = useRef(monthly);
  monthlyRef.current = monthly;
  const selectedKeyRef = useRef(selectedMonthKey);
  selectedKeyRef.current = selectedMonthKey;
  const onSelectMonthRef = useRef(onSelectMonth);
  onSelectMonthRef.current = onSelectMonth;

  const maxVal = Math.max(1, ...monthly.map(p => Math.max(p.moneyIn, p.moneyOut)));
  const ceiling = niceAxisMax(maxVal) || 1;

  const cashflowPlugin = useMemo(() => ({
    id: 'kmCashflowEnhance',
    beforeDatasetsDraw(chart) {
      const active = chart.tooltip?.getActiveElements?.() || [];
      if (!active.length) return;
      const { ctx, chartArea } = chart;
      const x = active[0].element?.x;
      if (!chartArea || !Number.isFinite(x)) return;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(79, 70, 229, 0.35)';
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();
      ctx.restore();
    },
    beforeDatasetDraw(chart, args) {
      if (args.index !== 0) return;
      const { ctx } = chart;
      ctx.save();
      ctx.shadowColor = 'rgba(79, 70, 229, 0.30)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
    },
    afterDatasetDraw(chart, args) {
      if (args.index !== 0) return;
      chart.ctx.restore();
    },
  }), []);

  const chartData = useMemo(() => ({
    labels: monthly.map(p => p.label),
    datasets: [
      {
        type: 'line',
        label: 'Net Profit',
        data: monthly.map(p => round2(p.moneyIn - p.moneyOut)),
        borderColor: COLORS.indigo,
        borderWidth: 2.6,
        tension: 0.32,
        fill: {
          target: 'origin',
          above: 'rgba(79, 70, 229, 0.08)',
          below: 'rgba(239, 68, 68, 0.08)',
        },
        order: 0,
        pointRadius: monthly.map(p => (p.key === effectiveKey ? 5.5 : 3.2)),
        pointHoverRadius: 7,
        pointBorderWidth: 2.2,
        pointBorderColor: COLORS.indigo,
        pointBackgroundColor: monthly.map(p => (p.key === effectiveKey ? COLORS.indigo : '#ffffff')),
      },
      {
        type: 'bar',
        label: 'Money In',
        data: monthly.map(p => round2(p.moneyIn)),
        backgroundColor: (context) => {
          const idx = context.dataIndex;
          const p = monthly[idx];
          const { ctx, chartArea } = context.chart;
          if (!p || p.moneyIn <= 0) return theme.track;
          const isFocus = p.key === effectiveKey || !effectiveKey;
          if (!chartArea) return isFocus ? COLORS.moneyIn : 'rgba(16, 185, 129, 0.45)';
          const grad = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          grad.addColorStop(0, isFocus ? 'rgba(5, 150, 105, 0.98)' : 'rgba(16, 185, 129, 0.55)');
          grad.addColorStop(0.5, isFocus ? 'rgba(16, 185, 129, 0.85)' : 'rgba(16, 185, 129, 0.35)');
          grad.addColorStop(1, 'rgba(16, 185, 129, 0.25)');
          return grad;
        },
        hoverBackgroundColor: COLORS.moneyInDark,
        borderRadius: 5,
        borderSkipped: false,
        barPercentage: 0.72,
        categoryPercentage: 0.68,
        order: 1,
      },
      {
        type: 'bar',
        label: 'Money Out',
        data: monthly.map(p => -round2(p.moneyOut)),
        backgroundColor: (context) => {
          const idx = context.dataIndex;
          const p = monthly[idx];
          const { ctx, chartArea } = context.chart;
          if (!p || p.moneyOut <= 0) return theme.track;
          const isFocus = p.key === effectiveKey || !effectiveKey;
          if (!chartArea) return isFocus ? COLORS.moneyOut : 'rgba(239, 68, 68, 0.45)';
          const grad = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
          grad.addColorStop(0.5, isFocus ? 'rgba(239, 68, 68, 0.85)' : 'rgba(239, 68, 68, 0.38)');
          grad.addColorStop(1, isFocus ? 'rgba(220, 38, 38, 0.98)' : 'rgba(239, 68, 68, 0.55)');
          return grad;
        },
        hoverBackgroundColor: COLORS.moneyOutDark,
        borderRadius: 5,
        borderSkipped: false,
        barPercentage: 0.72,
        categoryPercentage: 0.68,
        order: 2,
      },
    ],
  }), [monthly, effectiveKey, theme.track]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    onClick: (_event, elements) => {
      if (!elements || !elements.length) return;
      const idx = elements[0].index;
      const p = monthlyRef.current[idx];
      if (!p) return;
      setHoveredKey(p.key);
      if (onSelectMonthRef.current) {
        onSelectMonthRef.current(selectedKeyRef.current === p.key ? 'all' : p.key);
      }
    },
    onHover: (event, elements) => {
      const target = event?.native?.target;
      if (target) target.style.cursor = elements?.length ? 'pointer' : 'default';
      if (elements && elements.length > 0) {
        const p = monthlyRef.current[elements[0].index];
        if (p) setHoveredKey(prev => (prev === p.key ? prev : p.key));
      } else {
        setHoveredKey(prev => (prev !== null ? null : prev));
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.tooltipSub || '#cbd5e1',
        bodyColor: theme.tooltipText || '#ffffff',
        padding: 10,
        cornerRadius: 8,
        titleFont: { size: 11.5, weight: '700' },
        bodyFont: { size: 11.5, weight: '600' },
        callbacks: {
          title: (items) => {
            const idx = items?.[0]?.dataIndex ?? -1;
            const p = monthlyRef.current[idx];
            return p ? (MONTHS_FULL[idx] || p.label) : '';
          },
          label: (ctx) => {
            const dsLabel = ctx.dataset?.label || '';
            const raw = Number(ctx.parsed?.y ?? 0);
            if (dsLabel === 'Money Out') return `Money Out: ${formatMoney(Math.abs(raw))}`;
            return `${dsLabel}: ${formatMoney(raw)}`;
          },
          afterBody: (items) => {
            const idx = items?.[0]?.dataIndex ?? -1;
            const p = monthlyRef.current[idx];
            if (!p) return [];
            const net = round2(p.moneyIn - p.moneyOut);
            const margin = getMargin(p.moneyIn, net);
            return margin == null ? [] : [`Margin: ${margin.toFixed(1)}%`];
          },
        },
      },
    },
    scales: {
      x: {
        stacked: false,
        grid: { display: false },
        border: { display: false, dash: [4, 4] },
        ticks: {
          color: (ctx) => {
            const p = monthlyRef.current[ctx.index];
            return p && p.key === effectiveKey ? theme.textPrimary : theme.textMuted;
          },
          font: (ctx) => {
            const p = monthlyRef.current[ctx.index];
            return { size: 10, weight: p && p.key === effectiveKey ? '800' : '600' };
          },
          maxRotation: 0,
        },
      },
      y: {
        min: -ceiling,
        max: ceiling,
        border: { display: false, dash: [4, 4] },
        grid: {
          color: (ctx) => (ctx.tick?.value === 0 ? (isLight ? '#cbd5e1' : '#475569') : theme.grid),
          lineWidth: (ctx) => (ctx.tick?.value === 0 ? 1.2 : 1),
        },
        ticks: {
          color: theme.textSoft,
          font: { size: 9.5 },
          maxTicksLimit: 9,
          callback: (val) => {
            const num = Number(val) || 0;
            if (num === 0) return '₱0';
            if (num < 0) return `-${formatCompactMoney(Math.abs(num)).replace('₱', '')}`;
            return formatCompactMoney(num);
          },
        },
      },
    },
  }), [ceiling, effectiveKey, isLight, theme]);

  const summaryPoint = activePoint || { moneyIn: 0, moneyOut: 0, label: '—' };
  const summaryNet = round2(summaryPoint.moneyIn - summaryPoint.moneyOut);
  const summaryMargin = getMargin(summaryPoint.moneyIn, summaryNet);

  const emptyMonth = selectedMonthKey && summaryPoint.moneyIn === 0 && summaryPoint.moneyOut === 0;

  return (
    <View style={{
      flexBasis: cardBasis,
      flexGrow: isStacked ? 1 : 6,
      flexShrink: 1,
      minWidth: cardMinWidth,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
        <View style={{ flex: 1, minWidth: 180 }}>
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.textPrimary, letterSpacing: 0.1 }}>Monthly Cashflow</Text>
          <Text style={{ fontSize: 10.5, color: theme.textMuted, marginTop: 2 }}>Money in (up) vs. money out (down) · Jan–Dec</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: COLORS.moneyIn }} />
            <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textMuted }}>Money In</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: COLORS.moneyOut }} />
            <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textMuted }}>Money Out</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 12, height: 2, borderRadius: 2, backgroundColor: COLORS.indigo }} />
            <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textMuted }}>Net Profit</Text>
          </View>
        </View>
      </View>

      <View style={{ width: '100%', position: 'relative' }}>
        <ChartJsCanvas
          type="bar"
          data={chartData}
          options={chartOptions}
          plugins={[cashflowPlugin]}
          updateMode="none"
          height={isFullWidth ? 250 : 235}
          accessibilityLabel="Monthly Cashflow Chart"
        />
      </View>

      {/* summary strip / empty state */}
      {emptyMonth ? (
        <View style={{ marginTop: 10, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: theme.softBg, borderWidth: 1, borderColor: theme.cardBorder }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.textMuted }}>No records logged for this period</Text>
          <Text style={{ fontSize: 10.5, color: theme.textSoft, marginTop: 2 }}>Select another month or choose “All Months”.</Text>
        </View>
      ) : (
        <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: theme.cardBorder, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.textPrimary }}>
              {`${(summaryPoint.labelFull || MONTHS_FULL[monthly.findIndex(m => m.key === summaryPoint.key)] || summaryPoint.label)} Summary`}
            </Text>
            {selectedMonthKey ? (
              <TouchableOpacity onPress={() => onSelectMonth?.('all')} style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: theme.softBg, borderWidth: 1, borderColor: theme.cardBorder }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textMuted }}>Show all months</Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ fontSize: 10, color: theme.textSoft }}>Latest month with data</Text>
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Text style={{ fontSize: 11.5, color: theme.textMuted, fontVariant: ['tabular-nums'] }}>
              {'In '}<Text style={{ fontWeight: '800', color: COLORS.moneyInDark }}>{formatMoney(summaryPoint.moneyIn)}</Text>
            </Text>
            <Text style={{ fontSize: 11.5, color: theme.textMuted, fontVariant: ['tabular-nums'] }}>
              {'Out '}<Text style={{ fontWeight: '800', color: COLORS.moneyOutDark }}>{formatMoney(summaryPoint.moneyOut)}</Text>
            </Text>
            <Text style={{ fontSize: 11.5, color: theme.textMuted, fontVariant: ['tabular-nums'] }}>
              {'Net '}<Text style={{ fontWeight: '800', color: summaryNet < 0 ? COLORS.moneyOutDark : COLORS.indigo }}>{formatMoney(summaryNet)}</Text>
            </Text>
            <Text style={{ fontSize: 11.5, color: theme.textMuted, fontVariant: ['tabular-nums'] }}>
              {'Margin '}<Text style={{ fontWeight: '800', color: summaryMargin == null ? theme.textMuted : summaryMargin < 15 ? COLORS.amberDark : COLORS.moneyInDark }}>{summaryMargin == null ? '—' : `${summaryMargin.toFixed(1)}%`}</Text>
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
function marginTone(margin) {
  if (margin == null) return { color: '#64748b', bg: '#f1f5f9', label: 'No sales' };
  if (margin < 0) return { color: COLORS.moneyOutDark, bg: '#fef2f2', label: `${margin.toFixed(1)}%` };
  if (margin < 15) return { color: COLORS.amberDark, bg: '#fffbeb', label: `${margin.toFixed(1)}%` };
  if (margin < 20) return { color: '#475569', bg: '#f1f5f9', label: `${margin.toFixed(1)}%` };
  return { color: COLORS.moneyInDark, bg: '#ecfdf5', label: `${margin.toFixed(1)}%` };
}

function CompanyComparisonCard({ companies, theme, onSelectCompany, cardBasis = 0, cardMinWidth = 0, isStacked = false }) {
  const sorted = [...companies].sort((a, b) => b.profit - a.profit);
  const maxAbsProfit = Math.max(...sorted.map(c => Math.abs(c.profit)), 1);

  return (
    <View style={{
      flexBasis: cardBasis,
      flexGrow: isStacked ? 1 : 4,
      flexShrink: 1,
      minWidth: cardMinWidth,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{ marginBottom: 2 }}>
        <Text style={{ fontSize: 13, fontWeight: '800', color: theme.textPrimary, letterSpacing: 0.1 }}>Profit by Company</Text>
      </View>
      <Text style={{ fontSize: 10.5, color: theme.textMuted, marginBottom: 14 }}>
        Ranked by net profit
      </Text>

      <View style={{ gap: 12 }}>
        {sorted.map(c => {
          const isLoss = c.profit < 0;
          const barColor = isLoss ? COLORS.moneyOut : COLORS.moneyIn;
          const barPct = c.profit !== 0 ? Math.max(4, (Math.abs(c.profit) / maxAbsProfit) * 100) : 0;
          const margin = getMargin(c.sales, c.profit);
          const mTone = marginTone(margin);
          const RowWrapper = onSelectCompany ? TouchableOpacity : View;
          const targetCompanyKey = COMPANY_KEY_MAP[c.key];
          return (
            <RowWrapper
              key={c.key}
              onPress={onSelectCompany && targetCompanyKey ? () => onSelectCompany(targetCompanyKey) : undefined}
              accessibilityRole={onSelectCompany ? 'button' : undefined}
              style={{ gap: 5, cursor: onSelectCompany ? 'pointer' : undefined, paddingVertical: 2 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: barColor, flexShrink: 0 }} />
                  <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: theme.textPrimary, flex: 1 }}>
                    {c.label}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, backgroundColor: mTone.bg }}>
                    <Text style={{ fontSize: 9.5, fontWeight: '700', color: mTone.color, fontVariant: ['tabular-nums'] }}>{mTone.label}</Text>
                  </View>
                  <Text style={{
                    fontSize: 12,
                    fontWeight: '800',
                    fontVariant: ['tabular-nums'],
                    color: isLoss ? COLORS.moneyOutDark : c.profit === 0 ? theme.textMuted : COLORS.moneyInDark,
                    minWidth: 72,
                    textAlign: 'right'
                  }}>
                    {formatCompactMoney(c.profit)}
                  </Text>
                  {onSelectCompany && <ChevronRight size={13} color={theme.textSoft} />}
                </View>
              </View>
              <View style={{ height: 7, borderRadius: 4, backgroundColor: theme.track, overflow: 'hidden' }}>
                <View style={{
                  height: '100%',
                  width: `${barPct}%`,
                  borderRadius: 4,
                  backgroundColor: barColor
                }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ fontSize: 10, color: theme.textSoft, fontVariant: ['tabular-nums'] }}>
                  {`In ${formatCompactMoney(c.sales)}`}
                </Text>
                <Text style={{ fontSize: 10, color: theme.textSoft, fontVariant: ['tabular-nums'] }}>
                  {`Out ${formatCompactMoney(c.expenses)}`}
                </Text>
              </View>
            </RowWrapper>
          );
        })}
      </View>
    </View>
  );
}

function BranchPerformanceTable({ companies, theme, onSelectCompany }) {
  const [sortKey, setSortKey] = useState('profit');
  const [sortDir, setSortDir] = useState('desc');

  const sorted = useMemo(() => {
    const rows = [...companies];
    rows.sort((a, b) => {
      let av = a[sortKey];
      let bv = b[sortKey];
      if (sortKey === 'label') {
        av = String(av || '').toLowerCase();
        bv = String(bv || '').toLowerCase();
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      if (sortKey === 'margin') {
        av = getMargin(a.sales, a.profit);
        bv = getMargin(b.sales, b.profit);
        av = av == null ? -Infinity : av;
        bv = bv == null ? -Infinity : bv;
      }
      if (sortKey === 'share') {
        // share sorted by sales
        av = a.sales;
        bv = b.sales;
      }
      return sortDir === 'asc' ? (av - bv) : (bv - av);
    });
    return rows;
  }, [companies, sortKey, sortDir]);

  const totals = useMemo(() => {
    const t = companies.reduce((acc, c) => {
      acc.sales += c.sales;
      acc.expenses += c.expenses;
      acc.profit += c.profit;
      return acc;
    }, { sales: 0, expenses: 0, profit: 0 });
    return { ...t, margin: getMargin(t.sales, t.profit) };
  }, [companies]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir(key === 'label' ? 'asc' : 'desc');
    }
  };

  const columns = [
    { key: 'label', label: 'Branch', align: 'left', flex: 1.6 },
    { key: 'sales', label: 'Money In', align: 'right', flex: 1 },
    { key: 'expenses', label: 'Money Out', align: 'right', flex: 1 },
    { key: 'profit', label: 'Net Profit', align: 'right', flex: 1 },
    { key: 'margin', label: 'Margin %', align: 'right', flex: 0.8 },
    { key: 'share', label: 'Revenue Share', align: 'left', flex: 1.2 }
  ];

  const SortIcon = ({ colKey }) => {
    if (sortKey !== colKey) return <Text style={{ fontSize: 9, color: theme.textSoft }}>↕</Text>;
    return <Text style={{ fontSize: 9, color: COLORS.indigo }}>{sortDir === 'asc' ? '↑' : '↓'}</Text>;
  };

  const headerCell = (col) => (
    <TouchableOpacity
      key={col.key}
      onPress={() => toggleSort(col.key)}
      style={{ flex: col.flex, minWidth: col.key === 'label' ? 120 : 80, flexDirection: 'row', alignItems: 'center', justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start', gap: 4, paddingVertical: 6 }}
    >
      <Text numberOfLines={1} style={{ fontSize: 10.5, fontWeight: '700', color: sortKey === col.key ? theme.textPrimary : theme.textMuted, letterSpacing: 0.2 }}>{col.label}</Text>
      <SortIcon colKey={col.key} />
    </TouchableOpacity>
  );

  const cellText = (value, color, bold = false, align = 'right') => (
    <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: bold ? '800' : '600', color, fontVariant: ['tabular-nums'], textAlign: align }}>{value}</Text>
  );

  return (
    <View style={{
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
        <View>
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.textPrimary, letterSpacing: 0.1 }}>Branch Performance Summary</Text>
        </View>
      </View>

      <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} contentContainerStyle={{ flexGrow: 1, minWidth: '100%' }}>
        <View style={{ width: '100%', minWidth: 640 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: theme.cardBorder, backgroundColor: theme.softBg, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}>
            {columns.map(headerCell)}
          </View>

          {/* Rows */}
          {sorted.map((c, idx) => {
            const margin = getMargin(c.sales, c.profit);
            const mTone = marginTone(margin);
            const share = totals.sales > 0 ? (c.sales / totals.sales) * 100 : 0;
            const isLoss = c.profit < 0;
            const RowWrap = onSelectCompany ? TouchableOpacity : View;
            const targetCompanyKey = COMPANY_KEY_MAP[c.key];
            return (
              <RowWrap
                key={c.key}
                onPress={onSelectCompany && targetCompanyKey ? () => onSelectCompany(targetCompanyKey) : undefined}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: theme.track,
                  backgroundColor: idx % 2 === 0 ? 'transparent' : (theme.panelBg)
                }}
              >
                <View style={{ flex: 1.6, minWidth: 120, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 7, height: 7, borderRadius: 2, backgroundColor: isLoss ? COLORS.moneyOut : COLORS.moneyIn }} />
                  <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '700', color: theme.textPrimary, flex: 1 }}>{c.label}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 80, alignItems: 'flex-end' }}>{cellText(formatMoney(c.sales), COLORS.moneyInDark, false, 'right')}</View>
                <View style={{ flex: 1, minWidth: 80, alignItems: 'flex-end' }}>{cellText(formatMoney(c.expenses), COLORS.moneyOutDark, false, 'right')}</View>
                <View style={{ flex: 1, minWidth: 80, alignItems: 'flex-end' }}>{cellText(formatMoney(c.profit), isLoss ? COLORS.moneyOutDark : (c.profit === 0 ? theme.textMuted : COLORS.moneyInDark), true, 'right')}</View>
                <View style={{ flex: 0.8, minWidth: 70, alignItems: 'flex-end' }}>
                  <View style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, backgroundColor: mTone.bg }}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: mTone.color, fontVariant: ['tabular-nums'] }}>{margin == null ? '—' : `${margin.toFixed(1)}%`}</Text>
                  </View>
                </View>
                <View style={{ flex: 1.2, minWidth: 110, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <View style={{ flex: 1, height: 6, borderRadius: 4, backgroundColor: theme.track, overflow: 'hidden' }}>
                      <View style={{ height: '100%', width: `${Math.max(0, Math.min(100, share))}%`, backgroundColor: COLORS.indigo, borderRadius: 4 }} />
                    </View>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textMuted, fontVariant: ['tabular-nums'], minWidth: 34, textAlign: 'right' }}>{`${share.toFixed(1)}%`}</Text>
                  </View>
                </View>
              </RowWrap>
            );
          })}

          {/* Totals footer */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 10, backgroundColor: theme.softBg, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, borderTopWidth: 1, borderTopColor: theme.cardBorder }}>
            <View style={{ flex: 1.6, minWidth: 120 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.textPrimary, letterSpacing: 0.3 }}>TOTAL</Text>
            </View>
            <View style={{ flex: 1, minWidth: 80, alignItems: 'flex-end' }}>{cellText(formatMoney(totals.sales), COLORS.moneyInDark, true, 'right')}</View>
            <View style={{ flex: 1, minWidth: 80, alignItems: 'flex-end' }}>{cellText(formatMoney(totals.expenses), COLORS.moneyOutDark, true, 'right')}</View>
            <View style={{ flex: 1, minWidth: 80, alignItems: 'flex-end' }}>{cellText(formatMoney(totals.profit), totals.profit < 0 ? COLORS.moneyOutDark : COLORS.moneyInDark, true, 'right')}</View>
            <View style={{ flex: 0.8, minWidth: 70, alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: totals.margin == null ? theme.textMuted : (totals.margin < 15 ? COLORS.amberDark : COLORS.moneyInDark), fontVariant: ['tabular-nums'] }}>{totals.margin == null ? '—' : `${totals.margin.toFixed(1)}%`}</Text>
            </View>
            <View style={{ flex: 1.2, minWidth: 110, alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textMuted, fontVariant: ['tabular-nums'] }}>100.0%</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
export default React.memo(function StoreFolderSummary({
  items = [],
  scopeLabel = '',
  isLight = true,
  onOpenFolder,
  onSelectCompany,
  palette
}) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 600 && width < 960;
  const isMobileWidth = width < 600;
  const kpiCardBasis = isMobileWidth ? '100%' : isTablet ? '48%' : 0;
  const kpiCardMinWidth = isMobileWidth ? '100%' : isTablet ? 220 : 0;
  const row2Stacked = width < 960;
  const row2CardBasis = row2Stacked ? '100%' : 0;
  const row2CardMinWidth = row2Stacked ? '100%' : 0;
  const p = palette || DEFAULT_BRAND.palette;
  const theme = useSummaryTheme(isLight);
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState('all'); // 'all' | 'YYYY-MM'

  const monthOptions = useMemo(() => ([
    { key: 'all', label: `All Months (${currentYear})` },
    ...MONTHS_FULL.map((name, idx) => ({
      key: `${currentYear}-${pad2(idx + 1)}`,
      label: `${name} ${currentYear}`
    }))
  ]), [currentYear]);

  const activeMonthOption = monthOptions.find(m => m.key === selectedMonth) || monthOptions[0];

  const scopedItems = useMemo(() => {
    if (selectedMonth === 'all') return items;
    return items.filter(item => {
      const parsed = itemDateKey(item);
      if (!parsed) return false;
      return `${parsed.year}-${pad2(parsed.month)}` === selectedMonth;
    });
  }, [items, selectedMonth]);

  const summary = useMemo(() => {
    const totals = { sales: 0, income: 0, expenses: 0, consumables: 0 };
    const counts = { sales: 0, income: 0, expenses: 0, consumables: 0 };
    let recordCount = 0;
    for (const item of scopedItems) {
      const key = folderOfItem(item);
      if (!key) continue;
      totals[key] += amountOf(item);
      counts[key] += 1;
      recordCount += 1;
    }
    totals.income = round2(totals.sales - totals.expenses);
    counts.income = counts.sales + counts.expenses;
    const folders = FOLDER_DEFS.map(folder => ({
      ...folder,
      total: totals[folder.key],
      count: counts[folder.key]
    }));
    return { folders, totals, counts, recordCount };
  }, [scopedItems]);

  // Per-month totals for the full current year (used by chart & comparisons)
  const monthly = useMemo(() => {
    const points = [];
    for (let m = 0; m < 12; m += 1) {
      points.push({
        key: `${currentYear}-${pad2(m + 1)}`,
        label: MONTHS_SHORT[m],
        labelFull: MONTHS_FULL[m],
        moneyIn: 0,
        moneyOut: 0,
        byFolder: { sales: 0, expenses: 0, consumables: 0 }
      });
    }
    const pointByKey = new Map(points.map(point => [point.key, point]));
    for (const item of items) {
      const parsed = itemDateKey(item);
      if (!parsed || parsed.year !== currentYear) continue;
      const monthKey = `${parsed.year}-${pad2(parsed.month)}`;
      const point = pointByKey.get(monthKey);
      if (!point) continue;
      const key = folderOfItem(item);
      if (!key) continue;
      const amount = amountOf(item);
      point.byFolder[key] = (point.byFolder[key] || 0) + amount;
    }
    for (const point of points) {
      const sales = round2(point.byFolder.sales || 0);
      const expenses = round2(point.byFolder.expenses || 0);
      point.moneyIn = sales;
      point.moneyOut = expenses;
      point.profit = round2(sales - expenses);
    }
    return points;
  }, [items, currentYear]);

  // Period-over-period comparison baseline
  const comparison = useMemo(() => {
    const empty = { sales: 0, expenses: 0, income: 0, consumables: 0 };
    if (selectedMonth !== 'all') {
      const prevKey = prevMonthKey(selectedMonth);
      const prevPoint = monthly.find(p => p.key === prevKey);
      if (!prevPoint) return { current: empty, previous: empty };
      return {
        current: { sales: summary.totals.sales, expenses: summary.totals.expenses, income: summary.totals.income, consumables: summary.totals.consumables },
        previous: { sales: prevPoint.moneyIn, expenses: prevPoint.moneyOut, income: prevPoint.profit, consumables: round2(prevPoint.byFolder.consumables || 0) }
      };
    }
    // "All Months" view: compare the latest month with data to the month before it
    const withData = monthly.filter(p => p.moneyIn > 0 || p.moneyOut > 0 || (p.byFolder.consumables || 0) > 0);
    if (withData.length === 0) return { current: empty, previous: empty };
    const latest = withData[withData.length - 1];
    const latestIdx = monthly.findIndex(p => p.key === latest.key);
    const prev = latestIdx > 0 ? monthly[latestIdx - 1] : null;
    return {
      current: { sales: latest.moneyIn, expenses: latest.moneyOut, income: latest.profit, consumables: round2(latest.byFolder.consumables || 0) },
      previous: prev ? { sales: prev.moneyIn, expenses: prev.moneyOut, income: prev.profit, consumables: round2(prev.byFolder.consumables || 0) } : empty
    };
  }, [selectedMonth, monthly, summary.totals]);

  const companies = useMemo(() => {
    const map = new Map(COMPANY_BRANCHES.map(b => [b.key, { ...b, sales: 0, expenses: 0, profit: 0 }]));
    for (const item of scopedItems) {
      const kind = classifyLedgerItem(item);
      if (!kind) continue;
      const key = normalizeCompanyKey(item?.entity);
      const entry = map.get(key);
      if (!entry) continue;
      entry[kind] += amountOf(item);
    }
    return Array.from(map.values()).map(entry => ({
      ...entry,
      sales: round2(entry.sales),
      expenses: round2(entry.expenses),
      profit: round2(entry.sales - entry.expenses)
    }));
  }, [scopedItems]);

  const isAllBranches = !scopeLabel || scopeLabel.toLowerCase().includes('all');
  const comparisonLabel = selectedMonth === 'all' ? 'vs. prior mo' : 'vs. last mo';

  // Build per-card deltas and ratios
  const deltas = {
    sales: computeDelta(comparison.current.sales, comparison.previous.sales),
    income: computeDelta(comparison.current.income, comparison.previous.income),
    expenses: computeDelta(comparison.current.expenses, comparison.previous.expenses),
    consumables: computeDelta(comparison.current.consumables, comparison.previous.consumables)
  };
  const margin = getMargin(summary.totals.sales, summary.totals.income);
  const expenseRatio = getExpenseRatio(summary.totals.sales, summary.totals.expenses);

  return (
    <View style={{ gap: 12 }}>
      {/* Header + Month Selector */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ minWidth: 0, flex: 1 }}>
          <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '800', color: theme.textPrimary, letterSpacing: 0.1 }}>
            {isAllBranches ? 'Company Overview · All Branches' : `Store Summary · ${scopeLabel}`}
          </Text>
          <Text numberOfLines={2} style={{ fontSize: 11, color: theme.textMuted, marginTop: 3 }}>
            {`${activeMonthOption.label} · ${comparisonLabel.replace('vs. ', 'Compared to ')}`}
          </Text>
        </View>

        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingHorizontal: 10,
          paddingVertical: 7,
          borderRadius: 9,
          borderWidth: 1,
          borderColor: theme.cardBorder,
          backgroundColor: theme.cardBg,
          boxShadow: theme.shadow,
          flexShrink: 0
        }}>
          <Calendar size={14} color={p.primary} />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Filter dashboard by month"
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 12,
              fontWeight: 700,
              color: theme.textPrimary,
              cursor: 'pointer',
              paddingRight: 4,
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            {monthOptions.map(opt => (
              <option
                key={opt.key}
                value={opt.key}
                style={{
                  backgroundColor: isLight ? '#ffffff' : '#1e293b',
                  color: isLight ? '#252525' : '#f8fafc'
                }}
              >
                {opt.label}
              </option>
            ))}
          </select>
        </View>
      </View>

      {/* Row 1: KPI cards */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {summary.folders.map(folder => {
          const isProfit = folder.key === 'income';
          const isExpense = folder.key === 'expenses';
          return (
            <KpiCard
              key={folder.key}
              folder={folder}
              count={folder.count}
              theme={theme}
              onOpenFolder={onOpenFolder}
              delta={deltas[folder.key]}
              ratioLabel={isProfit ? (margin == null ? 'Margin —' : `${margin.toFixed(1)}% margin`) : isExpense ? (expenseRatio == null ? 'Ratio —' : `${expenseRatio.toFixed(1)}% of sales`) : null}
              ratioTone={isProfit ? (margin == null ? theme.textMuted : margin < 0 ? COLORS.moneyOutDark : margin < 15 ? COLORS.amberDark : COLORS.moneyInDark) : isExpense ? (expenseRatio == null ? theme.textMuted : expenseRatio > 100 ? COLORS.moneyOutDark : COLORS.slate) : null}
              cardBasis={kpiCardBasis}
              cardMinWidth={kpiCardMinWidth}
            />
          );
        })}
      </View>

      {/* Row 2: Chart + Company ranking */}
      <View style={{ flexDirection: row2Stacked ? 'column' : 'row', flexWrap: row2Stacked ? 'nowrap' : 'wrap', gap: 10, alignItems: 'stretch' }}>
        <MoneyFlowCard
          monthly={monthly}
          selectedMonthKey={selectedMonth === 'all' ? null : selectedMonth}
          selectedMonthLabel={activeMonthOption.label}
          onSelectMonth={(mKey) => setSelectedMonth(mKey)}
          theme={theme}
          isLight={isLight}
          cardBasis={row2CardBasis}
          cardMinWidth={row2CardMinWidth}
          isStacked={row2Stacked}
          isFullWidth={!isAllBranches}
        />
        {isAllBranches && <CompanyComparisonCard companies={companies} theme={theme} onSelectCompany={onSelectCompany} cardBasis={row2CardBasis} cardMinWidth={row2CardMinWidth} isStacked={row2Stacked} />}
      </View>

      {/* Row 3: Branch performance table */}
      {isAllBranches && (
        <BranchPerformanceTable companies={companies} theme={theme} onSelectCompany={onSelectCompany} />
      )}
    </View>
  );
});
