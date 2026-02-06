/**
 * Design System - Shadow Tokens
 * Single Source of Truth for box shadows
 * 
 * مرجعية: DESIGN_SYSTEM.md
 * Elevation System (8 مستويات) + Colored Shadows
 */

export const shadowTokens = {
  // ═══════════════════════════════════════════════════════════════════════════════
  // ELEVATION SYSTEM - 8 مستويات
  // ═══════════════════════════════════════════════════════════════════════════════
  none: 'none',
  
  // Level 1 - Hover
  level1: '0 2px 4px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
  
  // Level 2 - Card
  level2: '0 4px 8px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.03)',
  
  // Level 3 - Raised
  level3: '0 8px 16px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.04)',
  
  // Level 4 - Modal
  level4: '0 16px 32px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)',
  
  // Level 5 - Dropdown
  level5: '0 24px 48px rgba(0,0,0,0.16), 0 12px 24px rgba(0,0,0,0.08)',
  
  // Level 6 - Sticky
  level6: '0 32px 64px rgba(0,0,0,0.20), 0 16px 32px rgba(0,0,0,0.10)',
  
  // Level 7 - Overlay
  level7: '0 48px 96px rgba(0,0,0,0.24), 0 24px 48px rgba(0,0,0,0.12)',
  
  // Inner shadow
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',

  // ═══════════════════════════════════════════════════════════════════════════════
  // COLORED SHADOWS - للتميز
  // ═══════════════════════════════════════════════════════════════════════════════
  primary: '0 8px 24px rgba(139,92,246,0.15)',     // بنفسجي
  success: '0 8px 24px rgba(16,185,129,0.15)',     // أخضر
  error: '0 8px 24px rgba(239,68,68,0.15)',        // أحمر
  warning: '0 8px 24px rgba(245,158,11,0.15)',     // برتقالي
  info: '0 8px 24px rgba(59,130,246,0.15)',        // أزرق
  pink: '0 8px 24px rgba(236,72,153,0.15)',        // وردي

  // ═══════════════════════════════════════════════════════════════════════════════
  // LEGACY ALIASES (backward compatibility)
  // ═══════════════════════════════════════════════════════════════════════════════
  sm: '0 2px 4px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
  md: '0 4px 8px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.03)',
  lg: '0 8px 16px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.04)',
  xl: '0 16px 32px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)',
  '2xl': '0 24px 48px rgba(0,0,0,0.16), 0 12px 24px rgba(0,0,0,0.08)',
} as const;

export type ShadowTokens = typeof shadowTokens;
