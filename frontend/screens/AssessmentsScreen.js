// frontend/screens/AssessmentsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';

export default function AssessmentsScreen({ user, onSelectApplicant }) {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [applicantsList, setApplicantsList] = useState([]);
  const [selectedApplicantId, setSelectedApplicantId] = useState('');
  const [assessType, setAssessType] = useState('Written Test');
  const [subject, setSubject] = useState('English & Math');
  const [score, setScore] = useState('');
  const [maxScore, setMaxScore] = useState('100');
  const [assessor, setAssessor] = useState(user?.full_name || 'Assessor');
  const [comments, setComments] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchAssessments = async () => {
    setLoading(true);
    const res = await Api.getAssessments();
    if (res.success && res.data) {
      setAssessments(res.data);
    }
    setLoading(false);
  };

  const loadApplicants = async () => {
    const res = await Api.getApplicants();
    if (res.success && res.data) {
      setApplicantsList(res.data);
      if (res.data.length > 0 && !selectedApplicantId) {
        setSelectedApplicantId(String(res.data[0].applicant_id));
      }
    }
  };

  useEffect(() => {
    fetchAssessments();
    loadApplicants();
  }, []);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleCreateAssessment = async () => {
    setErrorMsg(null);
    if (!selectedApplicantId || !score) {
      setErrorMsg('Please select applicant and enter score.');
      return;
    }
    setSaving(true);
    const res = await Api.createAssessment(
      {
        applicant_id: Number(selectedApplicantId),
        assessment_type: assessType,
        subject_or_area: subject,
        score: parseFloat(score),
        max_score: parseFloat(maxScore) || 100,
        assessor,
        comments,
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      setScore('');
      setComments('');
      notify('Success', 'Assessment recorded successfully.');
      fetchAssessments();
    } else {
      setErrorMsg(res.message || 'Failed to record assessment.');
    }
  };

  const filteredList = typeFilter
    ? assessments.filter((a) => a.assessment_type === typeFilter)
    : assessments;

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>Entrance Assessments</Text>
          <Text style={styles.subTitle}>Student test scores and screenings</Text>
        </View>
        {Boolean(user?.role === 'Assessor' || user?.role === 'Registrar' || user?.role === 'Administrator') && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setErrorMsg(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color={COLORS.surface} />
            <Text style={styles.addBtnText}>New Assessment</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filtersScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
          {['', 'Written Test', 'Oral Interview', 'Practical', 'Readiness Screening'].map((t) => (
            <TouchableOpacity
              key={t || 'all'}
              style={[styles.filterChip, typeFilter === t && styles.filterChipActive]}
              onPress={() => setTypeFilter(t)}
            >
              <Text style={[styles.filterChipText, typeFilter === t && styles.filterChipTextActive]}>
                {t || 'All Assessments'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Assessments List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Assessments...</Text>
        </View>
      ) : filteredList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="clipboard-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Assessments Found</Text>
          <Text style={styles.emptySubtitle}>No tests recorded under this category.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={(item) => String(item.assessment_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardHeader}>
                <TouchableOpacity onPress={() => onSelectApplicant && onSelectApplicant(item.applicant_id)}>
                  <Text style={styles.applicantName}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.appNo}>{item.application_no} · {item.class_name}</Text>
                </TouchableOpacity>

                <View style={styles.scorePill}>
                  <Text style={styles.scorePillText}>
                    {item.score} / {item.max_score}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Test Type</Text>
                  <Text style={styles.metaVal}>{item.assessment_type}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Subject / Area</Text>
                  <Text style={styles.metaVal}>{item.subject_or_area || 'General'}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Assessor</Text>
                  <Text style={styles.metaVal}>{item.assessor || 'Staff'}</Text>
                </View>
              </View>

              {item.comments && (
                <View style={styles.commentContainer}>
                  <Text style={styles.commentLabel}>Comments:</Text>
                  <Text style={styles.commentText}>{item.comments}</Text>
                </View>
              )}
            </View>
          )}
        />
      )}

      {/* Modal: New Assessment */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="clipboard" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Record Entrance Assessment</Text>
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

              <Text style={styles.label}>Select Applicant *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {applicantsList.map((a) => (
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

              <Text style={styles.label}>Assessment Type *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {['Written Test', 'Oral Interview', 'Practical', 'Readiness Screening'].map((at) => (
                  <TouchableOpacity
                    key={at}
                    style={[styles.chip, assessType === at && styles.chipActive]}
                    onPress={() => setAssessType(at)}
                  >
                    <Text style={[styles.chipText, assessType === at && styles.chipTextActive]}>{at}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Subject or Subject Area</Text>
              <TextInput
                style={styles.input}
                value={subject}
                onChangeText={setSubject}
                placeholder="e.g. Literacy & Numeracy"
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Score *</Text>
                  <TextInput
                    style={styles.input}
                    value={score}
                    onChangeText={setScore}
                    keyboardType="numeric"
                    placeholder="80"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Max Score</Text>
                  <TextInput
                    style={styles.input}
                    value={maxScore}
                    onChangeText={setMaxScore}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.label}>Assessor Name</Text>
              <TextInput
                style={styles.input}
                value={assessor}
                onChangeText={setAssessor}
                placeholder="Staff Assessor"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>Comments</Text>
              <TextInput
                style={[styles.input, { height: 60 }]}
                value={comments}
                onChangeText={setComments}
                multiline
                placeholder="Observations and readiness notes..."
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleCreateAssessment}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Assessment</Text>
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
  filtersScroll: {
    paddingVertical: 6,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterChipTextActive: {
    color: COLORS.surface,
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
  applicantName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  appNo: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryDark,
    marginTop: 1,
  },
  scorePill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  scorePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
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
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 2,
  },
  commentContainer: {
    marginTop: 10,
    padding: 8,
    backgroundColor: COLORS.background,
    borderRadius: 8,
  },
  commentLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  commentText: {
    fontSize: 11,
    color: COLORS.textDark,
    marginTop: 2,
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
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  hScroll: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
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
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textDark,
    marginBottom: 12,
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
    opacity: 0.6,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '700',
  },
});
