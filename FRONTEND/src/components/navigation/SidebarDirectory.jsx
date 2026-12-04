import React from 'react';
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
  X
} from 'lucide-react';
import { SHORT_MONTHS as months } from '../../constants/calendar';
import BrandLogo from '../brand/BrandLogo';
import { DEFAULT_BRAND } from '../../constants/branding';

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
  brand
}) {
  // Establishment palette drives the sidebar accents.
  const p = (brand && brand.palette) || DEFAULT_BRAND.palette;
  const userDept = (currentUser?.department || currentUser?.assignedBranch || '').toLowerCase();
  const hasAllBranchesScope = userDept.includes('all');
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
            {/* Top Company Branding Banner in Sidebar */}
            <View
              style={[
                styles.sidebarCompanyHeader,
                isLight && styles.sidebarCompanyHeaderLight,
                { borderBottomColor: p.softBorder }
              ]}
            >
              <BrandLogo brand={brand} height={30} />
              <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                <Text
                  style={[styles.sidebarCompanyName, isLight && styles.sidebarCompanyNameLight]}
                  numberOfLines={1}
                >
                  {brand?.name || 'KM100'}
                </Text>
                <Text
                  style={[styles.sidebarCompanySub, { color: p.primary, fontWeight: '700' }]}
                  numberOfLines={1}
                >
                  {brand?.subtitle || 'Receipt System'}
                </Text>
              </View>
            </View>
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
                  <ChevronLeft size={16} color={isLight ? '#475569' : '#94a3b8'} />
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
                  onPress={() => setActiveNav({
                    type: 'all',
                    year: null,
                    month: null,
                    subCategory: null,
                    label: 'All Inventory Files'
                  })}
                >
                  <Layers size={17} color={activeNav.type === 'all' ? p.primary : (isLight ? '#666666' : '#94a3b8')} />
                  <Text style={[styles.treeText, isLight && styles.treeTextLight, activeNav.type === 'all' && (isLight ? styles.treeTextActiveLight : styles.treeTextActive)]} numberOfLines={1}>
                    All Inventory Files ({isEmployee ? filteredItems.length : items.length})
                  </Text>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {/* Export All Records to Excel */}
                  <TouchableOpacity
                    style={styles.treeFolderExportBtn}
                    onPress={() => exportFolderToExcel({
                      type: 'all',
                      year: null,
                      month: null,
                      subCategory: null,
                      label: 'All Inventory Files'
                    })}
                    title="Export All Records to Excel (.xlsx)"
                    accessibilityRole="button"
                    accessibilityLabel="Export all records to Excel spreadsheet"
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <FileSpreadsheet size={12} color={isLight ? '#059669' : '#34d399'} />
                  </TouchableOpacity>

                  {/* Interactive Toggle Switch Button */}
                  <TouchableOpacity
                    style={[styles.sidebarToggleSwitch, showAllFiles && styles.sidebarToggleSwitchActive]}
                    onPress={handleToggleShowAll}
                    accessibilityRole="button"
                    accessibilityLabel={showAllFiles ? "Click to hide all files" : "Click to display all files"}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <View style={[styles.sidebarToggleThumb, showAllFiles && styles.sidebarToggleThumbActive]} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Actions in Sidebar */}
              <TouchableOpacity
                style={styles.treeItem}
                onPress={() => openAddModal()}
              >
                <PlusCircle size={17} color="#34d399" />
                <Text style={styles.treeText}>Add Document</Text>
              </TouchableOpacity>

              <View style={styles.separator} />

              {[
                {
                  key: 'est-petc',
                  name: 'PETC',
                  visible: isAdmin || hasAllBranchesScope || isPetcEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'sales-2026-petc',
                      title: 'Sales',
                      label: 'PETC > Sales 2026',
                      color: '#34d399',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'income-2026-petc',
                      title: 'Income',
                      label: 'PETC > Income 2026',
                      color: '#60a5fa',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee,
                      type: 'expenses',
                      subCategory: 'expenses-2026-petc',
                      title: 'Expenses',
                      label: 'PETC > Expenses 2026',
                      color: '#f87171',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isPetcEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'petc-office-supplies',
                      title: 'Consumables (Office Supplies)',
                      label: 'PETC > Office supplies',
                      color: '#fbbf24',
                      icon: Package,
                    },
                    {
                      show: isAdmin,
                      type: 'vouchers',
                      subCategory: 'vouchers-petc',
                      title: 'Vouchers',
                      label: 'PETC > Vouchers',
                      color: '#a78bfa',
                      icon: FileCheck,
                    },
                  ],
                  hasInsurance: isAdmin || hasAllBranchesScope || isPetcEmployee,
                },
                {
                  key: 'est-knoah',
                  name: 'KNOAH MARI',
                  visible: isAdmin || hasAllBranchesScope || isKnoahEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'knoah-mari-sales-2026',
                      title: 'Sales',
                      label: 'Knoah Mari > Sales 2026',
                      color: '#34d399',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'knoah-mari-income-2026',
                      title: 'Income',
                      label: 'Knoah Mari > Income 2026',
                      color: '#60a5fa',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee,
                      type: 'expenses',
                      subCategory: 'knoah-mari-2026',
                      title: 'Expenses',
                      label: 'Knoah Mari > Expenses 2026',
                      color: '#f87171',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isKnoahEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'knoah-mari-store-consumables',
                      title: 'Consumables',
                      label: 'Knoah Mari > Store Consumables',
                      color: '#fbbf24',
                      icon: Package,
                    },
                    {
                      show: isAdmin,
                      type: 'vouchers',
                      subCategory: 'vouchers-knoah-mari',
                      title: 'Vouchers',
                      label: 'Knoah Mari > Vouchers',
                      color: '#a78bfa',
                      icon: FileCheck,
                    },
                  ],
                },
                {
                  key: 'est-redgoose',
                  name: 'RED GOOSE',
                  visible: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isSalesIncomeEmployee || isConsumablesEmployee,
                  tables: [
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isSalesIncomeEmployee,
                      type: 'sales',
                      subCategory: 'red-goose-sales-2026',
                      title: 'Sales',
                      label: 'Red Goose > Sales 2026',
                      color: '#34d399',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isSalesIncomeEmployee,
                      type: 'income',
                      subCategory: 'red-goose-income-2026',
                      title: 'Income',
                      label: 'Red Goose > Income 2026',
                      color: '#60a5fa',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee,
                      type: 'expenses',
                      subCategory: 'red-goose-2026',
                      title: 'Expenses',
                      label: 'Red Goose > Expenses 2026',
                      color: '#f87171',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || hasAllBranchesScope || isRedGooseEmployee || isConsumablesEmployee,
                      type: 'consumables',
                      subCategory: 'red-goose-store-consumables',
                      title: 'Consumables',
                      label: 'Red Goose > Store Consumables',
                      color: '#fbbf24',
                      icon: Package,
                    },
                    {
                      show: isAdmin,
                      type: 'vouchers',
                      subCategory: 'vouchers-red-goose',
                      title: 'Vouchers',
                      label: 'Red Goose > Vouchers',
                      color: '#a78bfa',
                      icon: FileCheck,
                    },
                  ],
                },
                {
                  key: 'est-stc',
                  name: 'STC',
                  visible: isAdmin || isStcEmployee,
                  tables: [
                    {
                      show: isAdmin || isStcEmployee,
                      type: 'expenses',
                      subCategory: 'stc-2026',
                      title: 'Expenses',
                      label: 'STC > Expenses 2026',
                      color: '#f87171',
                      icon: Folder,
                    },
                    {
                      show: isAdmin || isStcEmployee,
                      type: 'vouchers',
                      subCategory: 'vouchers-stc',
                      title: 'Vouchers',
                      label: 'STC > Vouchers',
                      color: '#a78bfa',
                      icon: FileCheck,
                    },
                  ],
                },
              ]
                .filter(est => est.visible)
                .map(est => (
                  <View key={est.key} style={styles.categoryBlock}>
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

                    {expandedNodes[est.key] && (
                      <View style={styles.treeChildren}>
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
                                  <IconComp size={14} color={table.color} />
                                  <Text style={[styles.treeSubText, isActive && styles.treeTextActive]} numberOfLines={1}>
                                    {table.title}
                                  </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  style={styles.treeFolderExportBtn}
                                  onPress={() => exportFolderToExcel({
                                    type: table.type,
                                    year: null,
                                    month: null,
                                    subCategory: table.subCategory,
                                    label: table.label
                                  })}
                                  title={`Export ${table.label} to Excel (.xlsx)`}
                                >
                                  <FileSpreadsheet size={11} color={isLight ? '#059669' : '#34d399'} />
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
                                    subCategory: null,
                                    label: 'PETC > Insurance'
                                  });
                                }}
                              >
                                <TouchableOpacity onPress={() => toggleNode('petc-insurance')} style={styles.iconToggle}>
                                  {expandedNodes['petc-insurance']
                                    ? <ChevronDown size={13} color="#94a3b8" />
                                    : <ChevronRight size={13} color="#94a3b8" />}
                                </TouchableOpacity>
                                <ShieldCheck size={14} color="#2dd4bf" />
                                <Text style={[styles.treeSubText, activeNav.type === 'petc-insurance' && styles.treeTextActive]} numberOfLines={1}>
                                  Insurance
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.treeFolderExportBtn}
                                onPress={() => exportFolderToExcel({
                                  type: 'petc-insurance',
                                  year: null,
                                  month: null,
                                  subCategory: null,
                                  label: 'PETC > Insurance'
                                })}
                                title="Export PETC Insurance to Excel (.xlsx)"
                              >
                                <FileSpreadsheet size={11} color={isLight ? '#059669' : '#34d399'} />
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
                                            subCategory: null,
                                            label: `PETC > Insurance > ${yr}`
                                          });
                                        }}
                                      >
                                        <TouchableOpacity onPress={() => toggleNode(yrKey)} style={styles.iconToggle}>
                                          {expandedNodes[yrKey]
                                            ? <ChevronDown size={13} color="#64748b" />
                                            : <ChevronRight size={13} color="#64748b" />}
                                        </TouchableOpacity>
                                        <Calendar size={13} color="#2dd4bf" />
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
                                                  subCategory: null,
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
                ))}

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
                      <Package size={17} color="#fbbf24" />
                      <Text style={[styles.treeCategoryTitle, activeNav.type === 'consumables' && activeNav.subCategory === 'all-supplies' && styles.treeTextActive]} numberOfLines={1}>
                        ALL SUPPLIES
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.treeFolderExportBtn}
                      onPress={() => exportFolderToExcel({
                        type: 'consumables',
                        year: null,
                        month: null,
                        subCategory: 'all-supplies',
                        label: 'Consumables > All Supplies'
                      })}
                      title="Export All Supplies to Excel (.xlsx)"
                    >
                      <FileSpreadsheet size={12} color={isLight ? '#059669' : '#34d399'} />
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
