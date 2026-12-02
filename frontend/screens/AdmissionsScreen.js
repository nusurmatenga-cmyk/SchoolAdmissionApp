// frontend/screens/AdmissionsScreen.js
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

export default function AdmissionsScreen({ user, onSelectApplicant, filterResponse }) {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResponse, setSelectedResponse] = useState(filterResponse || '');
  const [modalVisible, setModalVisible] = useState(false);

  // Form lists
  const [applicantsList, setApplicantsList] = useState([]);
  const [classesList, setClassesList] = useState([]);
  const [selectedApplicantId, setSelectedApplicantId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchOffers = async () => {
    setLoading(true);
    const params = {};
    if (selectedResponse) params.response = selectedResponse;
    const res = await Api.getOffers(params);
    if (res.success && res.data) {
      setOffers(res.data);
    }
    setLoading(false);
  };

  const loadFormData = async () => {
    const [aRes, cRes] = await Promise.all([
      Api.getApplicants({ status: 'Assessed' }),
      Api.getClasses(),
    ]);
    if (aRes.success && aRes.data) {
      setApplicantsList(aRes.data);
      if (aRes.data.length > 0 && !selectedApplicantId) {
        setSelectedApplicantId(String(aRes.data[0].applicant_id));
      }
    }
    if (cRes.success && cRes.data) {
      setClassesList(cRes.data);
      if (cRes.data.length > 0 && !selectedClassId) {
        setSelectedClassId(String(cRes.data[0].class_id));
      }
    }
  };

  useEffect(() => {
    fetchOffers();
    loadFormData();
  }, [selectedResponse]);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleCreateOffer = async () => {
    setErrorMsg(null);
    if (!selectedApplicantId || !selectedClassId) {
      setErrorMsg('Please select applicant and offered class.');
      return;
    }
    setSaving(true);
    const res = await Api.createOffer(
      {
        applicant_id: Number(selectedApplicantId),
        class_offered_id: Number(selectedClassId),
        response_deadline: deadline,
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      notify('Success', 'Admission offer issued successfully.');
      fetchOffers();
    } else {
      setErrorMsg(res.message || 'Failed to issue offer.');
    }
  };

  const handleUpdateResponse = async (offerId, responseVal) => {
    const res = await Api.updateOfferResponse(offerId, responseVal, user?.user_id);
    if (res.success) {
      notify('Updated', `Offer status updated to ${responseVal}.`);
      fetchOffers();
    } else {
      notify('Error', res.message || 'Failed to update offer.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>Admission Offers</Text>
          <Text style={styles.subTitle}>Manage placements and responses</Text>
        </View>
        {Boolean(user?.role === 'Registrar' || user?.role === 'Administrator' || user?.role === 'Head Teacher') && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setErrorMsg(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color={COLORS.surface} />
            <Text style={styles.addBtnText}>New Offer</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Response filter pills */}
      <View style={styles.filtersScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
          {['', 'Pending', 'Accepted', 'Declined', 'Expired'].map((rf) => (
            <TouchableOpacity
              key={rf || 'all'}
              style={[styles.filterChip, selectedResponse === rf && styles.filterChipActive]}
              onPress={() => setSelectedResponse(rf)}
            >
              <Text style={[styles.filterChipText, selectedResponse === rf && styles.filterChipTextActive]}>
                {rf || 'All Offers'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Offers List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Admission Offers...</Text>
        </View>
      ) : offers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="ribbon-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Offers Found</Text>
          <Text style={styles.emptySubtitle}>
            {selectedResponse ? `No offers with response "${selectedResponse}".` : 'No admission offers have been issued yet.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={offers}
          keyExtractor={(item) => String(item.offer_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardHeader}>
                <TouchableOpacity onPress={() => onSelectApplicant && onSelectApplicant(item.applicant_id)}>
                  <Text style={styles.applicantName}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.appNo}>{item.application_no}</Text>
                </TouchableOpacity>

                <View
                  style={[
                    styles.responsePill,
                    item.response === 'Accepted'
                      ? styles.acceptedPill
                      : item.response === 'Declined'
                      ? styles.declinedPill
                      : styles.pendingPill,
                  ]}
                >
                  <Text
                    style={[
                      styles.responsePillText,
                      item.response === 'Accepted'
                        ? styles.acceptedPillText
                        : item.response === 'Declined'
                        ? styles.declinedPillText
                        : styles.pendingPillText,
                    ]}
                  >
                    {item.response}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Offered Class</Text>
                  <Text style={styles.metaValue}>{item.class_name}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Offer Date</Text>
                  <Text style={styles.metaValue}>{item.offer_date}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Deadline</Text>
                  <Text style={styles.metaValue}>{item.response_deadline}</Text>
                </View>
              </View>

              {item.response === 'Pending' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => handleUpdateResponse(item.offer_id, 'Accepted')}
                  >
                    <Ionicons name="checkmark" size={16} color={COLORS.surface} />
                    <Text style={styles.acceptButtonText}>Accept Offer</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.declineButton}
                    onPress={() => handleUpdateResponse(item.offer_id, 'Declined')}
                  >
                    <Ionicons name="close" size={16} color={COLORS.danger} />
                    <Text style={styles.declineButtonText}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}

      {/* Modal: Issue New Offer */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="ribbon" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Issue Admission Offer</Text>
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

              <Text style={styles.label}>Offered Class *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {classesList.map((c) => (
                  <TouchableOpacity
                    key={c.class_id}
                    style={[styles.chip, selectedClassId === String(c.class_id) && styles.chipActive]}
                    onPress={() => setSelectedClassId(String(c.class_id))}
                  >
                    <Text
                      style={[styles.chipText, selectedClassId === String(c.class_id) && styles.chipTextActive]}
                    >
                      {c.class_name} ({c.school_level})
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Response Deadline (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={deadline}
                onChangeText={setDeadline}
                placeholder="2026-11-01"
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleCreateOffer}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Send Offer</Text>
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
  responsePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  responsePillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  pendingPill: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
  },
  pendingPillText: {
    color: COLORS.warning,
  },
  acceptedPill: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
  },
  acceptedPillText: {
    color: COLORS.success,
  },
  declinedPill: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
  },
  declinedPillText: {
    color: COLORS.danger,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
    marginVertical: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaCol: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.background,
  },
  acceptButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: COLORS.success,
    paddingVertical: 8,
    borderRadius: 10,
  },
  acceptButtonText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '700',
  },
  declineButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    paddingVertical: 8,
    borderRadius: 10,
  },
  declineButtonText: {
    color: COLORS.danger,
    fontSize: 12,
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
    marginBottom: 14,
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
