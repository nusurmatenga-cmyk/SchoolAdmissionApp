// frontend/screens/PaymentsScreen.js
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

export default function PaymentsScreen({ user, onSelectApplicant }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [applicantsList, setApplicantsList] = useState([]);
  const [selectedApplicantId, setSelectedApplicantId] = useState('');
  const [payType, setPayType] = useState('Admission Fee');
  const [amount, setAmount] = useState('150000');
  const [method, setMethod] = useState('Cash');
  const [receiptNo, setReceiptNo] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (typeFilter) params.payment_type = typeFilter;
    const res = await Api.getPayments(params);
    if (res.success && res.data) {
      setPayments(res.data);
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
    fetchPayments();
    loadApplicants();
  }, [search, typeFilter]);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleCreatePayment = async () => {
    setErrorMsg(null);
    if (!selectedApplicantId || !amount || parseFloat(amount) <= 0) {
      setErrorMsg('Please select applicant and enter valid amount.');
      return;
    }
    setSaving(true);
    const res = await Api.createPayment(
      {
        applicant_id: Number(selectedApplicantId),
        payment_type: payType,
        amount: parseFloat(amount),
        method,
        receipt_no: receiptNo.trim() || undefined,
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      setReceiptNo('');
      notify('Success', `Payment logged! Receipt No: ${res.data?.receipt_no}`);
      fetchPayments();
    } else {
      setErrorMsg(res.message || 'Failed to record payment.');
    }
  };

  const totalRevenue = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

  return (
    <View style={styles.container}>
      {/* Financial Overview Banner */}
      <View style={[styles.summaryCard, SHADOWS.card]}>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summaryLabel}>Total Collections</Text>
            <Text style={styles.summaryValue}>UGX {totalRevenue.toLocaleString()}</Text>
            <Text style={styles.summarySub}>{payments.length} verified receipts</Text>
          </View>
          {Boolean(user?.role === 'Registrar' || user?.role === 'Administrator') && (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                setErrorMsg(null);
                setModalVisible(true);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={18} color={COLORS.surface} />
              <Text style={styles.addBtnText}>Log Payment</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search receipt or applicant..."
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

      <View style={styles.filtersScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
          {['', 'Application Fee', 'Admission Fee', 'Assessment Fee'].map((tf) => (
            <TouchableOpacity
              key={tf || 'all'}
              style={[styles.filterChip, typeFilter === tf && styles.filterChipActive]}
              onPress={() => setTypeFilter(tf)}
            >
              <Text style={[styles.filterChipText, typeFilter === tf && styles.filterChipTextActive]}>
                {tf || 'All Payments'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Payments List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Payment Receipts...</Text>
        </View>
      ) : payments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="wallet-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Payments Found</Text>
          <Text style={styles.emptySubtitle}>No fees have been recorded under this criteria.</Text>
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => String(item.payment_id)}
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

                <View style={styles.amountPill}>
                  <Text style={styles.amountPillText}>
                    UGX {Number(item.amount).toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Receipt No</Text>
                  <Text style={styles.receiptText}>{item.receipt_no}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Fee Type</Text>
                  <Text style={styles.metaVal}>{item.payment_type}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Method</Text>
                  <Text style={styles.metaVal}>{item.method}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Date</Text>
                  <Text style={styles.metaVal}>{item.payment_date}</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}

      {/* Modal: Record Fee Payment */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="cash" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Record Fee Payment</Text>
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

              <Text style={styles.label}>Fee Type *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {['Admission Fee', 'Application Fee', 'Assessment Fee'].map((pt) => (
                  <TouchableOpacity
                    key={pt}
                    style={[styles.chip, payType === pt && styles.chipActive]}
                    onPress={() => setPayType(pt)}
                  >
                    <Text style={[styles.chipText, payType === pt && styles.chipTextActive]}>{pt}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Amount (UGX) *</Text>
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="150000"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>Payment Method</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {['Cash', 'Bank Deposit', 'Mobile Money', 'Cheque'].map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.chip, method === m && styles.chipActive]}
                    onPress={() => setMethod(m)}
                  >
                    <Text style={[styles.chipText, method === m && styles.chipTextActive]}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Receipt Number (Auto-assigned if empty)</Text>
              <TextInput
                style={styles.input}
                value={receiptNo}
                onChangeText={setReceiptNo}
                placeholder="REC-2026-..."
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleCreatePayment}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Log Payment</Text>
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
  summaryCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  summarySub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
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
    paddingVertical: 6,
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
  filtersScroll: {
    paddingBottom: 6,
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
  amountPill: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  amountPillText: {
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
  receiptText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  metaVal: {
    fontSize: 11,
    fontWeight: '600',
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
