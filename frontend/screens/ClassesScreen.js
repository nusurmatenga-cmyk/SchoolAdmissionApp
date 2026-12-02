// frontend/screens/ClassesScreen.js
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

export default function ClassesScreen({ user }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [className, setClassName] = useState('');
  const [stream, setStream] = useState('');
  const [schoolLevel, setSchoolLevel] = useState('Nursery');
  const [teacher, setTeacher] = useState('');
  const [capacity, setCapacity] = useState('30');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchClasses = async () => {
    setLoading(true);
    const params = {};
    if (levelFilter) params.school_level = levelFilter;
    const res = await Api.getClasses(params);
    if (res.success && res.data) {
      setClasses(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClasses();
  }, [levelFilter]);

  const notify = (title, msg) => {
    if (Platform.OS === 'web') {
      alert(`${title}: ${msg}`);
    } else {
      Alert.alert(title, msg);
    }
  };

  const handleCreateClass = async () => {
    setErrorMsg(null);
    if (!className.trim()) {
      setErrorMsg('Class name is required.');
      return;
    }
    setSaving(true);
    const res = await Api.createClass(
      {
        class_name: className.trim(),
        stream: stream.trim(),
        school_level: schoolLevel,
        class_teacher: teacher.trim(),
        capacity: parseInt(capacity, 10) || 30,
      },
      user?.user_id
    );
    setSaving(false);

    if (res.success) {
      setModalVisible(false);
      setClassName('');
      setStream('');
      setTeacher('');
      notify('Success', 'Class added successfully.');
      fetchClasses();
    } else {
      setErrorMsg(res.message || 'Failed to add class.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>School Classes</Text>
          <Text style={styles.subTitle}>Streams, teachers and seat capacities</Text>
        </View>
        {user?.role === 'Administrator' && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setErrorMsg(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color={COLORS.surface} />
            <Text style={styles.addBtnText}>New Class</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filtersScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
          {['', 'Nursery', 'Primary', 'Secondary'].map((lvl) => (
            <TouchableOpacity
              key={lvl || 'all'}
              style={[styles.filterChip, levelFilter === lvl && styles.filterChipActive]}
              onPress={() => setLevelFilter(lvl)}
            >
              <Text style={[styles.filterChipText, levelFilter === lvl && styles.filterChipTextActive]}>
                {lvl || 'All Levels'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading Classes...</Text>
        </View>
      ) : classes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="layers-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Classes Configured</Text>
          <Text style={styles.emptySubtitle}>Add classrooms and seat capacities to proceed.</Text>
        </View>
      ) : (
        <FlatList
          data={classes}
          keyExtractor={(item) => String(item.class_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.className}>{item.class_name}</Text>
                  {item.stream ? (
                    <Text style={styles.streamText}>Stream: {item.stream}</Text>
                  ) : null}
                </View>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelBadgeText}>{item.school_level}</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Class Teacher</Text>
                  <Text style={styles.metaVal}>{item.class_teacher || 'Unassigned'}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Class Capacity</Text>
                  <Text style={styles.metaVal}>{item.capacity || 'Unlimited'} Places</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}

      {/* Modal: Add Class */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <Ionicons name="layers" size={18} color={COLORS.surface} />
                <Text style={styles.modalTitle}>Create New Class</Text>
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

              <Text style={styles.label}>Class Name *</Text>
              <TextInput
                style={styles.input}
                value={className}
                onChangeText={setClassName}
                placeholder="e.g. Primary 3"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>Stream</Text>
              <TextInput
                style={styles.input}
                value={stream}
                onChangeText={setStream}
                placeholder="e.g. Rose, Blue, East"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>School Level</Text>
              <View style={styles.levelRow}>
                {['Nursery', 'Primary', 'Secondary'].map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    style={[styles.levelChip, schoolLevel === lvl && styles.levelChipActive]}
                    onPress={() => setSchoolLevel(lvl)}
                  >
                    <Text style={[styles.levelChipText, schoolLevel === lvl && styles.levelChipTextActive]}>
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Class Teacher</Text>
              <TextInput
                style={styles.input}
                value={teacher}
                onChangeText={setTeacher}
                placeholder="e.g. Mrs. Mary Namusoke"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.label}>Target Capacity</Text>
              <TextInput
                style={styles.input}
                value={capacity}
                onChangeText={setCapacity}
                keyboardType="numeric"
                placeholder="35"
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleCreateClass}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Class</Text>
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
  className: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  streamText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  levelBadge: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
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
  levelRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  levelChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
  },
  levelChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  levelChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  levelChipTextActive: {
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
