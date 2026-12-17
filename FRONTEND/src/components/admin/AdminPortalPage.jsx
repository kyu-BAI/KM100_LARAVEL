import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, useWindowDimensions } from 'react-native';
import {
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  LogOut,
  UserPlus,
  AlertTriangle,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Trash2,
  Search,
  Pencil,
  X,
  Check,
  Activity,
  RefreshCw,
  Database,
  ScanText,
  Users,
  Info
} from 'lucide-react';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import { RADIUS } from '../../styles/themeStyles';

function getBranchVisual(label) {
  const s = (label || '').toLowerCase();
  if (s.includes('knoah')) return { key: 'knoahMari', label: 'Knoah Mari', displayName: BRANDS.knoahMari.name, palette: BRANDS.knoahMari.palette };
  if (s.includes('red goose') || s.includes('redgoose') || s.includes('red_goose')) {
    return { key: 'redGoose', label: 'Red Goose', displayName: BRANDS.redGoose.name, palette: BRANDS.redGoose.palette };
  }
  if (s.includes('stc') || s.includes('training')) return { key: 'stc', label: 'STC', displayName: BRANDS.stc.name, palette: BRANDS.stc.palette };
  if (s.includes('petc') || s.includes('emission')) return { key: 'petc', label: 'PETC', displayName: BRANDS.petc.name, palette: BRANDS.petc.palette };
  return { key: 'km100', label: label || 'Administration', displayName: label || 'Administration', palette: BRANDS.km100.palette };
}

function mapDeptToBranchParam(dept) {
  const s = (dept || '').toLowerCase();
  if (s.includes('knoah')) return 'Knoah Mari';
  if (s.includes('red goose')) return 'Red Goose';
  if (s.includes('stc')) return 'STC';
  if (s.includes('admin')) return 'All';
  return 'PETC';
}

