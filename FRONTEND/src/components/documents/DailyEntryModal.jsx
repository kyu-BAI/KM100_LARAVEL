import React from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator
} from 'react-native';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Building2,
  TrendingUp,
  DollarSign,
  Check,
  Trash2,
  X
} from 'lucide-react';
import { DEFAULT_BRAND } from '../../constants/branding';

// Popup form for adding / updating a single daily sales (or income) entry.
// All values and handlers are owned by SalesIncomeCalendarView so the entry
// still lands in the same state + save path as before.
export default function DailyEntryModal({
  visible,
  mode,
  isLight,
  isMobile,
  styles,
  showEntitySelector,
  entities,
  selectedEntity,
  onSelectEntity,
  isEntityDisabled,
  selectedDate,
  selectedDateReadable,
  calendarOpen,
  onToggleCalendar,
  calendarMonthLabel,
  calendarDays,
  todayYMD,
  hasEntry,
  onShiftMonth,
  onSelectDate,
  amountInput,
  onAmountChange,
  notesInput,
  onNotesChange,
  editingItemId,
  isSaving,
  isAdmin,
  onDeleteEntry,
  onSubmit,
  onClose,
  palette
}) {
  const p = palette || DEFAULT_BRAND.palette;
  const isSales = mode === 'sales';
  const label = isSales ? 'Sales' : 'Income';
  const amountInvalid =
    amountInput.trim() !== '' && (isNaN(parseFloat(amountInput)) || parseFloat(amountInput) < 0);
  const saveDisabled = isSaving || amountInput.trim() === '' || isNaN(parseFloat(amountInput));

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, isMobile && styles.modalOverlayMobile]}>
        <View
          style={[
            styles.renameModalContainer,
            { width: '94%', maxWidth: 560 },
            isMobile && { width: '100%', maxWidth: '100%' },
            isLight && styles.renameModalContainerLight
          ]}
        >
          <View style={styles.renameModalHeader}>
            <View style={styles.renameIconBox}>
              {isSales ? (
                <TrendingUp size={20} color={p.primary} />
              ) : (
                <DollarSign size={20} color={p.primary} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.renameModalTitle, isLight && styles.renameModalTitleLight]}>
                {editingItemId ? `Update Daily ${label}` : `Add Daily ${label}`}
              </Text>
              <Text style={styles.renameModalSubtitle}>
                Pick a date, enter the amount, then save the entry
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.modalCloseBtn, isLight && styles.modalCloseBtnLight]}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={`Close daily ${label.toLowerCase()} form`}
            >
              <X size={18} color={isLight ? '#57534e' : '#94a3b8'} />
            </TouchableOpacity>
          </View>

          <View style={[styles.renameModalBody, { padding: 0 }]}>
            <ScrollView
              style={{ maxHeight: isMobile ? 380 : 460 }}
              contentContainerStyle={{ padding: 20, gap: 16 }}
              showsVerticalScrollIndicator={true}
            >
              {showEntitySelector && (
                <View>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    ESTABLISHMENT / BRANCH *
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                    {entities.map(ent => {
                      const isSelected = selectedEntity === ent;
                      const isDisabled = isEntityDisabled ? isEntityDisabled(ent) : false;
                      return (
                        <TouchableOpacity
                          key={ent}
                          disabled={isDisabled}
                          onPress={() => onSelectEntity(ent)}
                          style={{
                            flex: 1,
                            minWidth: 120,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 7,
                            paddingVertical: 10,
                            paddingHorizontal: 12,
                            borderRadius: 8,
                            borderWidth: 1.5,
                            borderColor: isSelected ? p.primary : (isLight ? '#d6d2c9' : '#334155'),
                            backgroundColor: isSelected
                              ? (isLight ? p.soft : `rgba(${p.rgb}, 0.15)`)
                              : (isLight ? '#f5f3ef' : '#0f172a'),
                            opacity: isDisabled ? 0.45 : 1,
                            cursor: isDisabled ? 'not-allowed' : 'pointer'
                          }}
                        >
                          <Building2 size={15} color={isSelected ? p.primary : (isLight ? '#78716c' : '#94a3b8')} />
                          <Text style={{
                            fontSize: 13,
                            fontWeight: isSelected ? '700' : '600',
                            color: isSelected ? '#ea580c' : (isLight ? '#1e293b' : '#cbd5e1')
                          }}>
                            {ent}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              <View>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  SELECT DATE (DROPDOWN CALENDAR) *
                </Text>
                <TouchableOpacity
                  onPress={onToggleCalendar}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 12,
                    paddingVertical: 11,
                    borderRadius: 8,
                    borderWidth: 1.5,
                    borderColor: calendarOpen ? p.primary : (isLight ? '#d6d2c9' : '#334155'),
                    backgroundColor: isLight ? '#f5f3ef' : '#0f172a'
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Calendar size={16} color={p.primary} />
                    <Text style={{ fontSize: 13.5, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                      {selectedDate}
                    </Text>
                    <Text style={{ fontSize: 12, color: isLight ? '#78716c' : '#94a3b8' }}>
                      ({selectedDateReadable})
                    </Text>
                  </View>
                  <ChevronDown size={16} color={isLight ? '#57534e' : '#94a3b8'} />
                </TouchableOpacity>

                {calendarOpen && (
                  <View style={{
                    marginTop: 6,
                    padding: 12,
                    borderRadius: 8,
                    borderWidth: 1.5,
                    borderColor: isLight ? '#d6d2c9' : '#334155',
                    backgroundColor: isLight ? '#ffffff' : '#0f172a'
                  }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <TouchableOpacity
                        onPress={() => onShiftMonth(-1)}
                        style={{
                          padding: 6,
                          borderRadius: 8,
                          backgroundColor: isLight ? '#f5f3ef' : '#1e293b'
                        }}
                      >
                        <ChevronLeft size={16} color={isLight ? '#334155' : '#cbd5e1'} />
                      </TouchableOpacity>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={{ fontSize: 13.5, fontWeight: '800', color: isLight ? '#252525' : '#f8fafc' }}>
                          {calendarMonthLabel}
                        </Text>
                        <TouchableOpacity
                          onPress={() => onSelectDate(todayYMD)}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: 9999,
                            backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.2)`,
                            borderWidth: 1,
                            borderColor: p.primary
                          }}
                        >
                          <Text style={{ fontSize: 10.5, fontWeight: '700', color: p.primary }}>Today</Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        onPress={() => onShiftMonth(1)}
                        style={{
                          padding: 6,
                          borderRadius: 8,
                          backgroundColor: isLight ? '#f5f3ef' : '#1e293b'
                        }}
                      >
                        <ChevronRight size={16} color={isLight ? '#334155' : '#cbd5e1'} />
                      </TouchableOpacity>
                    </View>

                    <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(wd => (
                        <Text
                          key={wd}
                          style={{
                            flex: 1,
                            textAlign: 'center',
                            fontSize: 11,
                            fontWeight: '700',
                            color: isLight ? '#78716c' : '#94a3b8'
                          }}
                        >
                          {wd}
                        </Text>
                      ))}
                    </View>

                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                      {calendarDays.map((cell, idx) => {
                        if (!cell) {
                          return <View key={`empty-${idx}`} style={{ width: '14.285%', height: 34 }} />;
                        }
                        const isSel = cell.ymd === selectedDate;
                        const isToday = cell.ymd === todayYMD;
                        const entryExists = hasEntry ? hasEntry(cell.ymd) : false;
                        return (
                          <TouchableOpacity
                            key={cell.ymd}
                            onPress={() => onSelectDate(cell.ymd)}
                            style={{
                              width: '14.285%',
                              height: 34,
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: 8,
                              backgroundColor: isSel
                                ? p.primary
                                : isToday
                                  ? (isLight ? p.soft : `rgba(${p.rgb}, 0.15)`)
                                  : 'transparent',
                              borderWidth: isToday && !isSel ? 1 : 0,
                              borderColor: p.primary
                            }}
                          >
                            <Text style={{
                              fontSize: 12.5,
                              fontWeight: isSel || isToday ? '800' : '500',
                              color: isSel ? '#ffffff' : (isLight ? '#1e293b' : '#e2e8f0')
                            }}>
                              {cell.day}
                            </Text>
                            {entryExists && (
                              <View style={{
                                width: 4,
                                height: 4,
                                borderRadius: 4,
                                backgroundColor: isSel ? '#ffffff' : (isSales ? '#10b981' : '#3b82f6'),
                                marginTop: 1
                              }} />
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>

              <View>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  DAILY {label.toUpperCase()} AMOUNT (PHP) *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    isLight && styles.inputLight,
                    { fontSize: 15, fontWeight: '700' }
                  ]}
                  placeholder="0.00"
                  placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                  keyboardType="numeric"
                  value={amountInput}
                  onChangeText={onAmountChange}
                  autoFocus={!isMobile}
                />
                {amountInvalid && (
                  <Text style={{ fontSize: 11.5, color: '#ef4444', marginTop: 4, fontWeight: '600' }}>
                    Please enter a valid non-negative amount.
                  </Text>
                )}
              </View>

              <View>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  NOTES / REMARKS (OPTIONAL)
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder={isSales ? 'e.g. POS + Cash register total' : 'e.g. Daily bank remittance / collection'}
                  placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                  value={notesInput}
                  onChangeText={onNotesChange}
                />
              </View>
            </ScrollView>
          </View>

          <View style={[styles.modalFooter, isLight && styles.modalFooterLight]}>
            {editingItemId && isAdmin && onDeleteEntry && (
              <TouchableOpacity
                onPress={onDeleteEntry}
                disabled={isSaving}
                title="Delete this daily entry"
                accessibilityRole="button"
                accessibilityLabel={`Delete this daily ${label.toLowerCase()} entry`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  marginRight: 'auto',
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: isLight ? '#fecaca' : 'rgba(239, 68, 68, 0.35)',
                  backgroundColor: isLight ? '#fef2f2' : 'rgba(239, 68, 68, 0.12)'
                }}
              >
                <Trash2 size={15} color="#ef4444" />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#ef4444' }}>Delete</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={onClose}
              disabled={isSaving}
            >
              <Text style={styles.btnSecondaryText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onSubmit}
              disabled={saveDisabled}
              style={[styles.btnPrimary, saveDisabled && { opacity: 0.55 }]}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Check size={16} color="#fff" />
                  <Text style={styles.btnPrimaryText}>
                    {editingItemId ? `Update Daily ${label}` : `Save Daily ${label}`}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
