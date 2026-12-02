// frontend/screens/MoreMenuScreen.js
// Role-filtered menu ensuring each user role only sees tools and resources matching their responsibilities

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';

export default function MoreMenuScreen({ user, onNavigate, onOpenSettings, onLogout }) {
  const role = user?.role || 'Registrar';
  const isStudent = role === 'Student';
  const isAssessor = role === 'Assessor';
  const isHead = role === 'Head Teacher';
  const isAdmin = role === 'Administrator';
  const isRegistrar = role === 'Registrar';

  // Construct role-specific menu sections
  const getMenuSections = () => {
    // 1. Student / Applicant
    if (isStudent) {
      return [
        {
          title: 'My Application Resources',
          items: [
            {
              key: 'StudentPortal',
              label: 'My Admission Portal',
              icon: 'school-outline',
              desc: 'View application status, offer letter, and receipts',
            },
            {
              key: 'Guidelines',
              label: 'Admission Criteria & Checklist',
              icon: 'book-outline',
              desc: 'Required documents and enrollment guidelines',
              isInfo: true,
              infoTitle: 'Admission Requirements',
              infoMsg:
                'Please ensure you have submitted:\n• Official Birth Certificate\n• Previous School Report / PLE Result Slip\n• 2 Passport-sized photographs\n• Medical immunization card',
            },
            {
              key: 'ContactSupport',
              label: 'Admissions Office Desk',
              icon: 'call-outline',
              desc: 'Contact registrar for queries or assistance',
              isInfo: true,
              infoTitle: 'Admissions Office Contacts',
              infoMsg:
                'MAT Admissions Office\nEmail: admissions@matenga.ac.ug\nPhone: +256 700 123 456\nHours: Mon - Fri, 8:00 AM - 5:00 PM',
            },
          ],
        },
        {
          title: 'System & Connectivity',
          items: [
            {
              key: 'Settings',
              label: 'Server IP Host Config',
              icon: 'wifi-outline',
              desc: 'Configure LAN IP or server address for live synchronization',
              isAction: true,
            },
          ],
        },
      ];
    }

    // 2. Assessor
    if (isAssessor) {
      return [
        {
          title: 'Evaluation & Screening Modules',
          items: [
            {
              key: 'Assessments',
              label: 'Entrance Assessments',
              icon: 'clipboard-outline',
              desc: 'Grade written exams and oral interview scores',
            },
            {
              key: 'Applicants',
              label: 'Candidate Evaluation Queue',
              icon: 'people-outline',
              desc: 'Review shortlisted candidates awaiting scoring',
              params: { filterStatus: 'Shortlisted' },
            },
            {
              key: 'Classes',
              label: 'Class Standards & Criteria',
              icon: 'book-outline',
              desc: 'Class levels, age brackets, and entry benchmarks',
            },
            {
              key: 'Rubrics',
              label: 'Grading Rubric Standards',
              icon: 'document-text-outline',
              desc: 'Guidelines for written test and interview evaluations',
              isInfo: true,
              infoTitle: 'MAT Assessment Standards',
              infoMsg:
                'Evaluation Grading Standards:\n• Written Exam: 60% weightage (English & Mathematics)\n• Oral Interview: 40% weightage (Communication, reasoning)\n• Cut-off: Minimum 65% aggregate for unconditional offer',
            },
          ],
        },
        {
          title: 'System & Connectivity',
          items: [
            {
              key: 'Settings',
              label: 'Server IP Host Config',
              icon: 'wifi-outline',
              desc: 'Configure LAN IP or server address for live synchronization',
              isAction: true,
            },
          ],
        },
      ];
    }

    // 3. Head Teacher
    if (isHead) {
      return [
        {
          title: 'Executive Oversight & Census',
          items: [
            {
              key: 'Admissions',
              label: 'Offers & Allocations',
              icon: 'ribbon-outline',
              desc: 'Review and approve candidate admission offers',
            },
            {
              key: 'Enrollment',
              label: 'Student Enrolment Census',
              icon: 'school-outline',
              desc: 'Official student headcount and class registers',
            },
            {
              key: 'WaitingList',
              label: 'Overflow Waiting List',
              icon: 'time-outline',
              desc: 'Class capacity overflow and queue reallocations',
            },
            {
              key: 'Classes',
              label: 'Class Capacity Fill Rates',
              icon: 'layers-outline',
              desc: 'Monitor seat quotas, stream sizes, and vacancies',
            },
            {
              key: 'Intakes',
              label: 'Admission Intakes',
              icon: 'calendar-outline',
              desc: 'Application cycles and closing deadlines',
            },
            {
              key: 'Payments',
              label: 'Fee Revenue Totals',
              icon: 'wallet-outline',
              desc: 'Executive summary of application and admission fees',
            },
          ],
        },
        {
          title: 'System & Connectivity',
          items: [
            {
              key: 'Settings',
              label: 'Server IP Host Config',
              icon: 'wifi-outline',
              desc: 'Configure LAN IP or server address for live synchronization',
              isAction: true,
            },
          ],
        },
      ];
    }

    // 4. Administrator
    if (isAdmin) {
      return [
        {
          title: 'System Security & Governance',
          items: [
            {
              key: 'Users',
              label: 'Staff User Accounts',
              icon: 'people-outline',
              desc: 'Manage roles, login credentials, and user access',
            },
            {
              key: 'AuditLog',
              label: 'System Audit Trail Logs',
              icon: 'shield-checkmark-outline',
              desc: 'Comprehensive traceability of creates, updates, and deletes',
            },
          ],
        },
        {
          title: 'Academic Structure & Intakes',
          items: [
            {
              key: 'Classes',
              label: 'Classes & Streams Setup',
              icon: 'layers-outline',
              desc: 'Configure class names, teacher assignments, and capacities',
            },
            {
              key: 'Intakes',
              label: 'Admission Intake Windows',
              icon: 'calendar-outline',
              desc: 'Create new intake sessions and vacancy quotas',
            },
            {
              key: 'Applicants',
              label: 'Admissions Database',
              icon: 'document-text-outline',
              desc: 'Direct administrative view of all candidate records',
            },
          ],
        },
        {
          title: 'System & Connectivity',
          items: [
            {
              key: 'Settings',
              label: 'Server IP Host Config',
              icon: 'wifi-outline',
              desc: 'Configure LAN IP or server address for live synchronization',
              isAction: true,
            },
          ],
        },
      ];
    }

    // 5. Registrar (Default admissions operations)
    return [
      {
        title: 'Admissions Pipeline Operations',
        items: [
          {
            key: 'Applicants',
            label: 'Applicant Dossiers',
            icon: 'people-outline',
            desc: 'Register and manage incoming candidate applications',
          },
          {
            key: 'Assessments',
            label: 'Entrance Assessments',
            icon: 'clipboard-outline',
            desc: 'Candidate screening scores and evaluator remarks',
          },
          {
            key: 'Admissions',
            label: 'Admission Offers',
            icon: 'ribbon-outline',
            desc: 'Issue offer letters and track parental responses',
          },
          {
            key: 'Payments',
            label: 'Fees & Counter Receipts',
            icon: 'wallet-outline',
            desc: 'Log application and admission fee payments',
          },
          {
            key: 'Enrollment',
            label: 'Official Student Enrolment',
            icon: 'school-outline',
            desc: 'Assign admission numbers and enroll students',
          },
          {
            key: 'WaitingList',
            label: 'Waiting List Queue',
            icon: 'time-outline',
            desc: 'Manage ordered overflow candidates per class',
          },
        ],
      },
      {
        title: 'Academic Structure',
        items: [
          {
            key: 'Classes',
            label: 'Classes & Capacities',
            icon: 'layers-outline',
            desc: 'Class streams, teachers, and seat counts',
          },
          {
            key: 'Intakes',
            label: 'Admission Intakes',
            icon: 'calendar-outline',
            desc: 'Application cycles and terms',
          },
        ],
      },
      {
        title: 'System & Connectivity',
        items: [
          {
            key: 'Settings',
            label: 'Server IP Host Config',
            icon: 'wifi-outline',
            desc: 'Configure LAN IP or server address for live synchronization',
            isAction: true,
          },
        ],
      },
    ];
  };

  const sections = getMenuSections();

  const handleInfoPress = (item) => {
    if (Platform.OS === 'web') {
      alert(`${item.infoTitle}\n\n${item.infoMsg}`);
    } else {
      Alert.alert(item.infoTitle, item.infoMsg);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* User Profile Card */}
      <View style={[styles.profileCard, SHADOWS.card]}>
        <View style={styles.avatar}>
          <Ionicons
            name={
              isStudent
                ? 'school'
                : isAssessor
                ? 'clipboard'
                : isHead
                ? 'ribbon'
                : isAdmin
                ? 'shield-checkmark'
                : 'person'
            }
            size={24}
            color={COLORS.surface}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.profileName}>{user?.full_name || 'Staff User'}</Text>
          {user?.email ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <Ionicons name="mail-outline" size={12} color={COLORS.primary} />
              <Text style={{ fontSize: 12, color: COLORS.primaryDark, fontWeight: '600' }} numberOfLines={1}>
                {user.email}
              </Text>
            </View>
          ) : null}
          <Text style={styles.profileUsername}>@{user?.username || 'user'}</Text>
        </View>
        <View style={styles.roleChip}>
          <Text style={styles.roleText}>{user?.role || 'Staff'}</Text>
        </View>
      </View>

      {/* Menu Sections */}
      {sections.map((section, idx) => (
        <View key={idx} style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={[styles.card, SHADOWS.card]}>
            {section.items.map((item, itemIdx) => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.menuItem,
                  itemIdx !== section.items.length - 1 && styles.itemBorder,
                ]}
                onPress={() => {
                  if (item.isAction) {
                    onOpenSettings();
                  } else if (item.isInfo) {
                    handleInfoPress(item);
                  } else {
                    onNavigate(item.key, item.params || {});
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon} size={19} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.primaryLight} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Logout Button */}
      <TouchableOpacity style={[styles.logoutButton, SHADOWS.card]} onPress={onLogout} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
        <Text style={styles.logoutText}>Sign Out from MAT AEMS</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  profileUsername: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  roleChip: {
    backgroundColor: COLORS.pinkBadge,
    borderColor: COLORS.border,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.accent,
  },
  sectionBlock: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textHeader,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  itemDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FECDD3',
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
