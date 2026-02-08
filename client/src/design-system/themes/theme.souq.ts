/**
 * Souq Theme - السوق (بنفسجي فاتح)
 * مرجعية: PortalHeader.tsx (PORTAL_CONFIG) - الدستور الأعلى
 * Primary: var(--souq-primary) (بنفسجي فاتح)
 * Hover: var(--souq-primary-hover) (أغمق)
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
    primary: 'linear-gradient(135deg, var(--souq-primary), var(--souq-primary-hover))',
    secondary: 'linear-gradient(90deg, var(--souq-primary), var(--souq-primary-hover))',
    accent: 'radial-gradient(circle, var(--souq-primary), var(--souq-primary-hover))',
    hero: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-hover) 50%, var(--souq-primary) 100%)',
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
