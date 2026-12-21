import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import BrandLogo from '../brand/BrandLogo';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import { ELEVATION, RADIUS, SURFACES } from '../../styles/themeStyles';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  RefreshCw,
  ChevronDown,
  Check,
  Ticket,
  Upload
} from 'lucide-react';

const COMPANY_SWITCHER_OPTIONS = [
  { key: 'all', label: 'All Companies', brand: BRANDS.km100 },
  { key: 'petc', label: BRANDS.petc.name, brand: BRANDS.petc },
  { key: 'stc', label: BRANDS.stc.name, brand: BRANDS.stc },
  { key: 'knoahMari', label: BRANDS.knoahMari.name, brand: BRANDS.knoahMari },
  { key: 'redGoose', label: BRANDS.redGoose.name, brand: BRANDS.redGoose }
];

function formatSyncTime(ts) {
  if (!ts) return 'Not yet synced';
  try {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return 'Not yet synced';
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) {
      return `Today ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    }
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch {
    return 'Not yet synced';
  }
}

export default React.memo(function TopHeader({
  sidebarOpen,
  setSidebarOpen,
  searchQuery,
  setSearchQuery,
  openAddModal,
  exportFolderToExcel,
  activeNav,
  fetchData,
  isSyncing,
  lastSyncedAt,
  currentUser,
  isAdmin,
  isEmployee,
  currentPage,
  setCurrentPage,
  setShowEmployeeModal,
  width,
  isDesktop,
  isMobile,
  isSmallMobile,
  isLight,
  styles,
  brand,
  adminCompany = 'all',
  onSelectAdminCompany,
  isManager = false,
  ticketBadgeCount = 0,
  onOpenTickets,
  onOpenImport
}) {
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);
  const searchInputRef = useRef(null);
  const canSwitchCompany = Boolean(isAdmin && onSelectAdminCompany);
  const p = (brand && brand.palette) || DEFAULT_BRAND.palette;

  // Keyboard shortcut: Ctrl/Cmd+K or "/" focuses the search (when not typing in an input)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handler = (e) => {
      const key = (e.key || '').toLowerCase();
      const target = e.target;
      const tag = (target?.tagName || '').toUpperCase();
      const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;
      const isShortcut = (key === 'k' && (e.ctrlKey || e.metaKey)) || (key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey);
      if (!isShortcut) return;
      if (key === '/' && isEditable) return;
      const node = searchInputRef.current;
      if (!node || typeof node.focus !== 'function') return;
      e.preventDefault();
      node.focus();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const syncLabel = formatSyncTime(lastSyncedAt);
  const refreshTitle = isSyncing
    ? 'Syncing with database…'
    : `Last synced: ${syncLabel} · Click to refresh`;

  return (
    <View
      accessibilityRole="banner"
      style={[
        styles.topHeader,
        isMobile && styles.topHeaderMobile,
        isSmallMobile && styles.topHeaderSmallMobile,
        isLight && styles.topHeaderLight
      ]}>
      <View style={[styles.topHeaderLeft, isSmallMobile && { gap: 8 }]}>
        <TouchableOpacity
          style={{ minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' }}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          onPress={() => setSidebarOpen(prev => !prev)}
          title={sidebarOpen ? "Hide directory tree" : "Browse all folders & branches"}
          accessibilityRole="button"
          accessibilityLabel={sidebarOpen ? "Hide directory tree sidebar" : "Show directory tree sidebar"}
        >
          {sidebarOpen ? (
            <ChevronLeft size={isSmallMobile ? 18 : 20} color={isLight ? '#252525' : '#cbd5e1'} />
          ) : (
            <ChevronRight size={isSmallMobile ? 18 : 20} color={isLight ? '#252525' : '#cbd5e1'} />
          )}
        </TouchableOpacity>

        <View style={{ position: 'relative', zIndex: 60, flexDirection: 'row', alignItems: 'center', gap: isSmallMobile ? 6 : 10, minWidth: 0 }}>
          <TouchableOpacity
            disabled={!canSwitchCompany}
            activeOpacity={canSwitchCompany ? 0.75 : 1}
            onPress={() => {
              if (canSwitchCompany) {
                setCompanyMenuOpen(false);
                onSelectAdminCompany('all');
              }
            }}
            style={[styles.brandContainer, isSmallMobile && { gap: 8 }]}
            title={canSwitchCompany ? 'Return to All Companies' : undefined}
            accessibilityRole={canSwitchCompany ? 'button' : undefined}
            accessibilityLabel={canSwitchCompany ? 'Return to All Companies' : undefined}
          >
            <View style={{ flexShrink: 0 }}>
              <BrandLogo
                brand={brand}
                height={isSmallMobile ? 22 : (isMobile ? 26 : 34)}
              />
            </View>
            {!canSwitchCompany && (
              <Text
                style={[
                  styles.brandTitle,
                  isLight && styles.brandTitleLight,
                  { fontSize: isSmallMobile ? 15 : (isMobile ? 16 : 18) }
                ]}
                accessibilityRole="header"
                aria-level="1"
                numberOfLines={1}
              >
                {brand?.name || 'KM100'}
              </Text>
            )}
          </TouchableOpacity>

          {canSwitchCompany && (
            <>
              <TouchableOpacity
                onPress={() => setCompanyMenuOpen(prev => !prev)}
                accessibilityRole="button"
                accessibilityLabel="Switch active company"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 4,
                  paddingVertical: 4,
                  maxWidth: isSmallMobile ? 190 : (isMobile ? 250 : undefined)
                }}
              >
                <Text
                  style={{
                    fontSize: isSmallMobile ? 14 : (isMobile ? 15 : 17),
                    fontWeight: '700',
                    color: isLight ? SURFACES.textPrimary : '#f8fafc',
                    flexShrink: isMobile ? 1 : 0
                  }}
                  numberOfLines={isMobile ? 1 : undefined}
                >
                  {COMPANY_SWITCHER_OPTIONS.find(c => c.key === adminCompany)?.label || 'All Companies'}
                </Text>
                <ChevronDown size={14} color={isLight ? SURFACES.textMuted : '#94a3b8'} style={{ flexShrink: 0 }} />
              </TouchableOpacity>
            </>
          )}

          {canSwitchCompany && companyMenuOpen && (
            <View
              style={{
                position: 'absolute',
                top: '100%',
                left: isSmallMobile ? -24 : 0,
                marginTop: 8,
                minWidth: isSmallMobile ? 240 : (isMobile ? 270 : 340),
                maxWidth: isMobile ? 320 : 420,
                padding: 6,
                borderRadius: RADIUS.md,
                backgroundColor: isLight ? SURFACES.card : '#0f172a',
                borderWidth: 1,
                borderColor: isLight ? SURFACES.border : '#334155',
                boxShadow: ELEVATION.lg,
                gap: 2
              }}
            >
              <Text style={{
                fontSize: 10,
                fontWeight: '700',
                letterSpacing: 0.6,
                color: isLight ? SURFACES.textMuted : '#94a3b8',
                paddingHorizontal: 8,
                paddingVertical: 4
              }}>
                SWITCH COMPANY
              </Text>
              {COMPANY_SWITCHER_OPTIONS.map(opt => {
                const isSelected = adminCompany === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => {
                      onSelectAdminCompany(opt.key);
                      setCompanyMenuOpen(false);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      paddingHorizontal: 8,
                      paddingVertical: 8,
                      borderRadius: RADIUS.sm,
                      backgroundColor: isSelected
                        ? (isLight ? opt.brand.palette.soft : `rgba(${opt.brand.palette.rgb}, 0.18)`)
                        : 'transparent'
                    }}
                  >
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{
                        fontSize: 13,
                        fontWeight: isSelected ? '700' : '600',
                        color: isLight ? SURFACES.textPrimary : '#f8fafc'
                      }} numberOfLines={1}>
                        {opt.label}
                      </Text>
                    </View>
                    {isSelected && <Check size={14} color={opt.brand.palette.primary} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {width >= 960 && (
        <View style={[styles.headerSearchBox, isLight && styles.headerSearchBoxLight]}>
          <Search size={15} color={isLight ? '#888888' : '#94a3b8'} />
          <TextInput
            ref={searchInputRef}
            style={[styles.headerSearchInput, isLight && styles.headerSearchInputLight]}
            placeholder="Search store, receipt #, or amount..."
            placeholderTextColor={isLight ? '#888888' : '#64748b'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Search"
            autoComplete="off"
            autoCorrect={false}
            spellCheck={false}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search input"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={14} color={isLight ? '#888888' : '#94a3b8'} />
            </TouchableOpacity>
          ) : (
            <View style={{
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 5,
              borderWidth: 1,
              borderColor: isLight ? '#d8d4cb' : '#475569',
              backgroundColor: isLight ? '#faf9f7' : '#1e293b'
            }}>
              <Text style={{ fontSize: 9.5, fontWeight: '700', color: isLight ? '#888888' : '#94a3b8', letterSpacing: 0.2 }}>Ctrl K</Text>
            </View>
          )}
        </View>
      )}

      <View style={[styles.topHeaderRight, isSmallMobile && { gap: 5 }]}>
        {(isAdmin || isManager) && onOpenImport && (
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: isSmallMobile ? 8 : 11,
              height: 34,
              borderRadius: RADIUS.sm,
              borderWidth: 1,
              borderColor: isLight ? SURFACES.border : '#334155',
              backgroundColor: isLight ? SURFACES.card : '#0f172a'
            }}
            onPress={onOpenImport}
            title="Import a document from your device"
            accessibilityRole="button"
            accessibilityLabel="Import document"
          >
            <Upload size={15} color={isLight ? SURFACES.textSecondary : '#94a3b8'} />
            {!isSmallMobile && (
              <Text style={{ fontSize: 12, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                IMPORT
              </Text>
            )}
          </TouchableOpacity>
        )}

        {(isAdmin || isManager) && onOpenTickets && (
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: isSmallMobile ? 8 : 11,
              height: 34,
              borderRadius: RADIUS.sm,
              borderWidth: 1,
              borderColor: ticketBadgeCount > 0 ? p.primary : (isLight ? SURFACES.border : '#334155'),
              backgroundColor: ticketBadgeCount > 0
                ? (isLight ? p.soft : `rgba(${p.rgb}, 0.16)`)
                : (isLight ? SURFACES.card : '#0f172a')
            }}
            onPress={onOpenTickets}
            title={isAdmin ? 'Review manager approval tickets' : 'Open or view manager tickets'}
            accessibilityRole="button"
            accessibilityLabel="Open tickets"
          >
            <Ticket size={15} color={ticketBadgeCount > 0 ? p.primary : (isLight ? SURFACES.textSecondary : '#94a3b8')} />
            {!isSmallMobile && (
              <Text style={{ fontSize: 12, fontWeight: '700', color: ticketBadgeCount > 0 ? p.primary : (isLight ? '#252525' : '#f8fafc') }}>
                Tickets
              </Text>
            )}
            {ticketBadgeCount > 0 && (
              <View style={{
                minWidth: 18,
                height: 18,
                paddingHorizontal: 5,
                borderRadius: 999,
                backgroundColor: p.primary,
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Text style={{ fontSize: 10.5, fontWeight: '800', color: '#ffffff' }}>
                  {ticketBadgeCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {width >= 960 && (
          <TouchableOpacity
            style={{
              width: 34,
              height: 34,
              borderRadius: RADIUS.sm,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: isLight ? SURFACES.border : '#334155',
              backgroundColor: isLight ? SURFACES.card : '#0f172a',
              opacity: isSyncing ? 0.85 : 1
            }}
            onPress={() => fetchData(false)}
            disabled={isSyncing}
            title={refreshTitle}
            accessibilityRole="button"
            accessibilityLabel={refreshTitle}
          >
            <RefreshCw
              size={15}
              color={isSyncing ? p.primary : (isLight ? SURFACES.textSecondary : '#94a3b8')}
              style={isSyncing ? { animation: 'kmSpin 0.9s linear infinite' } : undefined}
            />
          </TouchableOpacity>
        )}

        {currentUser && (
          <TouchableOpacity
            style={[
              styles.headerUserBlock,
              currentPage === 'admin' && {
                borderColor: p.primary,
                backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.15)`,
                boxShadow: isLight ? '0 1px 3px rgba(0,0,0,0.06)' : '0 1px 4px rgba(0,0,0,0.3)'
              },
              isEmployee && {
                borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.35)`,
                backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.12)`
              },
              isSmallMobile && { marginLeft: 0 }
            ]}
            onPress={() => {
              if (isEmployee) {
                setShowEmployeeModal(true);
              } else {
                setCurrentPage(prev => (prev === 'admin' ? 'inventory' : 'admin'));
              }
            }}
            title={isEmployee ? "Click to view Employee Profile & Logout" : "Click to open Admin Portal, Logout & Employee Creation"}
            accessibilityLabel="User Profile Management"
          >
            <View style={{ gap: 1, paddingHorizontal: 4 }}>
              <Text style={[styles.headerUserName, isLight && styles.headerUserNameLight]} numberOfLines={1}>
                {currentUser.fullName ? currentUser.fullName.split(' ')[0] : (isEmployee ? 'Staff' : 'Admin')}
              </Text>
              {!isSmallMobile && (
                <Text style={[
                  styles.headerUserRole,
                  isEmployee && { color: p.primary, fontWeight: '800' },
                  isLight && !isEmployee && styles.headerUserRoleLight
                ]}>
                  {isEmployee ? (currentUser.department ? `${currentUser.department.toUpperCase()} · STAFF` : 'STAFF') : (currentUser.role ? currentUser.role.toUpperCase() : 'ADMIN')}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});
