import React, { useMemo } from 'react';
import { AnalyticsDashboard } from './AnalyticsDashboard';

function matchesMode(item, mode) {
  const category = `${item?.category || ''} ${item?.categoryId || ''}`.toLowerCase();
  if (mode === 'sales') return category.includes('sale') || category.includes('emission');
  return category.includes('income') || category.includes('revenue') || category.includes('collection');
}

// Ranked products from itemized lines saved on scanned receipts (when available).
function buildTopProducts(items) {
  const map = new Map();
  for (const item of items) {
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
  return [...map.values()].sort((a, b) => b.value - a.value).slice(0, 6);
}

export default React.memo(function SalesCharts({
  items = [],
  mode = 'sales',
  scopeLabel = '',
  isLight = true,
  isMobile = false,
  lastSyncedAt = null,
  isSyncing = false,
  onRefresh,
  onVisibleItemsChange,
  onViewItem,
  onDeleteItem,
  isAdmin = false
}) {
  const isSales = mode === 'sales';
  const label = isSales ? 'Sales' : 'Income';

  const viewItems = useMemo(
    () => items.filter(item => matchesMode(item, mode)),
    [items, mode]
  );

  const hasProductLines = useMemo(() => buildTopProducts(viewItems).length > 0, [viewItems]);

  // Row 3 right card: real product ranking when itemized receipt lines exist.
  // AnalyticsDashboard passes the selected month's items in, so the ranking stays month-scoped.
  const rankedItemsOverride = useMemo(
    () => (hasProductLines
      ? (monthItems) => buildTopProducts(monthItems).map(p => ({
        label: p.name,
        value: p.value,
        count: p.qty > 0 ? p.qty : undefined
      }))
      : undefined),
    [hasProductLines]
  );

  return (
    <AnalyticsDashboard
      variant={isSales ? 'sales' : 'income'}
      items={viewItems}
      isLight={isLight}
      isMobile={isMobile}
      scopeLabel={scopeLabel}
      onViewItem={onViewItem}
      onDeleteItem={onDeleteItem}
      isAdmin={isAdmin}
      onRefresh={onRefresh}
      onVisibleItemsChange={onVisibleItemsChange}
      isSyncing={isSyncing}
      lastSyncedAt={lastSyncedAt}
      breakdownLabel={`${label} by Source`}
      getBreakdownKey={(it) => it.establishment || it.supplier || it.entity || 'Unspecified'}
      rankedLabel={hasProductLines ? 'Top Selling Products' : (isSales ? 'Top Selling Products' : 'Top Income Sources')}
      rankedValueLabel={hasProductLines
        ? 'Aggregated from itemized receipt lines saved on scanned receipts for the selected month.'
        : (isSales ? 'Ranked from recorded sales receipts for the selected month. Itemized receipt lines show product units when available.' : undefined)}
      rankedUnits={hasProductLines}
      getRankedLabel={(it) => it.title || it.establishment || it.fileName || 'Entry'}
      getRankedValue={(it) => Number(it.__amount ?? it.amount) || 0}
      rankedItemsOverride={rankedItemsOverride}
    />
  );
});
