// frontend/components/BottomNav.js
// Role-specific bottom navigation bar ensuring each role only sees their authorized workflows

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

export default function BottomNav({ activeTab, onSelectTab, userRole }) {
  // Generate distinct, role-tailored navigation items
  const getTabsForRole = () => {
    switch (userRole) {
      case 'Student':
        return [
          { key: 'StudentPortal', label: 'My Portal', icon: 'school-outline', activeIcon: 'school' },
          { key: 'More', label: 'Support', icon: 'help-circle-outline', activeIcon: 'help-circle' },
        ];

      case 'Administrator':
        return [
          { key: 'Dashboard', label: 'System', icon: 'speedometer-outline', activeIcon: 'speedometer' },
          { key: 'Users', label: 'Accounts', icon: 'people-outline', activeIcon: 'people' },
          { key: 'Classes', label: 'Academics', icon: 'layers-outline', activeIcon: 'layers' },
          { key: 'AuditLog', label: 'Audit Trail', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
          { key: 'More', label: 'Menu', icon: 'grid-outline', activeIcon: 'grid' },
        ];

      case 'Assessor':
        return [
          { key: 'Dashboard', label: 'Overview', icon: 'speedometer-outline', activeIcon: 'speedometer' },
          { key: 'Assessments', label: 'Assessments', icon: 'clipboard-outline', activeIcon: 'clipboard' },
          { key: 'Applicants', label: 'Candidates', icon: 'people-outline', activeIcon: 'people' },
          { key: 'Classes', label: 'Criteria', icon: 'book-outline', activeIcon: 'book' },
          { key: 'More', label: 'Menu', icon: 'grid-outline', activeIcon: 'grid' },
        ];

      case 'Head Teacher':
        return [
          { key: 'Dashboard', label: 'Executive', icon: 'bar-chart-outline', activeIcon: 'bar-chart' },
          { key: 'Admissions', label: 'Offers', icon: 'ribbon-outline', activeIcon: 'ribbon' },
          { key: 'Enrollment', label: 'Census', icon: 'school-outline', activeIcon: 'school' },
          { key: 'WaitingList', label: 'Waiting List', icon: 'time-outline', activeIcon: 'time' },
          { key: 'More', label: 'Menu', icon: 'grid-outline', activeIcon: 'grid' },
        ];

      case 'Registrar':
      default:
        return [
          { key: 'Dashboard', label: 'Dashboard', icon: 'speedometer-outline', activeIcon: 'speedometer' },
          { key: 'Applicants', label: 'Applicants', icon: 'people-outline', activeIcon: 'people' },
          { key: 'Admissions', label: 'Offers', icon: 'ribbon-outline', activeIcon: 'ribbon' },
          { key: 'Enrollment', label: 'Enrolled', icon: 'school-outline', activeIcon: 'school' },
          { key: 'More', label: 'Menu', icon: 'grid-outline', activeIcon: 'grid' },
        ];
    }
  };

  const tabs = getTabsForRole();

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => onSelectTab(tab.key)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isActive ? tab.activeIcon : tab.icon}
              size={21}
              color={isActive ? COLORS.primary : COLORS.textMuted}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
    paddingVertical: 6,
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: COLORS.primarySoft,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  activeLabel: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
});
