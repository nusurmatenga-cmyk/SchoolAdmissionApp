// frontend/screens/DashboardScreen.js
// Role-tailored admissions dashboard ensuring each role only sees workflows relevant to their responsibilities

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

export default function DashboardScreen({ user, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const role = user?.role || 'Registrar';
  const isAssessor = role === 'Assessor';
  const isHead = role === 'Head Teacher';
  const isAdmin = role === 'Administrator';
  const isRegistrar = role === 'Registrar';

  const fetchDashboard = async () => {
    const res = await Api.getDashboard();
    if (res.success && res.data) {
      setData(res.data);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading Dashboard Statistics...</Text>
      </View>
    );
  }

  const stats = data?.statistics || {};
  const currentTerm = data?.current_term;
  const activeIntake = data?.active_intake;
  const recentApplicants = data?.recent_applicants || [];
  const shortlistedQueue = data?.shortlisted_queue || [];
  const classCapacities = data?.class_capacities || [];
  const recentActivity = data?.recent_activity || [];

  // Get Role Title Banner
  const getBannerSub = () => {
    if (isAssessor) return 'Entrance Assessments & Candidate Evaluation Desk';
    if (isHead) return 'Executive Admissions Governance & Student Census';
    if (isAdmin) return 'System Administration, Staff & Academic Setup';
    return 'Admissions Operations & Enrollment Pipeline';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
    >
      {/* Banner / Current Term & Role Card */}
      <View style={[styles.intakeBanner, SHADOWS.card]}>
        <View style={styles.bannerRow}>
          <View style={styles.bannerIconBox}>
            <Ionicons
              name={
                isAssessor
                  ? 'clipboard'
                  : isHead
                  ? 'bar-chart'
                  : isAdmin
                  ? 'shield-checkmark'
                  : 'calendar'
              }
              size={24}
              color={COLORS.surface}
            />
          </View>
          <View style={styles.bannerInfo}>
            <Text style={styles.bannerTitle}>
              {activeIntake ? activeIntake.intake_name : 'Academic Year 2026'}
            </Text>
            <Text style={styles.bannerSub}>{getBannerSub()}</Text>
            <Text style={styles.bannerTerm}>
              {currentTerm ? `${currentTerm.academic_year} · ${currentTerm.term_name}` : 'Term Active'}
              {activeIntake ? ` · Closing: ${activeIntake.closing_date}` : ''}
            </Text>
          </View>
          {activeIntake && (
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>{activeIntake.status}</Text>
            </View>
          )}
        </View>
      </View>

      {/* =========================================================================
          ROLE-SPECIFIC QUICK ACTIONS
         ========================================================================= */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isAssessor
            ? 'Assessor Evaluation Tasks'
            : isHead
            ? 'Executive Actions'
            : isAdmin
            ? 'Administrative Controls'
            : 'Admissions Pipeline Actions'}
        </Text>
      </View>

      {/* 1. Assessor Actions */}
      {isAssessor && (
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Assessments')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="create-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionBtnText}>Grade Candidate</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Applicants', { filterStatus: 'Shortlisted' })}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF4FF' }]}>
              <Ionicons name="people-outline" size={20} color="#9333EA" />
            </View>
            <Text style={styles.actionBtnText}>Shortlisted Queue</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Classes')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="book-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.actionBtnText}>Criteria & Classes</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 2. Head Teacher Actions */}
      {isHead && (
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Admissions')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF4FF' }]}>
              <Ionicons name="ribbon-outline" size={20} color="#9333EA" />
            </View>
            <Text style={styles.actionBtnText}>Review Offers</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Enrollment')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="school-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.actionBtnText}>Class Census</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('WaitingList')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FFFBEB' }]}>
              <Ionicons name="time-outline" size={20} color="#D97706" />
            </View>
            <Text style={styles.actionBtnText}>Waiting List</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Payments')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="wallet-outline" size={20} color="#059669" />
            </View>
            <Text style={styles.actionBtnText}>Revenue Overview</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 3. Administrator Actions */}
      {isAdmin && (
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Users')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="person-circle-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionBtnText}>Staff Accounts</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Classes')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="layers-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.actionBtnText}>Classes & Streams</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Intakes')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF4FF' }]}>
              <Ionicons name="calendar-outline" size={20} color="#9333EA" />
            </View>
            <Text style={styles.actionBtnText}>Intake Windows</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('AuditLog')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#059669" />
            </View>
            <Text style={styles.actionBtnText}>Audit Trail</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 4. Registrar Actions */}
      {isRegistrar && (
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Applicants', { openAdd: true })}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="person-add-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.actionBtnText}>New Applicant</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Admissions')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FDF4FF' }]}>
              <Ionicons name="ribbon-outline" size={20} color="#9333EA" />
            </View>
            <Text style={styles.actionBtnText}>Make Offer</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Payments')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="cash-outline" size={20} color="#059669" />
            </View>
            <Text style={styles.actionBtnText}>Record Payment</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => onNavigate('Enrollment')}>
            <View style={[styles.actionIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="school-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.actionBtnText}>Enroll Student</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* =========================================================================
          ROLE-SPECIFIC STATISTICAL METRICS
         ========================================================================= */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isAssessor
            ? 'Evaluation Metrics'
            : isHead
            ? 'Executive Performance Metrics'
            : isAdmin
            ? 'System & Operational Metrics'
            : 'Admissions Pipeline Statistics'}
        </Text>
        <Text style={styles.sectionSub}>Live Statistics</Text>
      </View>

      <View style={styles.statsGrid}>
        {/* Assessor Metrics (Assessment focus, no financial/cashier) */}
        {isAssessor && (
          <>
            <StatCard
              title="Candidates To Assess"
              value={stats.shortlisted_applicants}
              icon="star-outline"
              color="#9333EA"
              subtext="Shortlisted & waiting"
              onPress={() => onNavigate('Applicants', { filterStatus: 'Shortlisted' })}
            />
            <StatCard
              title="Tests Recorded"
              value={stats.total_assessments || stats.assessed_applicants}
              icon="clipboard-outline"
              color="#D97706"
              subtext="Scores on record"
              onPress={() => onNavigate('Assessments')}
            />
            <StatCard
              title="Candidates Assessed"
              value={stats.assessed_applicants}
              icon="checkmark-circle-outline"
              color="#059669"
              subtext="Ready for offer"
              onPress={() => onNavigate('Applicants', { filterStatus: 'Assessed' })}
            />
            <StatCard
              title="Total Applicants"
              value={stats.total_applicants}
              icon="people-outline"
              color={COLORS.primary}
              subtext="Overall candidate pool"
              onPress={() => onNavigate('Applicants')}
            />
          </>
        )}

        {/* Head Teacher Metrics (Governance, Census, Offers, Capacity, Revenue) */}
        {isHead && (
          <>
            <StatCard
              title="Total Applicants"
              value={stats.total_applicants}
              icon="people-outline"
              color={COLORS.primary}
              subtext="Application pipeline"
              onPress={() => onNavigate('Applicants')}
            />
            <StatCard
              title="Offers Issued"
              value={stats.offered_places}
              icon="ribbon-outline"
              color="#9333EA"
              subtext="Admission offers"
              onPress={() => onNavigate('Admissions')}
            />
            <StatCard
              title="Offers Accepted"
              value={stats.accepted_applicants}
              icon="checkmark-done-circle-outline"
              color="#059669"
              subtext="Confirmed by parents"
              onPress={() => onNavigate('Admissions', { filterResponse: 'Accepted' })}
            />
            <StatCard
              title="Enrolled Census"
              value={stats.enrolled_students}
              icon="school-outline"
              color="#15803D"
              subtext="Official students"
              onPress={() => onNavigate('Enrollment')}
            />
            <StatCard
              title="Waiting List"
              value={stats.waiting_list_applicants}
              icon="time-outline"
              color="#B45309"
              subtext="Overflow applicants"
              onPress={() => onNavigate('WaitingList')}
            />
            <StatCard
              title="Vacancies Fill"
              value={`${stats.filled_vacancies || 0}/${stats.total_capacity_vacancies || 0}`}
              icon="layers-outline"
              color={COLORS.primaryDark}
              subtext={`${stats.available_vacancies || 0} seats left`}
              onPress={() => onNavigate('Classes')}
            />
            <StatCard
              title="Fee Revenue"
              value={`UGX ${Number(stats.total_payments_amount || 0).toLocaleString()}`}
              icon="wallet-outline"
              color="#059669"
              subtext={`${stats.total_payments_count || 0} receipts logged`}
              onPress={() => onNavigate('Payments')}
            />
          </>
        )}

        {/* Administrator Metrics (System users, logs, classes, totals) */}
        {isAdmin && (
          <>
            <StatCard
              title="Staff Accounts"
              value={stats.total_staff || 0}
              icon="people-outline"
              color={COLORS.primary}
              subtext="Authorized staff"
              onPress={() => onNavigate('Users')}
            />
            <StatCard
              title="Audit Events"
              value={recentActivity.length}
              icon="shield-checkmark-outline"
              color="#059669"
              subtext="Recent logged events"
              onPress={() => onNavigate('AuditLog')}
            />
            <StatCard
              title="Total Applicants"
              value={stats.total_applicants}
              icon="document-text-outline"
              color="#2563EB"
              subtext="In admissions DB"
              onPress={() => onNavigate('Applicants')}
            />
            <StatCard
              title="Enrolled Students"
              value={stats.enrolled_students}
              icon="school-outline"
              color="#15803D"
              subtext="Official matriculation"
              onPress={() => onNavigate('Enrollment')}
            />
            <StatCard
              title="Capacity Status"
              value={`${stats.filled_vacancies || 0}/${stats.total_capacity_vacancies || 0}`}
              icon="layers-outline"
              color={COLORS.primaryDark}
              subtext={`${stats.available_vacancies || 0} open vacancies`}
              onPress={() => onNavigate('Classes')}
            />
            <StatCard
              title="Fee Ledger Total"
              value={`UGX ${Number(stats.total_payments_amount || 0).toLocaleString()}`}
              icon="wallet-outline"
              color="#059669"
              subtext={`${stats.total_payments_count || 0} payment entries`}
              onPress={() => onNavigate('Payments')}
            />
          </>
        )}

        {/* Registrar Metrics (Full 8 core admissions pipeline specifications) */}
        {isRegistrar && (
          <>
            <StatCard
              title="Total Applicants"
              value={stats.total_applicants}
              icon="people-outline"
              color={COLORS.primary}
              subtext="All submissions"
              onPress={() => onNavigate('Applicants')}
            />
            <StatCard
              title="Submitted"
              value={stats.submitted_applications}
              icon="document-text-outline"
              color="#2563EB"
              subtext="Awaiting review"
              onPress={() => onNavigate('Applicants', { filterStatus: 'Submitted' })}
            />
            <StatCard
              title="Shortlisted"
              value={stats.shortlisted_applicants}
              icon="star-outline"
              color="#9333EA"
              subtext="Ready for assessment"
              onPress={() => onNavigate('Applicants', { filterStatus: 'Shortlisted' })}
            />
            <StatCard
              title="Assessed"
              value={stats.assessed_applicants}
              icon="clipboard-outline"
              color="#D97706"
              subtext="Tests completed"
              onPress={() => onNavigate('Assessments')}
            />
            <StatCard
              title="Offered Places"
              value={stats.offered_places}
              icon="mail-unread-outline"
              color="#BE185D"
              subtext="Admission offers sent"
              onPress={() => onNavigate('Admissions')}
            />
            <StatCard
              title="Accepted"
              value={stats.accepted_applicants}
              icon="checkmark-done-circle-outline"
              color="#059669"
              subtext="Offers accepted"
              onPress={() => onNavigate('Admissions', { filterResponse: 'Accepted' })}
            />
            <StatCard
              title="Enrolled Students"
              value={stats.enrolled_students}
              icon="school-outline"
              color="#15803D"
              subtext="Official students"
              onPress={() => onNavigate('Enrollment')}
            />
            <StatCard
              title="Waiting List"
              value={stats.waiting_list_applicants}
              icon="time-outline"
              color="#B45309"
              subtext="Queued applicants"
              onPress={() => onNavigate('WaitingList')}
            />
            <StatCard
              title="Available Vacancies"
              value={stats.available_vacancies}
              icon="layers-outline"
              color={COLORS.primaryDark}
              subtext={`${stats.filled_vacancies || 0}/${stats.total_capacity_vacancies || 0} filled`}
              onPress={() => onNavigate('Classes')}
            />
            <StatCard
              title="Revenue Collected"
              value={`UGX ${Number(stats.total_payments_amount || 0).toLocaleString()}`}
              icon="wallet-outline"
              color="#059669"
              subtext={`${stats.total_payments_count || 0} receipts logged`}
              onPress={() => onNavigate('Payments')}
            />
          </>
        )}
      </View>

      {/* =========================================================================
          ROLE-SPECIFIC CONTENT SECTIONS
         ========================================================================= */}

      {/* 1. ASSESSOR SECTION: Candidates Waiting for Evaluation */}
      {isAssessor && (
        <>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Candidates Awaiting Assessment</Text>
              <Text style={styles.sectionSub}>Shortlisted applicants ready for entrance grading</Text>
            </View>
            <TouchableOpacity onPress={() => onNavigate('Applicants', { filterStatus: 'Shortlisted' })}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.recentCard, SHADOWS.card]}>
            {shortlistedQueue.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={36} color={COLORS.success} />
                <Text style={styles.emptyStateTitle}>All Caught Up!</Text>
                <Text style={styles.emptyStateText}>No candidates currently pending entrance assessment.</Text>
              </View>
            ) : (
              shortlistedQueue.map((cand, idx) => (
                <View
                  key={cand.applicant_id || idx}
                  style={[styles.applicantRow, idx !== shortlistedQueue.length - 1 && styles.rowBorder]}
                >
                  <View style={[styles.applicantAvatar, { backgroundColor: '#FDF4FF' }]}>
                    <Ionicons name="create-outline" size={16} color="#9333EA" />
                  </View>
                  <View style={styles.applicantInfo}>
                    <Text style={styles.applicantName}>
                      {cand.first_name} {cand.last_name}
                    </Text>
                    <Text style={styles.applicantDetails}>
                      {cand.application_no} · {cand.class_name} ({cand.school_level})
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.actionPillBtn}
                    onPress={() => onNavigate('ApplicantDetails', { applicantId: cand.applicant_id })}
                  >
                    <Ionicons name="clipboard" size={13} color={COLORS.surface} />
                    <Text style={styles.actionPillBtnText}>Score Now</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        </>
      )}

      {/* 2. HEAD TEACHER SECTION: Class Capacity & Enrollment Census */}
      {isHead && (
        <>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Class Enrollment Census</Text>
              <Text style={styles.sectionSub}>Real-time class fill rates and capacity utilization</Text>
            </View>
            <TouchableOpacity onPress={() => onNavigate('Classes')}>
              <Text style={styles.viewAllText}>View Classes</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.recentCard, SHADOWS.card]}>
            {classCapacities.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="layers-outline" size={32} color={COLORS.textMuted} />
                <Text style={styles.emptyStateText}>No class census data available.</Text>
              </View>
            ) : (
              classCapacities.map((cls, idx) => {
                const enrolled = Number(cls.enrolled_count || 0);
                const cap = Number(cls.capacity || 1);
                const pct = Math.min(100, Math.round((enrolled / cap) * 100));
                const isFull = enrolled >= cap;

                return (
                  <View
                    key={cls.class_id || idx}
                    style={[styles.censusRow, idx !== classCapacities.length - 1 && styles.rowBorder]}
                  >
                    <View style={styles.censusTopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.censusClassName}>{cls.class_name}</Text>
                        <Text style={styles.censusLevel}>{cls.school_level}</Text>
                      </View>
                      <View style={styles.censusNumbers}>
                        <Text style={[styles.censusNumbersText, isFull && { color: COLORS.danger }]}>
                          {enrolled} / {cap} Enrolled
                        </Text>
                        <Text style={styles.censusPct}>{pct}%</Text>
                      </View>
                    </View>
                    <View style={styles.progressBarTrack}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${pct}%`,
                            backgroundColor: isFull ? COLORS.danger : pct > 75 ? '#D97706' : COLORS.primary,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </>
      )}

      {/* 3. ADMINISTRATOR SECTION: Security & Audit Trail Feed */}
      {isAdmin && (
        <>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>System Audit Trail</Text>
              <Text style={styles.sectionSub}>Recent administrative security and audit logs</Text>
            </View>
            <TouchableOpacity onPress={() => onNavigate('AuditLog')}>
              <Text style={styles.viewAllText}>Full Audit Log</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.recentCard, SHADOWS.card]}>
            {recentActivity.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="shield-outline" size={32} color={COLORS.textMuted} />
                <Text style={styles.emptyStateText}>No recent audit records found.</Text>
              </View>
            ) : (
              recentActivity.map((log, idx) => (
                <View
                  key={idx}
                  style={[styles.auditRow, idx !== recentActivity.length - 1 && styles.rowBorder]}
                >
                  <View style={styles.auditIconBox}>
                    <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.auditActionRow}>
                      <Text style={styles.auditActionText}>{log.action}</Text>
                      <Text style={styles.auditTableText}>[{log.table_affected}]</Text>
                    </View>
                    <Text style={styles.auditDetails} numberOfLines={1}>
                      {log.details || 'System event recorded'}
                    </Text>
                    <Text style={styles.auditMeta}>
                      By {log.full_name || 'System'} · {log.action_time}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </>
      )}

      {/* 4. RECENT APPLICANTS (For Registrar, Head Teacher, Administrator) */}
      {!isAssessor && (
        <>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Recent Applicants</Text>
              <Text style={styles.sectionSub}>Latest admission submissions</Text>
            </View>
            <TouchableOpacity onPress={() => onNavigate('Applicants')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.recentCard, SHADOWS.card]}>
            {recentApplicants.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-outline" size={32} color={COLORS.textMuted} />
                <Text style={styles.emptyStateText}>No applicants recorded yet</Text>
              </View>
            ) : (
              recentApplicants.map((app, idx) => (
                <TouchableOpacity
                  key={app.applicant_id || idx}
                  style={[styles.applicantRow, idx !== recentApplicants.length - 1 && styles.rowBorder]}
                  onPress={() => onNavigate('ApplicantDetails', { applicantId: app.applicant_id })}
                  activeOpacity={0.7}
                >
                  <View style={styles.applicantAvatar}>
                    <Ionicons name="person" size={16} color={COLORS.primary} />
                  </View>
                  <View style={styles.applicantInfo}>
                    <Text style={styles.applicantName}>
                      {app.first_name} {app.last_name}
                    </Text>
                    <Text style={styles.applicantDetails}>
                      {app.application_no} · {app.class_name}
                    </Text>
                  </View>
                  <StatusBadge status={app.status} size="small" />
                </TouchableOpacity>
              ))
            )}
          </View>
        </>
      )}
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
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  intakeBanner: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginBottom: 16,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bannerInfo: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textHeader,
  },
  bannerSub: {
    fontSize: 12,
    color: COLORS.primaryDark,
    marginTop: 1,
    fontWeight: '700',
  },
  bannerTerm: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  activeTag: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  activeTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.success,
  },
  sectionHeader: {
    marginBottom: 8,
    marginTop: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  sectionSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionBtn: {
    backgroundColor: COLORS.surface,
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  actionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  recentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  applicantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  applicantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  applicantDetails: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  actionPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  actionPillBtnText: {
    color: COLORS.surface,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyState: {
    padding: 30,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 8,
  },
  emptyStateText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  // Census Row Styles
  censusRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  censusTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  censusClassName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  censusLevel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  censusNumbers: {
    alignItems: 'flex-end',
  },
  censusNumbersText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  censusPct: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F3F4F6',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  // Audit Row Styles
  auditRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  auditIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  auditActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  auditActionText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  auditTableText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  auditDetails: {
    fontSize: 11,
    color: COLORS.textDark,
    marginTop: 2,
  },
  auditMeta: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
