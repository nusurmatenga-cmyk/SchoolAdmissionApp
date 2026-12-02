// frontend/screens/IntakesScreen.js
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

export default function IntakesScreen({ user }) {
  const [intakes, setIntakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [termsList, setTermsList] = useState([]);
  const [intakeName, setIntakeName] = useState('');
  const [selectedTermId, setSelectedTermId] = useState('');
  const [openingDate, setOpeningDate] = useState('2026-06-01');
  const [closingDate, setClosingDate] = useState('2026-12-31');
  const [status, setStatus] = useState('Open');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchIntakes = async () => {
    setLoading(true);
    const res = await Api.getIntakes();
    if (res.success && res.data) {
      setIntakes(res.data);
    }
    setLoading(false);
  };

  const loadTerms = async () => {
    const res = await Api.getTerms();
    if (res.success && res.data) {
      setTermsList(res.data);
      if (res.data.length > 0 && !selectedTermId) {
        setSelectedTermId(String(res.data[0].term_id));
      }
    }
  };

  useEffect(() => {
    fetchIntakes();
    loadTerms();
  }, []);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleCreateIntake = async () => {
    setErrorMsg(null);
    if (!intakeName.trim() || !selectedTermId || !openingDate || !closingDate) {
      setErrorMsg('All fields are required.');
      return;
    }
    setSaving(true);
    const res = await Api.createIntake(
      {
        intake_name: intakeName.trim(),
        term_id: Number(selectedTermId),
        opening_date: openingDate,
        closing_date: closingDate,
        status,
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      setIntakeName('');
      notify('Success', 'Intake created and class vacancies generated.');
      fetchIntakes();
    } else {
      setErrorMsg(res.message || 'Failed to create intake.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>Admission Intakes</Text>
          <Text style={styles.subTitle}>Application cycles and active admission windows</Text>
        </View>
        {Boolean(user?.role === 'Administrator' || user?.role === 'Registrar') && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setErrorMsg(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color={COLORS.surface} />
            <Text style={styles.addBtnText}>New Intake</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Intakes...</Text>
        </View>
      ) : intakes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Intakes Configured</Text>
          <Text style={styles.emptySubtitle}>Create an admission intake to open student registrations.</Text>
        </View>
      ) : (
        <FlatList
          data={intakes}
          keyExtractor={(item) => String(item.intake_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.intakeTitle}>{item.intake_name}</Text>
                  <Text style={styles.termSub}>
                    {item.academic_year} · {item.term_name}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusPill,
                    item.status === 'Open'
                      ? styles.openPill
                      : item.status === 'Planned'
                      ? styles.plannedPill
                      : styles.closedPill,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      item.status === 'Open'
                        ? styles.openPillText
                        : item.status === 'Planned'
                        ? styles.plannedPillText
                        : styles.closedPillText,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Window</Text>
                  <Text style={styles.metaVal}>{item.opening_date} to {item.closing_date}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Vacancies</Text>
                  <Text style={styles.metaVal}>{item.total_filled || 0} / {item.total_places || 0} Filled</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Applicants</Text>
                  <Text style={styles.metaVal}>{item.total_applicants || 0} Registered</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}

      {/* Modal: New Intake */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="calendar" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Launch Admission Intake</Text>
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

              <Text style={styles.label}>Intake Name *</Text>
              <TextInput
                style={styles.input}
                value={intakeName}
                onChangeText={setIntakeName}
                placeholder="e.g. 2026/2027 Main Intake"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>School Academic Term *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {termsList.map((t) => (
                  <TouchableOpacity
                    key={t.term_id}
                    style={[styles.chip, selectedTermId === String(t.term_id) && styles.chipActive]}
                    onPress={() => setSelectedTermId(String(t.term_id))}
                  >
                    <Text
                      style={[styles.chipText, selectedTermId === String(t.term_id) && styles.chipTextActive]}
                    >
                      {t.academic_year} · {t.term_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Opening Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={openingDate}
                onChangeText={setOpeningDate}
                placeholder="2026-06-01"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>Closing Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={closingDate}
                onChangeText={setClosingDate}
                placeholder="2026-12-31"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>Status</Text>
              <View style={styles.statusRow}>
                {['Open', 'Planned', 'Closed'].map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.statusOption, status === s && styles.statusOptionActive]}
                    onPress={() => setStatus(s)}
                  >
                    <Text style={[styles.statusOptionText, status === s && styles.statusOptionTextActive]}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleCreateIntake}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Create Intake</Text>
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
  intakeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  termSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  openPill: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
  },
  openPillText: {
    color: COLORS.success,
  },
  plannedPill: {
    backgroundColor: COLORS.infoBg,
    borderColor: COLORS.infoBorder,
  },
  plannedPillText: {
    color: COLORS.info,
  },
  closedPill: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
  },
  closedPillText: {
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
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
  },
  statusOptionActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  statusOptionText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  statusOptionTextActive: {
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
