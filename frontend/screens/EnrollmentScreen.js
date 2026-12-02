// frontend/screens/EnrollmentScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';

export default function EnrollmentScreen({ user, onSelectApplicant }) {
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [eligibleApplicants, setEligibleApplicants] = useState([]);
  const [selectedApplicantId, setSelectedApplicantId] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchEnrolledStudents = async () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    const res = await Api.getEnrolledStudents(params);
    if (res.success && res.data) {
      setEnrolledStudents(res.data);
    }
    setLoading(false);
  };

  const loadEligibleApplicants = async () => {
    // Look for accepted applicants
    const res = await Api.getApplicants({ status: 'Accepted' });
    if (res.success && res.data) {
      setEligibleApplicants(res.data);
      if (res.data.length > 0 && !selectedApplicantId) {
        setSelectedApplicantId(String(res.data[0].applicant_id));
      }
    }
  };

  useEffect(() => {
    fetchEnrolledStudents();
    loadEligibleApplicants();
  }, [search]);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleEnroll = async () => {
    setErrorMsg(null);
    if (!selectedApplicantId) {
      setErrorMsg('Please select an applicant to enroll.');
      return;
    }
    setSaving(true);
    const res = await Api.enrollStudent(
      {
        applicant_id: Number(selectedApplicantId),
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      notify('Enrolled Successfully', `Admission Number assigned: ${res.data?.admission_no}`);
      fetchEnrolledStudents();
      loadEligibleApplicants();
    } else {
      setErrorMsg(res.message || 'Enrollment failed.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>Official Enrolments</Text>
          <Text style={styles.subTitle}>MAT School Enrolled Register</Text>
        </View>
        {Boolean(user?.role === 'Registrar' || user?.role === 'Administrator') && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setErrorMsg(null);
              loadEligibleApplicants();
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="school" size={17} color={COLORS.surface} />
            <Text style={styles.addBtnText}>Enroll Student</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search Input */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by admission no or student name..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={COLORS.textMuted}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Enrolled Students...</Text>
        </View>
      ) : enrolledStudents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="school-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Enrolled Students</Text>
          <Text style={styles.emptySubtitle}>
            {search
              ? 'No enrolled student matched your search query.'
              : 'Applicants with accepted offers and paid admission fees appear here upon enrollment.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={enrolledStudents}
          keyExtractor={(item) => String(item.enrolment_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardHeader}>
                <TouchableOpacity onPress={() => onSelectApplicant && onSelectApplicant(item.applicant_id)}>
                  <Text style={styles.studentName}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.studentMeta}>
                    {item.gender} · Born: {item.date_of_birth}
                  </Text>
                </TouchableOpacity>

                <View style={styles.admPill}>
                  <Text style={styles.admPillText}>{item.admission_no}</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Enrolled Class</Text>
                  <Text style={styles.metaVal}>{item.class_name} ({item.stream || 'A'})</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Academic Term</Text>
                  <Text style={styles.metaVal}>{item.academic_year} · {item.term_name}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Enrolled Date</Text>
                  <Text style={styles.metaVal}>{item.enrolment_date}</Text>
                </View>
              </View>

              {item.enrolled_by_name && (
                <View style={styles.footerRow}>
                  <Ionicons name="person-circle-outline" size={13} color={COLORS.primary} />
                  <Text style={styles.footerText}>Enrolled by: {item.enrolled_by_name}</Text>
                </View>
              )}
            </View>
          )}
        />
      )}

      {/* Modal: Enroll Student */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="school" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Official Student Enrollment</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              {errorMsg && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
                  <Text style={styles.errorBoxText}>{errorMsg}</Text>
                </View>
              )}

              <View style={styles.ruleNotice}>
                <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
                <Text style={styles.ruleNoticeText}>
                  Business Rules Required:
                  {'\n'}• Accepted Admission Offer
                  {'\n'}• Admission Fee Paid in full
                </Text>
              </View>

              <Text style={styles.label}>Select Eligible Applicant *</Text>
              {eligibleApplicants.length === 0 ? (
                <Text style={styles.noEligibleText}>
                  No applicants currently have status "Accepted". Please ensure an applicant accepts their offer and pays the admission fee first.
                </Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                  {eligibleApplicants.map((a) => (
                    <TouchableOpacity
                      key={a.applicant_id}
                      style={[styles.chip, selectedApplicantId === String(a.applicant_id) && styles.chipActive]}
                      onPress={() => setSelectedApplicantId(String(a.applicant_id))}
                    >
                      <Text
                        style={[styles.chipText, selectedApplicantId === String(a.applicant_id) && styles.chipTextActive]}
                      >
                        {a.first_name} {a.last_name} ({a.application_no})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.saveBtn,
                    (saving || eligibleApplicants.length === 0) && styles.btnDisabled,
                  ]}
                  onPress={handleEnroll}
                  disabled={saving || eligibleApplicants.length === 0}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Enroll Now</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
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
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textHeader,
  },
  subTitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    ...SHADOWS.card,
  },
  addBtnText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '700',
  },
  searchRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textDark,
  },
  listContent: {
    padding: 16,
    paddingTop: 4,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textHeader,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  studentName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  studentMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  admPill: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  admPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.success,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
    marginVertical: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaCol: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  metaVal: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.background,
  },
  footerText: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontStyle: 'italic',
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
  modalHeaderTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  errorBoxText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  ruleNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  ruleNoticeText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    fontWeight: '600',
    lineHeight: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  noEligibleText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginBottom: 10,
    lineHeight: 18,
  },
  hScroll: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  chipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    ...SHADOWS.card,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '700',
  },
});
