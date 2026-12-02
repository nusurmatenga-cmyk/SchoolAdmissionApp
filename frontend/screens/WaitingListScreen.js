// frontend/screens/WaitingListScreen.js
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
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';

export default function WaitingListScreen({ user, onSelectApplicant }) {
  const [waitingList, setWaitingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [applicantsList, setApplicantsList] = useState([]);
  const [classesList, setClassesList] = useState([]);
  const [selectedApplicantId, setSelectedApplicantId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchWaitingList = async () => {
    setLoading(true);
    const res = await Api.getWaitingList();
    if (res.success && res.data) {
      setWaitingList(res.data);
    }
    setLoading(false);
  };

  const loadFormData = async () => {
    const [aRes, cRes] = await Promise.all([
      Api.getApplicants(),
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
    fetchWaitingList();
    loadFormData();
  }, []);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleAddWaiting = async () => {
    setErrorMsg(null);
    if (!selectedApplicantId || !selectedClassId) {
      setErrorMsg('Please select both applicant and class.');
      return;
    }
    setSaving(true);
    const res = await Api.addToWaitingList(
      {
        applicant_id: Number(selectedApplicantId),
        class_id: Number(selectedClassId),
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      notify('Success', `Applicant queued at position #${res.data?.position}`);
      fetchWaitingList();
    } else {
      setErrorMsg(res.message || 'Failed to add to waiting list.');
    }
  };

  const handleRemove = async (waitingId) => {
    const confirmAction = async () => {
      const res = await Api.deleteWaitingList(waitingId, user?.user_id);
      if (res.success) {
        notify('Removed', 'Applicant removed from waiting list.');
        fetchWaitingList();
      } else {
        notify('Error', res.message || 'Failed to remove entry.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Remove this applicant from the waiting list?')) {
        confirmAction();
      }
    } else {
      Alert.alert(
        'Confirm Removal',
        'Remove this applicant from the waiting list?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: confirmAction },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>Waiting List</Text>
          <Text style={styles.subTitle}>Applicants queued for full classes</Text>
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
            <Text style={styles.addBtnText}>Queue Applicant</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Waiting List...</Text>
        </View>
      ) : waitingList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="time-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>Waiting List is Empty</Text>
          <Text style={styles.emptySubtitle}>No applicants currently waiting for placement slots.</Text>
        </View>
      ) : (
        <FlatList
          data={waitingList}
          keyExtractor={(item) => String(item.waiting_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardHeader}>
                <TouchableOpacity onPress={() => onSelectApplicant && onSelectApplicant(item.applicant_id)}>
                  <Text style={styles.applicantName}>
                    {item.first_name} {item.last_name}
                  </Text>
                  <Text style={styles.appNo}>{item.application_no} · {item.gender}</Text>
                </TouchableOpacity>

                <View style={styles.positionBadge}>
                  <Text style={styles.positionText}>Queue #{item.position}</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Class</Text>
                  <Text style={styles.metaVal}>{item.class_name} ({item.school_level})</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Date Added</Text>
                  <Text style={styles.metaVal}>{item.date_added}</Text>
                </View>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleRemove(item.waiting_id)}
                >
                  <Ionicons name="trash-outline" size={15} color={COLORS.danger} />
                  <Text style={styles.removeBtnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* Modal: Add to Waiting List */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="time" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Place on Waiting List</Text>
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
                    onPress={() => {
                      setSelectedApplicantId(String(a.applicant_id));
                      setSelectedClassId(String(a.class_applied_id));
                    }}
                  >
                    <Text
                      style={[styles.chipText, selectedApplicantId === String(a.applicant_id) && styles.chipTextActive]}
                    >
                      {a.first_name} {a.last_name} ({a.application_no})
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Target Class *</Text>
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

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleAddWaiting}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Queue Applicant</Text>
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
  listContent: {
    padding: 16,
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
  positionBadge: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  positionText: {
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
    alignItems: 'center',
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
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  removeBtnText: {
    fontSize: 11,
    color: COLORS.danger,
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
    marginBottom: 12,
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
