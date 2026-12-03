import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { TrendingUp, Wallet, CalendarDays, Award, RefreshCw, Activity } from 'lucide-react';

// Stable palette for "Revenue by Source" slices. The source is the
// establishment / supplier name recorded on each database row.
const SOURCE_PALETTE = ['#10b981', '#2563eb', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#ef4444', '#14b8a6'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad2(value) {
  return String(value).padStart(2, '0');
}

function keyFromParts(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

// Accepts YYYY-MM-DD (and ISO timestamps) and tolerates legacy day/month swaps.
function parseYMD(value) {
  if (!value || typeof value !== 'string') return null;
  const match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return null;

  let year = Number(match[1]);
  let month = Number(match[2]);
  let day = Number(match[3]);

  if (month > 12 && day >= 1 && day <= 12) {
    const swapped = month;
    month = day;
    day = swapped;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function itemDateKey(item) {
  const parsed = parseYMD(item?.receiptDate || item?.scannedDate);
  return parsed ? keyFromParts(parsed.year, parsed.month, parsed.day) : null;
}

function addDaysToKey(ymd, delta) {
  const parsed = parseYMD(ymd);
  if (!parsed) return ymd;
  const date = new Date(parsed.year, parsed.month - 1, parsed.day);
  date.setDate(date.getDate() + delta);
  return keyFromParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function weekdayFromKey(ymd) {
  const parsed = parseYMD(ymd);
  if (!parsed) return 0;
  return new Date(parsed.year, parsed.month - 1, parsed.day).getDay();
}

function formatDateLabel(ymd) {
  const parsed = parseYMD(ymd);
  if (!parsed) return ymd;
  return `${MONTHS_SHORT[parsed.month - 1]} ${parsed.day}`;
}

// Deterministic color per source name so a slice keeps its color across renders.
function colorForKey(key) {
  const value = String(key || '');
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 1000003;
  }
  return SOURCE_PALETTE[hash % SOURCE_PALETTE.length];
}

// Bar-chart columns are narrow, so trim long establishment names there while
// the donut legend keeps the full name.
function shortenLabel(value, max = 10) {
  const text = String(value || '').trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function matchesMode(item, mode) {
  const category = `${item?.category || ''} ${item?.categoryId || ''}`.toLowerCase();
  if (mode === 'sales') return category.includes('sale') || category.includes('emission');
  return category.includes('income') || category.includes('revenue') || category.includes('collection');
}

function safeAmount(item) {
  const value = Number(item?.amount);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function formatMoney(value, compact = false) {
  const amount = Number(value) || 0;
  if (compact) {
    if (Math.abs(amount) >= 1000000) return `₱${(amount / 1000000).toFixed(1)}M`;
    if (Math.abs(amount) >= 1000) return `₱${(amount / 1000).toFixed(1)}k`;
  }
  return `₱${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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

function buildConicGradient(segments, total, trackColor) {
  if (!total || total <= 0) {
    return `conic-gradient(${trackColor} 0% 100%)`;
  }
  let cursor = 0;
  const stops = segments
    .filter(segment => segment.value > 0)
    .map(segment => {
      const start = (cursor / total) * 100;
      cursor += segment.value;
      const end = (cursor / total) * 100;
      return `${segment.color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
    });
  return `conic-gradient(${stops.join(', ')})`;
}

function useChartTheme(isLight) {
  return useMemo(() => ({
    cardBg: isLight ? '#ffffff' : '#1e293b',
    cardBorder: isLight ? '#e2e8f0' : '#334155',
    softBg: isLight ? '#f8fafc' : '#0f172a',
    textPrimary: isLight ? '#0f172a' : '#f8fafc',
    textMuted: isLight ? '#64748b' : '#94a3b8',
    track: isLight ? '#e2e8f0' : '#334155',
    gridLine: isLight ? '#eef2f7' : '#243247',
    shadow: isLight ? '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)' : '0 1px 3px rgba(0, 0, 0, 0.35)'
  }), [isLight]);
}

function ChartCard({ title, subtitle, theme, children }) {
  return (
    <View style={{
      flexBasis: 250,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 220,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow
    }}>
      <Text
        numberOfLines={1}
        style={{ fontSize: 12.5, fontWeight: '800', color: theme.textPrimary, letterSpacing: 0.2 }}
      >
        {title}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 10.5, color: theme.textMuted, marginTop: 2 }}>
        {subtitle}
      </Text>
      <View style={{ marginTop: 12 }}>
        {children}
      </View>
    </View>
  );
}

function BarChartCard({ title, subtitle, data, theme, color, colorForPoint }) {
  const maxValue = Math.max(...data.map(point => point.value), 1);

  return (
    <ChartCard title={title} subtitle={subtitle} theme={theme}>
      <View style={{ height: 118, flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
        {data.map((point, index) => {
          const barHeight = point.value > 0 ? Math.max(6, (point.value / maxValue) * 82) : 3;
          const barColor = colorForPoint ? colorForPoint(point, index) : color;
          return (
            <View key={point.key} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
              <Text
                numberOfLines={1}
                style={{
                  width: '100%',
                  textAlign: 'center',
                  fontSize: 8.5,
                  fontWeight: '700',
                  color: point.value > 0 ? theme.textMuted : 'transparent',
                  marginBottom: 3
                }}
              >
                {formatMoney(point.value, true)}
              </Text>
              <View style={{
                width: '68%',
                minWidth: 8,
                height: barHeight,
                borderRadius: 4,
                backgroundColor: point.value > 0 ? barColor : theme.track
              }} />
              <Text
                numberOfLines={1}
                style={{
                  width: '100%',
                  textAlign: 'center',
                  fontSize: 8.5,
                  fontWeight: '600',
                  color: theme.textMuted,
                  marginTop: 5
                }}
              >
                {point.label}
              </Text>
            </View>
          );
        })}
      </View>
    </ChartCard>
  );
}

function DonutCard({ title, subtitle, segments, centerValue, centerLabel, theme, trackColor }) {
  const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0);
  const gradient = buildConicGradient(segments, total, trackColor);
  const legendSegments = segments.filter(segment => segment.value > 0);

  return (
    <ChartCard title={title} subtitle={subtitle} theme={theme}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 106 }}>
        <View style={{
          width: 104,
          height: 104,
          borderRadius: 52,
          backgroundImage: gradient,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          <View style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            backgroundColor: theme.cardBg,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 4
          }}>
            <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '800', color: theme.textPrimary }}>
              {centerValue}
            </Text>
            <Text numberOfLines={1} style={{ fontSize: 8.5, fontWeight: '600', color: theme.textMuted, textAlign: 'center' }}>
              {centerLabel}
            </Text>
          </View>
        </View>

        <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
          {legendSegments.length === 0 ? (
            <Text style={{ fontSize: 10.5, color: theme.textMuted }}>No recorded data yet</Text>
          ) : (
            legendSegments.map(segment => {
              const percent = total > 0 ? (segment.value / total) * 100 : 0;
              return (
                <View key={segment.key || segment.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: segment.color, flexShrink: 0 }} />
                  <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 10.5, color: theme.textMuted }}>
                    {segment.label}
                  </Text>
                  <Text style={{ fontSize: 10.5, fontWeight: '800', color: theme.textPrimary }}>
                    {percent.toFixed(0)}%
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </View>
    </ChartCard>
  );
}

function StatCard({ label, value, hint, icon: Icon, accent, theme }) {
  return (
    <View style={{
      flexBasis: 250,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 220,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      boxShadow: theme.shadow,
      gap: 4
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textMuted, letterSpacing: 0.4 }}>
          {label}
        </Text>
        <View style={{
          width: 26,
          height: 26,
          borderRadius: 7,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.softBg,
          borderWidth: 1,
          borderColor: theme.cardBorder
        }}>
          <Icon size={13} color={accent} />
        </View>
      </View>
      <Text numberOfLines={1} style={{ fontSize: 18, fontWeight: '800', color: accent }}>
        {value}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 10, color: theme.textMuted }}>
        {hint}
      </Text>
    </View>
  );
}

