// frontend/screens/AuditLogScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { Api } from '../services/api';

export default function AuditLogScreen() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    const params = {};
    if (actionFilter) params.action = actionFilter;
    const res = await Api.getAuditLog(params);
    if (res.success && res.data) {
      setLogs(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  const getActionColor = (action) => {
    switch (action) {
      case 'LOGIN':
        return '#2563EB';
      case 'INSERT':
        return COLORS.success;
      case 'UPDATE':
        return '#D97706';
      case 'DELETE':
        return COLORS.danger;
      default:
        return COLORS.primary;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.title}>System Audit Trail</Text>
          <Text style={styles.subTitle}>Activity history and immutable security logs</Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={fetchLogs}>
          <Ionicons name="refresh" size={17} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filtersScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
          {['', 'LOGIN', 'INSERT', 'UPDATE', 'DELETE'].map((af) => (
            <TouchableOpacity
              key={af || 'all'}
              style={[styles.filterChip, actionFilter === af && styles.filterChipActive]}
              onPress={() => setActionFilter(af)}
            >
              <Text style={[styles.filterChipText, actionFilter === af && styles.filterChipTextActive]}>
                {af || 'All Actions'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Fetching Audit Records...</Text>
        </View>
      ) : logs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="shield-outline" size={48} color={COLORS.primaryLight} />
          <Text style={styles.emptyTitle}>No Log Entries Found</Text>
          <Text style={styles.emptySubtitle}>No records under selected action filter.</Text>
        </View>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => String(item.log_id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const actColor = getActionColor(item.action);
            return (
              <View style={[styles.card, SHADOWS.card]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.actionTag, { backgroundColor: `${actColor}15`, borderColor: actColor }]}>
                    <Text style={[styles.actionTagText, { color: actColor }]}>{item.action}</Text>
                  </View>
                  <Text style={styles.tableText}>{item.table_affected}</Text>
                  <Text style={styles.timeText}>{item.action_time}</Text>
                </View>

                <Text style={styles.detailsText}>{item.details || 'No details'}</Text>

                <View style={styles.footerRow}>
                  <Ionicons name="person-circle-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.userText}>
                    {item.full_name || item.username || 'System User'} {item.role ? `(${item.role})` : ''}
                  </Text>
                  {item.record_id ? (
                    <Text style={styles.recordText}>ID: {item.record_id}</Text>
                  ) : null}
                </View>
              </View>
            );
          }}
        />
      )}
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
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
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
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 8,
  },
  actionTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  tableText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textDark,
    flex: 1,
  },
  timeText: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  detailsText: {
    fontSize: 12,
    color: COLORS.textDark,
    marginVertical: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.background,
  },
  userText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    fontWeight: '600',
    flex: 1,
  },
  recordText: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
});
