// frontend/components/Header.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';

export default function Header({ user, onLogout, onOpenSettings, currentTerm }) {
  const handleLogoutPress = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        onLogout();
      }
    } else {
      Alert.alert(
        'Confirm Logout',
        'Are you sure you want to log out of AEMS?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Log Out', style: 'destructive', onPress: onLogout },
        ]
      );
    }
  };

  return (
    <View style={[styles.container, SHADOWS.card]}>
      <View style={styles.topRow}>
        <View style={styles.brandContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="school" size={20} color={COLORS.surface} />
          </View>
          <View>
            <Text style={styles.brandTitle}>MAT AEMS</Text>
            <Text style={styles.brandSub}>
              {currentTerm ? `${currentTerm.academic_year} · ${currentTerm.term_name}` : 'Admission System'}
            </Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          {onOpenSettings && (
            <TouchableOpacity style={styles.iconButton} onPress={onOpenSettings} title="Server Settings">
              <Ionicons name="wifi" size={19} color={COLORS.primary} />
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.iconButton, styles.logoutBtn]} onPress={handleLogoutPress} title="Log Out">
            <Ionicons name="log-out-outline" size={19} color={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>
      </View>

      {user && (
        <View style={styles.userBar}>
          <View style={styles.userInfo}>
            <Ionicons name="person-circle-outline" size={18} color={COLORS.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.userName} numberOfLines={1}>{user.full_name || user.username}</Text>
              {user.email ? (
                <Text style={styles.userEmailText} numberOfLines={1}>{user.email}</Text>
              ) : null}
            </View>
          </View>
          <View style={styles.rolePill}>
            <Text style={styles.roleText}>{user.role}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingTop: Platform.OS === 'ios' ? 44 : 14,
    paddingBottom: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textHeader,
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutBtn: {
    backgroundColor: '#FFE4E6',
  },
  userBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  userName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  userEmailText: {
    fontSize: 10.5,
    fontWeight: '500',
    color: COLORS.primaryDark,
  },
  rolePill: {
    backgroundColor: COLORS.pinkBadge,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.accent,
  },
});
