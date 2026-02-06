/**
 * Design System - Border Radius Tokens
 * Single Source of Truth for border radius values
 * 
 * مرجعية: DESIGN_SYSTEM.md - Smooth Curves
 */

export const radiiTokens = {
  none: '0px',
  xs: '2px',       // للعناصر الصغيرة
  sm: '4px',       // للأزرار الصغيرة
  base: '6px',     // الافتراضي
  md: '8px',       // للبطاقات
  lg: '12px',      // للبطاقات الكبيرة
  xl: '16px',      // للمودالات
  '2xl': '24px',   // للعناصر الكبيرة
  '3xl': '32px',   // للعناصر الضخمة
  full: '9999px',  // للدوائر
} as const;

export type RadiiTokens = typeof radiiTokens;
