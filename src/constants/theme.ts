/**
 * Extended theme for the Expense Tracker app.
 * Kept alongside the original tokens so existing components still compile.
 */

import '@/global.css';

import { Platform } from 'react-native';

// ─── Original tokens (kept for backward-compat) ──────────────────────────────

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

// ─── App design tokens ───────────────────────────────────────────────────────

export const AppColors = {
  /** Page background — deepest dark */
  bg: '#0D0D1A',
  /** Slightly lifted surface for sections */
  surface: '#141428',
  /** Card background */
  card: '#1A1A35',
  /** Primary accent — indigo-violet */
  accent: '#7C6FF7',
  accentLight: '#A89CF7',
  accentGlow: 'rgba(124, 111, 247, 0.15)',
  accentBorder: 'rgba(124, 111, 247, 0.3)',
  /** Text */
  textPrimary: '#EEEEFF',
  textSecondary: '#8080A0',
  textMuted: '#505070',
  /** Semantic */
  success: '#4CAF86',
  danger: '#FF4D6D',
  dangerBg: 'rgba(255,77,109,0.12)',
  dangerBorder: 'rgba(255,77,109,0.3)',
  warning: '#FFB347',
  /** Borders / dividers */
  border: '#252540',
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 24,
  pill: 100,
} as const;

export const Shadow = Platform.select({
  ios: {
    card: {
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
    },
    accent: {
      shadowColor: '#7C6FF7',
      shadowOpacity: 0.4,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
    },
  },
  default: {
    card: { elevation: 4 },
    accent: { elevation: 8 },
  },
});
