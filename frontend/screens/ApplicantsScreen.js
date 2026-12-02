// frontend/screens/ApplicantsScreen.js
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
import StatusBadge from '../components/StatusBadge';

export default function ApplicantsScreen({ user, onSelectApplicant, initialFilterStatus, openAddInitially }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(initialFilterStatus || '');
  const [modalVisible, setModalVisible] = useState(Boolean(openAddInitially));
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Form lists
  const [classesList, setClassesList] = useState([]);
  const [intakesList, setIntakesList] = useState([]);

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('2020-05-15');
  const [gender, setGender] = useState('Male');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedIntakeId, setSelectedIntakeId] = useState('');
  const [previousSchool, setPreviousSchool] = useState('');

  // Parent form state
  const [parentName, setParentName] = useState('');
  const [parentRelationship, setParentRelationship] = useState('Father');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentOccupation, setParentOccupation] = useState('');

  const statuses = [
    '',
    'Submitted',
    'Shortlisted',
    'Assessed',
    'Offered',
    'Accepted',
    'Enrolled',
    'Waitlisted',
    'Rejected',
  ];

  const fetchApplicants = async () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (selectedStatus) params.status = selectedStatus;

    const res = await Api.getApplicants(params);
    if (res.success && res.data) {
      setApplicants(res.data);
    }
    setLoading(false);
  };

  const fetchFormData = async () => {
    const [cRes, iRes] = await Promise.all([
      Api.getClasses(),
      Api.getIntakes({ status: 'Open' }),
    ]);
    if (cRes.success && cRes.data) {
      setClassesList(cRes.data);
      if (cRes.data.length > 0 && !selectedClassId) {
        setSelectedClassId(String(cRes.data[0].class_id));
      }
    }
    if (iRes.success && iRes.data) {
      setIntakesList(iRes.data);
      if (iRes.data.length > 0 && !selectedIntakeId) {
        setSelectedIntakeId(String(iRes.data[0].intake_id));
      }
    }
  };

  useEffect(() => {
    fetchApplicants();
    fetchFormData();
  }, [search, selectedStatus]);

  const handleCreateApplicant = async () => {
    setErrorMsg(null);
    if (!firstName.trim() || !lastName.trim() || !selectedClassId || !selectedIntakeId) {
      setErrorMsg('First name, last name, class, and intake are required.');
      return;
    }
    if (!parentName.trim() || !parentPhone.trim()) {
      setErrorMsg('Parent / Guardian name and phone number are required.');
      return;
    }

    setSaving(true);
    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      date_of_birth: dob.trim(),
      gender: gender,
      class_applied_id: Number(selectedClassId),
      intake_id: Number(selectedIntakeId),
      previous_school: previousSchool.trim(),
      parent_name: parentName.trim(),
      relationship: parentRelationship,
      parent_phone: parentPhone.trim(),
      parent_email: parentEmail.trim(),
      occupation: parentOccupation.trim(),
    };

    const res = await Api.createApplicant(payload, user?.user_id);
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      resetForm();
      fetchApplicants();
      if (Platform.OS === 'web') {
        alert('Applicant registered successfully!');
      } else {
        Alert.alert('Success', 'Applicant registered successfully!');
      }
    } else {
      setErrorMsg(res.message || 'Failed to create applicant.');
    }
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPreviousSchool('');
    setParentName('');
    setParentPhone('');
    setParentEmail('');
    setParentOccupation('');
    setErrorMsg(null);
  };

  return (
    <View style={styles.container}>
      {/* Top Search & Filter Bar */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={COLORS.primary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or APP number..."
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

        {Boolean(user?.role === 'Registrar' || user?.role === 'Administrator') && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              resetForm();
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="person-add" size={17} color={COLORS.surface} />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Horizontal Status Chips */}
      <View style={styles.statusChipsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
          {statuses.map((st) => {
            const isSelected = selectedStatus === st;
            return (
              <TouchableOpacity
                key={st || 'all'}
                style={[styles.statusChip, isSelected && styles.statusChipActive]}
                onPress={() => setSelectedStatus(st)}
              >
                <Text style={[styles.statusChipText, isSelected && styles.statusChipTextActive]}>
                  {st || 'All Applicants'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Applicants List */}
      {loading ? (
        <View style={styles.loaderCenter}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Fetching Applicants...</Text>
        </View>
      ) : applicants.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Applicants Found</Text>
          <Text style={styles.emptySubtitle}>
            {search ? 'Try modifying your search filter.' : 'Capture a new student application to begin.'}
          </Text>
          <TouchableOpacity style={styles.emptyAddBtn} onPress={() => setModalVisible(true)}>
            <Ionicons name="add-circle-outline" size={18} color={COLORS.surface} />
            <Text style={styles.emptyAddBtnText}>Register First Applicant</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={applicants}
          keyExtractor={(item) => String(item.applicant_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.applicantCard, SHADOWS.card]}
              onPress={() => onSelectApplicant(item.applicant_id)}
              activeOpacity={0.75}
            >
              <View style={styles.cardHeader}>
                <View style={styles.nameBlock}>
                  <Text style={styles.applicantName}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.appNo}>{item.application_no}</Text>
                </View>
                <StatusBadge status={item.status} />
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.cardDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="school-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.detailText}>{item.class_name || 'Class'}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="male-female-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.detailText}>{item.gender}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.detailText}>{item.application_date}</Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.intakeLabel} numberOfLines={1}>
                  {item.intake_name}
                </Text>
                <View style={styles.arrowRow}>
                  <Text style={styles.viewText}>Details</Text>
                  <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal: Add New Applicant */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleBox}>
                <Ionicons name="person-add" size={20} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Register New Applicant</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.surface} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              {errorMsg && (
                <View style={styles.modalErrorBox}>
                  <Ionicons name="alert-circle-outline" size={18} color={COLORS.danger} />
                  <Text style={styles.modalErrorText}>{errorMsg}</Text>
                </View>
              )}

              <Text style={styles.formSectionHeader}>Student Information</Text>

              <View style={styles.formRow}>
                <View style={[styles.formCol, { marginRight: 6 }]}>
                  <Text style={styles.label}>First Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="e.g. Timothy"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={[styles.formCol, { marginLeft: 6 }]}>
                  <Text style={styles.label}>Last Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="e.g. Kakembo"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formCol, { marginRight: 6 }]}>
                  <Text style={styles.label}>Date of Birth (YYYY-MM-DD)</Text>
                  <TextInput
                    style={styles.input}
                    value={dob}
                    onChangeText={setDob}
                    placeholder="2020-05-15"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={[styles.formCol, { marginLeft: 6 }]}>
                  <Text style={styles.label}>Gender</Text>
                  <View style={styles.genderRow}>
                    {['Male', 'Female'].map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[styles.genderChip, gender === g && styles.genderChipActive]}
                        onPress={() => setGender(g)}
                      >
                        <Text style={[styles.genderText, gender === g && styles.genderTextActive]}>{g}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Class Applied For *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hSelectScroll}>
                {classesList.map((c) => (
                  <TouchableOpacity
                    key={c.class_id}
                    style={[styles.hChip, selectedClassId === String(c.class_id) && styles.hChipActive]}
                    onPress={() => setSelectedClassId(String(c.class_id))}
                  >
                    <Text style={[styles.hChipText, selectedClassId === String(c.class_id) && styles.hChipTextActive]}>
                      {c.class_name} ({c.school_level})
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Target Intake *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hSelectScroll}>
                {intakesList.map((i) => (
                  <TouchableOpacity
                    key={i.intake_id}
                    style={[styles.hChip, selectedIntakeId === String(i.intake_id) && styles.hChipActive]}
                    onPress={() => setSelectedIntakeId(String(i.intake_id))}
                  >
                    <Text style={[styles.hChipText, selectedIntakeId === String(i.intake_id) && styles.hChipTextActive]}>
                      {i.intake_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Previous School (Optional)</Text>
              <TextInput
                style={styles.input}
                value={previousSchool}
                onChangeText={setPreviousSchool}
                placeholder="e.g. Kampala Kindergarten"
                placeholderTextColor={COLORS.textMuted}
              />

              {/* Parent Info Section */}
              <Text style={[styles.formSectionHeader, { marginTop: 18 }]}>Primary Parent / Guardian</Text>

              <View style={styles.formRow}>
                <View style={[styles.formCol, { marginRight: 6 }]}>
                  <Text style={styles.label}>Parent Full Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={parentName}
                    onChangeText={setParentName}
                    placeholder="e.g. John Kakembo"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={[styles.formCol, { marginLeft: 6 }]}>
                  <Text style={styles.label}>Relationship</Text>
                  <View style={styles.genderRow}>
                    {['Father', 'Mother', 'Guardian'].map((r) => (
                      <TouchableOpacity
                        key={r}
                        style={[styles.genderChip, parentRelationship === r && styles.genderChipActive]}
                        onPress={() => setParentRelationship(r)}
                      >
                        <Text style={[styles.genderText, parentRelationship === r && styles.genderTextActive]}>{r}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formCol, { marginRight: 6 }]}>
                  <Text style={styles.label}>Phone Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={parentPhone}
                    onChangeText={setParentPhone}
                    placeholder="e.g. +256 700 123456"
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={[styles.formCol, { marginLeft: 6 }]}>
                  <Text style={styles.label}>Email Address</Text>
                  <TextInput
                    style={styles.input}
                    value={parentEmail}
                    onChangeText={setParentEmail}
                    placeholder="e.g. parent@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.label}>Parent Occupation</Text>
              <TextInput
                style={styles.input}
                value={parentOccupation}
                onChangeText={setParentOccupation}
                placeholder="e.g. Civil Engineer"
                placeholderTextColor={COLORS.textMuted}
              />

              {/* Submit Buttons */}
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                  onPress={handleCreateApplicant}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <View style={styles.btnRow}>
                      <Ionicons name="checkmark-sharp" size={18} color={COLORS.surface} />
                      <Text style={styles.saveBtnText}>Save Applicant</Text>
                    </View>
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
  searchHeader: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 10,
    alignItems: 'center',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    height: 44,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textDark,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  addBtnText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  statusChipsWrapper: {
    paddingVertical: 6,
  },
  chipsScroll: {
    paddingHorizontal: 16,
    gap: 6,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  statusChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  statusChipTextActive: {
    color: COLORS.surface,
  },
  listContent: {
    padding: 16,
    paddingTop: 6,
    paddingBottom: 40,
  },
  loaderCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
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
    marginBottom: 16,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  emptyAddBtnText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  applicantCard: {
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
  nameBlock: {
    flex: 1,
    marginRight: 8,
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
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
    marginVertical: 10,
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 11,
    color: COLORS.textDark,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.background,
  },
  intakeLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    flex: 1,
  },
  arrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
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
    maxHeight: '90%',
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
  modalHeaderTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.surface,
  },
  modalBody: {
    padding: 20,
    paddingBottom: 30,
  },
  modalErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    gap: 6,
  },
  modalErrorText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
    flex: 1,
  },
  formSectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textHeader,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  formCol: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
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
    marginBottom: 8,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  genderChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
  },
  genderChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  genderText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  genderTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  hSelectScroll: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  hChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginRight: 6,
  },
  hChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  hChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  hChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
  },
  cancelBtnText: {
    fontSize: 13,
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
  saveBtnDisabled: {
    opacity: 0.6,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '700',
  },
});
