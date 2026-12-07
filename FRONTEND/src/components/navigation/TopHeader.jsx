import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import BrandLogo from '../brand/BrandLogo';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import { ELEVATION, RADIUS, SURFACES } from '../../styles/themeStyles';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Camera,
  Package,
  RefreshCw,
  ChevronDown,
  Check
} from 'lucide-react';

const COMPANY_SWITCHER_OPTIONS = [
  { key: 'all', label: 'All Companies', brand: BRANDS.km100 },
  { key: 'petc', label: BRANDS.petc.name, brand: BRANDS.petc },
  { key: 'stc', label: BRANDS.stc.name, brand: BRANDS.stc },
  { key: 'knoahMari', label: BRANDS.knoahMari.name, brand: BRANDS.knoahMari },
  { key: 'redGoose', label: BRANDS.redGoose.name, brand: BRANDS.redGoose }
];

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
  onSelectAdminCompany
}) {
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);
  const canSwitchCompany = Boolean(isAdmin && onSelectAdminCompany);
  // Establishment palette drives every accent in this header.
  const p = (brand && brand.palette) || DEFAULT_BRAND.palette;
  // GLOBAL PROFESSIONAL TOP HEADER BAR
  const userBranch = (currentUser?.assignedBranch || currentUser?.branch || '').toLowerCase();
  const isKnoahUser = isEmployee && userBranch.includes('knoah');
  const isRedGooseUser = isEmployee && userBranch.includes('red');
  const isPetcUser = isEmployee && (userBranch.includes('petc') || userBranch.includes('office') || userBranch.includes('emission') || userBranch.includes('insurance'));

  const sub = (activeNav?.subCategory || '').toLowerCase();
  const isPetcOfficeSupplies = activeNav?.type === 'consumables' && (
    sub.includes('petc') || sub.includes('office') || (!activeNav?.subCategory && isPetcUser)
  );

  const isStoreConsumables = activeNav?.type === 'consumables' && (
    (activeNav?.subCategory && (sub.includes('knoah') || sub.includes('red'))) ||
    (!activeNav?.subCategory && (isKnoahUser || isRedGooseUser))
  );

  const isAnyConsumables = activeNav?.type === 'consumables';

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
          style={{ padding: 4, alignItems: 'center', justifyContent: 'center' }}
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
          {/* Home / Active Brand Logo */}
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

          {/* Dedicated Switcher Pill for Admins */}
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

      {/* Center Search Bar on Desktop & Large Tablet */}
      {width >= 960 && (
        <View style={[styles.headerSearchBox, isLight && styles.headerSearchBoxLight]}>
          <Search size={15} color={isLight ? '#888888' : '#94a3b8'} />
          <TextInput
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
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search input"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={14} color={isLight ? '#888888' : '#94a3b8'} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Right Header Action Cluster */}
      <View style={[styles.topHeaderRight, isSmallMobile && { gap: 5 }]}>
        {/* PRIMARY HERO BUTTON: SCAN RECEIPT OR ADD SUPPLIES (Desktop/Tablet only; mobile uses bottom FAB) */}
        {!isMobile && !(activeNav?.type === 'sales' || activeNav?.type === 'petc-sales' || activeNav?.type === 'income' || activeNav?.type === 'petc-income') && (
        <TouchableOpacity
          style={[styles.heroScanBtn, isSmallMobile && { paddingHorizontal: 9, paddingVertical: 7, gap: 5 }]}
          onPress={() => openAddModal()}
          title={
            isPetcOfficeSupplies
              ? "Add office supplies item"
              : isStoreConsumables
                ? "Add store consumable item"
                : isAnyConsumables
                  ? "Add supplies item"
                  : "Scan physical receipt or upload document"
          }
          accessibilityRole="button"
          accessibilityLabel={
            isPetcOfficeSupplies
              ? "Add office supplies item"
              : isStoreConsumables
                ? "Add store consumable item"
                : isAnyConsumables
                  ? "Add supplies item"
                  : "Scan receipt or upload document"
          }
        >
          {isAnyConsumables ? (
            <Package size={isSmallMobile ? 14 : 16} color={p.onPrimary || '#ffffff'} />
          ) : (
            <Camera size={isSmallMobile ? 14 : 16} color={p.onPrimary || '#ffffff'} />
          )}
          <Text style={[styles.heroScanBtnText, isSmallMobile && { fontSize: 11 }]}>
            {isPetcOfficeSupplies
              ? (width < 440 ? 'Add' : 'Add Office Supplies')
              : isStoreConsumables
                ? (width < 440 ? 'Add' : 'Add Consumable')
                : isAnyConsumables
                  ? (width < 440 ? 'Add' : 'Add Supplies')
                  : (width < 440 ? 'Scan' : 'Scan Receipt')}
          </Text>
        </TouchableOpacity>
        )}

        {/* Quiet Refresh / Sync Icon Button */}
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
              opacity: isSyncing ? 0.6 : 1
            }}
            onPress={() => fetchData(false)}
            disabled={isSyncing}
            title={isSyncing ? 'Syncing with database…' : 'Refresh data from database'}
            accessibilityRole="button"
            accessibilityLabel={isSyncing ? 'Syncing data with database' : 'Refresh data from database'}
          >
            <RefreshCw size={15} color={isSyncing ? p.primary : (isLight ? SURFACES.textSecondary : '#94a3b8')} />
          </TouchableOpacity>
        )}

        {/* User Profile / Admin & Employee Session Management */}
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
                  {isEmployee ? (currentUser.department ? `${currentUser.department.toUpperCase()} • STAFF` : 'STAFF') : (currentUser.role ? currentUser.role.toUpperCase() : 'ADMIN')}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});
