// frontend/screens/StudentPortalScreen.js
// Dedicated Student & Applicant Portal for MAT AEMS
// Role-specific view: Personal admission status, dossier, assessment marks, offer response, and fee receipts

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function StudentPortalScreen({ user, onLogout }) {
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'dossier' | 'assessments' | 'offer' | 'payments'
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStudentData = async () => {
    // Determine applicant ID from user linked_id, or default to 1 for demo
    const targetId = user?.linked_id || 1;
    const res = await Api.getApplicantDetails(targetId);
    if (res.success && res.data) {
      setApplicant(res.data);
    } else {
      // If specific ID fails, try fetching applicants list to find matching record
      const listRes = await Api.getApplicants();
      if (listRes.success && listRes.data && listRes.data.length > 0) {
        const found = listRes.data.find(a => a.applicant_id === user?.linked_id) || listRes.data[0];
        const detailRes = await Api.getApplicantDetails(found.applicant_id);
        if (detailRes.success && detailRes.data) {
          setApplicant(detailRes.data);
        }
      }
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStudentData();
  };

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleRespondOffer = async (offerId, responseStatus) => {
    setActionLoading(true);
    const res = await Api.updateOfferResponse(offerId, responseStatus, user?.user_id);
    setActionLoading(false);

    if (res.success) {
      notify('Offer Updated', `You have successfully marked your admission offer as: ${responseStatus}.`);
      fetchStudentData();
    } else {
      notify('Error', res.message || 'Failed to update offer response.');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading Your Student Admission File...</Text>
      </View>
    );
  }

  const status = applicant?.status || 'Submitted';
  const assessments = applicant?.assessments || [];
  const offers = applicant?.offers || [];
  const payments = applicant?.payments || [];
  const parents = applicant?.parents || [];
  const documents = applicant?.documents || [];
  const enrollment = applicant?.enrollment;

  // Pipeline milestone progression
  const steps = [
    { label: 'Submitted', icon: 'document-text-outline', done: true },
    { label: 'Shortlisted', icon: 'checkmark-circle-outline', done: ['Shortlisted', 'Assessed', 'Offered', 'Accepted', 'Enrolled'].includes(status) },
    { label: 'Assessed', icon: 'clipboard-outline', done: ['Assessed', 'Offered', 'Accepted', 'Enrolled'].includes(status) || assessments.length > 0 },
    { label: 'Offered', icon: 'ribbon-outline', done: ['Offered', 'Accepted', 'Enrolled'].includes(status) || offers.length > 0 },
    { label: 'Enrolled', icon: 'school-outline', done: status === 'Enrolled' || !!enrollment },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Student Welcome & Profile Card */}
      <View style={[styles.profileCard, SHADOWS.card]}>
        <View style={styles.profileHeader}>
          <View style={styles.studentAvatar}>
            <Ionicons name="school" size={26} color={COLORS.surface} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.studentName}>
              {applicant ? `${applicant.first_name} ${applicant.last_name}` : user?.full_name}
            </Text>
            <View style={styles.appNoRow}>
              <Text style={styles.appNoLabel}>Application No:</Text>
              <Text style={styles.appNoVal}>{applicant?.application_no || 'APP-2026-001'}</Text>
            </View>
            <Text style={styles.classSub}>
              {applicant?.class_name ? `Class Applied: ${applicant.class_name}` : 'Applicant Profile'}
            </Text>
          </View>
          <StatusBadge status={status} />
        </View>

        {/* Official Enrolment Badge if Enrolled */}
        {enrollment && (
          <View style={styles.enrollmentHeroBanner}>
            <View style={styles.admissionNoBadge}>
              <Ionicons name="ribbon" size={16} color={COLORS.surface} />
              <Text style={styles.admissionNoText}>Official Admission No: {enrollment.admission_no}</Text>
            </View>
            <Text style={styles.enrollmentClassText}>
              Enrolled in {enrollment.class_name} · Academic Year 2026/2027
            </Text>
          </View>
        )}

        {/* Progress Stepper Bar */}
        <View style={styles.stepperContainer}>
          <Text style={styles.stepperHeading}>Admission Journey Progress</Text>
          <View style={styles.stepperRow}>
            {steps.map((step, idx) => (
              <React.Fragment key={step.label}>
                <View style={styles.stepItem}>
                  <View style={[styles.stepCircle, step.done ? styles.stepCircleDone : styles.stepCirclePending]}>
                    <Ionicons
                      name={step.icon}
                      size={14}
                      color={step.done ? COLORS.surface : COLORS.textMuted}
                    />
                  </View>
                  <Text style={[styles.stepLabel, step.done && styles.stepLabelDone]}>
                    {step.label}
                  </Text>
                </View>
                {idx !== steps.length - 1 && (
                  <View style={[styles.stepConnector, steps[idx + 1].done ? styles.connectorDone : styles.connectorPending]} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      </View>

      {/* Segmented Navigation Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
          onPress={() => setActiveTab('overview')}
        >
          <Ionicons name="information-circle-outline" size={14} color={activeTab === 'overview' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.tabBtnText, activeTab === 'overview' && styles.tabBtnTextActive]}>Overview</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'dossier' && styles.tabBtnActive]}
          onPress={() => setActiveTab('dossier')}
        >
          <Ionicons name="person-outline" size={14} color={activeTab === 'dossier' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.tabBtnText, activeTab === 'dossier' && styles.tabBtnTextActive]}>Dossier</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'assessments' && styles.tabBtnActive]}
          onPress={() => setActiveTab('assessments')}
        >
          <Ionicons name="clipboard-outline" size={14} color={activeTab === 'assessments' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.tabBtnText, activeTab === 'assessments' && styles.tabBtnTextActive]}>
            Scores ({assessments.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'offer' && styles.tabBtnActive]}
          onPress={() => setActiveTab('offer')}
        >
          <Ionicons name="ribbon-outline" size={14} color={activeTab === 'offer' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.tabBtnText, activeTab === 'offer' && styles.tabBtnTextActive]}>
            Offer ({offers.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'payments' && styles.tabBtnActive]}
          onPress={() => setActiveTab('payments')}
        >
          <Ionicons name="wallet-outline" size={14} color={activeTab === 'payments' ? COLORS.primaryDark : COLORS.textMuted} />
          <Text style={[styles.tabBtnText, activeTab === 'payments' && styles.tabBtnTextActive]}>
            Fees ({payments.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* TAB 1: OVERVIEW & NOTICES */}
      {activeTab === 'overview' && (
        <View style={styles.sectionWrap}>
          {/* Key Dates Card */}
          <View style={[styles.card, SHADOWS.card]}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
              <Text style={styles.cardHeaderTitle}>Key Admission Details</Text>
            </View>
            <View style={styles.infoGrid}>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Application Date</Text>
                <Text style={styles.infoVal}>{applicant?.application_date || '2026-08-15'}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Academic Intake</Text>
                <Text style={styles.infoVal}>{applicant?.intake_name || '2026/2027 Main Intake'}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Class Applied</Text>
                <Text style={styles.infoVal}>{applicant?.class_name || 'Primary 1'}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Academic Term</Text>
                <Text style={styles.infoVal}>{applicant?.term_name || 'Term 1 2026/2027'}</Text>
              </View>
            </View>
          </View>

          {/* School Welcome Notice */}
          <View style={[styles.noticeCard, SHADOWS.card]}>
            <View style={styles.noticeHeader}>
              <Ionicons name="bulb-outline" size={20} color={COLORS.primaryDark} />
              <Text style={styles.noticeTitle}>Applicant Portal Instructions</Text>
            </View>
            <Text style={styles.noticeBody}>
              Welcome to the official MAT AEMS Student Admission Portal. Here you can monitor your entrance assessment scores, view formal offer letters, accept your admission placement, and download fee receipts.
            </Text>
            <View style={styles.contactSupportRow}>
              <Ionicons name="mail-outline" size={14} color={COLORS.primary} />
              <Text style={styles.supportEmail}>Need assistance? registrar@matenga.ac.ug</Text>
            </View>
          </View>
        </View>
      )}

      {/* TAB 2: APPLICANT DOSSIER */}
      {activeTab === 'dossier' && (
        <View style={styles.sectionWrap}>
          <View style={[styles.card, SHADOWS.card]}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="person-circle-outline" size={18} color={COLORS.primary} />
              <Text style={styles.cardHeaderTitle}>Personal Dossier</Text>
            </View>
            <View style={styles.infoGrid}>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoVal}>{applicant?.first_name} {applicant?.last_name}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Gender</Text>
                <Text style={styles.infoVal}>{applicant?.gender}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Date of Birth</Text>
                <Text style={styles.infoVal}>{applicant?.date_of_birth}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Previous School</Text>
                <Text style={styles.infoVal}>{applicant?.previous_school || 'None'}</Text>
              </View>
            </View>
          </View>

          {/* Parent/Guardian Details */}
          <View style={[styles.card, SHADOWS.card, { marginTop: 12 }]}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="people-outline" size={18} color={COLORS.primary} />
              <Text style={styles.cardHeaderTitle}>Parent / Guardian Details</Text>
            </View>
            {parents.length === 0 ? (
              <Text style={styles.emptyNote}>No parent records attached.</Text>
            ) : (
              parents.map((p, idx) => (
                <View key={idx} style={styles.parentRow}>
                  <View style={styles.parentAvatar}>
                    <Ionicons name="person" size={16} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.parentName}>{p.full_name}</Text>
                    <Text style={styles.parentRole}>{p.relationship} · {p.occupation || 'Guardian'}</Text>
                    <Text style={styles.parentPhone}>{p.phone} {p.email ? `· ${p.email}` : ''}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Uploaded Documents */}
          <View style={[styles.card, SHADOWS.card, { marginTop: 12 }]}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="documents-outline" size={18} color={COLORS.primary} />
              <Text style={styles.cardHeaderTitle}>Application Documents</Text>
            </View>
            {documents.length === 0 ? (
              <Text style={styles.emptyNote}>No documents uploaded yet.</Text>
            ) : (
              documents.map((d, idx) => (
                <View key={idx} style={styles.docItem}>
                  <Ionicons name="document-text-outline" size={18} color={COLORS.primary} />
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={styles.docTitle}>{d.document_type}</Text>
                    <Text style={styles.docPath} numberOfLines={1}>{d.file_path}</Text>
                  </View>
                  <View style={[styles.verifiedChip, d.is_verified ? styles.verifiedYes : styles.verifiedNo]}>
                    <Text style={[styles.verifiedText, d.is_verified ? styles.textVerifiedYes : styles.textVerifiedNo]}>
                      {d.is_verified ? 'Verified' : 'Pending Review'}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      )}

      {/* TAB 3: ENTRANCE ASSESSMENTS */}
      {activeTab === 'assessments' && (
        <View style={styles.sectionWrap}>
          {assessments.length === 0 ? (
            <View style={[styles.card, SHADOWS.card, styles.emptyCard]}>
              <Ionicons name="clipboard-outline" size={40} color={COLORS.primaryLight} />
              <Text style={styles.emptyTitle}>No Assessment Results Yet</Text>
              <Text style={styles.emptySub}>Your entrance evaluation will appear here once graded by the academic assessor.</Text>
            </View>
          ) : (
            assessments.map((a, idx) => (
              <View key={idx} style={[styles.card, SHADOWS.card, { marginBottom: 12 }]}>
                <View style={styles.assessHeader}>
                  <View>
                    <Text style={styles.assessType}>{a.assessment_type}</Text>
                    <Text style={styles.assessDate}>Date: {a.assessment_date}</Text>
                  </View>
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreText}>{a.score} / {a.max_score}</Text>
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={styles.assessDetails}>
                  <Text style={styles.assessSubject}>Evaluation Subject: {a.subject_or_area || 'General Readiness'}</Text>
                  <Text style={styles.assessorName}>Assessor: {a.assessor || 'Sarah Kigozi (Assessor)'}</Text>
                  {a.comments ? (
                    <View style={styles.commentsBox}>
                      <Ionicons name="chatbox-ellipses-outline" size={14} color={COLORS.primaryDark} />
                      <Text style={styles.commentsText}>"{a.comments}"</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* TAB 4: ADMISSION OFFER */}
      {activeTab === 'offer' && (
        <View style={styles.sectionWrap}>
          {offers.length === 0 ? (
            <View style={[styles.card, SHADOWS.card, styles.emptyCard]}>
              <Ionicons name="ribbon-outline" size={40} color={COLORS.primaryLight} />
              <Text style={styles.emptyTitle}>No Admission Offer Issued Yet</Text>
              <Text style={styles.emptySub}>Formal offer letters will be posted here once your assessment is verified by the registrar.</Text>
            </View>
          ) : (
            offers.map((o, idx) => (
              <View key={idx} style={[styles.card, SHADOWS.card, { marginBottom: 14 }]}>
                <View style={styles.offerBanner}>
                  <Ionicons name="school" size={24} color={COLORS.surface} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.offerLetterTitle}>Official Letter of Admission Offer</Text>
                    <Text style={styles.offerLetterSub}>Matenga Educational Institutions</Text>
                  </View>
                </View>

                <View style={styles.offerBody}>
                  <Text style={styles.offerGreeting}>Dear {applicant?.first_name} {applicant?.last_name},</Text>
                  <Text style={styles.offerParagraph}>
                    We are pleased to offer you admission into <Text style={{ fontWeight: '800' }}>{o.class_offered_name || 'Primary 1'}</Text> for the Academic Year 2026/2027.
                  </Text>
                  <View style={styles.offerMetaGrid}>
                    <View style={styles.offerMetaCol}>
                      <Text style={styles.offerMetaLabel}>Offer Date</Text>
                      <Text style={styles.offerMetaVal}>{o.offer_date}</Text>
                    </View>
                    <View style={styles.offerMetaCol}>
                      <Text style={styles.offerMetaLabel}>Response Deadline</Text>
                      <Text style={styles.offerMetaVal}>{o.response_deadline}</Text>
                    </View>
                    <View style={styles.offerMetaCol}>
                      <Text style={styles.offerMetaLabel}>Offer Status</Text>
                      <Text style={[styles.offerMetaVal, { color: o.response === 'Accepted' ? COLORS.success : COLORS.primary }]}>
                        {o.response}
                      </Text>
                    </View>
                  </View>

                  {/* Accept / Decline actions if Pending */}
                  {o.response === 'Pending' && (
                    <View style={styles.offerActionsRow}>
                      <TouchableOpacity
                        style={[styles.acceptBtn, actionLoading && { opacity: 0.6 }]}
                        onPress={() => handleRespondOffer(o.offer_id, 'Accepted')}
                        disabled={actionLoading}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkmark-circle" size={16} color={COLORS.surface} />
                        <Text style={styles.acceptBtnText}>Accept Admission Offer</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.declineBtn, actionLoading && { opacity: 0.6 }]}
                        onPress={() => handleRespondOffer(o.offer_id, 'Declined')}
                        disabled={actionLoading}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close-circle" size={16} color={COLORS.danger} />
                        <Text style={styles.declineBtnText}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {o.response === 'Accepted' && (
                    <View style={styles.acceptedConfirmationBox}>
                      <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                      <Text style={styles.acceptedConfirmationText}>
                        You have accepted this admission offer. Your file has progressed to official enrollment.
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* TAB 5: FEE PAYMENTS & RECEIPTS */}
      {activeTab === 'payments' && (
        <View style={styles.sectionWrap}>
          {payments.length === 0 ? (
            <View style={[styles.card, SHADOWS.card, styles.emptyCard]}>
              <Ionicons name="wallet-outline" size={40} color={COLORS.primaryLight} />
              <Text style={styles.emptyTitle}>No Recorded Payments</Text>
              <Text style={styles.emptySub}>Fee payments made through the accounts office or mobile money will appear here.</Text>
            </View>
          ) : (
            payments.map((p, idx) => (
              <View key={idx} style={[styles.card, SHADOWS.card, { marginBottom: 10 }]}>
                <View style={styles.payHeader}>
                  <View style={styles.payIconBox}>
                    <Ionicons name="receipt-outline" size={18} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.payType}>{p.payment_type}</Text>
                    <Text style={styles.payReceipt}>Receipt No: {p.receipt_no}</Text>
                  </View>
                  <View style={styles.payAmountBox}>
                    <Text style={styles.payAmount}>UGX {Number(p.amount).toLocaleString()}</Text>
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={styles.payFooterRow}>
                  <Text style={styles.payDate}>Date: {p.payment_date}</Text>
                  <View style={styles.payMethodChip}>
                    <Ionicons name="card-outline" size={12} color={COLORS.primaryDark} />
                    <Text style={styles.payMethodText}>{p.method}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* Sign Out Button */}
      {onLogout && (
        <TouchableOpacity style={[styles.logoutBtn, SHADOWS.card]} onPress={onLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={16} color={COLORS.danger} />
          <Text style={styles.logoutBtnText}>Sign Out from Student Portal</Text>
        </TouchableOpacity>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 14,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  studentAvatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  appNoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  appNoLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  appNoVal: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  classSub: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  enrollmentHeroBanner: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 14,
    padding: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  admissionNoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  admissionNoText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '800',
  },
  enrollmentClassText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    fontWeight: '600',
    marginTop: 4,
  },
  stepperContainer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  stepperHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    width: 56,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepCircleDone: {
    backgroundColor: COLORS.primary,
  },
  stepCirclePending: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  stepLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  stepLabelDone: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  stepConnector: {
    flex: 1,
    height: 2,
    marginBottom: 14,
  },
  connectorDone: {
    backgroundColor: COLORS.primary,
  },
  connectorPending: {
    backgroundColor: COLORS.surfaceBorder,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
    gap: 4,
  },
  tabBtnActive: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  tabBtnText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabBtnTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  sectionWrap: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  cardHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textHeader,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoCol: {
    width: '47%',
  },
  infoLabel: {
    fontSize: 10.5,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 2,
  },
  noticeCard: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginTop: 12,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  noticeBody: {
    fontSize: 11.5,
    color: COLORS.textDark,
    lineHeight: 17,
  },
  contactSupportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.primaryBorder,
  },
  supportEmail: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  parentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  parentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  parentName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  parentRole: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  parentPhone: {
    fontSize: 11,
    color: COLORS.primaryDark,
    fontWeight: '600',
    marginTop: 2,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  docTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  docPath: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  verifiedChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  verifiedYes: {
    backgroundColor: COLORS.successBg,
  },
  verifiedNo: {
    backgroundColor: COLORS.warningBg,
  },
  verifiedText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  textVerifiedYes: {
    color: COLORS.success,
  },
  textVerifiedNo: {
    color: COLORS.warning,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 8,
  },
  emptySub: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  emptyNote: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  assessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assessType: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  assessDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  scoreBadge: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  scoreText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.primaryDark,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
    marginVertical: 10,
  },
  assessDetails: {
    gap: 4,
  },
  assessSubject: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  assessorName: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  commentsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 8,
    padding: 8,
    marginTop: 6,
    gap: 6,
  },
  commentsText: {
    fontSize: 11,
    color: COLORS.textDark,
    fontStyle: 'italic',
    flex: 1,
  },
  offerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 14,
    margin: -16,
    marginBottom: 14,
  },
  offerLetterTitle: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '800',
  },
  offerLetterSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10.5,
  },
  offerBody: {
    gap: 8,
  },
  offerGreeting: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  offerParagraph: {
    fontSize: 12,
    color: COLORS.textDark,
    lineHeight: 18,
  },
  offerMetaGrid: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    justifyContent: 'space-between',
  },
  offerMetaCol: {
    flex: 1,
  },
  offerMetaLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  offerMetaVal: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 2,
  },
  offerActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  acceptBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  acceptBtnText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '800',
  },
  declineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  declineBtnText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  acceptedConfirmationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
  },
  acceptedConfirmationText: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '700',
    flex: 1,
  },
  payHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  payIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  payType: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  payReceipt: {
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  payAmountBox: {
    alignItems: 'flex-end',
  },
  payAmount: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.success,
  },
  payFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  payDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  payMethodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  payMethodText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  logoutBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.danger,
  },
});
