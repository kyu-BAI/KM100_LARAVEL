import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Package, FileSpreadsheet, Eye, Edit3, Trash2 } from 'lucide-react';
import { DEFAULT_BRAND } from '../../constants/branding';
import { AnalyticsDashboard } from './AnalyticsDashboard';

export default React.memo(function ConsumablesTableView({
  filteredItems = [],
  onViewItem,
  onEditItem,
  onDeleteItem,
  onVisibleItemsChange,
  onAddConsumable,
  onExportExcel,
  isAdmin,
  isLight,
  isMobile = false,
  activeNav,
  styles,
  palette
}) {
  const p = palette || DEFAULT_BRAND.palette;
  const navSub = (activeNav?.subCategory || '').toLowerCase();
  const isPetc = navSub.includes('petc') || navSub.includes('office');
  const isKnoah = navSub.includes('knoah');
  const isRedGoose = navSub.includes('red');

  const tableTitle = isPetc
    ? 'PETC Office Supplies'
    : isKnoah
      ? 'Knoah Mari Store Consumables'
      : isRedGoose
        ? 'Red Goose Store Consumables'
        : (activeNav?.label?.replace('Consumables > ', '') || 'Consumables & Supplies');

  const scopeLabel = activeNav?.subCategory || activeNav?.label?.replace('Consumables > ', '') || '';

  const getParticulars = (item, idx) => {
    const preview = item.previewData || {};
    return item.title || preview.particulars || item.fileName?.replace(/\.item$/i, '') || `Item ${idx + 1}`;
  };

  return (
    <View style={{ flex: 1, flexDirection: 'column' }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={true} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <View style={{ flex: 1, minWidth: 220, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.15)`, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.3)` }}>
                <Package size={18} color={p.primary} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: isLight ? '#0f172a' : '#f8fafc' }}>{tableTitle}</Text>
                <Text style={{ fontSize: 11, color: isLight ? '#64748b' : '#94a3b8', marginTop: 2 }}>Inventory register based on official receipts & sales invoices</Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {onExportExcel ? (
              <TouchableOpacity
                style={[styles.exportExcelBtn, isLight && styles.exportExcelBtnLight, { paddingHorizontal: 12, paddingVertical: 8 }]}
                onPress={onExportExcel}
                title="Export this consumables table to formal Excel spreadsheet"
              >
                <FileSpreadsheet size={14} color={isLight ? '#059669' : '#34d399'} />
                <Text style={[styles.exportExcelBtnText, isLight && styles.exportExcelBtnTextLight]}>Export Excel</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <AnalyticsDashboard
          variant="consumables"
          items={filteredItems}
          isLight={isLight}
          isMobile={isMobile}
          scopeLabel={scopeLabel}
          onViewItem={onViewItem}
          onDeleteItem={onDeleteItem}
          onVisibleItemsChange={onVisibleItemsChange}
          isAdmin={isAdmin}
          breakdownLabel="Consumables by Supplier"
          getBreakdownKey={(it) => it.supplier || it.previewData?.supplier || (it.establishment && it.establishment !== it.entity ? it.establishment : null) || 'Unspecified'}
          rankedLabel="Most Used Consumables"
          getRankedLabel={(it) => getParticulars(it, 0)}
          getRankedValue={(it) => {
            const qty = parseFloat(it.quantity ?? it.previewData?.quantity);
            if (Number.isFinite(qty) && qty > 0) return qty;
            return Number(it.__amount ?? it.amount) || 0;
          }}
          rankedValueLabel="Ranked by quantity used (falls back to amount when quantity is missing)."
          renderRecordedEntries={({ items: recordItems }) => (
            <ConsumablesRecordTable
              items={recordItems}
              isLight={isLight}
              styles={styles}
              p={p}
              onViewItem={onViewItem}
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
              isAdmin={isAdmin}
            />
          )}
        />
      </ScrollView>
    </View>
  );
});

