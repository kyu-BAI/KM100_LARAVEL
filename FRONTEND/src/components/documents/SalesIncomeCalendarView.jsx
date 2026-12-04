import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import {
  TrendingUp,
  DollarSign,
  Edit3,
  Trash2,
  FileSpreadsheet,
  Plus
} from 'lucide-react';
import SalesCharts from './SalesCharts';
import DailyEntryModal from './DailyEntryModal';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ENTITIES = ['PETC', 'Knoah Mari', 'Red Goose'];

function formatDateYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getReadableDate(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd || '';
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export default React.memo(function SalesIncomeCalendarView({
  mode, // 'sales' | 'income'
  filteredItems,
  onSaveDailyEntry,
  onDeleteItem,
  onExportExcel,
  isAdmin,
  isPetcEmployee,
  isKnoahEmployee,
  isRedGooseEmployee,
  isLight,
  isMobile,
  activeNav,
  lastSyncedAt,
  isSyncing,
  onRefresh,
  styles
}) {
  const isSales = mode === 'sales';
  const accentColor = isSales ? '#10b981' : '#3b82f6';
  const todayYMD = useMemo(() => formatDateYMD(new Date()), []);

  // Determine default entity from activeNav or employee scope
  const defaultEntity = useMemo(() => {
    const sub = (activeNav?.subCategory || '').toLowerCase();
    if (sub.includes('red') || isRedGooseEmployee) return 'Red Goose';
    if (sub.includes('knoah') || isKnoahEmployee) return 'Knoah Mari';
    if (sub.includes('petc') || isPetcEmployee) return 'PETC';
    return 'PETC';
  }, [activeNav?.subCategory, isPetcEmployee, isKnoahEmployee, isRedGooseEmployee]);

  // Name of the establishment folder currently open in the sidebar, so the
  // analytics dashboard can label itself and stay scoped to that branch only.
  const scopeLabel = useMemo(() => {
    const sub = (activeNav?.subCategory || '').toLowerCase();
    if (sub.includes('red')) return 'Red Goose';
    if (sub.includes('knoah')) return 'Knoah Mari';
    if (sub.includes('petc')) return 'PETC';
    return '';
  }, [activeNav?.subCategory]);

  const [selectedEntity, setSelectedEntity] = useState(defaultEntity);
  const [selectedDate, setSelectedDate] = useState(todayYMD);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [amountInput, setAmountInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [entryModalOpen, setEntryModalOpen] = useState(false);

  useEffect(() => {
    setSelectedEntity(defaultEntity);
  }, [defaultEntity]);

  // Keep calendar cursor synced when selectedDate changes externally
  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      const [y, m] = selectedDate.split('-').map(Number);
      setCalendarCursor({ year: y, month: m - 1 });
    }
  }, [selectedDate]);

  // Map existing entries by `${entity}::${date}` for dot indicators
  const entriesByEntityDate = useMemo(() => {
    const map = new Map();
    for (const item of filteredItems) {
      const d = item.receiptDate || item.scannedDate || '';
      const ent = (item.entity || 'PETC').toLowerCase();
      if (d) {
        map.set(`${ent}::${d}`, item);
      }
    }
    return map;
  }, [filteredItems]);

  // Build calendar grid cells for current month
  const calendarDays = useMemo(() => {
    const { year, month } = calendarCursor;
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, ymd });
    }
    return cells;
  }, [calendarCursor]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      const da = a.receiptDate || a.scannedDate || '';
      const db = b.receiptDate || b.scannedDate || '';
      return db.localeCompare(da);
    });
  }, [filteredItems]);

  const totalRecorded = useMemo(() => {
    return filteredItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  }, [filteredItems]);

  const calendarMonthLabel = `${MONTH_NAMES[calendarCursor.month]} ${calendarCursor.year}`;
  const hasEntryForDate = (ymd) => entriesByEntityDate.has(`${selectedEntity.toLowerCase()}::${ymd}`);

  const openEntryModal = () => {
    const existing = entriesByEntityDate.get(`${selectedEntity.toLowerCase()}::${todayYMD}`);
    setSelectedDate(todayYMD);
    if (existing) {
      setEditingItemId(existing.id);
      setAmountInput(existing.amount ? String(existing.amount) : '');
      setNotesInput(existing.notes || existing.description || '');
    } else {
      setEditingItemId(null);
      setAmountInput('');
      setNotesInput('');
    }
    setCalendarOpen(false);
    setEntryModalOpen(true);
  };

  const closeEntryModal = () => {
    setEntryModalOpen(false);
    setCalendarOpen(false);
  };

  const handleSelectCalendarDate = (ymd) => {
    setSelectedDate(ymd);
    setCalendarOpen(false);
    const existing = entriesByEntityDate.get(`${selectedEntity.toLowerCase()}::${ymd}`);
    if (existing) {
      setEditingItemId(existing.id);
      setAmountInput(existing.amount ? String(existing.amount) : '');
      setNotesInput(existing.notes || existing.description || '');
    } else {
      setEditingItemId(null);
      setAmountInput('');
      setNotesInput('');
    }
  };

  const handleSelectEntity = (entity) => {
    setSelectedEntity(entity);
    const existing = entriesByEntityDate.get(`${entity.toLowerCase()}::${selectedDate}`);
    if (existing) {
      setEditingItemId(existing.id);
      setAmountInput(existing.amount ? String(existing.amount) : '');
      setNotesInput(existing.notes || existing.description || '');
    } else {
      setEditingItemId(null);
      setAmountInput('');
      setNotesInput('');
    }
  };

  const handleEditRow = (item) => {
    const d = item.receiptDate || item.scannedDate || todayYMD;
    setSelectedEntity(item.entity || defaultEntity);
    setSelectedDate(d);
    setEditingItemId(item.id);
    setAmountInput(item.amount ? String(item.amount) : '');
    setNotesInput(item.notes || item.description || '');
    setCalendarOpen(false);
    setEntryModalOpen(true);
  };

  const handleSubmit = async () => {
    const numericAmount = parseFloat(amountInput);
    if (isNaN(numericAmount) || numericAmount < 0 || amountInput.trim() === '') {
      return;
    }
    setIsSaving(true);
    try {
      await onSaveDailyEntry({
        id: editingItemId,
        mode,
        entity: selectedEntity,
        date: selectedDate,
        amount: numericAmount,
        notes: notesInput.trim()
      });
      setEditingItemId(null);
      setAmountInput('');
      setNotesInput('');
      setEntryModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const shiftMonth = (delta) => {
    setCalendarCursor(prev => {
      let m = prev.month + delta;
      let y = prev.year;
      if (m < 0) {
        m = 11;
        y -= 1;
      } else if (m > 11) {
        m = 0;
        y += 1;
      }
      return { year: y, month: m };
    });
  };

  return (
    <>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={true}>
        <View style={{ padding: 16, gap: 16 }}>
          {/* Top Summary & Export Row */}
          <View style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isLight ? '#cbd5e1' : '#334155',
            backgroundColor: isLight ? '#ffffff' : '#1e293b'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isSales
                  ? (isLight ? '#ecfdf5' : 'rgba(16, 185, 129, 0.15)')
                  : (isLight ? '#eff6ff' : 'rgba(59, 130, 246, 0.15)'),
                borderWidth: 1,
                borderColor: isSales
                  ? (isLight ? '#a7f3d0' : 'rgba(16, 185, 129, 0.3)')
                  : (isLight ? '#bfdbfe' : 'rgba(59, 130, 246, 0.3)')
              }}>
                {isSales ? <TrendingUp size={20} color={accentColor} /> : <DollarSign size={20} color={accentColor} />}
              </View>
              <View>
                <Text style={{ fontSize: 16, fontWeight: '800', color: isLight ? '#0f172a' : '#f8fafc' }}>
                  Daily {isSales ? 'Sales' : 'Income'} Entry
                </Text>
                <Text style={{ fontSize: 12.5, color: isLight ? '#64748b' : '#94a3b8' }}>
                  Click Add Daily {isSales ? 'Sales' : 'Income'} to open the entry form for any date
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <TouchableOpacity
                onPress={openEntryModal}
                accessibilityRole="button"
                accessibilityLabel={`Add daily ${isSales ? 'sales' : 'income'} entry`}
                title={`Add a daily ${isSales ? 'sales' : 'income'} entry`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 7,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                  borderRadius: 8,
                  backgroundColor: accentColor,
                  borderWidth: 1,
                  borderColor: accentColor
                }}
              >
                <Plus size={15} color="#ffffff" />
                <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '700' }}>
                  Add Daily {isSales ? 'Sales' : 'Income'}
                </Text>
              </TouchableOpacity>
              <View style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 8,
                backgroundColor: isLight ? '#f8fafc' : '#0f172a',
                borderWidth: 1,
                borderColor: isLight ? '#cbd5e1' : '#334155'
              }}>
                <Text style={{ fontSize: 10.5, fontWeight: '700', color: isLight ? '#64748b' : '#94a3b8', letterSpacing: 0.4 }}>
                  TOTAL {isSales ? 'SALES' : 'INCOME'} ({filteredItems.length} {filteredItems.length === 1 ? 'DAY' : 'DAYS'})
                </Text>
                <Text style={{ fontSize: 16, fontWeight: '800', color: accentColor }}>
                  ₱{totalRecorded.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
              </View>

              {onExportExcel && (
                <TouchableOpacity
                  onPress={onExportExcel}
                  style={[styles.exportExcelBtn, isLight && styles.exportExcelBtnLight]}
                >
                  <FileSpreadsheet size={14} color={isLight ? '#059669' : '#34d399'} />
                  <Text style={[styles.exportExcelBtnText, isLight && styles.exportExcelBtnTextLight]}>
                    Export Excel
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Live Sales/Income Analytics Dashboard */}
          <SalesCharts
            items={filteredItems}
            mode={mode}
            scopeLabel={scopeLabel}
            isLight={isLight}
            lastSyncedAt={lastSyncedAt}
            isSyncing={isSyncing}
            onRefresh={onRefresh}
          />

          {/* Recorded Daily Entries Table */}
          <View style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isLight ? '#cbd5e1' : '#334155',
            backgroundColor: isLight ? '#ffffff' : '#1e293b',
            overflow: 'hidden'
          }}>
            <View style={[styles.tableRowHeader, isLight && styles.tableRowHeaderLight]}>
              <Text style={[styles.th, { width: 45, textAlign: 'center' }, isLight && styles.thLight]}>#</Text>
              <Text style={[styles.th, { width: 140 }, isLight && styles.thLight]}>DATE</Text>
              <Text style={[styles.th, { flex: 1, minWidth: 120 }, isLight && styles.thLight]}>ESTABLISHMENT</Text>
              <Text style={[styles.th, { flex: 2, minWidth: 200 }, isLight && styles.thLight]}>REMARKS / DESCRIPTION</Text>
              <Text style={[styles.th, { width: 150, textAlign: 'right', paddingRight: 16 }, isLight && styles.thLight]}>
                DAILY {isSales ? 'SALES' : 'INCOME'} (PHP)
              </Text>
              <Text style={[styles.th, { width: 100, textAlign: 'center' }, isLight && styles.thLight]}>ACTIONS</Text>
            </View>

            {sortedItems.length === 0 ? (
              <View style={{ padding: 28, alignItems: 'center' }}>
                <Text style={{ fontSize: 13.5, fontWeight: '600', color: isLight ? '#64748b' : '#94a3b8' }}>
                  No daily {isSales ? 'sales' : 'income'} entries recorded yet. Click Add Daily {isSales ? 'Sales' : 'Income'} above to add one.
                </Text>
              </View>
            ) : (
              sortedItems.map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    styles.tableRow,
                    isLight && styles.tableRowLight,
                    idx % 2 === 1 && (isLight ? styles.tableRowAltLight : styles.tableRowAlt)
                  ]}
                >
                  <Text style={[styles.td, { width: 45, textAlign: 'center', color: '#64748b' }]}>{idx + 1}</Text>
                  <Text style={[styles.td, { width: 140, fontWeight: '700', color: isLight ? '#0f172a' : '#f8fafc' }]}>
                    {item.receiptDate || item.scannedDate || '-'}
                  </Text>
                  <Text style={[styles.td, { flex: 1, minWidth: 120 }, isLight && styles.tdLight]} numberOfLines={1}>
                    {item.entity || '-'}
                  </Text>
                  <Text style={[styles.td, { flex: 2, minWidth: 200 }, isLight && styles.tdLight]} numberOfLines={1}>
                    {item.notes || item.description || item.title || '-'}
                  </Text>
                  <Text style={[styles.td, { width: 150, textAlign: 'right', paddingRight: 16, fontWeight: '800', color: accentColor }]}>
                    ₱{(parseFloat(item.amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Text>
                  <View style={[styles.td, { width: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}>
                    <TouchableOpacity
                      style={[styles.btnActionIcon, isLight && styles.btnActionIconLight, { minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' }]}
                      onPress={() => handleEditRow(item)}
                      title="Edit daily entry"
                    >
                      <Edit3 size={15} color="#f47721" />
                    </TouchableOpacity>
                    {isAdmin && (
                      <TouchableOpacity
                        style={[styles.btnActionIcon, isLight && styles.btnActionIconLight, { minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' }]}
                        onPress={() => onDeleteItem(item.id, item.fileName || item.title)}
                        title="Delete entry"
                      >
                        <Trash2 size={15} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <DailyEntryModal
        visible={entryModalOpen}
        mode={mode}
        isLight={isLight}
        isMobile={isMobile}
        styles={styles}
        showEntitySelector={!activeNav?.subCategory}
        entities={ENTITIES}
        selectedEntity={selectedEntity}
        onSelectEntity={handleSelectEntity}
        isEntityDisabled={(ent) =>
          (isPetcEmployee && ent !== 'PETC') ||
          (isKnoahEmployee && ent !== 'Knoah Mari') ||
          (isRedGooseEmployee && ent !== 'Red Goose')
        }
        selectedDate={selectedDate}
        selectedDateReadable={getReadableDate(selectedDate)}
        calendarOpen={calendarOpen}
        onToggleCalendar={() => setCalendarOpen(prev => !prev)}
        calendarMonthLabel={calendarMonthLabel}
        calendarDays={calendarDays}
        todayYMD={todayYMD}
        hasEntry={hasEntryForDate}
        onShiftMonth={shiftMonth}
        onSelectDate={handleSelectCalendarDate}
        amountInput={amountInput}
        onAmountChange={setAmountInput}
        notesInput={notesInput}
        onNotesChange={setNotesInput}
        editingItemId={editingItemId}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        onClose={closeEntryModal}
      />
    </>
  );
});
