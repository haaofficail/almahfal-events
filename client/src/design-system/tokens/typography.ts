/**
 * Design System - Typography Tokens
 * Single Source of Truth for fonts, sizes, weights
 * 
 * مرجعية: DESIGN_SYSTEM.md
 * Primary (Arabic): IBM Plex Sans Arabic
 * Secondary (Arabic): IBM Plex Sans Arabic
 * Primary (English): Inter, SF Pro Display
 * Mono: Fira Code, JetBrains Mono
 */

export const typographyTokens = {
  fontFamily: {
    primary: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    secondary: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    english: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    mono: "'Fira Code', 'JetBrains Mono', 'Courier New', monospace",
  },

  // Modular Scale 1.25
  fontSize: {
    xs: '0.75rem',       // 12px
    sm: '0.875rem',      // 14px
    base: '1rem',        // 16px
    lg: '1.25rem',       // 20px
    xl: '1.5rem',        // 24px
    '2xl': '1.875rem',   // 30px
    '3xl': '2.25rem',    // 36px
    '4xl': '3rem',       // 48px
    '5xl': '3.75rem',    // 60px
    '6xl': '4.5rem',     // 72px
  },

  lineHeight: {
    xs: '1.33',     // 16px for 12px
    sm: '1.43',     // 20px for 14px
    base: '1.5',    // 24px for 16px
    lg: '1.4',      // 28px for 20px
    xl: '1.33',     // 32px for 24px
    '2xl': '1.2',   // 36px for 30px
    '3xl': '1.11',  // 40px for 36px
    '4xl': '1',     // 48px for 48px
    '5xl': '1',     // 60px for 60px
    '6xl': '1',     // 72px for 72px
  },

  fontWeight: {
    light: '300',      // للنصوص الثانوية الكبيرة
    normal: '400',     // للنصوص الأساسية
    medium: '500',     // للعناوين الفرعية
    semibold: '600',   // للعناوين الرئيسية
    bold: '700',       // للتأكيد القوي
    extrabold: '800',  // للعناوين الكبيرة فقط
  },

  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
} as const;

export type TypographyTokens = typeof typographyTokens;
