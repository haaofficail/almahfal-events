/**
 * Design System - Color Tokens
 * Single Source of Truth for all colors
 * 
 * مرجعية: DESIGN_SYSTEM.md
 * محفل: بنفسجي فاخر (#8B5CF6 → #A78BFA) + وردي (#EC4899) + ذهبي (#F59E0B)
 * نسق: وردي-بنفسجي (#EC4899 → #A855F7)
 * السوق: برتقالي نابض (#F59E0B → #FBBF24)
 * الأدمن: أزرق محايد (#3B82F6 → #60A5FA)
 */

export const colorTokens = {
  // ═══════════════════════════════════════════════════════════════════════════════
  // MAHFAL COLORS - محفل (بنفسجي فاخر + وردي + ذهبي)
  // ═══════════════════════════════════════════════════════════════════════════════
  mahfal: {
    primary: 'var(--souq-primary)',        // #8B5CF6 - بنفسجي راقي
    primaryLight: 'var(--souq-primary-light)',    // #A78BFA - بنفسجي فاتح
    primaryDark: 'var(--souq-primary-dark)',     // #7C3AED - بنفسجي داكن
    secondary: 'var(--mahfal-primary)',       // #EC4899 - وردي فاخر
    secondaryLight: 'var(--mahfal-primary-light)',  // #F472B6 - وردي فاتح
    secondaryDark: 'var(--muted-foreground)',   // #DB2777 - وردي داكن
    gold: 'var(--muted-foreground)',             // #F59E0B - ذهبي
    goldLight: 'var(--muted-foreground)',        // #FBBF24 - ذهبي فاتح
    goldDark: 'var(--muted-foreground)',         // #D97706 - ذهبي داكن
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // NASAQ COLORS - نسق (وردي-بنفسجي مبتكر)
  // ═══════════════════════════════════════════════════════════════════════════════
  nasaq: {
    primary: 'var(--mahfal-primary)',         // #EC4899 - وردي
    primaryLight: 'var(--mahfal-primary-light)',    // #F472B6 - وردي فاتح
    primaryDark: 'var(--muted-foreground)',     // #DB2777 - وردي داكن
    secondary: 'var(--muted-foreground)',       // #A855F7 - بنفسجي
    secondaryLight: 'var(--muted-foreground)',  // #C084FC - بنفسجي فاتح
    secondaryDark: 'var(--muted-foreground)',   // #9333EA - بنفسجي داكن
    accent: 'var(--muted-foreground)',           // #FBBF24 - ذهبي
    accentLight: 'var(--muted-foreground)',
    accentDark: 'var(--muted-foreground)',
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // SOUQ COLORS - السوق (برتقالي نابض)
  // ═══════════════════════════════════════════════════════════════════════════════
  souq: {
    primary: 'var(--muted-foreground)',          // #F59E0B - برتقالي
    primaryLight: 'var(--muted-foreground)',     // #FBBF24 - برتقالي فاتح
    primaryDark: 'var(--muted-foreground)',      // #D97706 - برتقالي داكن
    secondary: 'var(--muted-foreground)',        // #EF4444 - أحمر
    secondaryLight: 'var(--muted-foreground)',   // #F87171 - أحمر فاتح
    secondaryDark: 'var(--muted-foreground)',    // #DC2626 - أحمر داكن
    accent: 'var(--souq-primary)',          // #8B5CF6 - بنفسجي
    accentLight: 'var(--souq-primary-light)',     // #A78BFA - بنفسجي فاتح
    accentDark: 'var(--souq-primary-dark)',      // #7C3AED - بنفسجي داكن
  },

  // ═══════════════════════════════════════════════════════════════════════════════
  // ADMIN COLORS - الأدمن (أزرق محايد احترافي)
  // ═══════════════════════════════════════════════════════════════════════════════
  admin: {
    primary: 'var(--muted-foreground)',         // #3B82F6 - أزرق
    primaryLight: 'var(--muted-foreground)',    // #60A5FA - أزرق فاتح
    primaryDark: 'var(--muted-foreground)',     // #2563EB - أزرق داكن
    secondary: 'var(--muted-foreground)',       // #6B7280 - رمادي محايد
    accent: 'var(--muted-foreground)',          // #10B981 - أخضر
    accentLight: 'var(--muted-foreground)',     // #34D399 - أخضر فاتح
    accentDark: 'var(--muted-foreground)',      // #059669 - أخضر داكن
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
  // STATUS COLORS - ألوان الحالة (مشتركة)
  // ═══════════════════════════════════════════════════════════════════════════════
  status: {
    success: 'var(--muted-foreground)',         // #10B981
    successBg: 'var(--muted-foreground)',       // #D1FAE5
    successDark: 'var(--muted-foreground)',     // #065F46
    error: 'var(--muted-foreground)',            // #EF4444
    errorBg: 'var(--muted-foreground)',          // #FEE2E2
    errorDark: 'var(--muted-foreground)',        // #991B1B
    warning: 'var(--muted-foreground)',          // #F59E0B
    warningBg: 'var(--muted-foreground)',        // #FEF3C7
    warningDark: 'var(--muted-foreground)',      // #92400E
    info: 'var(--muted-foreground)',            // #3B82F6
    infoBg: 'var(--muted-foreground)',          // #DBEAFE
    infoDark: 'var(--muted-foreground)',        // #1E40AF
  },
} as const;

export type ColorTokens = typeof colorTokens;
