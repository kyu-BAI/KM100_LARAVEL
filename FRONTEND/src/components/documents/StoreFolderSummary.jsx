import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { TrendingUp, DollarSign, Receipt, Package, Layers, Building2, Calendar } from 'lucide-react';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import { classifyLedgerItem, formatCompactMoney, formatMoney, parseYMD } from '../../utils/incomeAnalytics';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// The four folders every branch store keeps. Kept in the same visual order as
// the sidebar so the summary reads left-to-right like the directory tree.
// `income` is derived (sales − expenses) and never accumulated from rows, so it
// always agrees with the Income view. Legacy manually typed income rows are
// therefore ignored here too.
const FOLDER_DEFS = [
  {
    key: 'sales',
    label: 'Money In (Sales)',
    color: '#10b981',
    soft: '#ecfdf5',
    border: '#a7f3d0',
    Icon: TrendingUp
  },
  {
    key: 'income',
    label: 'Profit (Net)',
    color: '#3b82f6',
    soft: '#eff6ff',
    border: '#bfdbfe',
    Icon: DollarSign,
    derived: true
  },
  {
    key: 'expenses',
    label: 'Money Out (Expenses)',
    color: '#ef4444',
    soft: '#fef2f2',
    border: '#fecaca',
    Icon: Receipt
  },
  {
    key: 'consumables',
    label: 'Supplies Value',
    color: '#f59e0b',
    soft: '#fffbeb',
    border: '#fde68a',
    Icon: Package
  }
];

const COMPANY_BRANCHES = [
  { key: 'petc', label: 'PETC', color: BRANDS.petc.palette.primary },
  { key: 'knoah', label: 'Knoah Mari', color: BRANDS.knoahMari.palette.primary },
  { key: 'red', label: 'Red Goose', color: BRANDS.redGoose.palette.primary },
  { key: 'stc', label: 'STC', color: BRANDS.stc.palette.primary }
];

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

// Uses the shared parser so the summary's monthly chart buckets records on the
// same dates as the Income view (it tolerates legacy day/month swaps).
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
  // Sales/expense rules live in the shared income helper so the dashboard and
  // the Income view can never disagree about what counts.
  const kind = classifyLedgerItem(item);
  if (kind) return kind;
  if (categoryOf(item).includes('consumable')) return 'consumables';
  return null;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function useSummaryTheme(isLight) {
  return useMemo(() => ({
    cardBg: isLight ? '#ffffff' : '#1e293b',
    cardBorder: isLight ? '#e5e2dc' : '#334155',
    softBg: isLight ? '#f8fafc' : '#0f172a',
    textPrimary: isLight ? '#0f172a' : '#f8fafc',
    textMuted: isLight ? '#64748b' : '#94a3b8',
    track: isLight ? '#eef2f7' : '#243247',
    shadow: isLight ? '0 1px 3px rgba(0, 0, 0, 0.06)' : '0 1px 3px rgba(0, 0, 0, 0.35)'
  }), [isLight]);
}

