/**
 * Souq Theme - السوق (بنفسجي)
 * Primary brand color: Purple/Violet
 * Accent color: Pink-purple
 */

import { colorTokens } from '../tokens/colors';

export const souqTheme = {
  name: 'souq',
  displayName: 'السوق',
  
  colors: {
    // Primary brand colors
    primary: colorTokens.souq.primary,
    primaryLight: colorTokens.souq.primaryLight,
    primaryDark: colorTokens.souq.primaryDark,
    
    // Accent colors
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
  
  // CSS Variables mapping
  cssVariables: {
    '--brand-primary': colorTokens.souq.primary,
    '--brand-primary-light': colorTokens.souq.primaryLight,
    '--brand-primary-dark': colorTokens.souq.primaryDark,
    '--brand-accent': colorTokens.souq.accent,
    '--brand-accent-light': colorTokens.souq.accentLight,
    '--brand-accent-dark': colorTokens.souq.accentDark,
    
    '--primary': colorTokens.souq.primary,
    '--primary-foreground': colorTokens.neutral.white,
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
