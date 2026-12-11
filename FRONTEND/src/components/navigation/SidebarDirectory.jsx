import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Layers,
  FileSpreadsheet,
  Eye,
  EyeOff,
  PlusCircle,
  Folder,
  Calendar,
  Package,
  FileCheck,
  ShieldCheck,
  X,
  Check
} from 'lucide-react';
import { SHORT_MONTHS as months } from '../../constants/calendar';
import BrandLogo from '../brand/BrandLogo';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import { RADIUS, SURFACES } from '../../styles/themeStyles';

const SIDEBAR_COMPANY_OPTIONS = [
  { key: 'all', label: 'All Companies', estKey: null, brand: BRANDS.km100 },
  { key: 'petc', label: BRANDS.petc.name, estKey: 'est-petc', brand: BRANDS.petc },
  { key: 'knoahMari', label: BRANDS.knoahMari.name, estKey: 'est-knoah', brand: BRANDS.knoahMari },
  { key: 'redGoose', label: BRANDS.redGoose.name, estKey: 'est-redgoose', brand: BRANDS.redGoose },
  { key: 'stc', label: BRANDS.stc.name, estKey: 'est-stc', brand: BRANDS.stc }
];

export default React.memo(function SidebarDirectory({
  sidebarOpen,
  setSidebarOpen,
  isDrawerMode,
  activeNav,
  setActiveNav,
  items,
  filteredItems,
  showAllFiles,
  handleToggleShowAll,
  openAddModal,
  exportFolderToExcel,
  expandedNodes,
  toggleNode,
  currentUser,
  isAdmin,
  isEmployee,
  isKnoahEmployee,
  isRedGooseEmployee,
  isPetcEmployee,
  isStcEmployee,
  isConsumablesEmployee,
  isSalesIncomeEmployee,
  isLight,
  styles,
  brand,
  adminCompany = 'all',
  onSelectAdminCompany
}) {
  const [companySwitcherOpen, setCompanySwitcherOpen] = useState(false);
  // Establishment palette drives the sidebar accents.
  const p = (brand && brand.palette) || DEFAULT_BRAND.palette;
  const userDept = (currentUser?.department || currentUser?.assignedBranch || '').toLowerCase();
  const hasAllBranchesScope = userDept.includes('all');
  const canSwitchCompany = Boolean((isAdmin || hasAllBranchesScope) && onSelectAdminCompany);
  const selectedCompanyEstKey = SIDEBAR_COMPANY_OPTIONS.find(c => c.key === adminCompany)?.estKey || null;
  return (
    <>
      {/* Backdrop for Drawer on Mobile & Tablet */}
        {isDrawerMode && sidebarOpen && (
          <TouchableOpacity
            style={styles.mobileDrawerBackdrop}
            activeOpacity={1}
            onPress={() => setSidebarOpen(false)}
          />
        )}

        {/* LEFT SIDEBAR (Desktop docked / Drawer on Tablet & Mobile) */}
        {sidebarOpen && (
          <View style={[
            styles.sidebar,
            isDrawerMode && styles.mobileSidebarDrawer,
            isLight && styles.sidebarLight,
            isDrawerMode && isLight && styles.mobileSidebarDrawerLight
          ]}>
            <View style={[styles.sidebarTitleRow, isLight && styles.sidebarTitleRowLight]}>
              <Text style={[styles.sidebarSectionTitle, isLight && styles.sidebarSectionTitleLight]}>DOCUMENT DIRECTORY</Text>
            </View>

            {/* Branch Scope Banner for Employees */}
            {isEmployee && (
              <View style={{
                backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.12)`,
                borderWidth: 1,
                borderColor: isLight ? p.softBorder : `rgba(${p.rgb}, 0.35)`,
                borderRadius: 8,
                padding: 10,
                marginHorizontal: 12,
                marginTop: 6,
                marginBottom: 10,
                gap: 3
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Building2 size={14} color={p.primary} />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: p.primary }}>
                    BRANCH: {(currentUser.department)}
                  </Text>
                </View>
                <Text style={{ fontSize: 10, color: isLight ? '#666666' : '#d8d4cb' }}>
                  Restricted to your assigned branch records.
                </Text>
              </View>
            )}

            <View style={{ display: 'none' }}>
              {!isDrawerMode && (
                <TouchableOpacity
                  onPress={() => setSidebarOpen(false)}
                  style={[styles.sidebarCollapseBtn, isLight && styles.sidebarCollapseBtnLight]}
                  title="Hide sidebar"
                >
                  <ChevronLeft size={16} color={isLight ? '#57534e' : '#94a3b8'} />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView style={styles.treeScroll} showsVerticalScrollIndicator={false}>
              {/* 1. All Files Node with Toggle Switch */}
              <View
                style={[
                  styles.treeItem,
                  activeNav.type === 'all' && (isLight ? styles.treeItemActiveLight : styles.treeItemActive),
                  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
                ]}
              >
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0, paddingVertical: 4 }}
                  onPress={() => {
                    if (canSwitchCompany && adminCompany !== 'all') {
                      onSelectAdminCompany('all');
                    } else {
                      setActiveNav({
                        type: 'all',
                        year: null,
                        month: null,
                        subCategory: null,
                        label: 'All Inventory Files'
                      });
                    }
                  }}
                >
                  <Layers size={15} color={activeNav.type === 'all' ? p.primary : (isLight ? '#666666' : '#94a3b8')} />
                  <Text style={[styles.treeText, isLight && styles.treeTextLight, activeNav.type === 'all' && (isLight ? styles.treeTextActiveLight : styles.treeTextActive)]} numberOfLines={1}>
                    All Inventory Files
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.separator} />

              {[
                {
                  key: 'est-petc',
                  name: BRANDS.petc.name,
                  visible: isAdmin || hasAllBranchesScope || isPetcEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'sales-2026-petc',
                      title: 'Sales',
                      label: 'PETC > Sales 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'income-2026-petc',
                      title: 'Income',
                      label: 'PETC > Income 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee,
                      type: 'expenses',
                      subCategory: 'expenses-2026-petc',
                      title: 'Expenses',
                      label: 'PETC > Expenses 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'petc-office-supplies',
                      title: 'Consumables (Office Supplies)',
                      label: 'PETC > Office supplies',
                      color: '#78716c',
                      icon: Package,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee,
                      type: 'vouchers',
                      subCategory: 'vouchers-petc',
                      title: 'Vouchers',
                      label: 'PETC > Vouchers',
                      color: '#78716c',
                      icon: FileCheck,
                    },
                  ],
                  hasInsurance: isAdmin || hasAllBranchesScope || isPetcEmployee,
                },
                {
                  key: 'est-knoah',
                  name: BRANDS.knoahMari.name,
                  visible: isAdmin || hasAllBranchesScope || isKnoahEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'knoah-mari-sales-2026',
                      title: 'Sales',
                      label: 'Knoah Mari > Sales 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'knoah-mari-income-2026',
                      title: 'Income',
                      label: 'Knoah Mari > Income 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee,
                      type: 'expenses',
                      subCategory: 'knoah-mari-2026',
                      title: 'Expenses',
                      label: 'Knoah Mari > Expenses 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'knoah-mari-store-consumables',
                      title: 'Consumables',
                      label: 'Knoah Mari > Store Consumables',
                      color: '#78716c',
                      icon: Package,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee,
                      type: 'vouchers',
                      subCategory: 'vouchers-knoah-mari',
                      title: 'Vouchers',
                      label: 'Knoah Mari > Vouchers',
                      color: '#78716c',
                      icon: FileCheck,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee,
                      type: 'insurance',
                      subCategory: 'insurance-knoah-mari',
                      title: 'Insurance',
                      label: 'Knoah Mari > Insurance',
                      color: '#78716c',
                      icon: ShieldCheck,
                    },
                  ],
                },
                {
                  key: 'est-redgoose',
                  name: BRANDS.redGoose.name,
                  visible: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'red-goose-sales-2026',
                      title: 'Sales',
                      label: 'Red Goose > Sales 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'red-goose-income-2026',
                      title: 'Income',
                      label: 'Red Goose > Income 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee,
                      type: 'expenses',
                      subCategory: 'red-goose-2026',
                      title: 'Expenses',
                      label: 'Red Goose > Expenses 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'red-goose-store-consumables',
                      title: 'Consumables',
                      label: 'Red Goose > Store Consumables',
                      color: '#78716c',
                      icon: Package,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee,
                      type: 'vouchers',
                      subCategory: 'vouchers-red-goose',
                      title: 'Vouchers',
                      label: 'Red Goose > Vouchers',
                      color: '#78716c',
                      icon: FileCheck,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee,
                      type: 'insurance',
                      subCategory: 'insurance-red-goose',
                      title: 'Insurance',
                      label: 'Red Goose > Insurance',
                      color: '#78716c',
                      icon: ShieldCheck,
                    },
                  ],
                },
                {
                  key: 'est-stc',
                  name: BRANDS.stc.name,
                  visible: isAdmin || hasAllBranchesScope || isStcEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isStcEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'stc-sales-2026',
                      title: 'Sales',
                      label: 'STC > Sales 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isStcEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'stc-income-2026',
                      title: 'Income',
                      label: 'STC > Income 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isStcEmployee,
                      type: 'expenses',
                      subCategory: 'stc-2026',
                      title: 'Expenses',
                      label: 'STC > Expenses 2026',
                      color: '#78716c',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isStcEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'stc-store-consumables',
                      title: 'Consumables',
                      label: 'STC > Store Consumables',
                      color: '#78716c',
                      icon: Package,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isStcEmployee,
                      type: 'vouchers',
                      subCategory: 'vouchers-stc',
                      title: 'Vouchers',
                      label: 'STC > Vouchers',
                      color: '#78716c',
                      icon: FileCheck,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isStcEmployee,
                      type: 'insurance',
                      subCategory: 'insurance-stc',
                      title: 'Insurance',
                      label: 'STC > Insurance',
                      color: '#78716c',
                      icon: ShieldCheck,
                    },
                  ],
                },
              ]
                .filter(est => {
                  if (!est.visible) return false;
                  if (canSwitchCompany) {
                    return selectedCompanyEstKey ? est.key === selectedCompanyEstKey : false;
                  }
                  return true;
                })
                .map((est, _, visibleList) => {
                  const isSingleBranchView = visibleList.length === 1;
                  const showChildren = isSingleBranchView || expandedNodes[est.key];
                  return (
                  <View key={est.key} style={styles.categoryBlock}>
                    {!isSingleBranchView && (
                      <TouchableOpacity
                        style={[styles.treeItem, { justifyContent: 'space-between' }]}
                        onPress={() => toggleNode(est.key)}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
                          {expandedNodes[est.key]
                            ? <ChevronDown size={15} color="#94a3b8" />
                            : <ChevronRight size={15} color="#94a3b8" />}
                          <Building2 size={17} color={p.primary} />
                          <Text style={styles.treeCategoryTitle} numberOfLines={1}>
                            {est.name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    )}

                    {showChildren && (
                      <View style={isSingleBranchView ? { gap: 2 } : styles.treeChildren}>
                        {est.tables
                          .filter(t => t.show)
                          .map(table => {
                            const IconComp = table.icon;
                            const isActive = activeNav.type === table.type && activeNav.subCategory === table.subCategory;
                            return (
                              <View
                                key={table.subCategory}
                                style={[
                                  styles.treeSubItem,
                                  isActive && styles.treeItemActive,
                                  { justifyContent: 'space-between' }
                                ]}
                              >
                                <TouchableOpacity
                                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}
                                  onPress={() => {
                                    setActiveNav({
                                      type: table.type,
                                      year: null,
                                      month: null,
                                      subCategory: table.subCategory,
                                      label: table.label
                                    });
                                  }}
                                >
                                  <IconComp size={14} color={isActive ? p.primary : table.color} />
                                  <Text style={[styles.treeSubText, isActive && styles.treeTextActive]} numberOfLines={1}>
                                    {table.title}
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            );
                          })}

                        {est.hasInsurance && (
                          <View>
                            <View
                              style={[
                                styles.treeSubItem,
                                activeNav.type === 'petc-insurance' && !activeNav.year && styles.treeItemActive,
                                { justifyContent: 'space-between' }
                              ]}
                            >
                              <TouchableOpacity
                                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}
                                onPress={() => {
                                  setActiveNav({
                                    type: 'petc-insurance',
                                    year: null,
                                    month: null,
                                    subCategory: 'insurance-petc',
                                    label: 'PETC > Insurance'
                                  });
                                }}
                              >
                                <TouchableOpacity
                                  onPress={() => toggleNode('petc-insurance')}
                                  style={[styles.iconToggle, { minWidth: 28, minHeight: 28, alignItems: 'center', justifyContent: 'center' }]}
                                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                  accessibilityRole="button"
                                  accessibilityLabel="Toggle PETC Insurance years"
                                >
                                  {expandedNodes['petc-insurance']
                                    ? <ChevronDown size={13} color="#94a3b8" />
                                    : <ChevronRight size={13} color="#94a3b8" />}
                                </TouchableOpacity>
                                <ShieldCheck size={14} color={activeNav.type === 'petc-insurance' ? p.primary : '#78716c'} />
                                <Text style={[styles.treeSubText, activeNav.type === 'petc-insurance' && styles.treeTextActive]} numberOfLines={1}>
                                  Insurance
                                </Text>
                              </TouchableOpacity>
                            </View>

                            {expandedNodes['petc-insurance'] && (
                              <View style={{ paddingLeft: 18 }}>
                                {['2026', '2027'].map(yr => {
                                  const yrKey = `petc-insurance-${yr}`;
                                  return (
                                    <View key={yr}>
                                      <TouchableOpacity
                                        style={[
                                          styles.treeSubItem,
                                          activeNav.type === 'petc-insurance' && activeNav.year === yr && !activeNav.month && styles.treeItemActive
                                        ]}
                                        onPress={() => {
                                          setActiveNav({
                                            type: 'petc-insurance',
                                            year: yr,
                                            month: null,
                                            subCategory: 'insurance-petc',
                                            label: `PETC > Insurance > ${yr}`
                                          });
                                        }}
                                      >
                                        <TouchableOpacity
                                          onPress={() => toggleNode(yrKey)}
                                          style={[styles.iconToggle, { minWidth: 28, minHeight: 28, alignItems: 'center', justifyContent: 'center' }]}
                                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                          accessibilityRole="button"
                                          accessibilityLabel={`Toggle PETC Insurance ${yr} months`}
                                        >
                                          {expandedNodes[yrKey]
                                            ? <ChevronDown size={13} color="#78716c" />
                                            : <ChevronRight size={13} color="#78716c" />}
                                        </TouchableOpacity>
                                        <Text style={[styles.treeSubText, activeNav.type === 'petc-insurance' && activeNav.year === yr && styles.treeTextActive]} numberOfLines={1}>
                                          {yr}
                                        </Text>
                                      </TouchableOpacity>

                                      {expandedNodes[yrKey] && (
                                        <View style={styles.monthPillRow}>
                                          {months.map(m => (
                                            <TouchableOpacity
                                              key={`ins-${yr}-${m}`}
                                              style={[
                                                styles.monthMiniPill,
                                                activeNav.type === 'petc-insurance' && activeNav.year === yr && activeNav.month === m && styles.monthMiniPillActive
                                              ]}
                                              onPress={() => {
                                                setActiveNav({
                                                  type: 'petc-insurance',
                                                  year: yr,
                                                  month: m,
                                                  subCategory: 'insurance-petc',
                                                  label: `PETC > Insurance > ${yr} > ${m}`
                                                });
                                              }}
                                            >
                                              <Text
                                                style={[
                                                  styles.monthMiniPillText,
                                                  activeNav.type === 'petc-insurance' && activeNav.year === yr && activeNav.month === m && styles.monthMiniPillTextActive
                                                ]}
                                              >
                                                {m}
                                              </Text>
                                            </TouchableOpacity>
                                          ))}
                                        </View>
                                      )}
                                    </View>
                                  );
                                })}
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                  );
                })}

              {/* Combined All Supplies (Consumables across all branches) */}
              {(isAdmin || hasAllBranchesScope) && (
                <View style={styles.categoryBlock}>
                  <View
                    style={[
                      styles.treeItem,
                      activeNav.type === 'consumables' && activeNav.subCategory === 'all-supplies' && styles.treeItemActive,
                      { justifyContent: 'space-between' }
                    ]}
                  >
                    <TouchableOpacity
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}
                      onPress={() => {
                        setActiveNav({
                          type: 'consumables',
                          year: null,
                          month: null,
                          subCategory: 'all-supplies',
                          label: 'Consumables > All Supplies'
                        });
                      }}
                    >
                      <Package size={15} color={activeNav.type === "consumables" && activeNav.subCategory === "all-supplies" ? p.primary : "#78716c"} />
                      <Text style={[styles.treeCategoryTitle, activeNav.type === 'consumables' && activeNav.subCategory === 'all-supplies' && styles.treeTextActive]} numberOfLines={1}>
                        ALL SUPPLIES
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>


          </View>
        )}
    </>
  );
});
