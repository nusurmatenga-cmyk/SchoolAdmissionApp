// frontend/screens/LoginScreen.js
// School Admission and Enrollment Management System (AEMS)
// Professional, high-credibility Authentication Portal with Email Support

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';

export default function LoginScreen({ onLoginSuccess, onOpenSettings }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [identifier, setIdentifier] = useState(''); // email or username
  const [email, setEmail] = useState(''); // explicit email for registration
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Registrar');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Quick accounts pre-configured with official email addresses for testing
  const STAFF_DEMOS = [
    { label: 'System Admin', email: 'admin@matenga.ac.ug', role: 'Administrator', pass: 'admin123', icon: 'shield-checkmark-outline' },
    { label: 'Registrar', email: 'registrar@matenga.ac.ug', role: 'Registrar', pass: 'admin123', icon: 'create-outline' },
    { label: 'Head Teacher', email: 'headteacher@matenga.ac.ug', role: 'Head Teacher', pass: 'admin123', icon: 'ribbon-outline' },
    { label: 'Assessor', email: 'assessor@matenga.ac.ug', role: 'Assessor', pass: 'admin123', icon: 'clipboard-outline' },
    { label: 'Student / Candidate', email: 'student@matenga.ac.ug', role: 'Student', pass: 'admin123', icon: 'school-outline' },
  ];

  const fillStaffAccount = (demo) => {
    setIdentifier(demo.email);
    setPassword(demo.pass);
    setMessage(null);
  };

  const validateEmail = (val) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(val).toLowerCase());
  };

  const handleSubmit = async () => {
    setMessage(null);

    // -------------------------------------------------------------
    // SIGN IN
    // -------------------------------------------------------------
    if (mode === 'login') {
      const cleanIdent = identifier.trim();
      const cleanPass = password.trim();

      if (!cleanIdent || !cleanPass) {
        setMessage('Please enter your email address (or username) and password.');
        setIsSuccess(false);
        return;
      }

      setLoading(true);
      const res = await Api.login(cleanIdent, cleanPass);
      setLoading(false);

      if (res.success && res.data) {
        onLoginSuccess(res.data);
      } else {
        setMessage(res.message || 'Login failed. Please verify your credentials.');
        setIsSuccess(false);
      }
    }
    // -------------------------------------------------------------
    // STAFF REGISTRATION
    // -------------------------------------------------------------
    else if (mode === 'register') {
      const cleanName = fullName.trim();
      const cleanEmail = email.trim();
      const cleanUser = username.trim();
      const cleanPass = password.trim();

      if (!cleanName || !cleanEmail || !cleanUser || !cleanPass) {
        setMessage('All fields are required: Full Name, Official Email, Username, and Password.');
        setIsSuccess(false);
        return;
      }

      if (!validateEmail(cleanEmail)) {
        setMessage('Please enter a valid official email address (e.g. name@matenga.ac.ug).');
        setIsSuccess(false);
        return;
      }

      if (cleanPass.length < 6) {
        setMessage('Password must contain at least 6 characters.');
        setIsSuccess(false);
        return;
      }

      setLoading(true);
      const res = await Api.register({
        full_name: cleanName,
        email: cleanEmail,
        username: cleanUser,
        password: cleanPass,
        role: role,
      });
      setLoading(false);

      if (res.success) {
        setMessage(res.message || 'Staff account created successfully! You can now log in.');
        setIsSuccess(true);
        // Transition back to login with newly created email pre-filled
        setIdentifier(cleanEmail);
        setPassword('');
        setEmail('');
        setFullName('');
        setUsername('');
        setMode('login');
      } else {
        setMessage(res.message || 'Registration failed.');
        setIsSuccess(false);
      }
    }
    // -------------------------------------------------------------
    // PASSWORD RECOVERY
    // -------------------------------------------------------------
    else if (mode === 'forgot') {
      const cleanIdent = identifier.trim();
      const cleanNewPass = newPassword.trim();

      if (!cleanIdent || !cleanNewPass) {
        setMessage('Please enter your registered email address (or username) and new password.');
        setIsSuccess(false);
        return;
      }

      if (cleanNewPass.length < 6) {
        setMessage('New password must contain at least 6 characters.');
        setIsSuccess(false);
        return;
      }

      setLoading(true);
      const res = await Api.forgotPassword(cleanIdent, cleanNewPass);
      setLoading(false);

      if (res.success) {
        setMessage('Password reset successfully! Please sign in with your new credentials.');
        setIsSuccess(true);
        setMode('login');
        setPassword('');
        setNewPassword('');
      } else {
        setMessage(res.message || 'Password reset failed. Verify your email or username.');
        setIsSuccess(false);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardContainer}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Banner */}
        <View style={styles.brandCard}>
          <View style={styles.logoBadge}>
            <View style={styles.logoInnerCircle}>
              <Ionicons name="school" size={38} color={COLORS.surface} />
            </View>
          </View>
          <Text style={styles.appTitle}>MAT AEMS</Text>
          <Text style={styles.appTagline}>School Admission & Enrollment Management System</Text>

          <View style={styles.badgeRow}>
            <View style={styles.yearPill}>
              <Ionicons name="calendar-outline" size={12} color={COLORS.primaryDark} />
              <Text style={styles.yearPillText}>Academic Session 2026 / 2027</Text>
            </View>
            <View style={styles.securePill}>
              <Ionicons name="shield-checkmark" size={12} color={COLORS.success} />
              <Text style={styles.securePillText}>Verified Portal</Text>
            </View>
          </View>
        </View>

        {/* Auth Main Card */}
        <View style={[styles.card, SHADOWS.card]}>
          {/* Segmented Mode Selector Tabs */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tabItem, mode === 'login' && styles.activeTabItem]}
              onPress={() => { setMode('login'); setMessage(null); }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="log-in-outline"
                size={15}
                color={mode === 'login' ? COLORS.primaryDark : COLORS.textMuted}
              />
              <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabItem, mode === 'register' && styles.activeTabItem]}
              onPress={() => { setMode('register'); setMessage(null); }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="person-add-outline"
                size={15}
                color={mode === 'register' ? COLORS.primaryDark : COLORS.textMuted}
              />
              <Text style={[styles.tabText, mode === 'register' && styles.activeTabText]}>Register</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabItem, mode === 'forgot' && styles.activeTabItem]}
              onPress={() => { setMode('forgot'); setMessage(null); }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="key-outline"
                size={15}
                color={mode === 'forgot' ? COLORS.primaryDark : COLORS.textMuted}
              />
              <Text style={[styles.tabText, mode === 'forgot' && styles.activeTabText]}>Recovery</Text>
            </TouchableOpacity>
          </View>

          {/* Alert Message Banner */}
          {message && (
            <View style={[styles.alertBox, isSuccess ? styles.alertSuccess : styles.alertError]}>
              <Ionicons
                name={isSuccess ? 'checkmark-circle' : 'alert-circle'}
                size={18}
                color={isSuccess ? COLORS.success : COLORS.danger}
              />
              <Text style={[styles.alertText, { color: isSuccess ? COLORS.success : COLORS.danger }]}>
                {message}
              </Text>
            </View>
          )}

          {/* Form Fields: REGISTRATION */}
          {mode === 'register' && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Dr. Jane Mukasa"
                    value={fullName}
                    onChangeText={setFullName}
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.inputLabel}>Official Email Address</Text>
                  <Text style={styles.requiredBadge}>Required for Credibility</Text>
                </View>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. j.mukasa@matenga.ac.ug"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <Text style={styles.fieldHint}>Used for official staff communication and verification.</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>System Username</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="at-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. jmukasa"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Type / Role</Text>
                <View style={styles.rolePickerRow}>
                  {['Student', 'Registrar', 'Assessor', 'Head Teacher', 'Administrator'].map((r) => (
                    <TouchableOpacity
                      key={r}
                      style={[styles.roleChip, role === r && styles.roleChipActive]}
                      onPress={() => setRole(r)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.roleChipText, role === r && styles.roleChipTextActive]}>
                        {r}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    placeholderTextColor={COLORS.textMuted}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* Form Fields: SIGN IN */}
          {mode === 'login' && (
            <>
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.inputLabel}>Official Email or Username</Text>
                  <View style={styles.pillLabel}>
                    <Ionicons name="shield-outline" size={11} color={COLORS.primaryDark} />
                    <Text style={styles.pillLabelText}>Credential</Text>
                  </View>
                </View>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. admin@matenga.ac.ug or admin"
                    value={identifier}
                    onChangeText={setIdentifier}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <TouchableOpacity onPress={() => { setMode('forgot'); setMessage(null); }}>
                    <Text style={styles.forgotLink}>Forgot?</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter account password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    placeholderTextColor={COLORS.textMuted}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* Form Fields: RECOVERY */}
          {mode === 'forgot' && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Registered Email or Username</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. admin@matenga.ac.ug"
                    value={identifier}
                    onChangeText={setIdentifier}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <Text style={styles.fieldHint}>Enter your registered staff email address or username.</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="key-outline" size={18} color={COLORS.primary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showPassword}
                    placeholderTextColor={COLORS.textMuted}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.textLight} size="small" />
            ) : (
              <View style={styles.submitRow}>
                <Text style={styles.submitText}>
                  {mode === 'login'
                    ? 'Sign In to Admission Portal'
                    : mode === 'register'
                      ? 'Create Staff Account'
                      : 'Reset Password'}
                </Text>
                <Ionicons name="arrow-forward" size={18} color={COLORS.textLight} />
              </View>
            )}
          </TouchableOpacity>

          {/* Quick Role Demo Login (One-tap role evaluation) */}
          {mode === 'login' && (
            <View style={styles.demoSection}>
              <View style={styles.demoHeaderRow}>
                <Ionicons name="finger-print-outline" size={14} color={COLORS.accent} />
                <Text style={styles.demoHeading}>Quick Role Demo Login:</Text>
              </View>
              <View style={styles.demoGrid}>
                {STAFF_DEMOS.map((demo) => (
                  <TouchableOpacity
                    key={demo.role}
                    style={styles.demoCard}
                    onPress={() => fillStaffAccount(demo)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.demoIconCircle}>
                      <Ionicons name={demo.icon} size={15} color={COLORS.primary} />
                    </View>
                    <View style={styles.demoTextCol}>
                      <Text style={styles.demoRole}>{demo.label}</Text>
                      <Text style={styles.demoEmail} numberOfLines={1}>{demo.email}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Server Settings Link */}
          {onOpenSettings && (
            <TouchableOpacity style={styles.settingsLink} onPress={onOpenSettings} activeOpacity={0.7}>
              <Ionicons name="wifi-outline" size={14} color={COLORS.primaryDark} />
              <Text style={styles.settingsLinkText}>Server Connection Settings</Text>
            </TouchableOpacity>
          )}
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
    paddingBottom: 35,
  },
  brandCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBadge: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 2,
    borderColor: COLORS.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    ...SHADOWS.float,
  },
  logoInnerCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 23,
    fontWeight: '900',
    color: COLORS.textHeader,
    letterSpacing: -0.4,
  },
  appTagline: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
    textAlign: 'center',
    fontWeight: '500',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  yearPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 16,
  },
  yearPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  securePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 16,
  },
  securePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 11,
  },
  activeTabItem: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  activeTabText: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  alertError: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
  },
  alertSuccess: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    borderWidth: 1,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 17,
  },
  inputGroup: {
    marginBottom: 13,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  pillLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillLabelText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  requiredBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  forgotLink: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 13,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 9,
  },
  textInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 13.5,
    color: COLORS.textDark,
  },
  eyeBtn: {
    padding: 6,
  },
  fieldHint: {
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  rolePickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  roleChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  roleChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  roleChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
    ...SHADOWS.card,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitText: {
    color: COLORS.textLight,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  demoSection: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  demoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 8,
  },
  demoHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  demoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48.5%',
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 11,
    padding: 7,
    gap: 6,
  },
  demoIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoTextCol: {
    flex: 1,
  },
  demoRole: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  demoEmail: {
    fontSize: 9.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  settingsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 16,
    paddingTop: 6,
  },
  settingsLinkText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  footerNote: {
    alignItems: 'center',
    marginTop: 20,
    gap: 4,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  securityText: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    textAlign: 'center',
  },
  copyrightText: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
});
