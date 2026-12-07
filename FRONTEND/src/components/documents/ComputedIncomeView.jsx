import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import {
  Activity,
  CalendarDays,
  Check,
  ChevronDown,
  DollarSign,
  Percent,
  Receipt,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import {
  buildExpenseBreakdown,
  buildIncomeSeries,
  formatCompactMoney,
  formatMoney,
  formatRangeLabel,
  INCOME_PERIODS
} from '../../utils/incomeAnalytics';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';

/**
 * Auto-computed income dashboard.
 *
 * Income is never typed here: every figure is `sales - expenses` for the
 * selected period, derived from the sales and expense records the branch
 * already stores. The dropdown switches the aggregation window
 * (daily / weekly / monthly / yearly) and the chart + breakdown follow it.
 */

function useTheme(isLight) {
  return useMemo(() => ({
    cardBg: isLight ? '#ffffff' : '#1e293b',
    cardBorder: isLight ? '#e2e8f0' : '#334155',
    softBg: isLight ? '#f8fafc' : '#0f172a',
    textPrimary: isLight ? '#0f172a' : '#f8fafc',
    textMuted: isLight ? '#64748b' : '#94a3b8',
    track: isLight ? '#e2e8f0' : '#334155',
    gridLine: isLight ? '#eef2f7' : '#243247',
    shadow: isLight
      ? '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)'
      : '0 1px 3px rgba(0, 0, 0, 0.35)'
  }), [isLight]);
}

function Card({ theme, style, children }) {
  return (
    <View style={[{
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }, style]}>
      {children}
    </View>
  );
}

function KpiTile({ label, value, hint, icon: Icon, accent, valueColor, theme }) {
  return (
    <View style={{
      flexBasis: 190,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 165,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{
        width: 30,
        height: 30,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.softBg,
        borderWidth: 1,
        borderColor: theme.cardBorder,
        flexShrink: 0
      }}>
        <Icon size={14} color={accent} />
      </View>
      <View style={{ minWidth: 0, flex: 1 }}>
        <Text numberOfLines={1} style={{ fontSize: 9.5, fontWeight: '700', color: theme.textMuted, letterSpacing: 0.4 }}>
          {label}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 17, fontWeight: '800', color: valueColor || accent }}>
          {value}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 9.5, color: theme.textMuted }}>
          {hint}
        </Text>
      </View>
    </View>
  );
}

