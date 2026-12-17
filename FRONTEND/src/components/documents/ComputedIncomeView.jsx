import React, { useMemo, useState, useCallback } from 'react';
import { View, Text } from 'react-native';
import { AnalyticsDashboard, dateKeyOf, formatMoney } from './AnalyticsDashboard';
import { classifyLedgerItem } from '../../utils/incomeAnalytics';

/**
 * Auto-computed income dashboard.
 * Income is derived, never typed: sales - expenses per the shared classifier.
 * Preserves classifyLedgerItem from utils/incomeAnalytics.js.
 */
export default React.memo(function ComputedIncomeView({
  items = [],
  scopeLabel = '',
  isLight = true,
  isMobile = false,
  lastSyncedAt = null,
  isSyncing = false,
  onRefresh,
  onVisibleItemsChange,
  palette = null
}) {
  // Preserve the sales-vs-expenses classification and expose net income rows.
  const [activePeriod, setActivePeriod] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return { year: y, monthKey: `${y}-${m}`, drill: null };
  });
  const handlePeriodChange = useCallback((period) => {
    setActivePeriod(period);
  }, []);

  const { netItems, totals } = useMemo(() => {
    const round2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
    const salesByDate = new Map();
    const expenseByDate = new Map();
    let salesTotal = 0;
    let expenseTotal = 0;
    let undated = 0;

    for (const item of items) {
      const kind = classifyLedgerItem(item);
      if (!kind) continue;
      const amount = Number(item?.amount);
      const safe = Number.isFinite(amount) && amount > 0 ? amount : 0;
      const date = dateKeyOf(item);
      if (!date) { undated += 1; continue; }

      if (kind === 'sales') {
        salesTotal = round2(salesTotal + safe);
        salesByDate.set(date, round2((salesByDate.get(date) || 0) + safe));
      } else if (kind === 'expenses') {
        expenseTotal = round2(expenseTotal + safe);
        expenseByDate.set(date, round2((expenseByDate.get(date) || 0) + safe));
      }
    }

    const keys = new Set([...salesByDate.keys(), ...expenseByDate.keys()]);
    const netItems = [...keys].sort().map((date) => {
      const sales = salesByDate.get(date) || 0;
      const expenses = expenseByDate.get(date) || 0;
      return {
        id: `income-${date}`,
        receiptDate: date,
        scannedDate: date,
        amount: round2(sales - expenses),
        sales,
        expenses,
        title: 'Net Income',
        establishment: scopeLabel || 'Branch',
        category: 'Income',
        categoryId: 'income',
        __kind: 'derived'
      };
    });

    return {
      netItems,
      totals: {
        sales: salesTotal,
        expenses: expenseTotal,
        net: round2(salesTotal - expenseTotal),
        undated
      }
    };
  }, [items, scopeLabel]);

  const scopedTotals = useMemo(() => {
    const round2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
    if (!activePeriod) return totals;
    const { year, monthKey, drill } = activePeriod;
    let sales = 0;
    let expenses = 0;
    for (const it of netItems) {
      const d = it.receiptDate || '';
      if (drill?.type === 'day' && drill.key) {
        if (d !== drill.key) continue;
      } else if (drill?.type === 'week' && drill.startKey && drill.endKey) {
        if (d < drill.startKey || d > drill.endKey) continue;
      } else if (drill?.type === 'month' && drill.key) {
        if (!d.startsWith(drill.key)) continue;
      } else if (monthKey) {
        if (!d.startsWith(monthKey)) continue;
      } else if (year) {
        if (!d.startsWith(`${year}-`)) continue;
      }
      sales = round2(sales + (Number(it.sales) || 0));
      expenses = round2(expenses + (Number(it.expenses) || 0));
    }
    return { sales, expenses, net: round2(sales - expenses) };
  }, [netItems, totals, activePeriod]);

  const hasData = netItems.length > 0;
  const netColor = scopedTotals.net < 0 ? '#dc2626' : '#059669';

  // Row 3 breakdown for derived rows: gross money in vs money out for the selected month.
  const breakdownOverride = useMemo(() => (monthItems) => {
    let sales = 0;
    let expenses = 0;
    for (const it of monthItems) {
      sales += Number(it.sales) || 0;
      expenses += Number(it.expenses) || 0;
    }
    return {
      entries: [
        { label: 'Money In (Sales)', value: sales, color: '#10b981' },
        { label: 'Money Out (Expenses)', value: expenses, color: '#ef4444' }
      ],
      total: sales + expenses
    };
  }, []);

  return (
    <View style={{ gap: 12 }}>
      {/* Summary strip (keeps sales/expenses/net visible; no redundant banner) */}
      <View style={{ flexDirection: isMobile ? 'column' : 'row', flexWrap: 'wrap', gap: 10 }}>
        <SummaryPill label="Money In (Sales)" value={formatMoney(scopedTotals.sales)} color="#059669" bg={isLight ? '#ecfdf5' : 'rgba(16,185,129,0.12)'} border={isLight ? '#a7f3d0' : 'rgba(16,185,129,0.3)'} isLight={isLight} isMobile={isMobile} />
        <SummaryPill label="Money Out (Expenses)" value={formatMoney(scopedTotals.expenses)} color="#dc2626" bg={isLight ? '#fef2f2' : 'rgba(239,68,68,0.12)'} border={isLight ? '#fecaca' : 'rgba(239,68,68,0.3)'} isLight={isLight} isMobile={isMobile} />
        <SummaryPill label={scopedTotals.net < 0 ? 'Net Loss' : 'Net Income'} value={formatMoney(scopedTotals.net)} color={netColor} bg={isLight ? '#f8fafc' : '#0f172a'} border={isLight ? '#e2e8f0' : '#334155'} isLight={isLight} isMobile={isMobile} />
      </View>

      {!hasData ? (
        <View style={{ padding: 20, borderRadius: 12, borderWidth: 1, borderColor: isLight ? '#e2e8f0' : '#334155', backgroundColor: isLight ? '#ffffff' : '#1e293b', borderStyle: 'dashed' }}>
          <Text style={{ fontSize: 12, color: isLight ? '#64748b' : '#94a3b8', textAlign: 'center' }}>
            No sales or expense records found for {scopeLabel || 'this branch'} yet. Income will appear here automatically once records are saved.
          </Text>
        </View>
      ) : (
        <AnalyticsDashboard
          variant="income"
          items={netItems}
          isLight={isLight}
          isMobile={isMobile}
          scopeLabel={scopeLabel}
          onRefresh={onRefresh}
          onPeriodChange={handlePeriodChange}
          onVisibleItemsChange={onVisibleItemsChange}
          isSyncing={isSyncing}
          lastSyncedAt={lastSyncedAt}
          breakdownLabel="Money In vs Money Out"
          breakdownOverride={breakdownOverride}
          rankedLabel="Top Net Income Days"
          getRankedLabel={(it) => {
            const d = it.receiptDate || it.__dateKey;
            if (!d) return 'Entry';
            const p = d.split('-');
            if (p.length === 3) {
              const dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
              return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
            }
            return d;
          }}
          getRankedValue={(it) => Number(it.__amount ?? it.amount) || 0}
        />
      )}

      {totals.undated > 0 ? (
        <Text style={{ fontSize: 10, color: isLight ? '#94a3b8' : '#64748b' }}>
          {totals.undated} record{totals.undated === 1 ? '' : 's'} without a readable date were excluded from the income calculation.
        </Text>
      ) : null}
    </View>
  );
});

function SummaryPill({ label, value, color, bg, border, isLight, isMobile = false }) {
  return (
    <View style={{ flexGrow: isMobile ? 0 : 1, flexBasis: isMobile ? 'auto' : 180, width: isMobile ? '100%' : undefined, minWidth: isMobile ? 0 : 160, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: border, backgroundColor: bg, gap: 4 }}>
      <Text style={{ fontSize: 10, fontWeight: '800', color: isLight ? '#64748b' : '#94a3b8', letterSpacing: 0.4, textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ fontSize: 18, fontWeight: '800', color, fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}
