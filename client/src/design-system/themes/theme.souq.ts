/**
 * Souq Theme - السوق (برتقالي نابض)
 * مرجعية: DESIGN_SYSTEM.md
 * Primary: #F59E0B → #FBBF24 (برتقالي)
 * Secondary: #EF4444 → #F87171 (أحمر)
 * Accent: #8B5CF6 → #A78BFA (بنفسجي)
 */

import { colorTokens } from '../tokens/colors';

export const souqTheme = {
  name: 'souq',
  displayName: 'السوق',
  
  colors: {
    // Primary brand colors (برتقالي)
    primary: colorTokens.souq.primary,
    primaryLight: colorTokens.souq.primaryLight,
    primaryDark: colorTokens.souq.primaryDark,
    
    // Secondary colors (أحمر)
    secondary: colorTokens.souq.secondary,
    secondaryLight: colorTokens.souq.secondaryLight,
    secondaryDark: colorTokens.souq.secondaryDark,
    
    // Accent colors (بنفسجي)
    accent: colorTokens.souq.accent,
    accentLight: colorTokens.souq.accentLight,
    accentDark: colorTokens.souq.accentDark,
    
    // Semantic colors
    background: colorTokens.neutral.white,
    foreground: colorTokens.neutral.black,
    
    // Card colors
    card: colorTokens.neutral.white,
    cardForeground: colorTokens.neutral.black,
    
    // Muted colors
    muted: colorTokens.neutral.gray100,
    mutedForeground: colorTokens.neutral.gray600,
    
    // Border colors
    border: colorTokens.neutral.gray200,
    input: colorTokens.neutral.gray100,
    ring: colorTokens.souq.primary,
    
    // Status colors
    success: colorTokens.status.success,
    successBg: colorTokens.status.successBg,
    error: colorTokens.status.error,
    errorBg: colorTokens.status.errorBg,
    warning: colorTokens.status.warning,
    warningBg: colorTokens.status.warningBg,
    info: colorTokens.status.info,
    infoBg: colorTokens.status.infoBg,
  },
  
  // Gradients (مبتكرة حسب DESIGN_SYSTEM.md)
  gradients: {
    primary: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
    secondary: 'linear-gradient(90deg, #EF4444, #F87171)',
    accent: 'radial-gradient(circle, #8B5CF6, #A78BFA)',
    hero: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 50%, #8B5CF6 100%)',
  },
  
  // CSS Variables mapping
  cssVariables: {
    '--brand-primary': colorTokens.souq.primary,
    '--brand-primary-light': colorTokens.souq.primaryLight,
    '--brand-primary-dark': colorTokens.souq.primaryDark,
    '--brand-secondary': colorTokens.souq.secondary,
    '--brand-accent': colorTokens.souq.accent,
    '--brand-accent-light': colorTokens.souq.accentLight,
    '--brand-accent-dark': colorTokens.souq.accentDark,
    
    '--primary': colorTokens.souq.primary,
    '--primary-foreground': colorTokens.neutral.black,
    '--secondary': colorTokens.souq.secondary,
    '--secondary-foreground': colorTokens.neutral.white,
    '--accent': colorTokens.souq.accent,
    '--accent-foreground': colorTokens.neutral.white,
    
    '--background': colorTokens.neutral.white,
    '--foreground': colorTokens.neutral.black,
    '--card': colorTokens.neutral.white,
    '--card-foreground': colorTokens.neutral.black,
    '--muted': colorTokens.neutral.gray100,
    '--muted-foreground': colorTokens.neutral.gray600,
    '--border': colorTokens.neutral.gray200,
    '--input': colorTokens.neutral.gray100,
    '--ring': colorTokens.souq.primary,
  },
} as const;

export type SouqTheme = typeof souqTheme;