function ConsumablesRecordTable({ items, isLight, styles, p, onViewItem, onEditItem, onDeleteItem, isAdmin }) {
  const totalItems = items.length;
  const totalQty = items.reduce((sum, item) => sum + (parseFloat(item.quantity ?? item.previewData?.quantity) || 0), 0);
  const totalAmount = items.reduce((sum, item) => sum + (parseFloat(item.amount ?? item.previewData?.amount) || 0), 0);

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap', paddingHorizontal: 2 }}>
        <MiniStat label="ITEMS" value={String(totalItems)} isLight={isLight} valueColor={isLight ? '#0f172a' : '#f8fafc'} />
        <Divider isLight={isLight} />
        <MiniStat label="TOTAL QTY" value={totalQty.toLocaleString()} isLight={isLight} valueColor={p.primary} />
        <Divider isLight={isLight} />
        <MiniStat label="TOTAL VALUE" value={`₱${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} isLight={isLight} valueColor="#10b981" />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={true} contentContainerStyle={{ minWidth: '100%' }}>
        <View style={[styles.table, { minWidth: 1080, borderWidth: 1, borderColor: isLight ? '#e2e8f0' : '#334155', borderRadius: 12, overflow: 'hidden', backgroundColor: isLight ? '#ffffff' : '#1e293b' }]}>
          <View style={[styles.tableRowHeader, isLight && styles.tableRowHeaderLight, { backgroundColor: isLight ? '#f8fafc' : '#162033', borderBottomWidth: 2, borderBottomColor: p.primary }]}>
            <Text style={[styles.th, { width: 75, textAlign: 'center' }, isLight && styles.thLight]}>ITEM NO.</Text>
            <Text style={[styles.th, { width: 105 }, isLight && styles.thLight]}>DATE</Text>
            <Text style={[styles.th, { flex: 2, minWidth: 210 }, isLight && styles.thLight]}>PARTICULARS</Text>
            <Text style={[styles.th, { flex: 1.3, minWidth: 150 }, isLight && styles.thLight]}>SUPPLIER</Text>
            <Text style={[styles.th, { width: 125 }, isLight && styles.thLight]}>OR / SI NO.</Text>
            <Text style={[styles.th, { width: 75, textAlign: 'right', paddingRight: 8 }, isLight && styles.thLight]}>QTY</Text>
            <Text style={[styles.th, { width: 115, textAlign: 'center' }, isLight && styles.thLight]}>UNIT MEASURE</Text>
            <Text style={[styles.th, { width: 115, textAlign: 'right', paddingRight: 8 }, isLight && styles.thLight]}>UNIT COST</Text>
            <Text style={[styles.th, { width: 130, textAlign: 'right', paddingRight: 14 }, isLight && styles.thLight]}>AMOUNT</Text>
            <Text style={[styles.th, { width: 105, textAlign: 'center' }, isLight && styles.thLight]}>ACTIONS</Text>
          </View>

          {items.length === 0 && (
            <View style={{ paddingVertical: 50, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: isLight ? '#ffffff' : '#0f172a' }}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.15)`, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <Package size={28} color={p.primary} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: isLight ? '#0f172a' : '#f8fafc', marginBottom: 6 }}>No consumables for this filter</Text>
              <Text style={{ fontSize: 13, color: isLight ? '#64748b' : '#94a3b8', textAlign: 'center', maxWidth: 450 }}>
                Try "Show All" or pick a different date/month. New records are added through the Ticket System.
              </Text>
            </View>
          )}

          {items.map((item, idx) => {
            const preview = item.previewData || {};
            const itemNumber = item.itemNo || preview.itemNo || `${idx + 1}`;
            const dateVal = item.receiptDate || preview.date || item.scannedDate || item.createdAt || '-';
            const particulars = item.title || preview.particulars || item.fileName?.replace(/\.item$/i, '') || '-';
            const supplier = item.supplier || preview.supplier || (item.establishment && item.establishment !== item.entity ? item.establishment : '') || '-';
            const orSiNo = item.orSiNo || preview.orSiNo || preview.or_si_no || '-';
            const rawQty = item.quantity ?? preview.quantity ?? 1;
            const qty = isNaN(parseFloat(rawQty)) ? 1 : parseFloat(rawQty);
            const unitMeasure = item.unit || preview.unitMeasure || 'pcs';
            const amount = parseFloat(item.amount) || parseFloat(preview.amount) || 0;
            const unitCost = parseFloat(item.unitCost) || parseFloat(preview.unitCost) || (qty > 0 && amount > 0 ? (amount / qty) : 0);
            const rawStatus = (item.status || preview.status || (qty <= 0 ? 'No Stock' : 'In Stock')).toLowerCase();
            const isNoStock = rawStatus.includes('out') || rawStatus.includes('no') || qty <= 0;
            const isLowStock = !isNoStock && rawStatus.includes('low');
            const stockColor = isNoStock ? '#ef4444' : isLowStock ? '#f97316' : '#10b981';
            const stockLabel = isNoStock ? 'No Stock' : isLowStock ? 'Low Stock' : 'In Stock';

            return (
              <TouchableOpacity
                key={item.id || idx}
                style={[styles.tableRow, isLight && styles.tableRowLight, idx % 2 === 1 && (isLight ? styles.tableRowAltLight : styles.tableRowAlt), { minHeight: 46 }]}
                onPress={() => onViewItem && onViewItem(item)}
              >
                <View style={{ width: 75, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: isLight ? '#f8fafc' : '#0f172a' }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: isLight ? '#64748b' : '#94a3b8', fontVariant: ['tabular-nums'] }}>{itemNumber}</Text>
                  </View>
                </View>

                <Text style={[styles.td, { width: 105, fontSize: 12, fontVariant: ['tabular-nums'] }, isLight && styles.tdLight]} numberOfLines={1}>{dateVal}</Text>

                <View style={{ flex: 2, minWidth: 210, flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 10 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 9999, backgroundColor: stockColor, flexShrink: 0 }} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.td, { fontWeight: '700', color: isLight ? '#0f172a' : '#f8fafc', fontSize: 13, flexShrink: 1 }]} numberOfLines={1}>{particulars}</Text>
                      <View style={{ paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: 9999, backgroundColor: isNoStock ? 'rgba(239,68,68,0.12)' : isLowStock ? 'rgba(249,115,22,0.12)' : 'rgba(16,185,129,0.12)' }}>
                        <Text style={{ fontSize: 10, fontWeight: '700', color: stockColor }}>{stockLabel}</Text>
                      </View>
                    </View>
                    {item.notes ? <Text style={{ fontSize: 10, color: isLight ? '#64748b' : '#94a3b8' }} numberOfLines={1}>{item.notes}</Text> : null}
                  </View>
                </View>

                <Text style={[styles.td, { flex: 1.3, minWidth: 150, paddingRight: 8, fontSize: 12 }, isLight && styles.tdLight]} numberOfLines={1}>{supplier}</Text>

                <View style={{ width: 125, paddingRight: 8, justifyContent: 'center' }}>
                  <Text style={[styles.td, { fontFamily: 'monospace', fontWeight: '600', fontSize: 12, color: isLight ? '#0369a1' : '#38bdf8' }]} numberOfLines={1}>{orSiNo}</Text>
                </View>

                <Text style={[styles.td, { width: 75, textAlign: 'right', paddingRight: 8, fontWeight: '700', fontSize: 13, fontVariant: ['tabular-nums'] }, isLight && styles.tdLight]}>{qty}</Text>

                <View style={{ width: 115, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.12)`, borderWidth: 1, borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.3)` }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: p.primary }}>{unitMeasure}</Text>
                  </View>
                </View>

                <Text style={[styles.td, { width: 115, textAlign: 'right', paddingRight: 8, fontSize: 12, color: isLight ? '#475569' : '#cbd5e1', fontVariant: ['tabular-nums'] }]}>
                  {unitCost > 0 ? `₱${unitCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                </Text>

                <Text style={[styles.td, { width: 130, textAlign: 'right', paddingRight: 14, fontWeight: '800', color: amount > 0 ? '#10b981' : (isLight ? '#94a3b8' : '#64748b'), fontSize: 13, fontVariant: ['tabular-nums'] }]}>
                  {amount > 0 ? `₱${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₱0.00'}
                </Text>

                <View style={{ width: 105, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                  <TouchableOpacity
                    style={[styles.btnActionIcon, isLight && styles.btnActionIconLight, { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }]}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    accessibilityRole="button"
                    accessibilityLabel={`View details for ${particulars}`}
                    onPress={(e) => { e.stopPropagation?.(); onViewItem && onViewItem(item); }}
                    title="View Consumable Details"
                  >
                    <Eye size={14} color={p.primary} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btnActionIcon, isLight && styles.btnActionIconLight, { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }]}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${particulars}`}
                    onPress={(e) => { e.stopPropagation?.(); onEditItem && onEditItem(item); }}
                    title="Edit Consumable Item"
                  >
                    <Edit3 size={14} color={isLight ? '#0284c7' : '#38bdf8'} />
                  </TouchableOpacity>

                  {isAdmin && (
                    <TouchableOpacity
                      style={[styles.btnActionIcon, isLight && styles.btnActionIconLight, { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }]}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${particulars}`}
                      onPress={(e) => { e.stopPropagation?.(); onDeleteItem && onDeleteItem(item.id, item.fileName); }}
                      title="Delete Consumable Item"
                    >
                      <Trash2 size={14} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function MiniStat({ label, value, valueColor, isLight }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: '800', color: isLight ? '#64748b' : '#94a3b8', letterSpacing: 0.4 }}>{label}:</Text>
      <Text style={{ fontSize: 12, fontWeight: '800', color: valueColor, fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

function Divider({ isLight }) {
  return <View style={{ width: 1, height: 14, backgroundColor: isLight ? '#e2e8f0' : '#334155' }} />;
}