function ProductListCard({ title, subtitle, products, theme, accentColor }) {
  const maxValue = Math.max(...products.map(product => product.value), 1);

  return (
    <ChartCard title={title} subtitle={subtitle} theme={theme}>
      {products.length === 0 ? (
        <Text style={{ fontSize: 10.5, color: theme.textMuted, paddingVertical: 16 }}>
          No itemized product lines recorded for this establishment yet. Scanned receipts with line items will appear here.
        </Text>
      ) : (
        <View style={{ gap: 9 }}>
          {products.map((product, index) => (
            <View key={product.name} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 10.5, fontWeight: '700', color: theme.textPrimary }}>
                  {index + 1}. {product.name}
                </Text>
                {product.qty > 0 && (
                  <Text style={{ fontSize: 9.5, fontWeight: '600', color: theme.textMuted }}>
                    {product.qty} qty
                  </Text>
                )}
                <Text style={{ fontSize: 10.5, fontWeight: '800', color: accentColor }}>
                  {formatMoney(product.value, true)}
                </Text>
              </View>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: theme.track }}>
                <View style={{
                  height: '100%',
                  width: `${Math.max(4, (product.value / maxValue) * 100)}%`,
                  borderRadius: 3,
                  backgroundColor: SOURCE_PALETTE[index % SOURCE_PALETTE.length]
                }} />
              </View>
            </View>
          ))}
        </View>
      )}
    </ChartCard>
  );
}

