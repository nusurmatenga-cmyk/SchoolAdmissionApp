// frontend/components/ServerSettingsModal.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';

export default function ServerSettingsModal({ visible, onClose, onSaved }) {
  const [url, setUrl] = useState(getApiBaseUrl());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      let target = url.trim().replace(/\/+$/, '');
      target = target
        .replace('/aems/schoolAdmissionApp/backend/api', '/School%20Admission%20matenga/schoolAdmissionApp/backend/api')
        .replace('/aems/backend/api', '/School%20Admission%20matenga/schoolAdmissionApp/backend/api');
      if (!target.endsWith('/api') && !target.endsWith('/backend/api')) {
        target += '/School%20Admission%20matenga/schoolAdmissionApp/backend/api';
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${target}/terms.php`, { signal: controller.signal });
      clearTimeout(timeoutId);
      const json = await res.json();
      if (json && json.success !== undefined) {
        setTestResult({ success: true, message: 'Server connection verified! MySQL and Apache are online.' });
      } else {
        setTestResult({ success: false, message: 'Server reached, but unexpected response.' });
      }
    } catch (e) {
      setTestResult({ success: false, message: `Connection failed: ${e.message || 'Check IP and Wi-Fi.'}` });
    }
    setTesting(false);
  };

  const handleSave = async () => {
    const saved = await setApiBaseUrl(url);
    if (onSaved) onSaved(saved);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="hardware-chip" size={20} color={COLORS.primary} />
              <Text style={styles.title}>Server Connection</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.helperText}>
            For Expo Go on a physical phone, use the laptop&apos;s Wi-Fi IP address so the phone can reach XAMPP.
          </Text>

          <Text style={styles.inputLabel}>API Base URL</Text>
          <TextInput
            style={styles.input}
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            placeholder="http://10.77.48.230/School%20Admission%20matenga/schoolAdmissionApp/backend/api"
            placeholderTextColor={COLORS.textMuted}
          />

          {/* Quick presets */}
          <View style={styles.presetsRow}>
            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => setUrl('http://10.77.48.230/School%20Admission%20matenga/schoolAdmissionApp/backend/api')}
            >
              <Text style={styles.presetText}>LAN IP (10.77.48.230)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.presetChip}
              onPress={() => setUrl('http://localhost/School%20Admission%20matenga/schoolAdmissionApp/backend/api')}
            >
              <Text style={styles.presetText}>Localhost</Text>
            </TouchableOpacity>
          </View>

          {/* Test Status Banner */}
          {testResult && (
            <View style={[styles.testBox, testResult.success ? styles.testSuccess : styles.testError]}>
              <Ionicons
                name={testResult.success ? 'checkmark-circle' : 'alert-circle'}
                size={16}
                color={testResult.success ? COLORS.success : COLORS.danger}
              />
              <Text style={[styles.testText, { color: testResult.success ? COLORS.success : COLORS.danger }]}>
                {testResult.message}
              </Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.testBtn} onPress={handleTest} disabled={testing}>
              {testing ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Text style={styles.testBtnText}>Test Ping</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save & Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 380,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textDark,
    marginBottom: 8,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  presetChip: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  presetText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  testBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  testSuccess: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
  },
  testError: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
  },
  testText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  testBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
  },
  testBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },
  saveBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.surface,
  },
});
