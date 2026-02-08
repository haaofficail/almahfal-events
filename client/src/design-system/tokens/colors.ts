/**
 * Design System - Color Tokens
 * Single Source of Truth for all colors
 * 
 * مرجعية: PortalHeader.tsx (PORTAL_CONFIG) - الدستور الأعلى
 * محفل: var(--mahfal-primary) (عنابي/أحمر غامق)
 * السوق: var(--souq-primary) (بنفسجي فاتح)
 * نسق: var(--nasaq-primary) (أزرق فاتح)
 */

export const colorTokens = {
  // ═══════════════════════════════════════════════════════════════════════════════
  // MAHFAL COLORS - محفل (عنابي/أحمر غامق)
  // ═══════════════════════════════════════════════════════════════════════════════
  mahfal: {
    primary: 'var(--mahfal-primary)',        // var(--mahfal-primary) - عنابي
    primaryLight: 'var(--mahfal-primary-light)',    // #9a0023 - أفتح قليلاً
    primaryDark: 'var(--mahfal-primary-dark)',     // var(--mahfal-primary-dark) - أغمق
    secondary: 'var(--mahfal-primary)',       // نفس اللون الأساسي
    secondaryLight: 'var(--mahfal-primary-light)',
    secondaryDark: 'var(--mahfal-primary-dark)',
    gold: 'var(--muted-foreground)',
    goldLight: 'var(--muted-foreground)',
    goldDark: 'var(--muted-foreground)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // NASAQ COLORS - نسق (أزرق فاتح)
  // ═══════════════════════════════════════════════════════════════════════════════
  nasaq: {
    primary: 'var(--nasaq-primary)',         // var(--nasaq-primary) - أزرق فاتح
    primaryLight: 'var(--nasaq-primary-light)',    // #7BAEE0 - أفتح
    primaryDark: 'var(--nasaq-primary-dark)',     // var(--nasaq-primary-hover) - أغمق
    secondary: 'var(--nasaq-primary)',
    secondaryLight: 'var(--nasaq-primary-light)',
    secondaryDark: 'var(--nasaq-primary-dark)',
    accent: 'var(--nasaq-primary)',
    accentLight: 'var(--nasaq-primary-light)',
    accentDark: 'var(--nasaq-primary-dark)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // SOUQ COLORS - السوق (بنفسجي فاتح)
  // ═══════════════════════════════════════════════════════════════════════════════
  souq: {
    primary: 'var(--souq-primary)',          // var(--souq-primary) - بنفسجي فاتح
    primaryLight: 'var(--souq-primary-light)',     // #c99ee5 - أفتح
    primaryDark: 'var(--souq-primary-dark)',      // var(--souq-primary-hover) - أغمق
    secondary: 'var(--souq-primary)',
    secondaryLight: 'var(--souq-primary-light)',
    secondaryDark: 'var(--souq-primary-dark)',
    accent: 'var(--souq-primary)',
    accentLight: 'var(--souq-primary-light)',
    accentDark: 'var(--souq-primary-dark)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // ADMIN COLORS - الأدمن (محايد)
  // ═══════════════════════════════════════════════════════════════════════════════
  admin: {
    primary: 'var(--muted-foreground)',
    primaryLight: 'var(--muted-foreground)',
    primaryDark: 'var(--muted-foreground)',
    secondary: 'var(--muted-foreground)',
    accent: 'var(--muted-foreground)',
    accentLight: 'var(--muted-foreground)',
    accentDark: 'var(--muted-foreground)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // NEUTRAL COLORS - ألوان محايدة (مشتركة بين جميع الأنظمة)
  // ═══════════════════════════════════════════════════════════════════════════════
  neutral: {
    white: 'var(--muted-foreground)',
    black: 'var(--muted-foreground)',
    gray50: 'var(--muted-foreground)',
    gray100: 'var(--muted-foreground)',
    gray200: 'var(--muted-foreground)',
    gray300: 'var(--muted-foreground)',
    gray400: 'var(--muted-foreground)',
    gray500: 'var(--muted-foreground)',
    gray600: 'var(--muted-foreground)',
    gray700: 'var(--muted-foreground)',
    gray800: 'var(--muted-foreground)',
    gray900: 'var(--muted-foreground)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // STATUS COLORS - ألوان الحالات (مشتركة)
  // ═══════════════════════════════════════════════════════════════════════════════
  status: {
    success: 'var(--muted-foreground)',
    successBg: 'var(--muted-foreground)',
    error: 'var(--muted-foreground)',
    errorBg: 'var(--muted-foreground)',
    warning: 'var(--muted-foreground)',
    warningBg: 'var(--muted-foreground)',
    info: 'var(--muted-foreground)',
    infoBg: 'var(--muted-foreground)',
  },
} as const;

export type ColorTokens = typeof colorTokens;
