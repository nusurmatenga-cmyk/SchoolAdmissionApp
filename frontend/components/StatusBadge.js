// frontend/components/StatusBadge.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function StatusBadge({ status, size = 'normal' }) {
  const conf = COLORS.status[status] || {
    bg: COLORS.primarySoft,
    text: COLORS.primaryDark,
    border: COLORS.primaryBorder,
  };

  const isSmall = size === 'small';

  return (
    <View style={[styles.badge, { backgroundColor: conf.bg, borderColor: conf.border }, isSmall && styles.badgeSmall]}>
      <Text style={[styles.text, { color: conf.text }, isSmall && styles.textSmall]}>
        {status || 'Unknown'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  textSmall: {
    fontSize: 10,
  },
});
