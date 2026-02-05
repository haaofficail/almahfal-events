/**
 * Design System - Color Tokens
 * Single Source of Truth for all colors
 * 
 * استخدام oklch للألوان (modern, perceptually uniform)
 */

export const colorTokens = {
  // ═══════════════════════════════════════════════════════════════════════════════
  // MAHFAL COLORS - محفل (عنابي + ذهبي)
  // ═══════════════════════════════════════════════════════════════════════════════
  mahfal: {
    primary: 'oklch(0.35 0.15 15)',      // #8B1538 - Mahfal Maroon
    primaryLight: 'oklch(0.45 0.12 15)',
    primaryDark: 'oklch(0.28 0.15 15)',
    gold: 'oklch(0.75 0.15 85)',         // Gold accent
    goldLight: 'oklch(0.85 0.10 85)',
    goldDark: 'oklch(0.65 0.18 85)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // SOUQ COLORS - السوق (بنفسجي)
  // ═══════════════════════════════════════════════════════════════════════════════
  souq: {
    primary: 'oklch(0.60 0.24 295)',     // Purple/Violet
    primaryLight: 'oklch(0.70 0.20 295)',
    primaryDark: 'oklch(0.50 0.26 295)',
    accent: 'oklch(0.65 0.22 310)',      // Pink-purple accent
    accentLight: 'oklch(0.75 0.18 310)',
    accentDark: 'oklch(0.55 0.24 310)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // NASAQ COLORS - نسق (أزرق)
  // ═══════════════════════════════════════════════════════════════════════════════
  nasaq: {
    primary: 'oklch(0.55 0.20 250)',     // Blue
    primaryLight: 'oklch(0.65 0.16 250)',
    primaryDark: 'oklch(0.45 0.22 250)',
    accent: 'oklch(0.60 0.18 230)',      // Light blue accent
    accentLight: 'oklch(0.70 0.14 230)',
    accentDark: 'oklch(0.50 0.20 230)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // NEUTRAL COLORS - ألوان محايدة (مشتركة بين جميع الأنظمة)
  // ═══════════════════════════════════════════════════════════════════════════════
  neutral: {
    white: 'oklch(1 0 0)',
    black: 'oklch(0.15 0 0)',
    gray50: 'oklch(0.99 0 0)',
    gray100: 'oklch(0.97 0 0)',
    gray200: 'oklch(0.94 0 0)',
    gray300: 'oklch(0.89 0 0)',
    gray400: 'oklch(0.75 0 0)',
    gray500: 'oklch(0.60 0 0)',
    gray600: 'oklch(0.45 0 0)',
    gray700: 'oklch(0.35 0 0)',
    gray800: 'oklch(0.25 0 0)',
    gray900: 'oklch(0.15 0 0)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // STATUS COLORS - ألوان الحالة (مشتركة)
  // ═══════════════════════════════════════════════════════════════════════════════
  status: {
    success: 'oklch(0.65 0.18 145)',      // Green
    successBg: 'oklch(0.95 0.05 145)',
    error: 'oklch(0.55 0.22 25)',         // Red
    errorBg: 'oklch(0.95 0.05 25)',
    warning: 'oklch(0.75 0.15 85)',       // Yellow/Orange
    warningBg: 'oklch(0.97 0.05 85)',
    info: 'oklch(0.55 0.15 250)',         // Blue
    infoBg: 'oklch(0.95 0.05 250)',
  },
} as const;

export type ColorTokens = typeof colorTokens;
