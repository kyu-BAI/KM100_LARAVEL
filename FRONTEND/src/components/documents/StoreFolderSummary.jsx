import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { TrendingUp, DollarSign, Receipt, Package, Layers, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { DEFAULT_BRAND } from '../../constants/branding';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// The four folders every branch store keeps. Kept in the same visual order as
// the sidebar so the summary reads left-to-right like the directory tree.
const FOLDER_DEFS = [
  {
    key: 'sales',
    label: 'Sales',
    color: '#10b981',
    soft: '#ecfdf5',
    border: '#a7f3d0',
    Icon: TrendingUp,
    matches: category => category.includes('sale') || category.includes('emission')
  },
  {
    key: 'income',
    label: 'Income',
    color: '#3b82f6',
    soft: '#eff6ff',
    border: '#bfdbfe',
    Icon: DollarSign,
    matches: category => category.includes('income') || category.includes('revenue') || category.includes('collection')
  },
  {
    key: 'expenses',
    label: 'Expenses',
    color: '#ef4444',
    soft: '#fef2f2',
    border: '#fecaca',
    Icon: Receipt,
    matches: category => category.includes('expense')
  },
  {
    key: 'consumables',
    label: 'Consumables',
    color: '#f59e0b',
    soft: '#fffbeb',
    border: '#fde68a',
    Icon: Package,
    matches: category => category.includes('consumable')
  }
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

// Accepts YYYY-MM-DD and ISO timestamps; returns a local date key.
function itemDateKey(item) {
  const raw = item?.receiptDate || item?.scannedDate || item?.createdAt || '';
  if (typeof raw !== 'string') return null;
  const match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return null;
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year: Number(match[1]), month, day };
}

function amountOf(item) {
  const value = Number(item?.amount);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function categoryOf(item) {
  return `${item?.category || ''} ${item?.categoryId || ''}`.toLowerCase();
}

function folderOfItem(item) {
  const category = categoryOf(item);
  for (const folder of FOLDER_DEFS) {
    if (folder.matches(category)) return folder.key;
  }
  return null;
}

function formatMoney(value) {
  const amount = Number(value) || 0;
  return `₱${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatCompact(value) {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1000000) return `${sign}₱${(abs / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `${sign}₱${(abs / 1000).toFixed(1)}k`;
  return `${sign}₱${abs.toFixed(0)}`;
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
  const maxValue = Math.max(...series.map(point => point.value), 1);

  return (
    <TouchableOpacity
      onPress={() => onOpenFolder?.(folder)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${folder.label} folder (${count} files)`}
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
          {count} {count === 1 ? 'file' : 'files'}
        </Text>
      </View>

      <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '800', color: folder.color }}>
        {formatMoney(folder.total)}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 34 }}>
        {series.map(point => (
          <View key={point.key} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <View style={{
              width: '72%',
              height: point.value > 0 ? Math.max(4, (point.value / maxValue) * 22) : 2,
              borderRadius: 2,
              backgroundColor: point.value > 0 ? folder.color : theme.track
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

function ComparisonCard({ folders, theme }) {
  const maxValue = Math.max(...folders.map(folder => folder.total), 1);

  return (
    <View style={{
      flexBasis: 260,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 240,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <Text style={{ fontSize: 12, fontWeight: '800', color: theme.textPrimary }}>
        Folder Totals
      </Text>
      <Text style={{ fontSize: 10, color: theme.textMuted, marginTop: 1, marginBottom: 10 }}>
        Amount recorded in each store subfolder
      </Text>
      <View style={{ gap: 9 }}>
        {folders.map(folder => (
          <View key={folder.key} style={{ gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text numberOfLines={1} style={{ flex: 1, fontSize: 10.5, fontWeight: '700', color: theme.textPrimary }}>
                {folder.label}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '800', color: folder.color }}>
                {formatCompact(folder.total)}
              </Text>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.track }}>
              <View style={{
                height: '100%',
                width: `${folder.total > 0 ? Math.max(3, (folder.total / maxValue) * 100) : 0}%`,
                borderRadius: 3,
                backgroundColor: folder.color
              }} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function MoneyFlowCard({ monthly, theme }) {
  const maxValue = Math.max(...monthly.map(point => Math.max(point.moneyIn, point.moneyOut)), 1);

  return (
    <View style={{
      flexBasis: 300,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 260,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: theme.textPrimary }}>
          Money In vs Money Out
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#10b981' }} />
            <Text style={{ fontSize: 9, color: theme.textMuted }}>In</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#ef4444' }} />
            <Text style={{ fontSize: 9, color: theme.textMuted }}>Out</Text>
          </View>
        </View>
      </View>
      <Text style={{ fontSize: 10, color: theme.textMuted, marginTop: 1, marginBottom: 10 }}>
        Last 6 months · sales + income vs expenses
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 78 }}>
        {monthly.map(point => (
          <View key={point.key} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: '100%' }}>
              <View style={{
                width: 7,
                height: point.moneyIn > 0 ? Math.max(4, (point.moneyIn / maxValue) * 58) : 2,
                borderRadius: 2,
                backgroundColor: point.moneyIn > 0 ? '#10b981' : theme.track
              }} />
              <View style={{
                width: 7,
                height: point.moneyOut > 0 ? Math.max(4, (point.moneyOut / maxValue) * 58) : 2,
                borderRadius: 2,
                backgroundColor: point.moneyOut > 0 ? '#ef4444' : theme.track
              }} />
            </View>
            <Text style={{ fontSize: 8.5, fontWeight: '600', color: theme.textMuted, marginTop: 4 }}>
              {point.label}
            </Text>
          </View>
        ))}
      </View>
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

  const summary = useMemo(() => {
    const totals = {};
    const counts = {};
    FOLDER_DEFS.forEach(folder => {
      totals[folder.key] = 0;
      counts[folder.key] = 0;
    });

    for (const item of items) {
      const key = folderOfItem(item);
      if (!key) continue;
      totals[key] += amountOf(item);
      counts[key] += 1;
    }

    const folders = FOLDER_DEFS.map(folder => ({
      ...folder,
      total: totals[folder.key],
      count: counts[folder.key]
    }));

    return { folders, totals, counts };
  }, [items]);

  // Last six calendar months, oldest first, for both the per-folder sparklines
  // and the combined money-in / money-out chart.
  const monthly = useMemo(() => {
    const now = new Date();
    const points = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      points.push({
        key: `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`,
        label: MONTHS_SHORT[date.getMonth()],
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
      if (key === 'sales' || key === 'income') point.moneyIn += amount;
      else if (key === 'expenses') point.moneyOut += amount;
    }

    return points;
  }, [items]);

  const totalIn = summary.totals.sales + summary.totals.income;
  const totalOut = summary.totals.expenses;
  const net = totalIn - totalOut;
  const totalRecords = summary.folders.reduce((sum, folder) => sum + folder.count, 0);
  const netPositive = net >= 0;

  return (
    <View style={{ gap: 10 }}>
      {/* Header: scope + money position at a glance */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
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
              Store Summary{scopeLabel ? ` · ${scopeLabel}` : ''}
            </Text>
            <Text numberOfLines={1} style={{ fontSize: 10.5, color: theme.textMuted }}>
              {totalRecords} file{totalRecords === 1 ? '' : 's'} across {summary.folders.length} subfolders
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingHorizontal: 9,
            paddingVertical: 5,
            borderRadius: 999,
            backgroundColor: '#ecfdf5',
            borderWidth: 1,
            borderColor: '#a7f3d0'
          }}>
            <ArrowUpRight size={11} color="#059669" />
            <Text style={{ fontSize: 10, fontWeight: '700', color: '#047857' }}>
              In {formatCompact(totalIn)}
            </Text>
          </View>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingHorizontal: 9,
            paddingVertical: 5,
            borderRadius: 999,
            backgroundColor: '#fef2f2',
            borderWidth: 1,
            borderColor: '#fecaca'
          }}>
            <ArrowDownRight size={11} color="#dc2626" />
            <Text style={{ fontSize: 10, fontWeight: '700', color: '#b91c1c' }}>
              Out {formatCompact(totalOut)}
            </Text>
          </View>
          <View style={{
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 999,
            backgroundColor: netPositive ? '#eff6ff' : '#fef2f2',
            borderWidth: 1,
            borderColor: netPositive ? '#bfdbfe' : '#fecaca'
          }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: netPositive ? '#1d4ed8' : '#b91c1c' }}>
              Net {formatCompact(net)}
            </Text>
          </View>
        </View>
      </View>

      {/* Per-subfolder cards with a 6-month mini trend */}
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

      {/* Comparisons */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <ComparisonCard folders={summary.folders} theme={theme} />
        <MoneyFlowCard monthly={monthly} theme={theme} />
      </View>
    </View>
  );
});