function FolderCard({ folder, count, series, theme, onOpenFolder }) {
  const { Icon } = folder;
  // Derived folders (income) can be negative, so bars scale by magnitude and
  // losses are drawn red instead of collapsing into the empty track.
  const maxValue = Math.max(...series.map(point => Math.abs(point.value)), 1);

  return (
    <TouchableOpacity
      onPress={() => onOpenFolder?.(folder)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${folder.label} folder (${count} ${folder.derived ? 'sales/expense records' : 'files'})`}
      title={`Open ${folder.label}`}
      style={{
        flexBasis: 168,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 150,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.cardBorder,
        backgroundColor: theme.cardBg,
        boxShadow: theme.shadow,
        gap: 6,
        cursor: 'pointer'
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, minWidth: 0 }}>
          <View style={{
            width: 26,
            height: 26,
            borderRadius: 7,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: folder.soft
          }}>
            <Icon size={14} color={folder.color} />
          </View>
          <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '800', color: theme.textPrimary }}>
            {folder.label}
          </Text>
        </View>
        <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textMuted }}>
          {folder.derived
            ? `${count} ${count === 1 ? 'row' : 'rows'}`
            : `${count} ${count === 1 ? 'file' : 'files'}`}
        </Text>
      </View>

      <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '800', color: folder.derived && folder.total < 0 ? '#ef4444' : folder.color }}>
        {formatMoney(folder.total)}
      </Text>
      {folder.derived && (
        <Text numberOfLines={1} style={{ fontSize: 8.5, fontWeight: '600', color: theme.textMuted, marginTop: -3 }}>
          Auto · sales − expenses
        </Text>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 34 }}>
        {series.map(point => (
          <View key={point.key} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <View style={{
              width: '72%',
              height: point.value !== 0 ? Math.max(4, (Math.abs(point.value) / maxValue) * 22) : 2,
              borderRadius: 2,
              backgroundColor: point.value < 0 ? '#ef4444' : point.value > 0 ? folder.color : theme.track
            }} />
            <Text style={{ fontSize: 7, fontWeight: '600', color: theme.textMuted, marginTop: 2 }}>
              {point.label}
            </Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

function CompanyComparisonCard({ companies, theme }) {
  const maxActivity = Math.max(...companies.map(c => Math.max(c.sales, c.expenses, Math.abs(c.profit))), 1);

  return (
    <View style={{
      flexBasis: 280,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 250,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
        <Building2 size={14} color={theme.textMuted} />
        <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.textPrimary }}>
          Profit by Company
        </Text>
      </View>
      <Text style={{ fontSize: 10, color: theme.textMuted, marginBottom: 12 }}>
        Side-by-side comparison across all branches
      </Text>

      <View style={{ gap: 11 }}>
        {companies.map(c => {
          const isLoss = c.profit < 0;
          const barColor = isLoss ? '#ef4444' : c.color;
          const barPct = c.profit !== 0 ? Math.max(4, (Math.abs(c.profit) / maxActivity) * 100) : 0;
          return (
            <View key={c.key} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: theme.textPrimary }}>
                  {c.label}
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '800', color: isLoss ? '#ef4444' : '#10b981' }}>
                  {`${isLoss ? 'Loss ' : 'Profit '}${formatCompactMoney(Math.abs(c.profit))}`}
                </Text>
              </View>
              <View style={{ height: 7, borderRadius: 4, backgroundColor: theme.track, overflow: 'hidden' }}>
                <View style={{
                  height: '100%',
                  width: `${barPct}%`,
                  borderRadius: 4,
                  backgroundColor: barColor
                }} />
              </View>
              <Text style={{ fontSize: 9.5, color: theme.textMuted }}>
                {`In: ${formatCompactMoney(c.sales)}  ·  Out: ${formatCompactMoney(c.expenses)}`}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function MoneyFlowCard({ monthly, selectedMonthKey, selectedMonthLabel, onSelectMonth, theme }) {
  const latestWithData = [...monthly].reverse().find(p => p.moneyIn > 0 || p.moneyOut > 0) || monthly[monthly.length - 1] || null;
  const [hoveredKey, setHoveredKey] = useState(null);
  const isSingleMonth = Boolean(selectedMonthKey);
  const singleMonthPoint = isSingleMonth
    ? (monthly.find(p => p.key === selectedMonthKey) || { key: selectedMonthKey, label: selectedMonthLabel, moneyIn: 0, moneyOut: 0 })
    : null;
  const effectiveKey = selectedMonthKey || hoveredKey || latestWithData?.key;
  const activePoint = monthly.find(p => p.key === effectiveKey) || latestWithData;

  if (isSingleMonth && singleMonthPoint) {
    const profit = round2(singleMonthPoint.moneyIn - singleMonthPoint.moneyOut);
    const isLoss = profit < 0;
    const maxSingle = Math.max(singleMonthPoint.moneyIn, singleMonthPoint.moneyOut, Math.abs(profit), 1);
    const rows = [
      { label: 'Money In (Sales)', amount: singleMonthPoint.moneyIn, color: '#10b981' },
      { label: 'Money Out (Expenses)', amount: singleMonthPoint.moneyOut, color: '#ef4444' },
      { label: isLoss ? 'Net Loss' : 'Profit (What is Left)', amount: Math.abs(profit), color: isLoss ? '#ef4444' : '#2563eb', isNet: true }
    ];

    return (
      <View style={{
        flexBasis: 320,
        flexGrow: 1.2,
        flexShrink: 1,
        minWidth: 260,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.cardBorder,
        backgroundColor: theme.cardBg,
        boxShadow: theme.shadow
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.textPrimary }}>
            {`${selectedMonthLabel} · Sales vs. Expenses`}
          </Text>
          <TouchableOpacity
            onPress={() => onSelectMonth?.('all')}
            style={{
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 6,
              backgroundColor: theme.softBg,
              borderWidth: 1,
              borderColor: theme.cardBorder
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textMuted }}>
              Show All Months
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={{ fontSize: 10.5, color: theme.textMuted, marginBottom: 14 }}>
          {singleMonthPoint.moneyIn === 0 && singleMonthPoint.moneyOut === 0
            ? `No sales or expenses recorded in ${selectedMonthLabel}.`
            : isLoss
              ? `You spent ${formatMoney(Math.abs(profit))} more than you earned in ${selectedMonthLabel}.`
              : `You earned ${formatMoney(profit)} more than you spent in ${selectedMonthLabel}.`}
        </Text>

        <View style={{ gap: 14 }}>
          {rows.map(row => {
            const pct = row.amount > 0 ? Math.max(4, Math.round((row.amount / maxSingle) * 100)) : 0;
            return (
              <View key={row.label} style={{ gap: 5 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.textPrimary }}>
                    {row.label}
                  </Text>
                  <Text style={{ fontSize: 12.5, fontWeight: '800', color: row.amount === 0 ? theme.textMuted : row.color }}>
                    {row.isNet && isLoss ? `-${formatMoney(row.amount)}` : formatMoney(row.amount)}
                  </Text>
                </View>
                <View style={{ height: 12, borderRadius: 6, backgroundColor: theme.track, overflow: 'hidden' }}>
                  <View style={{
                    height: '100%',
                    width: `${pct}%`,
                    borderRadius: 6,
                    backgroundColor: row.color
                  }} />
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  const maxRaw = Math.max(...monthly.map(p => Math.max(p.moneyIn, p.moneyOut)), 0);
  const ceiling = niceAxisMax(maxRaw) || 1;
  const maxBarPx = 104;

  return (
    <View style={{
      flexBasis: 320,
      flexGrow: 1.2,
      flexShrink: 1,
      minWidth: 260,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <View>
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.textPrimary }}>
            Monthly Sales vs. Expenses
          </Text>
          <Text style={{ fontSize: 10, color: theme.textMuted, marginTop: 1 }}>
            Jan – Dec · Scroll left/right and tap any month
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#10b981' }} />
            <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textPrimary }}>Money In</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#ef4444' }} />
            <Text style={{ fontSize: 10, fontWeight: '700', color: theme.textPrimary }}>Money Out</Text>
          </View>
        </View>
      </View>

      {/* Scrollable month columns (all 12 months Jan–Dec) with direct value labels above bars */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        style={{ marginTop: 14 }}
        contentContainerStyle={{
          flexGrow: 1,
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 6,
          paddingBottom: 8,
          borderBottomWidth: 1,
          borderBottomColor: theme.track
        }}
      >
        {monthly.map(p => {
          const isSelected = activePoint?.key === p.key;
          const hasData = p.moneyIn > 0 || p.moneyOut > 0;
          const inH = p.moneyIn > 0 ? Math.max(8, Math.round((p.moneyIn / ceiling) * maxBarPx)) : 0;
          const outH = p.moneyOut > 0 ? Math.max(8, Math.round((p.moneyOut / ceiling) * maxBarPx)) : 0;

          return (
            <TouchableOpacity
              key={p.key}
              activeOpacity={0.75}
              onMouseEnter={() => setHoveredKey(p.key)}
              onPress={() => {
                setHoveredKey(p.key);
                if (onSelectMonth) {
                  onSelectMonth(selectedMonthKey === p.key ? 'all' : p.key);
                }
              }}
              style={{
                minWidth: 64,
                flex: 1,
                alignItems: 'center',
                paddingVertical: 6,
                paddingHorizontal: 4,
                borderRadius: 8,
                backgroundColor: isSelected ? theme.softBg : 'transparent',
                borderWidth: isSelected ? 1 : 0,
                borderColor: isSelected ? theme.cardBorder : 'transparent'
              }}
            >
              <View style={{ height: maxBarPx + 18, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4 }}>
                {/* Money In column */}
                <View style={{ alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  {p.moneyIn > 0 && (
                    <Text numberOfLines={1} style={{ fontSize: 8, fontWeight: '700', color: '#059669', marginBottom: 2 }}>
                      {formatCompactMoney(p.moneyIn)}
                    </Text>
                  )}
                  <View style={{
                    width: 14,
                    height: inH > 0 ? inH : 3,
                    borderRadius: 3,
                    backgroundColor: inH > 0 ? '#10b981' : theme.track
                  }} />
                </View>

                {/* Money Out column */}
                <View style={{ alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  {p.moneyOut > 0 && (
                    <Text numberOfLines={1} style={{ fontSize: 8, fontWeight: '700', color: '#dc2626', marginBottom: 2 }}>
                      {formatCompactMoney(p.moneyOut)}
                    </Text>
                  )}
                  <View style={{
                    width: 14,
                    height: outH > 0 ? outH : 3,
                    borderRadius: 3,
                    backgroundColor: outH > 0 ? '#ef4444' : theme.track
                  }} />
                </View>
              </View>

              <Text style={{ fontSize: 10, fontWeight: isSelected ? '800' : '600', color: isSelected ? theme.textPrimary : theme.textMuted, marginTop: 6 }}>
                {p.label}
              </Text>
              <Text numberOfLines={1} style={{ fontSize: 8.5, fontWeight: '700', color: !hasData ? theme.textMuted : (p.moneyIn - p.moneyOut) < 0 ? '#ef4444' : '#2563eb' }}>
                {hasData ? formatCompactMoney(p.moneyIn - p.moneyOut) : '—'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Selected month plain-English breakdown */}
      {activePoint && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 10 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: theme.textPrimary }}>
            {`${activePoint.label} Summary:`}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#ecfdf5' }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#047857' }}>
                {`In: ${formatMoney(activePoint.moneyIn)}`}
              </Text>
            </View>
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#fef2f2' }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#b91c1c' }}>
                {`Out: ${formatMoney(activePoint.moneyOut)}`}
              </Text>
            </View>
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: (activePoint.moneyIn - activePoint.moneyOut) < 0 ? '#fef2f2' : '#eff6ff' }}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: (activePoint.moneyIn - activePoint.moneyOut) < 0 ? '#b91c1c' : '#1d4ed8' }}>
                {`${(activePoint.moneyIn - activePoint.moneyOut) < 0 ? 'Loss' : 'Profit'}: ${formatMoney(Math.abs(activePoint.moneyIn - activePoint.moneyOut))}`}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

export default React.memo(function StoreFolderSummary({
  items = [],
  scopeLabel = '',
  isLight = true,
  onOpenFolder,
  palette
}) {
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
    const totals = {};
    const counts = {};
    FOLDER_DEFS.forEach(folder => {
      totals[folder.key] = 0;
      counts[folder.key] = 0;
    });

    let recordCount = 0;
    for (const item of scopedItems) {
      const key = folderOfItem(item);
      if (!key) continue; // includes legacy manually typed income rows
      totals[key] += amountOf(item);
      counts[key] += 1;
      recordCount += 1;
    }

    // Income is derived, exactly like the Income view: sales − expenses. Its
    // count is the number of source records, not income rows.
    totals.income = round2(totals.sales - totals.expenses);
    counts.income = counts.sales + counts.expenses;

    const folders = FOLDER_DEFS.map(folder => ({
      ...folder,
      total: totals[folder.key],
      count: counts[folder.key]
    }));

    return { folders, totals, counts, recordCount };
  }, [scopedItems]);

  // All 12 calendar months (Jan–Dec) of the current year.
  const monthly = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const points = [];
    for (let m = 0; m < 12; m += 1) {
      points.push({
        key: `${currentYear}-${pad2(m + 1)}`,
        label: MONTHS_SHORT[m],
        moneyIn: 0,
        moneyOut: 0,
        byFolder: {}
      });
    }

    const pointByKey = new Map(points.map(point => [point.key, point]));

    for (const item of items) {
      const parsed = itemDateKey(item);
      if (!parsed) continue;
      const monthKey = `${parsed.year}-${pad2(parsed.month)}`;
      const point = pointByKey.get(monthKey);
      if (!point) continue;

      const key = folderOfItem(item);
      if (!key) continue;
      const amount = amountOf(item);
      point.byFolder[key] = (point.byFolder[key] || 0) + amount;
    }

    // Same derivation per month, and money-in is sales only so the income
    // figure is not counted twice.
    for (const point of points) {
      const sales = point.byFolder.sales || 0;
      const expenses = point.byFolder.expenses || 0;
      point.byFolder.income = round2(sales - expenses);
      point.moneyIn = round2(sales);
      point.moneyOut = round2(expenses);
    }

    return points;
  }, [items]);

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
  const totalRecords = summary.recordCount;

  return (
    <View style={{ gap: 10 }}>
      {/* Clean Header + Month Selector Dropdown */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <View style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: p.soft,
            borderWidth: 1,
            borderColor: p.softBorder
          }}>
            <Layers size={16} color={p.primary} />
          </View>
          <View style={{ minWidth: 0 }}>
            <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '800', color: theme.textPrimary }}>
              {isAllBranches ? 'Company Overview · All Branches' : `Store Summary · ${scopeLabel}`}
            </Text>
            <Text numberOfLines={1} style={{ fontSize: 10.5, color: theme.textMuted }}>
              {`${totalRecords} recorded ${totalRecords === 1 ? 'file' : 'files'} (${activeMonthOption.label}) · Click any card below to open its folder`}
            </Text>
          </View>
        </View>

        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: theme.cardBorder,
          backgroundColor: theme.cardBg,
          boxShadow: theme.shadow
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
              paddingRight: 4
            }}
          >
            {monthOptions.map(opt => (
              <option
                key={opt.key}
                value={opt.key}
                style={{
                  backgroundColor: isLight ? '#ffffff' : '#1e293b',
                  color: isLight ? '#0f172a' : '#f8fafc'
                }}
              >
                {opt.label}
              </option>
            ))}
          </select>
        </View>
      </View>

      {/* Per-subfolder cards with a 12-month mini trend */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {summary.folders.map(folder => (
          <FolderCard
            key={folder.key}
            folder={folder}
            count={folder.count}
            series={monthly.map(point => ({
              key: point.key,
              label: point.label,
              value: point.byFolder[folder.key] || 0
            }))}
            theme={theme}
            onOpenFolder={onOpenFolder}
          />
        ))}
      </View>

      {/* Clear Charts: 12-Month Money Flow + Company Comparison (for All Branches) */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <MoneyFlowCard
          monthly={monthly}
          selectedMonthKey={selectedMonth === 'all' ? null : selectedMonth}
          selectedMonthLabel={activeMonthOption.label}
          onSelectMonth={(mKey) => setSelectedMonth(mKey)}
          theme={theme}
        />
        {isAllBranches && <CompanyComparisonCard companies={companies} theme={theme} />}
      </View>
    </View>
  );
});
