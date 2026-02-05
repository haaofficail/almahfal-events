/**
 * Design System - Border Radius Tokens
 * Single Source of Truth for border radius
 */

export const radiiTokens = {
  none: '0',
  sm: '0.5rem',     // 8px
  md: '0.75rem',    // 12px
  lg: '1rem',       // 16px
  xl: '1.5rem',     // 24px
  '2xl': '2rem',    // 32px
  full: '9999px',   // Full circle
} as const;

export type RadiiTokens = typeof radiiTokens;
