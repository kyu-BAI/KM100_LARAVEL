import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  useWindowDimensions
} from 'react-native';
import { X, Search, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_BRAND } from '../../constants/branding';
import { RADIUS } from '../../styles/themeStyles';

function formatConfirmationMessage(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  return text
    .replace(/^Ticket\s+TKT-[A-Z0-9-]+\s*\(([^)]+)\)\s+has been verified, approved, and stored in the database\./i, '$1 approved and saved.')
    .replace(/^Ticket\s+TKT-[A-Z0-9-]+\s*\(([^)]+)\)\s+was reviewed and declined\.\s*No data was stored\./i, '$1 declined.')
    .replace(/\bAdmin note:\s*/gi, 'Note: ');
}

const CALENDAR_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const CALENDAR_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function DateCalendarDropdown({
  value,
  onChange,
  ticketDatesSet,
  selectStyle,
  isLight,
  isPhone,
  bgCard,
  borderCol,
  textMain,
  textMuted,
  accentColor,
  labelFormatter
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const now = new Date();
  const initialParts = /^\d{4}-\d{2}-\d{2}$/.test(value || '')
    ? value.split('-').map(Number)
    : [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  const [viewYear, setViewYear] = useState(initialParts[0]);
  const [viewMonth, setViewMonth] = useState(initialParts[1] - 1);

  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
      const [y, m] = value.split('-').map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [value]);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    const onPointerDown = (e) => {
      const el = wrapRef.current;
      if (el && typeof el.contains === 'function' && el.contains(e.target)) return;
      setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const ymd = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, ymd });
  }

  const shiftMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) { m = 11; y -= 1; }
    else if (m > 11) { m = 0; y += 1; }
    setViewMonth(m);
    setViewYear(y);
  };

  const todayYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const displayLabel = value ? labelFormatter(value) : 'All Dates';

  return (
    <View ref={wrapRef} style={{ position: 'relative', zIndex: 80, width: isPhone ? '100%' : undefined }}>
      <TouchableOpacity
        onPress={() => setOpen(o => !o)}
        accessibilityRole="button"
        accessibilityLabel="Filter by date"
        accessibilityState={{ expanded: open }}
        style={{
          height: selectStyle.height,
          borderRadius: selectStyle.borderRadius,
          borderWidth: 1,
          borderColor: value ? accentColor : borderCol,
          backgroundColor: bgCard,
          paddingHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          minWidth: 122
        }}
      >
        <Text numberOfLines={1} style={{ fontSize: 12.5, fontWeight: '600', color: value ? accentColor : textMain }}>
          {displayLabel}
        </Text>
        <ChevronDown size={13} color={value ? accentColor : textMuted} />
      </TouchableOpacity>

      {open && (
        <View style={{
          position: 'absolute',
          top: 42,
          right: isPhone ? undefined : 0,
          left: isPhone ? 0 : undefined,
          width: isPhone ? '100%' : 248,
          maxWidth: 280,
          minWidth: 232,
          backgroundColor: bgCard,
          borderWidth: 1,
          borderColor: borderCol,
          borderRadius: 10,
          padding: 10,
          gap: 8,
          shadowColor: '#000',
          shadowOpacity: 0.16,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          zIndex: 120
        }}>
          {/* Month & Year Chooser Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
            <TouchableOpacity
              onPress={() => shiftMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              style={{ width: 26, height: 26, borderRadius: 6, borderWidth: 1, borderColor: borderCol, alignItems: 'center', justifyContent: 'center' }}
            >
              <ChevronLeft size={14} color={textMain} />
            </TouchableOpacity>

            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <select
                value={viewMonth}
                onChange={e => setViewMonth(Number(e.target.value))}
                aria-label="Choose month"
                style={{
                  border: `1px solid ${borderCol}`,
                  borderRadius: 6,
                  padding: '3px 6px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  backgroundColor: bgCard,
                  color: textMain,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {CALENDAR_MONTHS.map((mName, idx) => (
                  <option key={mName} value={idx}>{mName.slice(0, 3)}</option>
                ))}
              </select>
              <select
                value={viewYear}
                onChange={e => setViewYear(Number(e.target.value))}
                aria-label="Choose year"
                style={{
                  border: `1px solid ${borderCol}`,
                  borderRadius: 6,
                  padding: '3px 6px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  backgroundColor: bgCard,
                  color: textMain,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {[viewYear - 2, viewYear - 1, viewYear, viewYear + 1].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </View>

            <TouchableOpacity
              onPress={() => shiftMonth(1)}
              accessibilityRole="button"
              accessibilityLabel="Next month"
              style={{ width: 26, height: 26, borderRadius: 6, borderWidth: 1, borderColor: borderCol, alignItems: 'center', justifyContent: 'center' }}
            >
              <ChevronRight size={14} color={textMain} />
            </TouchableOpacity>
          </View>

          {/* Weekday Headers */}
          <View style={{ flexDirection: 'row' }}>
            {CALENDAR_WEEKDAYS.map(wd => (
              <Text key={wd} style={{ flex: 1, textAlign: 'center', fontSize: 10, fontWeight: '700', color: textMuted }}>
                {wd}
              </Text>
            ))}
          </View>

          {/* All Dates of the Month */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {cells.map((cell, idx) => {
              if (!cell) {
                return <View key={`empty-${idx}`} style={{ width: '14.285%', height: 28 }} />;
              }
              const isSelected = value === cell.ymd;
              const isToday = todayYmd === cell.ymd;
              const hasTickets = ticketDatesSet.has(cell.ymd);
              return (
                <TouchableOpacity
                  key={cell.ymd}
                  onPress={() => { onChange(isSelected ? '' : cell.ymd); setOpen(false); }}
                  accessibilityRole="button"
                  accessibilityLabel={labelFormatter(cell.ymd)}
                  style={{
                    width: '14.285%',
                    height: 28,
                    borderRadius: 6,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSelected ? accentColor : (isToday ? (isLight ? '#f1f5f9' : '#334155') : 'transparent')
                  }}
                >
                  <Text style={{
                    fontSize: 11.5,
                    fontWeight: isSelected || isToday ? '700' : '500',
                    fontVariant: ['tabular-nums'],
                    color: isSelected ? '#ffffff' : textMain
                  }}>
                    {cell.day}
                  </Text>
                  {hasTickets && (
                    <View style={{
                      width: 3.5,
                      height: 3.5,
                      borderRadius: 9999,
                      backgroundColor: isSelected ? '#ffffff' : accentColor,
                      marginTop: 1
                    }} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Quick Actions */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: borderCol, paddingTop: 6 }}>
            <TouchableOpacity
              onPress={() => { onChange(''); setOpen(false); }}
              style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted }}>All Dates</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { onChange(todayYmd); setOpen(false); }}
              style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: accentColor }}>Today</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const TICKET_TYPES = [
  { key: 'sales', label: 'Sales' },
  { key: 'income', label: 'Income' },
  { key: 'expenses', label: 'Expenses' },
  { key: 'consumables', label: 'Consumables' },
  { key: 'vouchers', label: 'Vouchers' },
  { key: 'insurance', label: 'Insurance' }
];

const OUTCOME_TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'declined', label: 'Declined' }
];

function getTicketOutcome(t) {
  if (t.status === 'pending') return 'pending';
  if (t.status === 'approved') return 'approved';
  if (t.status === 'rejected') return 'declined';
  if (t.status === 'closed') {
    return t.stored_receipt_id ? 'approved' : 'declined';
  }
  return 'pending';
}

export default React.memo(function TicketPortalModal({
  visible,
  onClose,
  isLight = true,
  isAdmin = false,
  isManager = false,
  currentUser = null,
  tickets = [],
  isLoading = false,
  onRefresh,
  onCreateTicket,
  onApproveTicket,
  onRejectTicket,
  onCloseTicket,
  onAcknowledgeTicket,
  onOpenExpenseScanner,
  palette = null
}) {
  const p = palette || DEFAULT_BRAND.palette;
  const { width } = useWindowDimensions();
  const isPhone = width < 600;
  const [activeTab, setActiveTab] = useState(isManager && !isAdmin ? 'new' : 'list');
  const [outcomeTab, setOutcomeTab] = useState('pending');
  const [typeFilter, setTypeFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Manager new ticket form state
  const [ticketType, setTicketType] = useState('sales');
  const [title, setTitle] = useState('');
  const [establishment, setEstablishment] = useState('');
  const [receiptDate, setReceiptDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [managerNotes, setManagerNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Admin per-ticket review notes
  const [adminNotesMap, setAdminNotesMap] = useState({});
  const [busyTicketId, setBusyTicketId] = useState(null);

  useEffect(() => {
    setActiveTab(isManager && !isAdmin ? 'new' : 'list');
    setOutcomeTab('pending');
    setTypeFilter('all');
    setBranchFilter('all');
    setDateFilter('');
    setSearchQuery('');
    setAdminNotesMap({});
  }, [currentUser?.id, isManager, isAdmin]);

  const availableDates = useMemo(() => {
    const set = new Set();
    for (const t of tickets) {
      const d = String(t?.payload?.receipt_date || '').trim();
      if (d) set.add(d);
    }
    return [...set].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  }, [tickets]);

  const formatDateOption = (ymd) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
    if (!m) return ymd;
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const ticketDatesSet = useMemo(() => new Set(availableDates), [availableDates]);
  const unreadConfirmations = useMemo(
    () => tickets.filter(t => t.status === 'closed' && t.confirmation_message && !t.confirmation_read_at),
    [tickets]
  );

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter(t => {
      if (typeFilter !== 'all' && String(t.ticket_type || '').toLowerCase() !== typeFilter) return false;
      if (isAdmin && branchFilter !== 'all' && t.branch !== branchFilter) return false;
      if (dateFilter && String(t.payload?.receipt_date || '') !== dateFilter) return false;
      if (q) {
        const payload = t.payload || {};
        const haystack = [
          t.ticket_number,
          t.title,
          t.branch,
          t.ticket_type,
          t.creator_name,
          t.manager_notes,
          t.admin_notes,
          payload.establishment,
          payload.receipt_date,
          payload.description,
          String(payload.amount ?? '')
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, typeFilter, branchFilter, dateFilter, searchQuery, isAdmin]);

  const outcomeCounts = useMemo(() => {
    const counts = { pending: 0, approved: 0, declined: 0 };
    for (const t of baseFiltered) {
      counts[getTicketOutcome(t)] += 1;
    }
    return counts;
  }, [baseFiltered]);

  const visibleTickets = useMemo(
    () => baseFiltered.filter(t => getTicketOutcome(t) === outcomeTab),
    [baseFiltered, outcomeTab]
  );

  const handleCreate = async () => {
    const numAmt = parseFloat(amount);
    if (!title.trim() || !receiptDate.trim() || Number.isNaN(numAmt) || numAmt < 0) {
      return;
    }
    setSubmitting(true);
    try {
      const ok = await onCreateTicket({
        ticket_type: ticketType,
        title: title.trim(),
        establishment: establishment.trim() || currentUser?.assignedBranch || currentUser?.branch || '',
        receipt_date: receiptDate.trim(),
        amount: numAmt,
        description: description.trim(),
        manager_notes: managerNotes.trim()
      });
      if (ok) {
        setTitle('');
        setEstablishment('');
        setAmount('');
        setDescription('');
        setManagerNotes('');
        setOutcomeTab('pending');
        setActiveTab('list');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const runTicketAction = async (ticketId, fn) => {
    setBusyTicketId(ticketId);
    try {
      await fn();
    } finally {
      setBusyTicketId(null);
    }
  };

  const bgCard = isLight ? '#ffffff' : '#1e293b';
  const bgTrack = isLight ? '#f4f2ee' : '#0f172a';
  const borderCol = isLight ? '#e5e2dc' : '#334155';
  const dividerCol = isLight ? '#efede8' : '#293548';
  const inputBorder = isLight ? '#d6d2c9' : '#475569';
  const textMain = isLight ? '#1c1917' : '#f8fafc';
  const textMuted = isLight ? '#6b655e' : '#94a3b8';

  const inputStyle = {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: inputBorder,
    backgroundColor: bgCard,
    color: textMain,
    fontSize: 13
  };

  const selectStyle = {
    height: 38,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: inputBorder,
    backgroundColor: bgCard,
    color: textMain,
    fontSize: 13,
    fontWeight: '500',
    cursor: 'pointer'
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: isPhone ? 10 : 16
      }}>
        <View style={{
          width: '100%',
          maxWidth: 700,
          maxHeight: isPhone ? '92%' : '88%',
          backgroundColor: bgCard,
          borderRadius: RADIUS.lg || 14,
          borderWidth: 1,
          borderColor: borderCol,
          overflow: 'hidden'
        }}>
          {/* Header */}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: isPhone ? 16 : 20,
            paddingVertical: isPhone ? 14 : 16,
            borderBottomWidth: 1,
            borderBottomColor: dividerCol
          }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: textMain, letterSpacing: -0.2 }}>
                {isAdmin ? 'Ticket Approvals' : 'Tickets'}
              </Text>
              <Text style={{ fontSize: 12.5, color: textMuted }}>
                {isAdmin
                  ? 'Review manager submissions before saving to branch records.'
                  : `${currentUser?.assignedBranch || currentUser?.branch || 'Branch'} · Submissions are saved after Admin approval.`}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close tickets"
              style={{ padding: 6, borderRadius: 6 }}
            >
              <X size={18} color={textMuted} />
            </TouchableOpacity>
          </View>

          {/* Manager Top Switcher */}
          {isManager && !isAdmin && (
            <View style={{
              flexDirection: 'row',
              gap: 16,
              paddingHorizontal: isPhone ? 16 : 20,
              borderBottomWidth: 1,
              borderBottomColor: dividerCol
            }}>
              {[
                { key: 'new', label: 'New Ticket' },
                {
                  key: 'list',
                  label: unreadConfirmations.length > 0
                    ? `My Tickets (${tickets.length}) · ${unreadConfirmations.length} new`
                    : `My Tickets (${tickets.length})`
                }
              ].map(t => {
                const active = activeTab === t.key;
                return (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => {
                      setActiveTab(t.key);
                      if (t.key === 'list' && onRefresh) onRefresh();
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={{
                      paddingVertical: 11,
                      borderBottomWidth: 2,
                      borderBottomColor: active ? p.primary : 'transparent'
                    }}
                  >
                    <Text style={{
                      fontSize: 13,
                      fontWeight: active ? '700' : '500',
                      color: active ? textMain : textMuted
                    }}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Body */}
          <ScrollView style={{ padding: isPhone ? 14 : 20 }} contentContainerStyle={{ gap: 12, paddingBottom: 20 }}>
            {/* Manager Confirmation Notice */}
            {isManager && !isAdmin && unreadConfirmations.length > 0 && (
              <View style={{
                borderRadius: 10,
                borderWidth: 1,
                borderColor: 'rgba(22, 163, 74, 0.28)',
                backgroundColor: isLight ? 'rgba(22, 163, 74, 0.06)' : 'rgba(22, 163, 74, 0.14)',
                overflow: 'hidden'
              }}>
                {unreadConfirmations.map((t, idx) => (
                  <View
                    key={`conf-${t.id}`}
                    style={{
                      flexDirection: isPhone ? 'column' : 'row',
                      alignItems: isPhone ? 'stretch' : 'center',
                      justifyContent: 'space-between',
                      gap: isPhone ? 8 : 12,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      borderTopWidth: idx > 0 ? 1 : 0,
                      borderTopColor: 'rgba(22, 163, 74, 0.16)'
                    }}
                  >
                    <Text style={{ flex: isPhone ? undefined : 1, fontSize: 12.5, color: textMain, lineHeight: 18 }}>
                      {formatConfirmationMessage(t.confirmation_message)}
                    </Text>
                    <TouchableOpacity
                      onPress={() => runTicketAction(t.id, () => onAcknowledgeTicket(t.id))}
                      disabled={busyTicketId === t.id}
                      accessibilityRole="button"
                      style={{
                        alignSelf: isPhone ? 'flex-start' : undefined,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: 'rgba(22, 163, 74, 0.35)',
                        backgroundColor: bgCard
                      }}
                    >
                      <Text style={{ fontSize: 11.5, fontWeight: '600', color: '#15803d' }}>
                        Dismiss
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Manager New Ticket Form */}
            {isManager && !isAdmin && activeTab === 'new' ? (
              <View style={{ gap: 14 }}>
                <View style={{ gap: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>
                    CATEGORY
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {TICKET_TYPES.map(tt => {
                      const active = ticketType === tt.key;
                      return (
                        <TouchableOpacity
                          key={tt.key}
                          onPress={() => {
                            if (tt.key === 'expenses' && onOpenExpenseScanner) {
                              onOpenExpenseScanner();
                              return;
                            }
                            setTicketType(tt.key);
                          }}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: active }}
                          style={{
                            minWidth: 96,
                            flexGrow: 1,
                            paddingVertical: 8,
                            paddingHorizontal: 10,
                            borderRadius: 8,
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: active ? p.primary : inputBorder,
                            backgroundColor: active ? (isLight ? p.soft : `rgba(${p.rgb}, 0.16)`) : bgCard
                          }}
                        >
                          <Text style={{ fontSize: 12.5, fontWeight: active ? '700' : '500', color: active ? p.primary : textMain }}>
                            {tt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={{ flexDirection: isPhone ? 'column' : 'row', gap: 10 }}>
                  <View style={{ flex: 1, gap: 5 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>TITLE</Text>
                    <TextInput
                      value={title}
                      onChangeText={setTitle}
                      placeholder={`Daily ${ticketType} summary`}
                      placeholderTextColor={textMuted}
                      style={inputStyle}
                    />
                  </View>
                  <View style={{ width: isPhone ? '100%' : 165, gap: 5 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>DATE</Text>
                    {Platform.OS === 'web' ? (
                      <input
                        type="date"
                        value={receiptDate}
                        onChange={e => setReceiptDate(e.target.value)}
                        aria-label="Ticket date"
                        style={{
                          ...inputStyle,
                          width: '100%',
                          boxSizing: 'border-box',
                          fontFamily: 'inherit',
                          fontVariantNumeric: 'tabular-nums',
                          colorScheme: isLight ? 'light' : 'dark',
                          cursor: 'pointer'
                        }}
                      />
                    ) : (
                      <TextInput
                        value={receiptDate}
                        onChangeText={setReceiptDate}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={textMuted}
                        style={[inputStyle, { fontVariant: ['tabular-nums'] }]}
                      />
                    )}
                  </View>
                </View>

                <View style={{ flexDirection: isPhone ? 'column' : 'row', gap: 10 }}>
                  <View style={{ flex: 1, gap: 5 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>
                      ESTABLISHMENT / PAYEE
                    </Text>
                    <TextInput
                      value={establishment}
                      onChangeText={setEstablishment}
                      placeholder={currentUser?.assignedBranch || currentUser?.branch || 'Branch'}
                      placeholderTextColor={textMuted}
                      style={inputStyle}
                    />
                  </View>
                  <View style={{ width: isPhone ? '100%' : 170, gap: 5 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>AMOUNT (₱)</Text>
                    <TextInput
                      value={amount}
                      onChangeText={setAmount}
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      placeholderTextColor={textMuted}
                      style={[inputStyle, { fontVariant: ['tabular-nums'] }]}
                    />
                  </View>
                </View>

                <View style={{ gap: 5 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>
                    DETAILS (OPTIONAL)
                  </Text>
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={2}
                    placeholder="Short description of the entry"
                    placeholderTextColor={textMuted}
                    style={[inputStyle, { height: 'auto', minHeight: 58, paddingVertical: 9 }]}
                  />
                </View>

                <View style={{ gap: 5 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: textMuted, letterSpacing: 0.4 }}>
                    NOTE FOR ADMIN (OPTIONAL)
                  </Text>
                  <TextInput
                    value={managerNotes}
                    onChangeText={setManagerNotes}
                    placeholder="OR# or verification remarks"
                    placeholderTextColor={textMuted}
                    style={inputStyle}
                  />
                </View>

                <TouchableOpacity
                  onPress={handleCreate}
                  disabled={submitting || !title.trim() || !amount.trim()}
                  accessibilityRole="button"
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 11,
                    borderRadius: 8,
                    backgroundColor: (!title.trim() || !amount.trim() || submitting) ? '#9ca3af' : p.primary
                  }}
                >
                  <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#ffffff' }}>
                    {submitting ? 'Submitting...' : 'Submit Ticket'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* Ticket List */
              <View style={{ gap: 12 }}>
                {/* Segmented Status Tabs */}
                <View style={{
                  flexDirection: 'row',
                  gap: 4,
                  padding: 3,
                  borderRadius: 9,
                  backgroundColor: bgTrack,
                  borderWidth: 1,
                  borderColor: dividerCol
                }}>
                  {OUTCOME_TABS.map(tab => {
                    const active = outcomeTab === tab.key;
                    const count = outcomeCounts[tab.key];
                    return (
                      <TouchableOpacity
                        key={tab.key}
                        onPress={() => setOutcomeTab(tab.key)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        style={{
                          flex: 1,
                          alignItems: 'center',
                          justifyContent: 'center',
                          paddingVertical: 7,
                          borderRadius: 7,
                          backgroundColor: active ? bgCard : 'transparent',
                          borderWidth: active ? 1 : 0,
                          borderColor: active ? borderCol : 'transparent'
                        }}
                      >
                        <Text style={{
                          fontSize: 12.5,
                          fontWeight: active ? '700' : '500',
                          fontVariant: ['tabular-nums'],
                          color: active ? textMain : textMuted
                        }}>
                          {`${tab.label} (${count})`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Search + Filter Bar */}
                <View style={{ flexDirection: isPhone ? 'column' : 'row', gap: 8, alignItems: isPhone ? 'stretch' : 'center', position: 'relative', zIndex: 40 }}>
                  <View style={{
                    flex: isPhone ? undefined : 1,
                    width: isPhone ? '100%' : undefined,
                    height: 38,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingHorizontal: 10,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: inputBorder,
                    backgroundColor: bgCard
                  }}>
                    <Search size={14} color={textMuted} />
                    <TextInput
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="Search tickets..."
                      placeholderTextColor={textMuted}
                      style={{ flex: 1, fontSize: 13, color: textMain }}
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="Clear search">
                        <X size={13} color={textMuted} />
                      </TouchableOpacity>
                    )}
                  </View>

                  {Platform.OS === 'web' && (
                    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <select
                        value={typeFilter}
                        onChange={e => setTypeFilter(e.target.value)}
                        style={{ ...selectStyle, flex: isPhone ? '1 1 46%' : undefined, minWidth: 0 }}
                        aria-label="Filter by category"
                      >
                        <option value="all">All Categories</option>
                        {TICKET_TYPES.map(tt => (
                          <option key={tt.key} value={tt.key}>{tt.label}</option>
                        ))}
                      </select>

                      {isAdmin && (
                        <select
                          value={branchFilter}
                          onChange={e => setBranchFilter(e.target.value)}
                          style={{ ...selectStyle, flex: isPhone ? '1 1 46%' : undefined, minWidth: 0 }}
                          aria-label="Filter by branch"
                        >
                          <option value="all">All Branches</option>
                          <option value="PETC">PETC</option>
                          <option value="Knoah Mari">Knoah Mari</option>
                          <option value="Red Goose">Red Goose</option>
                          <option value="STC">STC</option>
                        </select>
                      )}

                      <DateCalendarDropdown
                        value={dateFilter}
                        onChange={setDateFilter}
                        ticketDatesSet={ticketDatesSet}
                        selectStyle={selectStyle}
                        isLight={isLight}
                        isPhone={isPhone}
                        bgCard={bgCard}
                        borderCol={borderCol}
                        textMain={textMain}
                        textMuted={textMuted}
                        accentColor={p.primary}
                        labelFormatter={formatDateOption}
                      />
                    </View>
                  )}
                </View>

                {/* Ticket Table / List */}
                {isLoading ? (
                  <Text style={{ fontSize: 13, color: textMuted, textAlign: 'center', paddingVertical: 24 }}>
                    Loading tickets...
                  </Text>
                ) : visibleTickets.length === 0 ? (
                  <View style={{
                    padding: 28,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: borderCol,
                    alignItems: 'center'
                  }}>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: textMain }}>
                      {`No ${outcomeTab} tickets`}
                    </Text>
                    <Text style={{ fontSize: 12, color: textMuted, marginTop: 4 }}>
                      {searchQuery || typeFilter !== 'all' || branchFilter !== 'all'
                        ? 'Try clearing your search or filters.'
                        : 'Tickets in this view will appear here.'}
                    </Text>
                  </View>
                ) : (
                  <View style={{
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: borderCol,
                    backgroundColor: bgCard,
                    overflow: 'hidden'
                  }}>
                    {visibleTickets.map((t, idx) => {
                      const payload = t.payload || {};
                      const amtNum = Number(payload.amount || 0);
                      const isBusy = busyTicketId === t.id;
                      const typeLabel = TICKET_TYPES.find(tt => tt.key === t.ticket_type)?.label || t.ticket_type;

                      return (
                        <View
                          key={t.id}
                          style={{
                            paddingHorizontal: 14,
                            paddingVertical: 12,
                            borderTopWidth: idx > 0 ? 1 : 0,
                            borderTopColor: dividerCol,
                            gap: 4
                          }}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                            <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '600', color: textMain }} numberOfLines={2}>
                              {t.title}
                            </Text>
                            <Text style={{
                              fontSize: 14,
                              fontWeight: '700',
                              fontVariant: ['tabular-nums'],
                              color: textMain
                            }}>
                              {`₱${amtNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            </Text>
                          </View>

                          <Text style={{ fontSize: 12, color: textMuted }}>
                            {`${typeLabel} · ${t.branch} · ${payload.receipt_date || '—'}`}
                          </Text>

                          {!!payload.description && (
                            <Text style={{ fontSize: 12.5, color: textMain, marginTop: 2 }}>
                              {payload.description}
                            </Text>
                          )}

                          {!!t.admin_notes && (
                            <Text style={{ fontSize: 12, color: textMuted, marginTop: 2 }}>
                              {`Note: ${t.admin_notes}`}
                            </Text>
                          )}

                          {/* Admin Review Actions */}
                          {isAdmin && t.status === 'pending' && (
                            <View style={{ gap: 8, marginTop: 8 }}>
                              <TextInput
                                value={adminNotesMap[t.id] || ''}
                                onChangeText={val => setAdminNotesMap(prev => ({ ...prev, [t.id]: val }))}
                                placeholder="Optional note or reason..."
                                placeholderTextColor={textMuted}
                                style={[inputStyle, { height: 34, fontSize: 12 }]}
                              />
                              <View style={{ flexDirection: 'row', gap: 8 }}>
                                <TouchableOpacity
                                  disabled={isBusy}
                                  onPress={() => runTicketAction(t.id, () => onApproveTicket(t.id, adminNotesMap[t.id] || '', true))}
                                  accessibilityRole="button"
                                  style={{
                                    flex: isPhone ? 1 : undefined,
                                    alignItems: 'center',
                                    paddingHorizontal: 14,
                                    paddingVertical: isPhone ? 10 : 7,
                                    borderRadius: 7,
                                    backgroundColor: '#16a34a'
                                  }}
                                >
                                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: '#ffffff' }}>
                                    Approve & Save
                                  </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  disabled={isBusy}
                                  onPress={() => runTicketAction(t.id, () => onRejectTicket(t.id, adminNotesMap[t.id] || '', true))}
                                  accessibilityRole="button"
                                  style={{
                                    flex: isPhone ? 1 : undefined,
                                    alignItems: 'center',
                                    paddingHorizontal: 14,
                                    paddingVertical: isPhone ? 10 : 7,
                                    borderRadius: 7,
                                    borderWidth: 1,
                                    borderColor: 'rgba(220, 38, 38, 0.35)',
                                    backgroundColor: bgCard
                                  }}
                                >
                                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: '#dc2626' }}>
                                    Decline
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          )}

                          {isAdmin && (t.status === 'approved' || t.status === 'rejected') && (
                            <TouchableOpacity
                              disabled={isBusy}
                              onPress={() => runTicketAction(t.id, () => onCloseTicket(t.id, ''))}
                              accessibilityRole="button"
                              style={{
                                alignSelf: 'flex-start',
                                marginTop: 6,
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                                borderRadius: 7,
                                backgroundColor: '#1c1917'
                              }}
                            >
                              <Text style={{ fontSize: 12, fontWeight: '600', color: '#ffffff' }}>
                                Close Ticket
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});