function PeriodDropdown({ value, onChange, theme, isMobile }) {
  const [open, setOpen] = useState(false);
  const active = INCOME_PERIODS.find(period => period.key === value) || INCOME_PERIODS[0];

  return (
    <View style={{ width: isMobile ? '100%' : 188, alignSelf: isMobile ? 'stretch' : 'flex-end' }}>
      <TouchableOpacity
        onPress={() => setOpen(prev => !prev)}
        accessibilityRole="button"
        accessibilityLabel={`Income time period: ${active.label}. Change period`}
        accessibilityState={{ expanded: open }}
        title="Select the income time period"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          minWidth: 132,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: open ? '#2563eb' : theme.cardBorder,
          backgroundColor: theme.cardBg
        }}
      >
        <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.textPrimary }}>
          {active.label}
        </Text>
        <ChevronDown size={14} color={theme.textMuted} />
      </TouchableOpacity>

      {/*
        The menu is laid out in normal flow (below the trigger) rather than as an
        absolute overlay: react-native-web paints later siblings such as the
        chart on top of absolutely positioned popups, which hid the options and
        made them unclickable. In flow nothing can cover it.
      */}
      {open && (
        <View style={{
          marginTop: 6,
          paddingVertical: 4,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: theme.cardBorder,
          backgroundColor: theme.cardBg,
          boxShadow: '0 10px 24px -8px rgba(15, 23, 42, 0.35)'
        }}>
          {INCOME_PERIODS.map(period => {
            const selected = period.key === value;
            return (
              <TouchableOpacity
                key={period.key}
                onPress={() => {
                  onChange(period.key);
                  setOpen(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Show ${period.label.toLowerCase()} income, ${period.hint.toLowerCase()}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  backgroundColor: selected ? theme.softBg : 'transparent'
                }}
              >
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontSize: 11.5, fontWeight: selected ? '800' : '600', color: theme.textPrimary }}>
                    {period.label}
                  </Text>
                  <Text style={{ fontSize: 9.5, color: theme.textMuted }}>{period.hint}</Text>
                </View>
                {selected && <Check size={13} color="#2563eb" />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

/**
 * Branded income columns: a light brand-coloured column for sales and a solid
 * brand-coloured column for net income per period, with red reserved strictly
 * for losses. The y-axis is rounded to a readable maximum with gridlines, and
 * tapping a column reveals its exact sales and net income.
 */

const SALES_COLOR = '#10b981';
const EXPENSE_COLOR = '#ef4444';
const LOSS_COLOR = '#ef4444';

function LegendItem({ color, label, theme }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textPrimary }}>{label}</Text>
    </View>
  );
}

/**
 * Simple Sales vs Expenses Bar Chart:
 * Green bar = Money In (Sales), Red bar = Money Out (Expenses).
 * Hovering or tapping any period shows exact Sales, Expenses, and Profit.
 */
function SimpleSalesVsExpensesChart({ buckets, unit, theme, showBarLabels }) {
  const [selectedKey, setSelectedKey] = useState(null);
  const activeBucket = buckets.find(b => b.key === selectedKey) || null;

  const count = Math.max(buckets.length, 1);
  const maxVal = buckets.reduce((max, b) => Math.max(max, b.sales, b.expenses), 0);
  const ceiling = niceAxisMax(maxVal) || 1;

  const svgW = 680;
  const svgH = 190;
  const padTop = 16;
  const padBottom = 6;
  const plotH = svgH - padTop - padBottom;
  const yFor = (val) => padTop + ((ceiling - val) / ceiling) * plotH;
  const zeroY = yFor(0);

  const ticks = [ceiling, ceiling / 2, 0];
  const isScrollableDaily = buckets.length > 14;
  const colW = svgW / count;
  const barW = Math.max(5, Math.min(22, colW * 0.3));
  const barGap = Math.max(2, Math.min(5, colW * 0.07));
  const minChartWidth = isScrollableDaily ? count * 46 : undefined;

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, marginBottom: 12, flexWrap: 'wrap' }}>
        <LegendItem color={SALES_COLOR} label="Money In (Sales)" theme={theme} />
        <LegendItem color={EXPENSE_COLOR} label="Money Out (Expenses)" theme={theme} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {/* Fixed Y-axis labels */}
        <View style={{ width: 46, height: svgH, position: 'relative', flexShrink: 0 }}>
          {ticks.map((val, idx) => (
            <Text
              key={`y-${idx}`}
              numberOfLines={1}
              style={{
                position: 'absolute',
                left: 0,
                right: 4,
                top: Math.max(0, Math.min(yFor(val) - 6, svgH - 12)),
                textAlign: 'right',
                fontSize: 8.5,
                fontWeight: '600',
                color: theme.textMuted
              }}
            >
              {formatCompactMoney(val)}
            </Text>
          ))}
        </View>

        {/* Scrollable Plot + Every-Day X-axis labels */}
        <ScrollView
          horizontal={isScrollableDaily}
          showsHorizontalScrollIndicator={isScrollableDaily}
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, minWidth: minChartWidth }}
        >
          <View style={{ width: '100%' }}>
            <View style={{ height: svgH, position: 'relative' }}>
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                preserveAspectRatio="none"
                style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
              >
                {ticks.map((val, idx) => {
                  const ly = yFor(val);
                  return (
                    <line
                      key={`gl-${idx}`}
                      x1={0}
                      x2={svgW}
                      y1={ly}
                      y2={ly}
                      stroke={val === 0 ? theme.track : theme.gridLine}
                      strokeWidth={val === 0 ? 1.5 : 1}
                    />
                  );
                })}

                {buckets.map((b, idx) => {
                  const cx = idx * colW + colW / 2;
                  const isSelected = b.key === selectedKey;
                  const salesH = b.sales > 0 ? Math.max(3, zeroY - yFor(b.sales)) : 0;
                  const expH = b.expenses > 0 ? Math.max(3, zeroY - yFor(b.expenses)) : 0;
                  return (
                    <g key={`bars-${b.key}`}>
                      {isSelected && (
                        <rect
                          x={idx * colW + 2}
                          y={padTop}
                          width={Math.max(4, colW - 4)}
                          height={plotH}
                          rx={4}
                          fill={theme.softBg}
                          opacity={0.85}
                        />
                      )}
                      {salesH > 0 && (
                        <rect
                          x={cx - barW - barGap / 2}
                          y={zeroY - salesH}
                          width={barW}
                          height={salesH}
                          rx={3}
                          fill={SALES_COLOR}
                        />
                      )}
                      {expH > 0 && (
                        <rect
                          x={cx + barGap / 2}
                          y={zeroY - expH}
                          width={barW}
                          height={expH}
                          rx={3}
                          fill={EXPENSE_COLOR}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row' }}>
                {buckets.map(bucket => {
                  const selected = bucket.key === selectedKey;
                  return (
                    <TouchableOpacity
                      key={`hit-${bucket.key}`}
                      activeOpacity={0.7}
                      onMouseEnter={() => setSelectedKey(bucket.key)}
                      onPress={() => setSelectedKey(selected ? null : bucket.key)}
                      accessibilityRole="button"
                      accessibilityLabel={`${bucket.rangeLabel || bucket.label}: sales ${formatMoney(bucket.sales)}, expenses ${formatMoney(bucket.expenses)}, profit ${formatMoney(bucket.income)}`}
                      style={{ flex: 1, height: '100%' }}
                    />
                  );
                })}
              </View>
            </View>

            {/* X-axis period labels (every single day/week/month/year shown) */}
            <View style={{ flexDirection: 'row', marginTop: 4 }}>
              {buckets.map(bucket => (
                <View key={bucket.key} style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ fontSize: 8.5, fontWeight: '600', color: theme.textMuted, whiteSpace: 'nowrap' }}>
                    {bucket.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* Net Profit summary row under bars */}
            {(showBarLabels || isScrollableDaily) && (
              <View style={{ flexDirection: 'row', marginTop: 3, marginBottom: 4 }}>
                {buckets.map(b => {
                  const hasActivity = b.sales > 0 || b.expenses > 0;
                  return (
                    <View key={`net-${b.key}`} style={{ flex: 1, alignItems: 'center' }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 8,
                          fontWeight: '700',
                          color: !hasActivity ? theme.textMuted : b.income < 0 ? LOSS_COLOR : SALES_COLOR
                        }}
                      >
                        {hasActivity ? formatCompactMoney(b.income) : '—'}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Plain-English breakdown for the hovered / tapped period */}
      <View style={{ marginTop: 12, minHeight: 40 }}>
        {activeBucket ? (
          <View style={{
            paddingHorizontal: 12,
            paddingVertical: 9,
            borderRadius: 8,
            backgroundColor: theme.softBg,
            borderWidth: 1,
            borderColor: theme.cardBorder,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8
          }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: theme.textPrimary }}>
              {activeBucket.rangeLabel || activeBucket.label}
            </Text>
            <Text style={{ fontSize: 10.5, fontWeight: '600', color: theme.textMuted }}>
              {`Money In: ${formatMoney(activeBucket.sales)}  ·  Money Out: ${formatMoney(activeBucket.expenses)}  ·  `}
              <Text style={{ fontWeight: '800', color: activeBucket.income < 0 ? LOSS_COLOR : SALES_COLOR }}>
                {`${activeBucket.income < 0 ? 'Loss' : 'Profit'}: ${formatMoney(Math.abs(activeBucket.income))}`}
              </Text>
            </Text>
          </View>
        ) : (
          <Text style={{ fontSize: 10, color: theme.textMuted }}>
            {`Tip: Hover or tap any ${unit} bar above to see its exact Money In, Money Out, and Profit.`}
          </Text>
        )}
      </View>
    </View>
  );
}

/**
 * Simple "Where Your Money Went" Breakdown Card.
 */
function ExpenseBreakdownCard({ breakdown, theme }) {
  const { topItems, totalExpenses } = breakdown;

  return (
    <Card theme={theme}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Receipt size={15} color={EXPENSE_COLOR} />
          <View>
            <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.textPrimary }}>
              Where Your Money Went (Top Expenses)
            </Text>
            <Text style={{ fontSize: 10, color: theme.textMuted }}>
              Biggest expenses in this time period
            </Text>
          </View>
        </View>
        <Text style={{ fontSize: 12, fontWeight: '800', color: EXPENSE_COLOR }}>
          {formatMoney(totalExpenses)}
        </Text>
      </View>

      {topItems.length === 0 ? (
        <View style={{ paddingVertical: 16, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 10.5, color: theme.textMuted }}>
            No expenses recorded in this time period.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {topItems.map((entry, idx) => (
            <View key={`${entry.name}-${idx}`} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text numberOfLines={1} style={{ flex: 1, fontSize: 11, fontWeight: '700', color: theme.textPrimary }}>
                  {`${idx + 1}. ${entry.name}`}
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '800', color: theme.textPrimary }}>
                  {`${formatMoney(entry.amount)} `}
                  <Text style={{ fontSize: 9.5, fontWeight: '600', color: theme.textMuted }}>
                    {`(${entry.sharePct.toFixed(0)}% of expenses)`}
                  </Text>
                </Text>
              </View>
              <View style={{ height: 7, borderRadius: 4, backgroundColor: theme.track, overflow: 'hidden' }}>
                <View style={{
                  width: `${Math.max(4, Math.min(100, entry.sharePct))}%`,
                  height: '100%',
                  borderRadius: 4,
                  backgroundColor: EXPENSE_COLOR,
                  opacity: Math.max(0.45, 0.95 - idx * 0.12)
                }} />
              </View>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

// The chart should carry the establishment's own colour even when an admin
// (corporate orange) opens a branch folder, so resolve from the scope label.
function resolveChartPalette(scopeLabel, fallbackPalette) {
  const scope = (scopeLabel || '').toLowerCase();
  if (scope.includes('knoah')) return BRANDS.knoahMari.palette;
  if (scope.includes('red')) return BRANDS.redGoose.palette;
  if (scope.includes('petc')) return BRANDS.petc.palette;
  if (scope.includes('stc')) return BRANDS.stc.palette;
  return fallbackPalette || DEFAULT_BRAND.palette;
}

// Rounds the axis ceiling up to a readable 1 / 2 / 2.5 / 5 × 10^n step.
function niceAxisMax(value) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const base = 10 ** Math.floor(Math.log10(value));
  const normalized = value / base;
  const step = normalized <= 1 ? 1
    : normalized <= 2 ? 2
      : normalized <= 2.5 ? 2.5
        : normalized <= 5 ? 5
          : 10;
  return step * base;
}

export default React.memo(function ComputedIncomeView({
  items = [],
  scopeLabel = '',
  isLight = true,
  isMobile = false,
  lastSyncedAt = null,
  isSyncing = false,
  onRefresh,
  palette = null
}) {
  const theme = useTheme(isLight);
  const [period, setPeriod] = useState('monthly');

  const { buckets, totals, undatedCount, recordCount, hasData, period: meta } = useMemo(
    () => buildIncomeSeries(items, period),
    [items, period]
  );

  const expenseBreakdown = useMemo(
    () => buildExpenseBreakdown(items, period, new Date(), 5),
    [items, period]
  );

  const showBarLabels = !isMobile && buckets.length <= 12;
  const incomeColor = totals.income < 0 ? '#ef4444' : '#10b981';
  const marginPct = totals.sales > 0 ? (totals.income / totals.sales) * 100 : null;
  const marginColor = marginPct === null ? theme.textMuted : marginPct >= 25 ? '#10b981' : marginPct >= 10 ? '#f59e0b' : '#ef4444';
  const keepPerHundred = marginPct !== null ? Math.max(0, Math.round(marginPct)) : null;
  const scopeText = scopeLabel ? `${scopeLabel} only` : 'All establishments';
  const bestBucket = buckets.reduce(
    (best, bucket) => (bucket.income > best.income ? bucket : best),
    { income: 0, label: '—' }
  );
  // Weekly view: spell out the exact window (Monday → Sunday) of the shown weeks.
  const windowRange = meta.key === 'weekly' && buckets.length > 0
    ? formatRangeLabel(buckets[0].startYMD, buckets[buckets.length - 1].endYMD)
    : '';
  const clock = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })
    : '';

  return (
    <View style={{ gap: 14 }}>
      {/* Header: what this screen is and where the numbers come from */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <View style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isLight ? '#ecfdf5' : 'rgba(16, 185, 129, 0.15)',
            borderWidth: 1,
            borderColor: isLight ? '#a7f3d0' : 'rgba(16, 185, 129, 0.3)'
          }}>
            <Activity size={18} color="#10b981" />
          </View>
          <View style={{ minWidth: 0 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: theme.textPrimary }}>
              Income · auto-calculated
            </Text>
            <Text style={{ fontSize: 11.5, color: theme.textMuted }}>
              {`${scopeText} · sales − expenses · updates automatically from recorded documents`}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 999,
            backgroundColor: isLight ? '#ecfdf5' : 'rgba(16, 185, 129, 0.12)',
            borderWidth: 1,
            borderColor: isLight ? '#a7f3d0' : 'rgba(16, 185, 129, 0.3)'
          }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#10b981' }} />
            <Text style={{ fontSize: 10, fontWeight: '800', color: isLight ? '#047857' : '#34d399', letterSpacing: 0.6 }}>
              AUTO
            </Text>
            <Text style={{ fontSize: 10, color: isLight ? '#059669' : '#6ee7b7' }}>
              {isSyncing ? 'Syncing…' : lastSyncedAt ? `Updated ${clock}` : 'Connecting…'}
            </Text>
          </View>

          {onRefresh && (
            <TouchableOpacity
              onPress={onRefresh}
              disabled={isSyncing}
              title="Refresh income from the database"
              accessibilityRole="button"
              accessibilityLabel="Refresh income data"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: theme.cardBorder,
                backgroundColor: theme.cardBg,
                opacity: isSyncing ? 0.55 : 1
              }}
            >
              <RefreshCw size={12} color={theme.textMuted} />
              <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textPrimary }}>
                {isSyncing ? 'Syncing' : 'Refresh'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Period totals for the selected window */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <KpiTile
          label={`MONEY IN (SALES)`}
          value={formatMoney(totals.sales)}
          hint={meta.hint}
          icon={TrendingUp}
          accent="#10b981"
          theme={theme}
        />
        <KpiTile
          label={`MONEY OUT (EXPENSES)`}
          value={formatMoney(totals.expenses)}
          hint={meta.hint}
          icon={DollarSign}
          accent="#ef4444"
          theme={theme}
        />
        <KpiTile
          label={totals.income < 0 ? 'NET LOSS' : 'PROFIT (WHAT IS LEFT)'}
          value={formatMoney(totals.income)}
          hint={totals.income < 0 ? 'Spent more than earned' : `Best ${meta.unit}: ${bestBucket.label}`}
          icon={CalendarDays}
          accent="#2563eb"
          valueColor={incomeColor}
          theme={theme}
        />
        <KpiTile
          label="PROFIT RATE"
          value={marginPct !== null ? `${marginPct.toFixed(0)}%` : '—'}
          hint={keepPerHundred === null ? 'No sales yet' : marginPct < 0 ? 'Loss on sales' : `Keep ₱${keepPerHundred} per ₱100`}
          icon={Percent}
          accent={marginColor}
          valueColor={marginColor}
          theme={theme}
        />
      </View>

      {/* Primary Chart: Simple Money In vs Money Out */}
      <Card theme={theme}>
        <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ minWidth: 0, flex: 1 }}>
            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: theme.textPrimary }}>
              {`${meta.label} Money In vs. Money Out`}
            </Text>
            <Text numberOfLines={2} style={{ fontSize: 10.5, color: theme.textMuted, marginTop: 2 }}>
              {!hasData
                ? `${meta.hint}${windowRange ? ` (${windowRange})` : ''}`
                : totals.income >= 0
                  ? `You earned ${formatMoney(totals.income)} more than you spent (${meta.hint}).`
                  : `You spent ${formatMoney(Math.abs(totals.income))} more than you earned (${meta.hint}).`}
            </Text>
          </View>
          <PeriodDropdown value={period} onChange={setPeriod} theme={theme} isMobile={isMobile} />
        </View>

        {!hasData && (
          <View style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 8,
            backgroundColor: theme.softBg,
            borderWidth: 1,
            borderColor: theme.cardBorder
          }}>
            <Text style={{ fontSize: 10.5, color: theme.textMuted }}>
              {`No sales or expenses recorded for ${scopeLabel || 'this branch'} in this window yet. The chart appears here automatically as documents are recorded.`}
            </Text>
          </View>
        )}

        <View style={{ marginTop: 16 }}>
          <SimpleSalesVsExpensesChart
            buckets={buckets}
            unit={meta.unit}
            theme={theme}
            showBarLabels={showBarLabels}
          />
        </View>

        {/* Source trail */}
        <View style={{ marginTop: 8, gap: 2 }}>
          <Text style={{ fontSize: 9, color: theme.textMuted }}>
            {`Based on ${recordCount} record${recordCount === 1 ? '' : 's'} in ${meta.hint.toLowerCase()} for ${scopeLabel || 'all establishments'}`}
          </Text>
          {undatedCount > 0 && (
            <Text style={{ fontSize: 9, color: theme.textMuted }}>
              {`${undatedCount} record${undatedCount === 1 ? '' : 's'} without a readable receipt date excluded`}
            </Text>
          )}
        </View>
      </Card>

      {/* Top Expenses */}
      <ExpenseBreakdownCard
        breakdown={expenseBreakdown}
        theme={theme}
      />
    </View>
  );
});