export default React.memo(function SalesCharts({
  items = [],
  mode = 'sales',
  scopeLabel = '',
  isLight = true,
  lastSyncedAt = null,
  isSyncing = false,
  onRefresh
}) {
  const theme = useChartTheme(isLight);
  const isSales = mode === 'sales';
  const label = isSales ? 'Sales' : 'Income';
  const accentColor = isSales ? '#10b981' : '#3b82f6';

  const todayKey = useMemo(() => {
    const now = new Date();
    return keyFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }, []);

  const viewItems = useMemo(
    () => items.filter(item => matchesMode(item, mode)),
    [items, mode]
  );

  const byDate = useMemo(() => {
    const map = new Map();
    for (const item of viewItems) {
      const key = itemDateKey(item);
      if (!key) continue;
      map.set(key, (map.get(key) || 0) + safeAmount(item));
    }
    return map;
  }, [viewItems]);

  const total = useMemo(
    () => viewItems.reduce((sum, item) => sum + safeAmount(item), 0),
    [viewItems]
  );

  const todayTotal = byDate.get(todayKey) || 0;
  const recordedDays = byDate.size;
  const averagePerDay = recordedDays > 0 ? total / recordedDays : 0;

  const last7 = useMemo(() => {
    const points = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const key = addDaysToKey(todayKey, -offset);
      points.push({ key, label: formatDateLabel(key), value: byDate.get(key) || 0 });
    }
    return points;
  }, [todayKey, byDate]);

  const { last7Total, prior7Total } = useMemo(() => {
    let current = 0;
    let prior = 0;
    for (let offset = 0; offset < 7; offset += 1) {
      current += byDate.get(addDaysToKey(todayKey, -offset)) || 0;
    }
    for (let offset = 7; offset < 14; offset += 1) {
      prior += byDate.get(addDaysToKey(todayKey, -offset)) || 0;
    }
    return { last7Total: current, prior7Total: prior };
  }, [todayKey, byDate]);

  const last6Months = useMemo(() => {
    const parsedToday = parseYMD(todayKey);
    if (!parsedToday) return [];
    const points = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(parsedToday.year, parsedToday.month - 1 - offset, 1);
      const key = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
      points.push({ key, label: MONTHS_SHORT[date.getMonth()], value: 0 });
    }
    for (const [key, value] of byDate.entries()) {
      const monthKey = key.slice(0, 7);
      const point = points.find(item => item.key === monthKey);
      if (point) point.value += value;
    }
    return points;
  }, [todayKey, byDate]);

  const thisMonthByWeek = useMemo(() => {
    const monthKey = todayKey.slice(0, 7);
    const buckets = [0, 0, 0, 0, 0];
    for (const [key, value] of byDate.entries()) {
      if (!key.startsWith(monthKey)) continue;
      const day = Number(key.slice(8, 10));
      const index = Math.min(4, Math.max(0, Math.floor((day - 1) / 7)));
      buckets[index] += value;
    }
    return buckets.map((value, index) => ({ key: `W${index + 1}`, label: `W${index + 1}`, value }));
  }, [todayKey, byDate]);

  const byWeekday = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    for (const [key, value] of byDate.entries()) {
      buckets[weekdayFromKey(key)] += value;
    }
    return WEEKDAYS.map((weekday, index) => ({ key: weekday, label: weekday, value: buckets[index] }));
  }, [byDate]);

  // Segment the folder's rows by the establishment / supplier that was
  // actually stored in the database. Because `viewItems` is already scoped to
  // the open sidebar folder, every branch folder only charts its own data.
  const bySource = useMemo(() => {
    const map = new Map();
    for (const item of viewItems) {
      const name = String(item.establishment || item.supplier || '').trim() || 'Unspecified';
      map.set(name, (map.get(name) || 0) + safeAmount(item));
    }
    return [...map.entries()]
      .map(([name, value]) => ({ key: name, label: name, value, color: colorForKey(name) }))
      .sort((a, b) => b.value - a.value);
  }, [viewItems]);

  // Top products come from the itemized lines saved on scanned receipts.
  const topProducts = useMemo(() => {
    const map = new Map();
    for (const item of viewItems) {
      const preview = item.previewData || {};
      const lines = Array.isArray(preview.lineItems)
        ? preview.lineItems
        : Array.isArray(preview.line_items)
          ? preview.line_items
          : Array.isArray(preview.items)
            ? preview.items
            : [];
      for (const line of lines) {
        const name = String(line?.name || line?.item || line?.description || '').trim();
        if (!name) continue;
        const rawValue = Number(line?.amount ?? line?.total ?? line?.price);
        const rawQty = Number(line?.qty ?? line?.quantity);
        const current = map.get(name) || { name, value: 0, qty: 0 };
        current.value += Number.isFinite(rawValue) && rawValue > 0 ? rawValue : 0;
        current.qty += Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 0;
        map.set(name, current);
      }
    }
    return [...map.values()].sort((a, b) => b.value - a.value).slice(0, 5);
  }, [viewItems]);

  const weekdayWeekend = useMemo(() => {
    let weekday = 0;
    let weekend = 0;
    for (const [key, value] of byDate.entries()) {
      const day = weekdayFromKey(key);
      if (day === 0 || day === 6) weekend += value;
      else weekday += value;
    }
    return { weekday, weekend };
  }, [byDate]);

  const recordedLast30 = useMemo(() => {
    let count = 0;
    for (let offset = 0; offset < 30; offset += 1) {
      if (byDate.has(addDaysToKey(todayKey, -offset))) count += 1;
    }
    return count;
  }, [todayKey, byDate]);

  const bestDay = useMemo(() => {
    let bestKey = null;
    let bestValue = 0;
    for (const [key, value] of byDate.entries()) {
      if (value > bestValue) {
        bestValue = value;
        bestKey = key;
      }
    }
    return { key: bestKey, value: bestValue };
  }, [byDate]);

  const sourceTotal = bySource.reduce((sum, source) => sum + source.value, 0);
  const sourceBarData = bySource.length > 0
    ? bySource.slice(0, 6).map(source => ({ ...source, label: shortenLabel(source.label) }))
    : [{ key: 'none', label: 'No data', value: 0, color: theme.track }];
  const sourceDonutSegments = bySource.length > 5
    ? [
        ...bySource.slice(0, 4),
        {
          key: 'other-sources',
          label: 'Other sources',
          value: bySource.slice(4).reduce((sum, source) => sum + source.value, 0),
          color: '#94a3b8'
        }
      ]
    : bySource;
  const topSource = bySource[0] || { label: '—', value: 0 };
  const topSourcePercent = sourceTotal > 0 ? Math.round((topSource.value / sourceTotal) * 100) : 0;

  const periodChange = prior7Total > 0
    ? Math.round(((last7Total - prior7Total) / prior7Total) * 100)
    : null;

  const weekdayTotal = weekdayWeekend.weekday + weekdayWeekend.weekend;
  const weekdayPercent = weekdayTotal > 0
    ? Math.round((weekdayWeekend.weekday / weekdayTotal) * 100)
    : 0;

  const recordedPercent = Math.round((recordedLast30 / 30) * 100);

  return (
    <View style={{ gap: 14 }}>
      {/* Analytics header + live status */}
      <View style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10
      }}>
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
            <Activity size={18} color={accentColor} />
          </View>
          <View style={{ minWidth: 0 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: theme.textPrimary }}>
              {label} Analytics
            </Text>
            <Text style={{ fontSize: 11.5, color: theme.textMuted }}>
              {scopeLabel ? `${scopeLabel} only` : 'All establishments'} · live from the database · auto-refreshes while this page is open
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
              LIVE
            </Text>
            <Text style={{ fontSize: 10, color: isLight ? '#059669' : '#6ee7b7' }}>
              {isSyncing
                ? 'Syncing…'
                : lastSyncedAt
                  ? `Updated ${formatClock(lastSyncedAt)}`
                  : 'Connecting…'}
            </Text>
          </View>

          {onRefresh && (
            <TouchableOpacity
              onPress={onRefresh}
              disabled={isSyncing}
              title="Refresh charts from the database"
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

      {/* Row 1: trend bar charts */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <BarChartCard
          title={`Daily ${label} · Last 7 Days`}
          subtitle="Amount recorded per day"
          data={last7}
          theme={theme}
          color={accentColor}
        />
        <BarChartCard
          title={`Monthly ${label} · Last 6 Months`}
          subtitle="Total amount recorded per month"
          data={last6Months}
          theme={theme}
          color="#2563eb"
        />
        <BarChartCard
          title={`This Month · Weekly ${label}`}
          subtitle="Amount grouped by calendar week"
          data={thisMonthByWeek}
          theme={theme}
          color="#0ea5e9"
        />
        <BarChartCard
          title={`Top ${label} Sources`}
          subtitle="Grouped by the establishment / supplier on each entry"
          data={sourceBarData}
          theme={theme}
          colorForPoint={point => point.color}
        />
      </View>

      {/* Row 2: donut breakdowns */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <DonutCard
          title="Revenue by Source"
          subtitle="Share of the amount recorded in this establishment"
          segments={sourceDonutSegments.filter(source => source.value > 0)}
          centerValue={`${topSourcePercent}%`}
          centerLabel={topSource.label}
          theme={theme}
          trackColor={theme.track}
        />
        <DonutCard
          title="Last 7 Days vs Prior 7"
          subtitle="Recent momentum"
          segments={[
            { key: 'current', label: 'Last 7 days', value: last7Total, color: '#10b981' },
            { key: 'prior', label: 'Prior 7 days', value: prior7Total, color: '#2563eb' }
          ]}
          centerValue={periodChange === null ? formatMoney(last7Total, true) : `${periodChange > 0 ? '+' : ''}${periodChange}%`}
          centerLabel={periodChange === null ? '7-day total' : 'vs prior 7d'}
          theme={theme}
          trackColor={theme.track}
        />
        <DonutCard
          title="Days Logged · Last 30 Days"
          subtitle="Days with at least one recorded entry"
          segments={[
            { key: 'logged', label: 'Logged', value: recordedLast30, color: '#10b981' },
            { key: 'missing', label: 'Not logged', value: 30 - recordedLast30, color: theme.track }
          ]}
          centerValue={`${recordedLast30}/30`}
          centerLabel={`${recordedPercent}% covered`}
          theme={theme}
          trackColor={theme.track}
        />
        <DonutCard
          title="Weekday vs Weekend"
          subtitle="Where the amount is concentrated"
          segments={[
            { key: 'weekday', label: 'Weekdays', value: weekdayWeekend.weekday, color: '#10b981' },
            { key: 'weekend', label: 'Weekend', value: weekdayWeekend.weekend, color: '#2563eb' }
          ]}
          centerValue={`${weekdayPercent}%`}
          centerLabel="weekday"
          theme={theme}
          trackColor={theme.track}
        />
      </View>

      {/* Row 3: itemized product performance for this establishment */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <ProductListCard
          title={`Top Selling Products · ${scopeLabel || 'All Establishments'}`}
          subtitle="Aggregated from the itemized lines stored on each receipt"
          products={topProducts}
          theme={theme}
          accentColor={accentColor}
        />
      </View>

      {/* Row 4: KPI stat cards */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <StatCard
          label={`TOTAL ${label.toUpperCase()} (VIEW)`}
          value={formatMoney(total)}
          hint={`${viewItems.length} record${viewItems.length === 1 ? '' : 's'} in this folder`}
          icon={Wallet}
          accent={accentColor}
          theme={theme}
        />
        <StatCard
          label="TODAY"
          value={formatMoney(todayTotal)}
          hint={formatDateLabel(todayKey)}
          icon={CalendarDays}
          accent="#2563eb"
          theme={theme}
        />
        <StatCard
          label="AVERAGE / RECORDED DAY"
          value={formatMoney(averagePerDay)}
          hint={`${recordedDays} day${recordedDays === 1 ? '' : 's'} with entries`}
          icon={TrendingUp}
          accent="#0ea5e9"
          theme={theme}
        />
        <StatCard
          label="BEST DAY"
          value={formatMoney(bestDay.value)}
          hint={bestDay.key ? formatDateLabel(bestDay.key) : 'No entries yet'}
          icon={Award}
          accent="#f59e0b"
          theme={theme}
        />
      </View>
    </View>
  );
});
