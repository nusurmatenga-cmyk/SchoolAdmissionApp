// frontend/constants/theme.js
// Global Pink Aesthetic Design System for AEMS

export const COLORS = {
  // Primary Pink Palette
  primary: '#E11D48',         // Rose 600 - Main Brand
  primaryDark: '#BE123C',     // Rose 700 - Active / Pressed
  primaryLight: '#FDA4AF',    // Rose 300 - Highlights
  primarySoft: '#FFF1F2',     // Rose 50 - Card / Chip Background
  primaryBorder: '#FECDD3',   // Rose 200 - Borders

  // Deep Accents
  accent: '#9F1239',          // Rose 800 - Header Text / Icons
  accentDark: '#881337',      // Rose 900 - High Contrast
  pinkBadge: '#FCE7F3',       // Pink 100 - Pill Backgrounds

  // Canvas & Surfaces
  background: '#FFF5F7',      // Ultra Soft Pink Wash Canvas
  surface: '#FFFFFF',         // Pure White Cards
  surfaceAlt: '#FDF2F8',      // Soft Pink Surface
  surfaceBorder: '#FCE7F3',   // Subtle Border
  border: '#FBCFE8',          // Divider Lines

  // High Readability Typography
  textHeader: '#881337',      // Bold Pink Headings
  textDark: '#0F172A',        // Dark Slate Body Text
  textMuted: '#64748B',       // Subtitle / Placeholder
  textLight: '#FFFFFF',       // Light on dark button

  // Semantic Status Colors
  success: '#059669',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',

  warning: '#D97706',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',

  danger: '#E11D48',
  dangerBg: '#FFF1F2',
  dangerBorder: '#FECDD3',

  info: '#2563EB',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',

  // Status Badges
  status: {
    Submitted: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
    Shortlisted: { bg: '#FDF4FF', text: '#9333EA', border: '#F0ABFC' },
    Assessed: { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' },
    Offered: { bg: '#FCE7F3', text: '#BE185D', border: '#FBCFE8' },
    Accepted: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
    Enrolled: { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
    Waitlisted: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
    Rejected: { bg: '#FFF1F2', text: '#BE123C', border: '#FECDD3' },
  }
};

export const SHADOWS = {
  card: {
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  float: {
    shadowColor: '#9F1239',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
};
