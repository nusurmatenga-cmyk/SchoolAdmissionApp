// frontend/components/StatCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';

export default function StatCard({ title, value, icon, subtext, color = COLORS.primary, onPress }) {
  const CardContainer = onPress ? TouchableOpacity : View;

  return (
    <CardContainer style={[styles.card, SHADOWS.card]} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text style={[styles.value, { color }]}>{value ?? 0}</Text>
      </View>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {subtext ? <Text style={styles.subtext}>{subtext}</Text> : null}
    </CardContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    flex: 1,
    minWidth: '45%',
    margin: 5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  subtext: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
