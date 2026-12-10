import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Plus } from 'lucide-react';
import SalesCharts from './SalesCharts';
import ComputedIncomeView from './ComputedIncomeView';
import DailyEntryModal from './DailyEntryModal';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ENTITIES = ['PETC', 'Knoah Mari', 'Red Goose', 'STC'];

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
  ledgerItems = [],
  onSaveDailyEntry,
  onDeleteItem,
  onExportExcel,
  isAdmin,
  isPetcEmployee,
  isKnoahEmployee,
  isRedGooseEmployee,
  isStcEmployee,
  isLight,
  isMobile,
  activeNav,
  lastSyncedAt,
  isSyncing,
  onRefresh,
  styles,
  palette
}) {
  const isSales = mode === 'sales';
  const accentColor = isSales ? '#10b981' : '#3b82f6';
  const todayYMD = useMemo(() => formatDateYMD(new Date()), []);

  // Determine default entity from activeNav or employee scope
  const defaultEntity = useMemo(() => {
    const sub = (activeNav?.subCategory || '').toLowerCase();
    if (sub.includes('red') || isRedGooseEmployee) return 'Red Goose';
    if (sub.includes('knoah') || isKnoahEmployee) return 'Knoah Mari';
    if (sub.includes('stc') || isStcEmployee) return 'STC';
    if (sub.includes('petc') || isPetcEmployee) return 'PETC';
    return 'PETC';
  }, [activeNav?.subCategory, isPetcEmployee, isKnoahEmployee, isRedGooseEmployee, isStcEmployee]);

  // Name of the establishment folder currently open in the sidebar, so the
  // analytics dashboard can label itself and stay scoped to that branch only.
  const scopeLabel = useMemo(() => {
    const sub = (activeNav?.subCategory || '').toLowerCase();
    if (sub.includes('red')) return 'Red Goose';
    if (sub.includes('knoah')) return 'Knoah Mari';
    if (sub.includes('stc')) return 'STC';
    if (sub.includes('petc')) return 'PETC';
    if (isRedGooseEmployee) return 'Red Goose';
    if (isKnoahEmployee) return 'Knoah Mari';
    if (isStcEmployee) return 'STC';
    if (isPetcEmployee) return 'PETC';
    return '';
  }, [activeNav?.subCategory, isPetcEmployee, isKnoahEmployee, isRedGooseEmployee, isStcEmployee]);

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

  const handleDeleteEditingEntry = () => {
    if (!editingItemId) return;
    const target = filteredItems.find(item => item.id === editingItemId);
    closeEntryModal();
    onDeleteItem(editingItemId, target?.fileName || target?.title || '');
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
            borderColor: isLight ? '#d6d2c9' : '#334155',
            backgroundColor: isLight ? '#ffffff' : '#1e293b'
          }}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: isLight ? '#252525' : '#f8fafc' }}>
                {isSales ? 'Daily Sales' : 'Income'}
              </Text>
              <Text style={{ fontSize: 12.5, color: isLight ? '#57534e' : '#94a3b8', marginTop: 2 }}>
                {isSales
                  ? `${filteredItems.length} recorded ${filteredItems.length === 1 ? 'day' : 'days'} · ₱${totalRecorded.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} total`
                  : `Sales minus expenses${scopeLabel ? ` for ${scopeLabel}` : ''}`}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {isSales ? (
                <TouchableOpacity
                  onPress={openEntryModal}
                  accessibilityRole="button"
                  accessibilityLabel="Add daily sales entry"
                  title="Add a daily sales entry"
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                    borderRadius: 8,
                    backgroundColor: palette?.primary || accentColor
                  }}
                >
                  <Plus size={15} color="#ffffff" />
                  <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '700' }}>
                    Add Daily Sales
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: isLight ? '#f5f3ef' : '#0f172a',
                  borderWidth: 1,
                  borderColor: isLight ? '#e5e2dc' : '#334155'
                }}>
                  <Text style={{ fontSize: 11.5, fontWeight: '700', color: isLight ? '#57534e' : '#94a3b8' }}>
                    Sales − Expenses
                  </Text>
                </View>
              )}
            </View>
          </View>

          {isSales ? (
            /* Live sales analytics dashboard */
            <SalesCharts
              items={filteredItems}
              mode={mode}
              scopeLabel={scopeLabel}
              isLight={isLight}
              lastSyncedAt={lastSyncedAt}
              isSyncing={isSyncing}
              onRefresh={onRefresh}
            />
          ) : (
            /* Income is derived: sales − expenses, per selected period */
            <ComputedIncomeView
              items={ledgerItems}
              scopeLabel={scopeLabel}
              isLight={isLight}
              isMobile={isMobile}
              lastSyncedAt={lastSyncedAt}
              isSyncing={isSyncing}
              onRefresh={onRefresh}
              palette={palette}
            />
          )}

        </View>
      </ScrollView>

      <DailyEntryModal
        visible={entryModalOpen}
        mode={mode}
        isLight={isLight}
        isMobile={isMobile}
        styles={styles}
        palette={palette}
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
        isAdmin={isAdmin}
        onDeleteEntry={handleDeleteEditingEntry}
        onSubmit={handleSubmit}
        onClose={closeEntryModal}
      />
    </>
  );
});
