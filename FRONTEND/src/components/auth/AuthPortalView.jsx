import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import {
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { BRANDS, DEFAULT_BRAND } from '../../constants/branding';
import BrandLogo from '../brand/BrandLogo';
import { ELEVATION, RADIUS, SURFACES } from '../../styles/themeStyles';

export default function AuthPortalView({
  authPortal,
  switchAuthPortal,
  authMode,
  setAuthMode,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authConfirmPassword,
  setAuthConfirmPassword,
  authFullName,
  setAuthFullName,
  authAdminEmail,
  setAuthAdminEmail,
  authAdminPassword,
  setAuthAdminPassword,
  showPassword,
  setShowPassword,
  authLoading,
  authError,
  setAuthError,
  handleAuthSubmit,
  isLight,
  notification,
  styles,
  isMobile
}) {
  const isEmployeePortal = authPortal === 'employee';
  const isRegister = !isEmployeePortal && authMode === 'register';
  const passwordsEntered = authPassword.length > 0 && authConfirmPassword.length > 0;
  const passwordsMatch = passwordsEntered && authPassword === authConfirmPassword;

  const headingText = isRegister
    ? 'Create administrator account'
    : isEmployeePortal
      ? 'Branch staff sign in'
      : 'Sign in to your account';

  const subtitleText = isRegister
    ? 'Authorized administrators can provision a new admin account.'
    : isEmployeePortal
      ? 'Sign in to access your assigned branch records.'
      : 'Access records, analytics, and staff across all companies.';

  const inputBoxStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: isLight ? SURFACES.borderStrong : '#334155',
    backgroundColor: isLight ? '#ffffff' : '#0f172a',
    paddingHorizontal: 12,
    minHeight: 42
  };

  const labelStyle = {
    fontSize: 12,
    fontWeight: '600',
    color: isLight ? SURFACES.textPrimary : '#e2e8f0'
  };

  const textInputStyle = {
    flex: 1,
    fontSize: 13.5,
    color: isLight ? SURFACES.textPrimary : '#f8fafc',
    paddingVertical: 9,
    outlineStyle: 'none'
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: isLight ? SURFACES.canvas : '#0b1120' }}
      contentContainerStyle={[
        styles.authContainer,
        isMobile && { padding: 14 },
        { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 32 }
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {notification && (
        <View style={[styles.toast, notification.type === 'error' ? styles.toastError : styles.toastSuccess]}>
          {notification.type === 'error' ? <AlertTriangle size={18} color="#fff" /> : <CheckCircle2 size={18} color="#fff" />}
          <Text style={styles.toastText}>{notification.text}</Text>
        </View>
      )}

      <View
        accessibilityRole="main"
        style={{
          width: '100%',
          maxWidth: isRegister && !isMobile ? 520 : 420,
          backgroundColor: isLight ? SURFACES.card : '#111827',
          borderRadius: RADIUS.lg,
          borderWidth: 1,
          borderColor: isLight ? SURFACES.border : '#1f2937',
          padding: isMobile ? 22 : 30,
          boxShadow: isLight ? ELEVATION.lg : ELEVATION.modal,
          gap: isRegister ? 16 : 20
        }}
      >
        {/* Top Wordmark + Heading */}
        <View style={{ gap: 6, alignItems: 'center' }}>
          <Text style={{ fontSize: 13, fontWeight: '800', letterSpacing: 2.2, marginBottom: 4 }}>
            <Text style={{ color: isLight ? SURFACES.textPrimary : '#f8fafc' }}>VERITY</Text>
            <Text style={{ color: DEFAULT_BRAND.palette.primary }}>.</Text>
          </Text>

          <Text
            style={{
              fontSize: 21,
              fontWeight: '800',
              letterSpacing: -0.4,
              color: isLight ? SURFACES.textPrimary : '#f8fafc',
              textAlign: 'center'
            }}
            accessibilityRole="header"
            aria-level="1"
          >
            {headingText}
          </Text>

          <Text style={{
            fontSize: 13,
            lineHeight: 18,
            color: isLight ? SURFACES.textMuted : '#94a3b8',
            textAlign: 'center'
          }}>
            {subtitleText}
          </Text>
        </View>

        {/* Segmented Role Switcher (Sign In only — Staff accounts are admin-provisioned) */}
        {!isRegister && (
          <View style={{
            flexDirection: 'row',
            backgroundColor: isLight ? SURFACES.subtle : '#1e293b',
            borderRadius: RADIUS.md,
            padding: 4,
            borderWidth: 1,
            borderColor: isLight ? SURFACES.border : '#334155',
            gap: 4
          }}>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: RADIUS.sm,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: !isEmployeePortal ? (isLight ? SURFACES.card : '#0f172a') : 'transparent',
                borderWidth: !isEmployeePortal ? 1 : 0,
                borderColor: isLight ? SURFACES.border : '#334155',
                boxShadow: !isEmployeePortal && isLight ? ELEVATION.sm : 'none'
              }}
              onPress={() => switchAuthPortal('admin')}
              accessibilityRole="tab"
              accessibilityLabel="Administrator Sign In"
              accessibilityState={{ selected: !isEmployeePortal }}
            >
              <Text style={{
                fontSize: 12.5,
                fontWeight: !isEmployeePortal ? '700' : '600',
                color: !isEmployeePortal ? (isLight ? SURFACES.textPrimary : '#f8fafc') : (isLight ? SURFACES.textMuted : '#94a3b8')
              }}>
                Administrator
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: RADIUS.sm,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isEmployeePortal ? (isLight ? SURFACES.card : '#0f172a') : 'transparent',
                borderWidth: isEmployeePortal ? 1 : 0,
                borderColor: isLight ? SURFACES.border : '#334155',
                boxShadow: isEmployeePortal && isLight ? ELEVATION.sm : 'none'
              }}
              onPress={() => switchAuthPortal('employee')}
              accessibilityRole="tab"
              accessibilityLabel="Branch Staff Sign In"
              accessibilityState={{ selected: isEmployeePortal }}
            >
              <Text style={{
                fontSize: 12.5,
                fontWeight: isEmployeePortal ? '700' : '600',
                color: isEmployeePortal ? (isLight ? SURFACES.textPrimary : '#f8fafc') : (isLight ? SURFACES.textMuted : '#94a3b8')
              }}>
                Branch Staff
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Error Alert */}
        {authError ? (
          <View style={[styles.authErrorBox, { marginBottom: 0 }]}>
            <AlertTriangle size={15} color="#ef4444" />
            <Text style={styles.authErrorText}>{authError}</Text>
          </View>
        ) : null}

        {/* Form */}
        <View style={{ gap: 14 }}>
          {isRegister && (
            <View style={{ gap: 6 }}>
              <Text style={labelStyle}>Full name</Text>
              <View style={inputBoxStyle}>
                <TextInput
                  style={textInputStyle}
                  placeholder="Maria Santos"
                  placeholderTextColor={isLight ? '#9ca3af' : '#64748b'}
                  value={authFullName}
                  onChangeText={setAuthFullName}
                  accessibilityLabel="Admin Full Name"
                  autoComplete="name"
                  autoCorrect={false}
                  spellCheck={false}
                />
              </View>
            </View>
          )}

          <View style={{ gap: 6 }}>
            <Text style={labelStyle}>Email address</Text>
            <View style={inputBoxStyle}>
              <TextInput
                style={textInputStyle}
                placeholder={isEmployeePortal ? 'staff@company.com' : 'admin@company.com'}
                placeholderTextColor={isLight ? '#9ca3af' : '#64748b'}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                spellCheck={false}
                value={authEmail}
                onChangeText={setAuthEmail}
                onSubmitEditing={handleAuthSubmit}
                returnKeyType="next"
                accessibilityLabel={isEmployeePortal ? 'Employee Email Address' : 'Administrator Email Address'}
              />
            </View>
          </View>

          <View style={{
            flexDirection: isRegister && !isMobile ? 'row' : 'column',
            gap: isRegister ? 12 : 14
          }}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={labelStyle}>Password</Text>
              <View style={inputBoxStyle}>
                <TextInput
                  style={[textInputStyle, { paddingRight: 36 }]}
                  placeholder={isRegister ? 'Min. 6 characters' : 'Enter your password'}
                  placeholderTextColor={isLight ? '#9ca3af' : '#64748b'}
                  secureTextEntry={!showPassword}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  autoCapitalize="none"
                  autoCorrect={false}
                  spellCheck={false}
                  value={authPassword}
                  onChangeText={setAuthPassword}
                  onSubmitEditing={isRegister ? undefined : handleAuthSubmit}
                  returnKeyType={isRegister ? 'next' : 'go'}
                  accessibilityLabel="Account Password"
                />
                <TouchableOpacity
                  style={{ position: 'absolute', right: 8, minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' }}
                  onPress={() => setShowPassword(p => !p)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {showPassword ? <EyeOff size={16} color={SURFACES.textMuted} /> : <Eye size={16} color={SURFACES.textMuted} />}
                </TouchableOpacity>
              </View>
            </View>

            {isRegister && (
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={labelStyle}>Confirm password</Text>
                <View style={inputBoxStyle}>
                  <TextInput
                    style={textInputStyle}
                    placeholder="Re-enter password"
                    placeholderTextColor={isLight ? '#9ca3af' : '#64748b'}
                    secureTextEntry={!showPassword}
                    autoComplete="new-password"
                    autoCapitalize="none"
                    autoCorrect={false}
                    spellCheck={false}
                    value={authConfirmPassword}
                    onChangeText={setAuthConfirmPassword}
                    accessibilityLabel="Confirm Password"
                  />
                </View>
              </View>
            )}
          </View>

          {isRegister && (passwordsEntered || (authPassword.length > 0 && authPassword.length < 6)) && (
            <Text style={{
              fontSize: 11.5,
              fontWeight: '600',
              marginTop: -6,
              color: (authPassword.length < 6 || !passwordsMatch) ? SURFACES.danger : SURFACES.success
            }}>
              {authPassword.length < 6
                ? 'Password must be at least 6 characters'
                : passwordsMatch
                  ? 'Passwords match'
                  : 'Passwords do not match'}
            </Text>
          )}

          {isRegister && (
            <View style={{
              gap: 10,
              padding: 12,
              backgroundColor: isLight ? SURFACES.subtle : '#0f172a',
              borderRadius: RADIUS.sm,
              borderWidth: 1,
              borderColor: isLight ? SURFACES.border : '#1e293b'
            }}>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 11.5, fontWeight: '700', color: isLight ? SURFACES.textPrimary : '#e2e8f0' }}>
                  Existing Administrator Authorization
                </Text>
                <Text style={{ fontSize: 11.5, color: isLight ? SURFACES.textMuted : '#94a3b8' }}>
                  Enter an active administrator account to approve this registration.
                </Text>
              </View>

              <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 10 }}>
                <View style={{ flex: 1, gap: 5 }}>
                  <Text style={[labelStyle, { fontSize: 11.5 }]}>Admin email</Text>
                  <View style={[inputBoxStyle, { minHeight: 38 }]}>
                    <TextInput
                      style={[textInputStyle, { fontSize: 13, paddingVertical: 7 }]}
                      placeholder="admin@company.com"
                      placeholderTextColor={isLight ? '#9ca3af' : '#64748b'}
                      value={authAdminEmail}
                      onChangeText={setAuthAdminEmail}
                      autoCapitalize="none"
                      autoComplete="off"
                    />
                  </View>
                </View>

                <View style={{ flex: 1, gap: 5 }}>
                  <Text style={[labelStyle, { fontSize: 11.5 }]}>Admin password</Text>
                  <View style={[inputBoxStyle, { minHeight: 38 }]}>
                    <TextInput
                      style={[textInputStyle, { fontSize: 13, paddingVertical: 7 }]}
                      placeholder="Enter admin password"
                      placeholderTextColor={isLight ? '#9ca3af' : '#64748b'}
                      secureTextEntry={!showPassword}
                      value={authAdminPassword}
                      onChangeText={setAuthAdminPassword}
                      onSubmitEditing={handleAuthSubmit}
                      returnKeyType="go"
                      autoCapitalize="none"
                      autoComplete="off"
                    />
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Primary Submit CTA */}
          <TouchableOpacity
            style={{
              height: 44,
              borderRadius: RADIUS.sm,
              backgroundColor: isLight ? SURFACES.textPrimary : DEFAULT_BRAND.palette.primary,
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 4,
              opacity: authLoading ? 0.7 : 1,
              cursor: 'pointer'
            }}
            onPress={handleAuthSubmit}
            disabled={authLoading}
            accessibilityRole="button"
            accessibilityLabel={
              isEmployeePortal
                ? 'Sign in to Branch Staff Portal'
                : isRegister
                  ? 'Create Administrator Account'
                  : 'Sign in as Administrator'
            }
          >
            {authLoading ? (
              <ActivityIndicator size="small" color={isLight ? '#ffffff' : DEFAULT_BRAND.palette.onPrimary} />
            ) : (
              <Text style={{
                fontSize: 13.5,
                fontWeight: '700',
                color: isLight ? '#ffffff' : DEFAULT_BRAND.palette.onPrimary
              }}>
                {isEmployeePortal
                  ? 'Sign In'
                  : isRegister
                    ? 'Create Admin Account'
                    : 'Sign In'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Footer Toggle + Company Logos */}
          <View style={{ alignItems: 'center', marginTop: 2, gap: 16 }}>
            {!isEmployeePortal ? (
              <TouchableOpacity
                onPress={() => {
                  setAuthMode(isRegister ? 'login' : 'register');
                  if (setAuthError) setAuthError('');
                }}
                accessibilityRole="button"
                accessibilityLabel={isRegister ? 'Switch to Admin Sign In' : 'Create a new Administrator account'}
                style={{ paddingVertical: 4 }}
              >
                <Text style={{ fontSize: 12.5, color: isLight ? SURFACES.textMuted : '#94a3b8' }}>
                  {isRegister ? 'Already have an account? ' : 'Need a new admin account? '}
                  <Text style={{ fontWeight: '700', color: isLight ? SURFACES.textPrimary : '#f8fafc', textDecorationLine: 'underline' }}>
                    {isRegister ? 'Sign in' : 'Create admin'}
                  </Text>
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ fontSize: 11.5, color: isLight ? SURFACES.textMuted : '#94a3b8', textAlign: 'center' }}>
                Staff accounts are provisioned by your system administrator.
              </Text>
            )}

            <View style={{
              width: '100%',
              paddingTop: 16,
              borderTopWidth: 1,
              borderTopColor: isLight ? SURFACES.border : '#334155',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              flexWrap: 'wrap'
            }}>
              <BrandLogo brand={BRANDS.petc} height={32} />
              <BrandLogo brand={BRANDS.knoahMari} height={22} />
              <BrandLogo brand={BRANDS.redGoose} height={22} />
              <BrandLogo brand={BRANDS.stc} height={32} />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