export default function AdminPortalPage({
  currentUser,
  onLogout,
  onBackToInventory,
  employees,
  handleCreateEmployee,
  handleUpdateEmployee,
  handleDeleteEmployee,
  fetchSystemDiagnostics,
  onRefreshData,
  empFullName,
  setEmpFullName,
  empEmail,
  setEmpEmail,
  empPassword,
  setEmpPassword,
  empConfirmPassword,
  setEmpConfirmPassword,
  empRole,
  setEmpRole,
  empDepartment,
  setEmpDepartment,
  showEmpPassword,
  setShowEmpPassword,
  empLoading,
  empError,
  EMPLOYEE_ROLES,
  EMPLOYEE_DEPARTMENTS,
  isLight,
  isMobile,
  styles,
  palette
}) {
  const p = palette || DEFAULT_BRAND.palette;
  const { width } = useWindowDimensions();
  const isCompact = isMobile || width < 920;
  const isNarrowPhone = width < 480;

  const [activeTab, setActiveTab] = useState('staff'); // 'staff' | 'system'
  const [dirSearch, setDirSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDept, setEditDept] = useState('PETC');
  const [editPosition, setEditPosition] = useState('Staff');
  const [editPassword, setEditPassword] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  // System health diagnostics state
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagData, setDiagData] = useState(null);
  const [syncingData, setSyncingData] = useState(false);

  const loadDiagnostics = async () => {
    if (!fetchSystemDiagnostics) return;
    setDiagLoading(true);
    try {
      const res = await fetchSystemDiagnostics();
      setDiagData(res);
    } finally {
      setDiagLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'system' && !diagData && !diagLoading) {
      loadDiagnostics();
    }
  }, [activeTab]);

  // Summary metrics
  const staffStats = useMemo(() => {
    const total = employees.length;
    const admins = employees.filter(e => (e.role || '').toLowerCase() === 'admin' || e.isAdmin).length;
    const branchStaff = total - admins;
    const coveredBranches = new Set(
      employees
        .filter(e => (e.role || '').toLowerCase() !== 'admin' && !e.isAdmin)
        .map(e => getBranchVisual(e.department || e.assignedBranch).key)
    ).size;
    return { total, admins, branchStaff, coveredBranches };
  }, [employees]);

  const filterOptions = useMemo(() => {
    const counts = { All: employees.length, Administration: 0, PETC: 0, 'Knoah Mari': 0, 'Red Goose': 0, STC: 0 };
    employees.forEach(e => {
      const isAdm = (e.role || '').toLowerCase() === 'admin' || e.isAdmin || (e.department || '').toLowerCase() === 'administration';
      if (isAdm) {
        counts.Administration += 1;
      } else {
        const visual = getBranchVisual(e.department || e.assignedBranch);
        if (counts[visual.label] !== undefined) counts[visual.label] += 1;
      }
    });
    return [
      { key: 'All', label: 'All', count: counts.All },
      { key: 'Administration', label: 'Admins', count: counts.Administration },
      { key: 'PETC', label: 'PETC', count: counts.PETC },
      { key: 'Knoah Mari', label: 'Knoah Mari', count: counts['Knoah Mari'] },
      { key: 'Red Goose', label: 'Red Goose', count: counts['Red Goose'] },
      { key: 'STC', label: 'STC', count: counts.STC }
    ];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return employees.filter(emp => {
      const isAdm = (emp.role || '').toLowerCase() === 'admin' || emp.isAdmin || (emp.department || '').toLowerCase() === 'administration';
      const branchLabel = isAdm ? 'Administration' : getBranchVisual(emp.department || emp.assignedBranch).label;
      if (branchFilter !== 'All' && branchLabel !== branchFilter) return false;
      if (!q) return true;
      return (
        (emp.fullName || '').toLowerCase().includes(q) ||
        (emp.email || '').toLowerCase().includes(q) ||
        branchLabel.toLowerCase().includes(q)
      );
    });
  }, [employees, dirSearch, branchFilter]);

  const startEdit = (emp) => {
    setEditingId(emp.id);
    setEditName(emp.fullName || '');
    setEditDept(emp.department || emp.assignedBranch || 'PETC');
    setEditPosition(emp.position || (['Staff', 'Cashier', 'Manager'].includes(emp.role) ? emp.role : 'Staff'));
    setEditPassword('');
    setEditError('');
    setConfirmDeleteId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError('');
    setEditPassword('');
  };

  const submitEdit = async (emp) => {
    if (!handleUpdateEmployee) return;
    if (!editName.trim()) {
      setEditError('Name cannot be empty.');
      return;
    }
    if (editPassword && editPassword.length < 6) {
      setEditError('New password must be at least 6 characters.');
      return;
    }
    const isAdm = (emp.role || '').toLowerCase() === 'admin' || emp.isAdmin;
    const payload = {
      name: editName.trim(),
      branch: isAdm ? 'All' : mapDeptToBranchParam(editDept),
      department: isAdm ? 'Administration' : editDept,
      ...(isAdm ? {} : { position: editPosition }),
    };
    if (editPassword) payload.password = editPassword;

    setEditSaving(true);
    setEditError('');
    try {
      await handleUpdateEmployee(emp.id, payload);
      setEditingId(null);
      setEditPassword('');
    } catch (err) {
      setEditError(err.message || 'Failed to update account.');
    } finally {
      setEditSaving(false);
    }
  };

  const passwordsEntered = empPassword.length > 0 && empConfirmPassword.length > 0;
  const passwordsMatch = passwordsEntered && empPassword === empConfirmPassword;

  return (
    <ScrollView
      style={[styles.contentArea, isLight && styles.contentAreaLight]}
      contentContainerStyle={{ padding: isMobile ? 14 : 26, gap: 18, maxWidth: 1200, width: '100%', alignSelf: 'center' }}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Navigation Bar of Admin Page */}
      <View style={[
        styles.adminPortalHeader,
        isLight && styles.adminPortalHeaderLight,
        isMobile && { flexDirection: 'column', alignItems: 'stretch', gap: 12 }
      ]}>
        <View style={{ gap: 4, flex: 1, minWidth: 0 }}>
          <Text style={[styles.adminPortalTitle, isLight && styles.adminPortalTitleLight, isNarrowPhone && { fontSize: 18 }]}>
            Administrator & Staff Management
          </Text>
          <Text style={[styles.adminPortalSub, isLight && styles.adminPortalSubLight]}>
            Manage staff credentials, branch assignments, and system health.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.adminBackBtn,
            isLight && { backgroundColor: '#ffffff', borderColor: '#e5e2dc' },
            isMobile && { alignSelf: 'flex-start' }
          ]}
          onPress={onBackToInventory}
          accessibilityRole="button"
          accessibilityLabel="Back to Inventory Records"
          title="Return to documents inventory"
        >
          <ArrowLeft size={16} color={isLight ? '#252525' : '#f8fafc'} />
          <Text style={[styles.adminBackBtnText, isLight && { color: '#252525' }]}>
            Back to Inventory Records
          </Text>
        </TouchableOpacity>
      </View>

      {/* Control Center Tabs */}
      <View style={{
        flexDirection: 'row',
        gap: 8,
        backgroundColor: isLight ? '#f5f3ef' : '#1e293b',
        padding: 4,
        borderRadius: RADIUS.md,
        alignSelf: isMobile ? 'stretch' : 'flex-start',
        borderWidth: 1,
        borderColor: isLight ? '#e5e2dc' : '#334155'
      }}>
        <TouchableOpacity
          onPress={() => setActiveTab('staff')}
          accessibilityRole="tab"
          accessibilityLabel="Staff and Branches tab"
          accessibilityState={{ selected: activeTab === 'staff' }}
          style={{
            flex: isMobile ? 1 : undefined,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: RADIUS.sm,
            backgroundColor: activeTab === 'staff' ? (isLight ? '#ffffff' : '#0f172a') : 'transparent',
            borderWidth: activeTab === 'staff' ? 1 : 0,
            borderColor: isLight ? '#e5e2dc' : '#334155'
          }}
        >
          <Users size={15} color={activeTab === 'staff' ? p.primary : (isLight ? '#57534e' : '#94a3b8')} />
          <Text style={{
            fontSize: 13,
            fontWeight: activeTab === 'staff' ? '700' : '600',
            color: activeTab === 'staff' ? (isLight ? '#252525' : '#f8fafc') : (isLight ? '#57534e' : '#94a3b8')
          }}>
            Staff & Branches ({employees.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('system')}
          accessibilityRole="tab"
          accessibilityLabel="System Health and Sync tab"
          accessibilityState={{ selected: activeTab === 'system' }}
          style={{
            flex: isMobile ? 1 : undefined,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: RADIUS.sm,
            backgroundColor: activeTab === 'system' ? (isLight ? '#ffffff' : '#0f172a') : 'transparent',
            borderWidth: activeTab === 'system' ? 1 : 0,
            borderColor: isLight ? '#e5e2dc' : '#334155'
          }}
        >
          <Activity size={15} color={activeTab === 'system' ? p.primary : (isLight ? '#57534e' : '#94a3b8')} />
          <Text style={{
            fontSize: 13,
            fontWeight: activeTab === 'system' ? '700' : '600',
            color: activeTab === 'system' ? (isLight ? '#252525' : '#f8fafc') : (isLight ? '#57534e' : '#94a3b8')
          }}>
            System Health & Sync
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'staff' ? (
        <>
          {/* Top Grid: Admin Account Info on Left + Employee Creation Form on Right */}
          <View style={[styles.adminGrid, isCompact && { flexDirection: 'column' }]}>
            {/* Card 1: Admin Profile, Live Summary & Quiet Logout */}
            <View style={[styles.adminProfileCard, isLight && styles.adminProfileCardLight]}>
              <View style={{ minWidth: 0, gap: 3 }}>
                <Text style={[styles.adminProfileName, isLight && styles.adminProfileNameLight]} numberOfLines={1}>
                  {currentUser?.fullName || 'System Administrator'}
                </Text>
                <Text style={[styles.adminProfileEmail, isLight && styles.adminProfileEmailLight]} numberOfLines={1}>
                  {currentUser?.email}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <View style={[styles.adminBadgePill, isLight && styles.adminBadgePillLight]}>
                    <Text style={[styles.adminBadgePillText, isLight && styles.adminBadgePillTextLight]}>
                      {currentUser?.role ? currentUser.role.toUpperCase() : 'ADMINISTRATOR'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Live Staff Summary */}
              <View style={{ flexDirection: 'row', gap: 10, paddingTop: 6 }}>
                {[
                  { label: 'Staff Accounts', value: staffStats.branchStaff },
                  { label: 'Branches Active', value: `${staffStats.coveredBranches}/4` }
                ].map(stat => (
                  <View
                    key={stat.label}
                    style={{
                      flex: 1,
                      padding: 12,
                      borderRadius: RADIUS.sm,
                      backgroundColor: isLight ? '#faf9f6' : '#0f172a',
                      borderWidth: 1,
                      borderColor: isLight ? '#e5e2dc' : '#334155',
                      gap: 2
                    }}
                  >
                    <Text style={{ fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'], color: isLight ? '#252525' : '#f8fafc' }}>
                      {stat.value}
                    </Text>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: isLight ? '#57534e' : '#94a3b8' }}>
                      {stat.label}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Quiet Secondary Logout */}
              <View style={{ marginTop: 'auto', paddingTop: 10 }}>
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    paddingVertical: 10,
                    borderRadius: RADIUS.sm,
                    borderWidth: 1,
                    borderColor: isLight ? '#e5e2dc' : '#334155',
                    backgroundColor: 'transparent'
                  }}
                  onPress={onLogout}
                  title="End your session and sign out"
                >
                  <LogOut size={15} color="#ef4444" />
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#ef4444' }}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Card 2: Employee Account Creation System */}
            <View style={[styles.employeeFormCard, isLight && styles.employeeFormCardLight]}>
              <View style={{ paddingBottom: 4, gap: 2 }}>
                <Text style={[styles.cardTitle, isLight && styles.cardTitleLight]}>
                  {empRole === 'Admin' ? 'Register New Administrator Account' : 'Register New Employee Account'}
                </Text>
                <Text style={[styles.cardSubtitle, isLight && styles.cardSubtitleLight]}>
                  {empRole === 'Admin'
                    ? 'Add credentials for a new full-access system administrator.'
                    : 'Add credentials and assign branch access for staff members.'}
                </Text>
              </View>

              {empError ? (
                <View style={styles.authErrorBox}>
                  <AlertTriangle size={15} color="#ef4444" />
                  <Text style={styles.authErrorText}>{empError}</Text>
                </View>
              ) : null}

              <View style={{ gap: 12 }}>
                {/* Name Input */}
                <View style={{ gap: 4 }}>
                  <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>FULL NAME</Text>
                  <View style={[styles.formInputWrapper, isLight && styles.formInputWrapperLight]}>
                    <TextInput
                      style={[styles.formFieldInput, isLight && styles.formFieldInputLight]}
                      placeholder="e.g. Maria Santos"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      autoComplete="off"
                      autoCorrect={false}
                      spellCheck={false}
                      value={empFullName}
                      onChangeText={setEmpFullName}
                    />
                  </View>
                </View>

                {/* Email Input */}
                <View style={{ gap: 4 }}>
                  <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>EMAIL ADDRESS</Text>
                  <View style={[styles.formInputWrapper, isLight && styles.formInputWrapperLight]}>
                    <TextInput
                      style={[styles.formFieldInput, isLight && styles.formFieldInputLight]}
                      placeholder="employee@km100.ph"
                      placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="off"
                      autoCorrect={false}
                      spellCheck={false}
                      value={empEmail}
                      onChangeText={setEmpEmail}
                    />
                  </View>
                </View>

                {/* Password & Confirm Inputs */}
                <View style={{ gap: 4 }}>
                  <View style={[styles.passwordGridRow, isMobile && { flexDirection: 'column', gap: 10 }]}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>INITIAL PASSWORD</Text>
                      <View style={[styles.formInputWrapper, isLight && styles.formInputWrapperLight]}>
                        <TextInput
                          style={[styles.formFieldInput, isLight && styles.formFieldInputLight, { paddingRight: 32 }]}
                          placeholder="Min. 6 chars"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          secureTextEntry={!showEmpPassword}
                          autoComplete="new-password"
                          autoCapitalize="none"
                          autoCorrect={false}
                          spellCheck={false}
                          value={empPassword}
                          onChangeText={setEmpPassword}
                        />
                        <TouchableOpacity
                          style={{ position: 'absolute', right: 8 }}
                          onPress={() => setShowEmpPassword(prev => !prev)}
                          accessibilityRole="button"
                          accessibilityLabel={showEmpPassword ? 'Hide password' : 'Show password'}
                        >
                          {showEmpPassword ? <EyeOff size={14} color="#94a3b8" /> : <Eye size={14} color="#94a3b8" />}
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>CONFIRM PASSWORD</Text>
                      <View style={[styles.formInputWrapper, isLight && styles.formInputWrapperLight]}>
                        <TextInput
                          style={[styles.formFieldInput, isLight && styles.formFieldInputLight]}
                          placeholder="Re-enter password"
                          placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                          secureTextEntry={!showEmpPassword}
                          autoComplete="new-password"
                          autoCapitalize="none"
                          autoCorrect={false}
                          spellCheck={false}
                          value={empConfirmPassword}
                          onChangeText={setEmpConfirmPassword}
                        />
                      </View>
                    </View>
                  </View>

                  {passwordsEntered && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
                      {passwordsMatch ? (
                        <>
                          <CheckCircle2 size={12} color="#10b981" />
                          <Text style={{ fontSize: 11, fontWeight: '600', color: '#10b981' }}>Passwords match</Text>
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={12} color="#ef4444" />
                          <Text style={{ fontSize: 11, fontWeight: '600', color: '#ef4444' }}>Passwords do not match</Text>
                        </>
                      )}
                    </View>
                  )}
                </View>

                {/* Role Selector */}
                <View style={{ gap: 6 }}>
                  <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>ASSIGNED ROLE</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {EMPLOYEE_ROLES.map(role => (
                      <TouchableOpacity
                        key={role}
                        style={[
                          styles.empRoleChip,
                          isLight && styles.empRoleChipLight,
                          empRole === role && styles.empRoleChipActive
                        ]}
                        onPress={() => {
                          setEmpRole(role);
                          if (role === 'Admin') {
                            setEmpDepartment('Administration');
                          } else if (empDepartment === 'Administration') {
                            setEmpDepartment('PETC');
                          }
                        }}
                      >
                        <Text style={[
                          styles.empRoleChipText,
                          isLight && styles.empRoleChipTextLight,
                          empRole === role && styles.empRoleChipTextActive
                        ]}>
                          {role}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Department Assignment or Admin Scope Notice */}
                {empRole === 'Admin' ? (
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    padding: 10,
                    borderRadius: RADIUS.sm,
                    backgroundColor: isLight ? BRANDS.km100.palette.soft : 'rgba(245, 130, 32, 0.12)',
                    borderWidth: 1,
                    borderColor: isLight ? BRANDS.km100.palette.softBorder : 'rgba(245, 130, 32, 0.3)'
                  }}>
                    <Info size={14} color={BRANDS.km100.palette.primary} />
                    <Text style={{ flex: 1, fontSize: 12, color: isLight ? '#7c2d12' : '#fed7aa', fontWeight: '500' }}>
                      Administrators automatically have access across all 4 branches (PETC, Knoah Mari, Red Goose, STC).
                    </Text>
                  </View>
                ) : (
                  <View style={{ gap: 6 }}>
                    <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>ASSIGNED BRANCH / DEPARTMENT</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {EMPLOYEE_DEPARTMENTS.map(dept => {
                        const isSelected = empDepartment === dept;
                        return (
                          <TouchableOpacity
                            key={dept}
                            style={[
                              styles.empRoleChip,
                              isLight && styles.empRoleChipLight,
                              isSelected && styles.empRoleChipActive
                            ]}
                            onPress={() => setEmpDepartment(dept)}
                          >
                            <Text style={[
                              styles.empRoleChipText,
                              isLight && styles.empRoleChipTextLight,
                              isSelected && styles.empRoleChipTextActive
                            ]}>
                              {dept}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Submit Button */}
                <TouchableOpacity
                  style={[styles.btnCreateEmployee, empLoading && { opacity: 0.6 }]}
                  onPress={handleCreateEmployee}
                  disabled={empLoading}
                >
                  {empLoading ? (
                    <ActivityIndicator size="small" color={p.onPrimary || '#ffffff'} />
                  ) : (
                    <>
                      <UserPlus size={16} color={p.onPrimary || '#ffffff'} />
                      <Text style={styles.btnCreateEmployeeText}>
                        {empRole === 'Admin' ? 'Create Administrator Account' : 'Create Employee Account'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Bottom Card: Registered Employee Accounts Directory */}
          <View style={[styles.accountsListCard, isLight && styles.accountsListCardLight]}>
            <View style={{ flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ gap: 2 }}>
                <Text style={[styles.cardTitle, isLight && styles.cardTitleLight]}>
                  Employee Staff Directory ({filteredEmployees.length})
                </Text>
                <Text style={[styles.cardSubtitle, isLight && styles.cardSubtitleLight]}>
                  Active staff members with granted portal access credentials.
                </Text>
              </View>

              {/* Directory Search */}
              <View style={[
                styles.formInputWrapper,
                isLight && styles.formInputWrapperLight,
                { minWidth: isMobile ? undefined : 260, paddingVertical: 6 }
              ]}>
                <Search size={14} color={isLight ? '#57534e' : '#94a3b8'} />
                <TextInput
                  style={[styles.formFieldInput, isLight && styles.formFieldInputLight, { fontSize: 13 }]}
                  placeholder="Search name, email, or branch..."
                  placeholderTextColor={isLight ? '#94a3b8' : '#64748b'}
                  value={dirSearch}
                  onChangeText={setDirSearch}
                />
                {dirSearch ? (
                  <TouchableOpacity
                    onPress={() => setDirSearch('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear directory search"
                  >
                    <X size={14} color="#94a3b8" />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            {/* Branch Filter Pills */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {filterOptions.map(opt => {
                const active = branchFilter === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => setBranchFilter(opt.key)}
                    style={{
                      paddingHorizontal: 11,
                      paddingVertical: 5,
                      borderRadius: RADIUS.pill,
                      borderWidth: 1,
                      borderColor: active ? p.primary : (isLight ? '#e5e2dc' : '#334155'),
                      backgroundColor: active
                        ? (isLight ? p.soft : `rgba(${p.rgb}, 0.18)`)
                        : 'transparent'
                    }}
                  >
                    <Text style={{
                      fontSize: 12,
                      fontWeight: active ? '700' : '600',
                      color: active ? (isLight ? '#252525' : '#f8fafc') : (isLight ? '#57534e' : '#94a3b8')
                    }}>
                      {opt.label} ({opt.count})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Directory Rows */}
            <View style={{ gap: 8, marginTop: 6 }}>
              {filteredEmployees.length === 0 ? (
                <View style={{
                  padding: 24,
                  alignItems: 'center',
                  gap: 8,
                  borderRadius: RADIUS.sm,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: isLight ? '#d6d2c9' : '#334155'
                }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: isLight ? '#57534e' : '#cbd5e1' }}>
                    No accounts match your current filter.
                  </Text>
                  {(dirSearch || branchFilter !== 'All') && (
                    <TouchableOpacity
                      onPress={() => { setDirSearch(''); setBranchFilter('All'); }}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: RADIUS.sm,
                        backgroundColor: isLight ? '#f5f3ef' : '#1e293b'
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '600', color: p.primary }}>Clear filters</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                filteredEmployees.map(emp => {
                  const isSelf =
                    (currentUser?.id && emp.id === currentUser.id) ||
                    (currentUser?.email && emp.email?.toLowerCase() === currentUser.email.toLowerCase());
                  const isAdm = (emp.role || '').toLowerCase() === 'admin' || emp.isAdmin;
                  const branchVisual = getBranchVisual(isAdm ? 'Administration' : (emp.department || emp.assignedBranch));
                  const isEditing = editingId === emp.id;
                  const isConfirmingDelete = confirmDeleteId === emp.id;

                  return (
                    <View key={emp.id} style={{ gap: 6 }}>
                      <View style={[
                        styles.employeeRowCard,
                        isLight && styles.employeeRowCardLight,
                        isMobile && { flexDirection: 'column', alignItems: 'stretch', gap: 10 },
                        isEditing && { borderColor: p.primary }
                      ]}>
                        <View style={{ flex: 1, minWidth: 180, gap: 2 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <Text style={[styles.empNameText, isLight && styles.empNameTextLight]} numberOfLines={1}>
                              {emp.fullName}
                            </Text>
                            {isSelf && (
                              <View style={{
                                paddingHorizontal: 7,
                                paddingVertical: 1,
                                borderRadius: RADIUS.pill,
                                backgroundColor: isLight ? p.soft : `rgba(${p.rgb}, 0.2)`,
                                borderWidth: 1,
                                borderColor: isLight ? p.softBorder : p.primary
                              }}>
                                <Text style={{ fontSize: 10, fontWeight: '700', color: p.primary }}>You</Text>
                              </View>
                            )}
                          </View>
                          <Text style={[styles.empEmailText, isLight && styles.empEmailTextLight]} numberOfLines={1}>
                            {emp.email}
                          </Text>
                        </View>

                        {/* Branch + Role + Status Metadata */}
                        <View style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: isMobile ? 'space-between' : 'flex-end',
                          gap: 12,
                          flexWrap: 'wrap'
                        }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            {emp.role && emp.role.toLowerCase() !== branchVisual.label.toLowerCase() && (
                              <View style={{
                                paddingHorizontal: 8,
                                paddingVertical: 3,
                                borderRadius: RADIUS.pill,
                                backgroundColor: isLight ? '#f5f3ef' : '#1e293b',
                                borderWidth: 1,
                                borderColor: isLight ? '#e5e2dc' : '#334155'
                              }}>
                                <Text style={{ fontSize: 11, fontWeight: '600', color: isLight ? '#57534e' : '#cbd5e1' }}>
                                  {emp.role}
                                </Text>
                              </View>
                            )}
                            <View style={{
                              paddingHorizontal: 9,
                              paddingVertical: 3,
                              borderRadius: RADIUS.pill,
                              backgroundColor: isLight ? '#f5f3ef' : '#1e293b',
                              borderWidth: 1,
                              borderColor: isLight ? '#e5e2dc' : '#334155'
                            }}>
                              <Text style={{
                                fontSize: 11,
                                fontWeight: '700',
                                color: isLight ? '#252525' : '#f8fafc'
                              }}>
                                {isAdm ? 'All Branches' : branchVisual.label}
                              </Text>
                            </View>
                          </View>

                          <View style={{ alignItems: isMobile ? 'flex-start' : 'flex-end', minWidth: 95 }}>
                            <Text style={{ fontSize: 11, color: isLight ? '#57534e' : '#94a3b8' }}>
                              Joined {emp.createdAt}
                            </Text>
                          </View>

                          {/* Row Action Buttons */}
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            {handleUpdateEmployee && (
                              <TouchableOpacity
                                style={{
                                  padding: 7,
                                  borderRadius: RADIUS.sm,
                                  borderWidth: 1,
                                  borderColor: isLight ? '#e5e2dc' : '#334155',
                                  backgroundColor: isEditing ? (isLight ? p.soft : `rgba(${p.rgb}, 0.16)`) : 'transparent'
                                }}
                                onPress={() => (isEditing ? cancelEdit() : startEdit(emp))}
                                accessibilityRole="button"
                                accessibilityLabel={`Edit account for ${emp.fullName}`}
                                title={`Edit account for ${emp.fullName}`}
                              >
                                <Pencil size={14} color={isEditing ? p.primary : (isLight ? '#57534e' : '#94a3b8')} />
                              </TouchableOpacity>
                            )}

                            {!isSelf && (
                              isConfirmingDelete ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                  <TouchableOpacity
                                    onPress={() => {
                                      setConfirmDeleteId(null);
                                      handleDeleteEmployee(emp.id, emp.fullName, true);
                                    }}
                                    style={{
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                      gap: 4,
                                      paddingHorizontal: 9,
                                      paddingVertical: 6,
                                      borderRadius: RADIUS.sm,
                                      backgroundColor: '#ef4444'
                                    }}
                                  >
                                    <Check size={12} color="#ffffff" />
                                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#ffffff' }}>Delete</Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    onPress={() => setConfirmDeleteId(null)}
                                    style={{
                                      paddingHorizontal: 8,
                                      paddingVertical: 6,
                                      borderRadius: RADIUS.sm,
                                      borderWidth: 1,
                                      borderColor: isLight ? '#d6d2c9' : '#475569'
                                    }}
                                  >
                                    <Text style={{ fontSize: 11, fontWeight: '600', color: isLight ? '#57534e' : '#cbd5e1' }}>
                                      Cancel
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                              ) : (
                                <TouchableOpacity
                                  style={styles.empDeleteBtn}
                                  onPress={() => {
                                    setEditingId(null);
                                    setConfirmDeleteId(emp.id);
                                  }}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Delete account for ${emp.fullName}`}
                                  title={`Revoke account for ${emp.fullName}`}
                                >
                                  <Trash2 size={14} color="#f87171" />
                                </TouchableOpacity>
                              )
                            )}
                          </View>
                        </View>
                      </View>

                      {/* Inline Edit Panel */}
                      {isEditing && (
                        <View style={{
                          padding: 14,
                          borderRadius: RADIUS.sm,
                          backgroundColor: isLight ? '#f5f3ef' : '#0f172a',
                          borderWidth: 1,
                          borderColor: isLight ? '#d6d2c9' : '#334155',
                          gap: 10
                        }}>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                            Edit Account — {emp.email}
                          </Text>

                          {editError ? (
                            <Text style={{ fontSize: 12, color: '#ef4444', fontWeight: '600' }}>{editError}</Text>
                          ) : null}

                          <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 10 }}>
                            <View style={{ flex: 1, gap: 4 }}>
                              <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>FULL NAME</Text>
                              <View style={[styles.formInputWrapper, isLight && styles.formInputWrapperLight]}>
                                <TextInput
                                  style={[styles.formFieldInput, isLight && styles.formFieldInputLight]}
                                  value={editName}
                                  onChangeText={setEditName}
                                  placeholder="Full name"
                                />
                              </View>
                            </View>

                            <View style={{ flex: 1, gap: 4 }}>
                              <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>
                                RESET PASSWORD (OPTIONAL)
                              </Text>
                              <View style={[styles.formInputWrapper, isLight && styles.formInputWrapperLight]}>
                                <TextInput
                                  style={[styles.formFieldInput, isLight && styles.formFieldInputLight]}
                                  value={editPassword}
                                  onChangeText={setEditPassword}
                                  placeholder="Leave blank to keep current"
                                  secureTextEntry
                                  autoComplete="new-password"
                                />
                              </View>
                            </View>
                          </View>

                          {!isAdm && (
                            <View style={{ gap: 10 }}>
                              <View style={{ gap: 6 }}>
                                <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>ROLE / POSITION</Text>
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                                  {EMPLOYEE_ROLES.filter(r => r !== 'Admin').map(pos => {
                                    const selected = editPosition === pos;
                                    return (
                                      <TouchableOpacity
                                        key={pos}
                                        onPress={() => setEditPosition(pos)}
                                        style={[
                                          styles.empRoleChip,
                                          isLight && styles.empRoleChipLight,
                                          selected && styles.empRoleChipActive
                                        ]}
                                      >
                                        <Text style={[
                                          styles.empRoleChipText,
                                          isLight && styles.empRoleChipTextLight,
                                          selected && styles.empRoleChipTextActive
                                        ]}>
                                          {pos}
                                        </Text>
                                      </TouchableOpacity>
                                    );
                                  })}
                                </View>
                              </View>

                              <View style={{ gap: 6 }}>
                                <Text style={[styles.formFieldLabel, isLight && styles.formFieldLabelLight]}>BRANCH</Text>
                              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                                {EMPLOYEE_DEPARTMENTS.map(dept => {
                                  const visual = getBranchVisual(dept);
                                  const selected = getBranchVisual(editDept).label === visual.label;
                                  return (
                                    <TouchableOpacity
                                      key={dept}
                                      onPress={() => setEditDept(dept)}
                                      style={[
                                        styles.empRoleChip,
                                        isLight && styles.empRoleChipLight,
                                        { flexDirection: 'row', alignItems: 'center', gap: 6 },
                                        selected && {
                                          backgroundColor: isLight ? visual.palette.soft : `rgba(${visual.palette.rgb}, 0.2)`,
                                          borderColor: visual.palette.primary
                                        }
                                      ]}
                                    >
                                      <View style={{
                                        width: 7,
                                        height: 7,
                                        borderRadius: RADIUS.pill,
                                        backgroundColor: visual.palette.primary
                                      }} />
                                      <Text style={[
                                        styles.empRoleChipText,
                                        isLight && styles.empRoleChipTextLight,
                                        selected && { color: isLight ? visual.palette.primaryDark : visual.palette.onDark, fontWeight: '700' }
                                      ]}>
                                        {dept}
                                      </Text>
                                    </TouchableOpacity>
                                  );
                                })}
                              </View>
                              </View>
                            </View>
                          )}

                          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 2 }}>
                            <TouchableOpacity
                              onPress={cancelEdit}
                              style={{
                                paddingHorizontal: 12,
                                paddingVertical: 7,
                                borderRadius: RADIUS.sm,
                                borderWidth: 1,
                                borderColor: isLight ? '#d6d2c9' : '#475569'
                              }}
                            >
                              <Text style={{ fontSize: 12, fontWeight: '600', color: isLight ? '#57534e' : '#cbd5e1' }}>
                                Cancel
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => submitEdit(emp)}
                              disabled={editSaving}
                              style={{
                                paddingHorizontal: 14,
                                paddingVertical: 7,
                                borderRadius: RADIUS.sm,
                                backgroundColor: p.primary,
                                opacity: editSaving ? 0.6 : 1
                              }}
                            >
                              <Text style={{ fontSize: 12, fontWeight: '700', color: '#ffffff' }}>
                                {editSaving ? 'Saving...' : 'Save Changes'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </View>
        </>
      ) : (
        /* Tab 2: System Health & Sync */
        <View style={{ gap: 16 }}>
          <View style={[styles.accountsListCard, isLight && styles.accountsListCardLight]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <View style={{ gap: 2 }}>
                <Text style={[styles.cardTitle, isLight && styles.cardTitleLight]}>
                  System Health & Backend Diagnostics
                </Text>
                <Text style={[styles.cardSubtitle, isLight && styles.cardSubtitleLight]}>
                  Live status of the Laravel API, MySQL connection, Gemini OCR, and local cache sync.
                </Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={loadDiagnostics}
                  disabled={diagLoading}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: RADIUS.sm,
                    borderWidth: 1,
                    borderColor: isLight ? '#d6d2c9' : '#334155',
                    backgroundColor: isLight ? '#ffffff' : '#0f172a'
                  }}
                >
                  <RefreshCw size={14} color={p.primary} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                    {diagLoading ? 'Checking...' : 'Check Health'}
                  </Text>
                </TouchableOpacity>

                {onRefreshData && (
                  <TouchableOpacity
                    onPress={async () => {
                      setSyncingData(true);
                      try {
                        await onRefreshData();
                      } finally {
                        setSyncingData(false);
                      }
                    }}
                    disabled={syncingData}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: RADIUS.sm,
                      backgroundColor: p.primary,
                      opacity: syncingData ? 0.6 : 1
                    }}
                  >
                    <Database size={14} color={p.onPrimary || '#ffffff'} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: p.onPrimary || '#ffffff' }}>
                      {syncingData ? 'Syncing...' : 'Force Full Sync'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 12, marginTop: 10 }}>
              {/* API & Database Card */}
              <View style={{
                flex: 1,
                padding: 14,
                borderRadius: RADIUS.md,
                borderWidth: 1,
                borderColor: isLight ? '#e5e2dc' : '#334155',
                backgroundColor: isLight ? '#f5f3ef' : '#0f172a',
                gap: 6
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                    API & MySQL Database
                  </Text>
                  <View style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: RADIUS.pill,
                    backgroundColor: diagData?.health?.database === 'connected' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.14)'
                  }}>
                    <Text style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: diagData?.health?.database === 'connected' ? '#10b981' : '#ef4444'
                    }}>
                      {diagLoading ? 'Checking' : (diagData?.health?.database === 'connected' ? 'Connected' : 'Offline')}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 12, color: isLight ? '#57534e' : '#94a3b8' }}>
                  Status: {diagData?.health?.status || '—'}
                </Text>
              </View>

              {/* Gemini OCR Card */}
              <View style={{
                flex: 1,
                padding: 14,
                borderRadius: RADIUS.md,
                borderWidth: 1,
                borderColor: isLight ? '#e5e2dc' : '#334155',
                backgroundColor: isLight ? '#f5f3ef' : '#0f172a',
                gap: 6
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: isLight ? '#252525' : '#f8fafc' }}>
                    Gemini OCR Service
                  </Text>
                  <View style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: RADIUS.pill,
                    backgroundColor: diagData?.gemini && !diagData?.geminiError ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)'
                  }}>
                    <Text style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: diagData?.gemini && !diagData?.geminiError ? '#10b981' : '#d97706'
                    }}>
                      {diagLoading ? 'Checking' : (diagData?.gemini && !diagData?.geminiError ? 'Ready' : 'Unavailable')}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 12, color: isLight ? '#57534e' : '#94a3b8' }}>
                  Server-side receipt extraction with Tesseract browser fallback.
                </Text>
                {diagData?.gemini && !diagData?.geminiError && diagData?.gemini?.data?.model ? (
                  <Text style={{ fontSize: 11, color: isLight ? '#78716c' : '#94a3b8' }}>
                    Active model: {diagData.gemini.data.model}
                  </Text>
                ) : null}
                {diagData?.geminiError && !diagLoading ? (
                  <Text
                    numberOfLines={2}
                    style={{ fontSize: 11, color: isLight ? '#b45309' : '#fbbf24' }}
                  >
                    Reason: {diagData.geminiError}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>

          {/* Branch Coverage Summary */}
          <View style={[styles.accountsListCard, isLight && styles.accountsListCardLight]}>
            <Text style={[styles.cardTitle, isLight && styles.cardTitleLight]}>Branch Staff Coverage</Text>
            <Text style={[styles.cardSubtitle, isLight && styles.cardSubtitleLight]}>
              Distribution of active employee accounts across KM100 establishments.
            </Text>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
              {EMPLOYEE_DEPARTMENTS.map(dept => {
                const visual = getBranchVisual(dept);
                const count = employees.filter(e => {
                  const isAdm = (e.role || '').toLowerCase() === 'admin' || e.isAdmin;
                  if (isAdm) return false;
                  return getBranchVisual(e.department || e.assignedBranch).key === visual.key;
                }).length;

                return (
                  <View
                    key={dept}
                    style={{
                      flex: 1,
                      minWidth: isMobile ? '100%' : 190,
                      padding: 14,
                      borderRadius: RADIUS.md,
                      borderWidth: 1,
                      borderColor: isLight ? '#e5e2dc' : '#334155',
                      backgroundColor: isLight ? '#faf9f6' : '#0f172a',
                      gap: 4
                    }}
                  >
                    <Text style={{
                      fontSize: 12.5,
                      fontWeight: '700',
                      color: isLight ? '#252525' : '#f8fafc'
                    }} numberOfLines={1}>
                      {visual.displayName}
                    </Text>
                    <Text style={{ fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'], color: isLight ? '#252525' : '#f8fafc' }}>
                      {count}
                    </Text>
                    <Text style={{ fontSize: 11, color: isLight ? '#57534e' : '#94a3b8' }}>
                      {count === 1 ? 'assigned staff account' : 'assigned staff accounts'}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}
