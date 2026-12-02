// frontend/screens/ApplicantDetailsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function ApplicantDetailsScreen({ applicantId, user, onBack, onRefreshList }) {
  const role = user?.role || 'Registrar';
  const isAssessor = role === 'Assessor';
  const isHead = role === 'Head Teacher';
  const isAdmin = role === 'Administrator';
  const isRegistrar = role === 'Registrar';

  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(isAssessor ? 'assessments' : 'overview'); // 'overview' | 'documents' | 'assessments' | 'offers' | 'payments'

  // Action Modals
  const [statusModal, setStatusModal] = useState(false);
  const [docModal, setDocModal] = useState(false);
  const [assessModal, setAssessModal] = useState(false);
  const [offerModal, setOfferModal] = useState(false);
  const [payModal, setPayModal] = useState(false);
  const [enrollModal, setEnrollModal] = useState(false);
  const [waitModal, setWaitModal] = useState(false);

  // Form states
  const [newStatus, setNewStatus] = useState('');
  const [docType, setDocType] = useState('Birth Certificate');
  const [docPath, setDocPath] = useState('');
  const [docVerified, setDocVerified] = useState(true);

  // Assessment form
  const [assessType, setAssessType] = useState('Written Test');
  const [assessSubject, setAssessSubject] = useState('English & Math');
  const [assessScore, setAssessScore] = useState('');
  const [assessMaxScore, setAssessMaxScore] = useState('100');
  const [assessorName, setAssessorName] = useState(user?.full_name || 'Assessor');
  const [assessComments, setAssessComments] = useState('');

  // Offer form
  const [classesList, setClassesList] = useState([]);
  const [offeredClassId, setOfferedClassId] = useState('');
  const [offerDeadline, setOfferDeadline] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );

  // Payment form
  const [payType, setPayType] = useState('Admission Fee');
  const [payAmount, setPayAmount] = useState('150000');
  const [payMethod, setPayMethod] = useState('Cash');
  const [receiptNo, setReceiptNo] = useState('');

  // Action loading/error
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  const fetchDetails = async () => {
    setLoading(true);
    const res = await Api.getApplicantDetails(applicantId);
    if (res.success && res.data) {
      setApplicant(res.data);
      setNewStatus(res.data.status);
      setOfferedClassId(String(res.data.class_applied_id));
    }
    setLoading(false);
  };

  const loadClasses = async () => {
    const res = await Api.getClasses();
    if (res.success && res.data) {
      setClassesList(res.data);
    }
  };

  useEffect(() => {
    fetchDetails();
    loadClasses();
  }, [applicantId]);

  const notifyUser = (title, message) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Change Applicant Status
  const handleUpdateStatus = async (statusToSet) => {
    setActionLoading(true);
    const res = await Api.updateApplicant(applicantId, { status: statusToSet }, user?.user_id);
    setActionLoading(false);
    setStatusModal(false);
    if (res.success) {
      notifyUser('Status Updated', `Applicant status changed to ${statusToSet}`);
      fetchDetails();
      if (onRefreshList) onRefreshList();
    } else {
      notifyUser('Error', res.message || 'Failed to update status.');
    }
  };

  // Add Document
  const handleAddDocument = async () => {
    setActionLoading(true);
    const res = await Api.createDocument(
      {
        applicant_id: applicantId,
        document_type: docType,
        file_path: docPath || `uploads/${docType.toLowerCase().replace(/\s+/g, '_')}_${applicantId}.pdf`,
        is_verified: docVerified ? 1 : 0,
      },
      user?.user_id
    );
    setActionLoading(false);
    if (res.success) {
      setDocModal(false);
      setDocPath('');
      notifyUser('Success', 'Document record added.');
      fetchDetails();
    } else {
      setActionError(res.message);
    }
  };

  // Add Assessment
  const handleAddAssessment = async () => {
    if (!assessScore) {
      setActionError('Score is required.');
      return;
    }
    setActionLoading(true);
    const res = await Api.createAssessment(
      {
        applicant_id: applicantId,
        assessment_type: assessType,
        subject_or_area: assessSubject,
        score: parseFloat(assessScore),
        max_score: parseFloat(assessMaxScore) || 100,
        assessor: assessorName,
        comments: assessComments,
      },
      user?.user_id
    );
    setActionLoading(false);
    if (res.success) {
      setAssessModal(false);
      setAssessScore('');
      setAssessComments('');
      notifyUser('Success', 'Assessment recorded successfully.');
      fetchDetails();
    } else {
      setActionError(res.message);
    }
  };

  // Add Offer
  const handleCreateOffer = async () => {
    if (!offeredClassId) {
      setActionError('Please select a class to offer.');
      return;
    }
    setActionLoading(true);
    const res = await Api.createOffer(
      {
        applicant_id: applicantId,
        class_offered_id: Number(offeredClassId),
        response_deadline: offerDeadline,
      },
      user?.user_id
    );
    setActionLoading(false);
    if (res.success) {
      setOfferModal(false);
      notifyUser('Success', 'Admission offer issued successfully!');
      fetchDetails();
    } else {
      setActionError(res.message);
    }
  };

  // Update Offer Response (Accept / Decline)
  const handleOfferResponse = async (offerId, responseVal) => {
    setActionLoading(true);
    const res = await Api.updateOfferResponse(offerId, responseVal, user?.user_id);
    setActionLoading(false);
    if (res.success) {
      notifyUser('Success', `Offer marked as ${responseVal}. Vacancy places updated.`);
      fetchDetails();
    } else {
      notifyUser('Error', res.message || 'Failed to update offer response.');
    }
  };

  // Add Payment
  const handleAddPayment = async () => {
    if (!payAmount || parseFloat(payAmount) <= 0) {
      setActionError('Please enter a valid amount.');
      return;
    }
    setActionLoading(true);
    const res = await Api.createPayment(
      {
        applicant_id: applicantId,
        payment_type: payType,
        amount: parseFloat(payAmount),
        method: payMethod,
        receipt_no: receiptNo.trim() || undefined,
      },
      user?.user_id
    );
    setActionLoading(false);
    if (res.success) {
      setPayModal(false);
      setReceiptNo('');
      notifyUser('Success', `Payment logged with Receipt: ${res.data?.receipt_no}`);
      fetchDetails();
    } else {
      setActionError(res.message);
    }
  };

  // Enroll Student (Enforcing business rules)
  const handleEnrollStudent = async () => {
    setActionLoading(true);
    const res = await Api.enrollStudent(
      {
        applicant_id: applicantId,
        class_id: applicant.class_applied_id,
      },
      user?.user_id
    );
    setActionLoading(false);
    if (res.success) {
      setEnrollModal(false);
      notifyUser('Congratulations!', `Student enrolled with Admission Number: ${res.data?.admission_no}`);
      fetchDetails();
    } else {
      setActionError(res.message);
    }
  };

  // Add to Waiting List
  const handleAddToWaitingList = async () => {
    setActionLoading(true);
    const res = await Api.addToWaitingList(
      {
        applicant_id: applicantId,
        class_id: applicant.class_applied_id,
      },
      user?.user_id
    );
    setActionLoading(false);
    if (res.success) {
      setWaitModal(false);
      notifyUser('Success', `Applicant placed on waiting list at position #${res.data?.position}`);
      fetchDetails();
    } else {
      setActionError(res.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading Applicant File...</Text>
      </View>
    );
  }

  if (!applicant) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Applicant record not found.</Text>
        <TouchableOpacity style={styles.backBtnSimple} onPress={onBack}>
          <Text style={styles.backBtnText}>Return to List</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const parents = applicant.parents || [];
  const documents = applicant.documents || [];
  const assessments = applicant.assessments || [];
  const offers = applicant.offers || [];
  const payments = applicant.payments || [];
  const enrollment = applicant.enrollment;
  const waitingList = applicant.waiting_list;

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={20} color={COLORS.primaryDark} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Applicant Profile</Text>
        {!isAssessor && (
          <TouchableOpacity style={styles.topBarAction} onPress={() => setStatusModal(true)}>
            <Ionicons name="ellipsis-vertical" size={20} color={COLORS.primaryDark} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={[styles.profileCard, SHADOWS.card]}>
          <View style={styles.profileHeaderRow}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={28} color={COLORS.primary} />
            </View>
            <View style={styles.profileMeta}>
              <Text style={styles.profileName}>
                {applicant.first_name} {applicant.last_name}
              </Text>
              <Text style={styles.profileAppNo}>{applicant.application_no}</Text>
            </View>
            <StatusBadge status={applicant.status} />
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaCell}>
              <Text style={styles.metaLabel}>Applied Class</Text>
              <Text style={styles.metaVal}>{applicant.class_name}</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={styles.metaLabel}>Intake</Text>
              <Text style={styles.metaVal}>{applicant.intake_name}</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={styles.metaLabel}>Date of Birth</Text>
              <Text style={styles.metaVal}>{applicant.date_of_birth} ({applicant.gender})</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={styles.metaLabel}>Previous School</Text>
              <Text style={styles.metaVal}>{applicant.previous_school || 'None'}</Text>
            </View>
          </View>

          {/* Quick Action Pills (Gated strictly by real-world user role) */}
          <View style={styles.quickActionsBar}>
            {(isAssessor || isRegistrar || isAdmin) && (
              <TouchableOpacity
                style={styles.pillAction}
                onPress={() => { setActionError(null); setAssessModal(true); }}
              >
                <Ionicons name="clipboard-outline" size={14} color={COLORS.primary} />
                <Text style={styles.pillActionText}>Assess</Text>
              </TouchableOpacity>
            )}

            {(isRegistrar || isHead || isAdmin) && (
              <TouchableOpacity
                style={styles.pillAction}
                onPress={() => { setActionError(null); setOfferModal(true); }}
              >
                <Ionicons name="ribbon-outline" size={14} color="#9333EA" />
                <Text style={[styles.pillActionText, { color: '#9333EA' }]}>Offer</Text>
              </TouchableOpacity>
            )}

            {(isRegistrar || isAdmin) && (
              <TouchableOpacity
                style={styles.pillAction}
                onPress={() => { setActionError(null); setPayModal(true); }}
              >
                <Ionicons name="cash-outline" size={14} color="#059669" />
                <Text style={[styles.pillActionText, { color: '#059669' }]}>Payment</Text>
              </TouchableOpacity>
            )}

            {(isRegistrar || isHead || isAdmin) && !applicant.enrollment && (
              <TouchableOpacity
                style={styles.pillAction}
                onPress={() => { setActionError(null); setEnrollModal(true); }}
              >
                <Ionicons name="school-outline" size={14} color="#2563EB" />
                <Text style={[styles.pillActionText, { color: '#2563EB' }]}>Enroll</Text>
              </TouchableOpacity>
            )}

            {(isHead || isRegistrar || isAdmin) && !applicant.waiting_list && !applicant.enrollment && (
              <TouchableOpacity
                style={styles.pillAction}
                onPress={() => { setActionError(null); setWaitModal(true); }}
              >
                <Ionicons name="time-outline" size={14} color="#D97706" />
                <Text style={[styles.pillActionText, { color: '#D97706' }]}>Waitlist</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Enrollment / Waiting List Notice Banners */}
        {enrollment && (
          <View style={styles.enrolledBanner}>
            <Ionicons name="school" size={20} color={COLORS.success} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.enrolledBannerTitle}>Officially Enrolled Student</Text>
              <Text style={styles.enrolledBannerSub}>
                Admission No: {enrollment.admission_no} · Class: {enrollment.class_name} · Enrolled on: {enrollment.enrolment_date}
              </Text>
            </View>
          </View>
        )}

        {waitingList && (
          <View style={styles.waitingBanner}>
            <Ionicons name="time" size={20} color={COLORS.warning} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.waitingBannerTitle}>On Waiting List - Position #{waitingList.position}</Text>
              <Text style={styles.waitingBannerSub}>Date Added: {waitingList.date_added}</Text>
            </View>
          </View>
        )}

        {/* Tab Selector (Assessor only sees academic tabs: parents, docs, assessments) */}
        <View style={styles.tabSelector}>
          {[
            { key: 'overview', label: 'Parents', icon: 'people-outline' },
            { key: 'documents', label: `Docs (${documents.length})`, icon: 'document-text-outline' },
            { key: 'assessments', label: `Tests (${assessments.length})`, icon: 'clipboard-outline' },
            ...(!isAssessor ? [
              { key: 'offers', label: `Offers (${offers.length})`, icon: 'ribbon-outline' },
              { key: 'payments', label: `Paid (${payments.length})`, icon: 'wallet-outline' },
            ] : []),
          ].map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabButton, activeTab === t.key && styles.tabButtonActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Ionicons
                name={t.icon}
                size={14}
                color={activeTab === t.key ? COLORS.surface : COLORS.textDark}
              />
              <Text style={[styles.tabButtonText, activeTab === t.key && styles.tabButtonTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab 1: Parents / Guardians */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            <View style={styles.contentHeaderRow}>
              <Text style={styles.tabSectionTitle}>Parent / Guardian Details</Text>
            </View>

            {parents.length === 0 ? (
              <Text style={styles.emptyText}>No parents recorded for this applicant.</Text>
            ) : (
              parents.map((p) => (
                <View key={p.parent_id} style={[styles.itemCard, SHADOWS.card]}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{p.full_name}</Text>
                    <View style={styles.relationChip}>
                      <Text style={styles.relationChipText}>{p.relationship}</Text>
                    </View>
                  </View>
                  <View style={styles.itemRow}>
                    <Ionicons name="call-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>{p.phone}</Text>
                  </View>
                  {p.email && (
                    <View style={styles.itemRow}>
                      <Ionicons name="mail-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.itemText}>{p.email}</Text>
                    </View>
                  )}
                  {p.occupation && (
                    <View style={styles.itemRow}>
                      <Ionicons name="briefcase-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.itemText}>{p.occupation}</Text>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* Tab 2: Documents */}
        {activeTab === 'documents' && (
          <View style={styles.tabContent}>
            <View style={styles.contentHeaderRow}>
              <Text style={styles.tabSectionTitle}>Application Documents</Text>
              <TouchableOpacity
                style={styles.tabAddBtn}
                onPress={() => { setActionError(null); setDocModal(true); }}
              >
                <Ionicons name="add-circle" size={16} color={COLORS.surface} />
                <Text style={styles.tabAddBtnText}>Add Document</Text>
              </TouchableOpacity>
            </View>

            {documents.length === 0 ? (
              <Text style={styles.emptyText}>No documents recorded yet.</Text>
            ) : (
              documents.map((d) => (
                <View key={d.document_id} style={[styles.itemCard, SHADOWS.card]}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{d.document_type}</Text>
                    <View style={[styles.verifyChip, d.is_verified ? styles.verifiedBg : styles.unverifiedBg]}>
                      <Text style={[styles.verifyText, d.is_verified ? styles.verifiedText : styles.unverifiedText]}>
                        {d.is_verified ? 'Verified' : 'Pending Verification'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.itemRow}>
                    <Ionicons name="document-attach-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>{d.file_path}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* Tab 3: Assessments */}
        {activeTab === 'assessments' && (
          <View style={styles.tabContent}>
            <View style={styles.contentHeaderRow}>
              <Text style={styles.tabSectionTitle}>Entrance Assessments</Text>
              <TouchableOpacity
                style={styles.tabAddBtn}
                onPress={() => { setActionError(null); setAssessModal(true); }}
              >
                <Ionicons name="add-circle" size={16} color={COLORS.surface} />
                <Text style={styles.tabAddBtnText}>Add Assessment</Text>
              </TouchableOpacity>
            </View>

            {assessments.length === 0 ? (
              <Text style={styles.emptyText}>No assessments recorded yet.</Text>
            ) : (
              assessments.map((a) => (
                <View key={a.assessment_id} style={[styles.itemCard, SHADOWS.card]}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{a.assessment_type}</Text>
                    <View style={styles.scoreBadge}>
                      <Text style={styles.scoreBadgeText}>
                        Score: {a.score} / {a.max_score}
                      </Text>
                    </View>
                  </View>
                  {a.subject_or_area && (
                    <Text style={styles.itemSub}>Area: {a.subject_or_area}</Text>
                  )}
                  <View style={styles.itemRow}>
                    <Ionicons name="person-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>Assessor: {a.assessor || 'Staff'}</Text>
                  </View>
                  <View style={styles.itemRow}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>Date: {a.assessment_date}</Text>
                  </View>
                  {a.comments && (
                    <Text style={styles.commentBox}>Comments: {a.comments}</Text>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* Tab 4: Offers */}
        {activeTab === 'offers' && (
          <View style={styles.tabContent}>
            <View style={styles.contentHeaderRow}>
              <Text style={styles.tabSectionTitle}>Admission Offers</Text>
              <TouchableOpacity
                style={styles.tabAddBtn}
                onPress={() => { setActionError(null); setOfferModal(true); }}
              >
                <Ionicons name="add-circle" size={16} color={COLORS.surface} />
                <Text style={styles.tabAddBtnText}>Make Offer</Text>
              </TouchableOpacity>
            </View>

            {offers.length === 0 ? (
              <Text style={styles.emptyText}>No admission offers made yet.</Text>
            ) : (
              offers.map((o) => (
                <View key={o.offer_id} style={[styles.itemCard, SHADOWS.card]}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>Class: {o.class_offered_name || applicant.class_name}</Text>
                    <View
                      style={[
                        styles.offerResponseBadge,
                        o.response === 'Accepted'
                          ? styles.verifiedBg
                          : o.response === 'Declined'
                          ? styles.declinedBg
                          : styles.pendingBg,
                      ]}
                    >
                      <Text
                        style={[
                          styles.offerResponseText,
                          o.response === 'Accepted'
                            ? styles.verifiedText
                            : o.response === 'Declined'
                            ? styles.declinedText
                            : styles.pendingText,
                        ]}
                      >
                        {o.response}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.itemRow}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>Offer Date: {o.offer_date} · Deadline: {o.response_deadline}</Text>
                  </View>

                  {o.response === 'Pending' && (
                    <View style={styles.offerActionRow}>
                      <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => handleOfferResponse(o.offer_id, 'Accepted')}
                      >
                        <Ionicons name="checkmark" size={16} color={COLORS.surface} />
                        <Text style={styles.acceptBtnText}>Accept Offer</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.declineBtn}
                        onPress={() => handleOfferResponse(o.offer_id, 'Declined')}
                      >
                        <Ionicons name="close" size={16} color={COLORS.danger} />
                        <Text style={styles.declineBtnText}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* Tab 5: Payments */}
        {activeTab === 'payments' && (
          <View style={styles.tabContent}>
            <View style={styles.contentHeaderRow}>
              <Text style={styles.tabSectionTitle}>Payments Recorded</Text>
              <TouchableOpacity
                style={styles.tabAddBtn}
                onPress={() => { setActionError(null); setPayModal(true); }}
              >
                <Ionicons name="add-circle" size={16} color={COLORS.surface} />
                <Text style={styles.tabAddBtnText}>Record Payment</Text>
              </TouchableOpacity>
            </View>

            {payments.length === 0 ? (
              <Text style={styles.emptyText}>No payments recorded yet.</Text>
            ) : (
              payments.map((p) => (
                <View key={p.payment_id} style={[styles.itemCard, SHADOWS.card]}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>{p.payment_type}</Text>
                    <Text style={styles.payAmountText}>UGX {Number(p.amount).toLocaleString()}</Text>
                  </View>
                  <View style={styles.itemRow}>
                    <Ionicons name="receipt-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>Receipt: {p.receipt_no} · Method: {p.method}</Text>
                  </View>
                  <View style={styles.itemRow}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.itemText}>Date: {p.payment_date}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal: Status Change */}
      <Modal visible={statusModal} transparent animationType="fade" onRequestClose={() => setStatusModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Change Application Status</Text>
            <View style={styles.statusGrid}>
              {[
                'Submitted',
                'Shortlisted',
                'Assessed',
                'Offered',
                'Accepted',
                'Enrolled',
                'Waitlisted',
                'Rejected',
              ].map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[styles.statusOption, applicant.status === st && styles.statusOptionActive]}
                  onPress={() => handleUpdateStatus(st)}
                >
                  <Text style={[styles.statusOptionText, applicant.status === st && styles.statusOptionTextActive]}>
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.dialogClose} onPress={() => setStatusModal(false)}>
              <Text style={styles.dialogCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal: Add Document */}
      <Modal visible={docModal} transparent animationType="slide" onRequestClose={() => setDocModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Document Record</Text>
              <TouchableOpacity onPress={() => setDocModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {actionError && <Text style={styles.errorBanner}>{actionError}</Text>}
              <Text style={styles.formLabel}>Document Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {['Birth Certificate', 'Report Card', 'Passport Photo', 'Medical Report', 'Recommendation', 'Other'].map(
                  (dt) => (
                    <TouchableOpacity
                      key={dt}
                      style={[styles.formChip, docType === dt && styles.formChipActive]}
                      onPress={() => setDocType(dt)}
                    >
                      <Text style={[styles.formChipText, docType === dt && styles.formChipTextActive]}>{dt}</Text>
                    </TouchableOpacity>
                  )
                )}
              </ScrollView>
              <Text style={styles.formLabel}>File Reference / Path</Text>
              <TextInput
                style={styles.modalInput}
                value={docPath}
                onChangeText={setDocPath}
                placeholder="uploads/birth_certificate.pdf"
                placeholderTextColor={COLORS.textMuted}
              />
              <TouchableOpacity
                style={[styles.saveBtn, actionLoading && styles.btnDisabled]}
                onPress={handleAddDocument}
                disabled={actionLoading}
              >
                <Text style={styles.saveBtnText}>Save Document</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Record Assessment */}
      <Modal visible={assessModal} transparent animationType="slide" onRequestClose={() => setAssessModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Record Entrance Assessment</Text>
              <TouchableOpacity onPress={() => setAssessModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {actionError && <Text style={styles.errorBanner}>{actionError}</Text>}
              <Text style={styles.formLabel}>Assessment Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {['Written Test', 'Oral Interview', 'Practical', 'Readiness Screening'].map((at) => (
                  <TouchableOpacity
                    key={at}
                    style={[styles.formChip, assessType === at && styles.formChipActive]}
                    onPress={() => setAssessType(at)}
                  >
                    <Text style={[styles.formChipText, assessType === at && styles.formChipTextActive]}>{at}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.formLabel}>Subject / Area</Text>
              <TextInput
                style={styles.modalInput}
                value={assessSubject}
                onChangeText={setAssessSubject}
                placeholder="e.g. Mathematics & Reading"
                placeholderTextColor={COLORS.textMuted}
              />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>Score *</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={assessScore}
                    onChangeText={setAssessScore}
                    keyboardType="numeric"
                    placeholder="85"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>Max Score</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={assessMaxScore}
                    onChangeText={setAssessMaxScore}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>
              <Text style={styles.formLabel}>Comments / Observations</Text>
              <TextInput
                style={[styles.modalInput, { height: 60 }]}
                value={assessComments}
                onChangeText={setAssessComments}
                multiline
                placeholder="Satisfactory performance in reading and numbers..."
                placeholderTextColor={COLORS.textMuted}
              />
              <TouchableOpacity
                style={[styles.saveBtn, actionLoading && styles.btnDisabled]}
                onPress={handleAddAssessment}
                disabled={actionLoading}
              >
                <Text style={styles.saveBtnText}>Save Assessment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Make Admission Offer */}
      <Modal visible={offerModal} transparent animationType="slide" onRequestClose={() => setOfferModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Issue Admission Offer</Text>
              <TouchableOpacity onPress={() => setOfferModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {actionError && <Text style={styles.errorBanner}>{actionError}</Text>}
              <Text style={styles.formLabel}>Offered Class *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {classesList.map((c) => (
                  <TouchableOpacity
                    key={c.class_id}
                    style={[styles.formChip, offeredClassId === String(c.class_id) && styles.formChipActive]}
                    onPress={() => setOfferedClassId(String(c.class_id))}
                  >
                    <Text
                      style={[
                        styles.formChipText,
                        offeredClassId === String(c.class_id) && styles.formChipTextActive,
                      ]}
                    >
                      {c.class_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.formLabel}>Response Deadline (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.modalInput}
                value={offerDeadline}
                onChangeText={setOfferDeadline}
                placeholder="2026-11-01"
                placeholderTextColor={COLORS.textMuted}
              />
              <TouchableOpacity
                style={[styles.saveBtn, actionLoading && styles.btnDisabled]}
                onPress={handleCreateOffer}
                disabled={actionLoading}
              >
                <Text style={styles.saveBtnText}>Create Offer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Record Payment */}
      <Modal visible={payModal} transparent animationType="slide" onRequestClose={() => setPayModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Record Fee Payment</Text>
              <TouchableOpacity onPress={() => setPayModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {actionError && <Text style={styles.errorBanner}>{actionError}</Text>}
              <Text style={styles.formLabel}>Payment Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {['Admission Fee', 'Application Fee', 'Assessment Fee'].map((pt) => (
                  <TouchableOpacity
                    key={pt}
                    style={[styles.formChip, payType === pt && styles.formChipActive]}
                    onPress={() => setPayType(pt)}
                  >
                    <Text style={[styles.formChipText, payType === pt && styles.formChipTextActive]}>{pt}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.formLabel}>Amount (UGX) *</Text>
              <TextInput
                style={styles.modalInput}
                value={payAmount}
                onChangeText={setPayAmount}
                keyboardType="numeric"
                placeholder="150000"
                placeholderTextColor={COLORS.textMuted}
              />
              <Text style={styles.formLabel}>Payment Method</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {['Cash', 'Bank Deposit', 'Mobile Money', 'Cheque'].map((pm) => (
                  <TouchableOpacity
                    key={pm}
                    style={[styles.formChip, payMethod === pm && styles.formChipActive]}
                    onPress={() => setPayMethod(pm)}
                  >
                    <Text style={[styles.formChipText, payMethod === pm && styles.formChipTextActive]}>{pm}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.formLabel}>Receipt Number (Auto-generated if empty)</Text>
              <TextInput
                style={styles.modalInput}
                value={receiptNo}
                onChangeText={setReceiptNo}
                placeholder="Optional manual receipt"
                placeholderTextColor={COLORS.textMuted}
              />
              <TouchableOpacity
                style={[styles.saveBtn, actionLoading && styles.btnDisabled]}
                onPress={handleAddPayment}
                disabled={actionLoading}
              >
                <Text style={styles.saveBtnText}>Record Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: Confirm Enrollment */}
      <Modal visible={enrollModal} transparent animationType="slide" onRequestClose={() => setEnrollModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Confirm Official Enrollment</Text>
              <TouchableOpacity onPress={() => setEnrollModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {actionError && <Text style={styles.errorBanner}>{actionError}</Text>}
              <Text style={styles.enrollNotice}>
                Enrolling this student requires:
                {'\n'}1. An ACCEPTED admission offer
                {'\n'}2. Payment of the ADMISSION FEE
              </Text>
              <View style={styles.enrollCheckRow}>
                <Ionicons
                  name={offers.some((o) => o.response === 'Accepted') ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={offers.some((o) => o.response === 'Accepted') ? COLORS.success : COLORS.danger}
                />
                <Text style={styles.enrollCheckText}>
                  {offers.some((o) => o.response === 'Accepted')
                    ? 'Accepted Offer Confirmed'
                    : 'Missing Accepted Offer'}
                </Text>
              </View>
              <View style={styles.enrollCheckRow}>
                <Ionicons
                  name={payments.some((p) => p.payment_type === 'Admission Fee') ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={payments.some((p) => p.payment_type === 'Admission Fee') ? COLORS.success : COLORS.danger}
                />
                <Text style={styles.enrollCheckText}>
                  {payments.some((p) => p.payment_type === 'Admission Fee')
                    ? 'Admission Fee Paid'
                    : 'Admission Fee Not Yet Paid'}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.saveBtn, actionLoading && styles.btnDisabled]}
                onPress={handleEnrollStudent}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color={COLORS.surface} size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Complete Official Enrollment</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    color: COLORS.danger,
    fontWeight: '700',
    marginBottom: 10,
  },
  backBtnSimple: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  backBtnText: {
    color: COLORS.surface,
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textHeader,
  },
  topBarAction: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 14,
  },
  profileHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileMeta: {
    flex: 1,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  profileAppNo: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 10,
    gap: 8,
    marginBottom: 12,
  },
  metaCell: {
    width: '47%',
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  metaVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 2,
  },
  quickActionsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  pillAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pillActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  enrolledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  enrolledBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.success,
  },
  enrolledBannerSub: {
    fontSize: 11,
    color: '#065F46',
    marginTop: 2,
  },
  waitingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  waitingBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.warning,
  },
  waitingBannerSub: {
    fontSize: 11,
    color: '#92400E',
    marginTop: 2,
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 10,
    gap: 4,
  },
  tabButtonActive: {
    backgroundColor: COLORS.primary,
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  tabButtonTextActive: {
    color: COLORS.surface,
    fontWeight: '800',
  },
  tabContent: {
    marginTop: 4,
  },
  contentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tabSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  tabAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  tabAddBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.surface,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    padding: 16,
    textAlign: 'center',
  },
  itemCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textDark,
    flex: 1,
  },
  itemSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
    marginBottom: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  itemText: {
    fontSize: 12,
    color: COLORS.textDark,
  },
  relationChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  relationChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  verifyChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedBg: {
    backgroundColor: COLORS.successBg,
  },
  unverifiedBg: {
    backgroundColor: COLORS.warningBg,
  },
  declinedBg: {
    backgroundColor: COLORS.dangerBg,
  },
  pendingBg: {
    backgroundColor: COLORS.warningBg,
  },
  verifyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  verifiedText: {
    color: COLORS.success,
  },
  unverifiedText: {
    color: COLORS.warning,
  },
  declinedText: {
    color: COLORS.danger,
  },
  pendingText: {
    color: COLORS.warning,
  },
  scoreBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  scoreBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
  },
  commentBox: {
    fontSize: 11,
    color: COLORS.textMuted,
    backgroundColor: COLORS.background,
    padding: 6,
    borderRadius: 6,
    marginTop: 6,
  },
  offerResponseBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  offerResponseText: {
    fontSize: 11,
    fontWeight: '800',
  },
  offerActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  acceptBtnText: {
    color: COLORS.surface,
    fontSize: 11,
    fontWeight: '700',
  },
  declineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  declineBtnText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  payAmountText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.success,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 20,
    width: '100%',
    maxWidth: 340,
  },
  dialogTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 14,
    textAlign: 'center',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusOption: {
    width: '47%',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  statusOptionActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  statusOptionTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  dialogClose: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 8,
  },
  dialogCloseText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.surface,
  },
  modalBody: {
    padding: 20,
    paddingBottom: 30,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textDark,
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  formChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginRight: 6,
  },
  formChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  formChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  formChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    ...SHADOWS.card,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  enrollNotice: {
    fontSize: 12,
    color: COLORS.textDark,
    backgroundColor: COLORS.primarySoft,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    lineHeight: 18,
  },
  enrollCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  enrollCheckText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
  },
});
