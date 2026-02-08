/**
 * Mahfal Theme - محفل (عنابي/أحمر غامق)
 * مرجعية: PortalHeader.tsx (PORTAL_CONFIG) - الدستور الأعلى
 * Primary: var(--mahfal-primary) (عنابي/أحمر غامق)
 * Hover: var(--mahfal-primary-dark) (أغمق)
 */

import { colorTokens } from '../tokens/colors';

export const mahfalTheme = {
  name: 'mahfal',
  displayName: 'محفل',
  
  colors: {
    // Primary brand colors (بنفسجي فاخر)
    primary: colorTokens.mahfal.primary,
    primaryLight: colorTokens.mahfal.primaryLight,
    primaryDark: colorTokens.mahfal.primaryDark,
    
    // Secondary colors (وردي)
    secondary: colorTokens.mahfal.secondary,
    secondaryLight: colorTokens.mahfal.secondaryLight,
    secondaryDark: colorTokens.mahfal.secondaryDark,
    
    // Accent colors (ذهبي)
    accent: colorTokens.mahfal.gold,
    accentLight: colorTokens.mahfal.goldLight,
    accentDark: colorTokens.mahfal.goldDark,
    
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
    ring: colorTokens.mahfal.primary,
    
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
    primary: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-dark))',
    secondary: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-dark))',
    accent: 'radial-gradient(circle, var(--mahfal-primary), var(--mahfal-primary-dark))',
    hero: 'linear-gradient(135deg, var(--mahfal-primary) 0%, var(--mahfal-primary-dark) 50%, var(--mahfal-primary) 100%)',
  },
  
  // CSS Variables mapping
  cssVariables: {
    '--brand-primary': colorTokens.mahfal.primary,
    '--brand-primary-light': colorTokens.mahfal.primaryLight,
    '--brand-primary-dark': colorTokens.mahfal.primaryDark,
    '--brand-secondary': colorTokens.mahfal.secondary,
    '--brand-accent': colorTokens.mahfal.gold,
    '--brand-accent-light': colorTokens.mahfal.goldLight,
    '--brand-accent-dark': colorTokens.mahfal.goldDark,
    
    '--primary': colorTokens.mahfal.primary,
    '--primary-foreground': colorTokens.neutral.white,
    '--secondary': colorTokens.mahfal.secondary,
    '--secondary-foreground': colorTokens.neutral.white,
    '--accent': colorTokens.mahfal.gold,
    '--accent-foreground': colorTokens.neutral.black,
    
    '--background': colorTokens.neutral.white,
    '--foreground': colorTokens.neutral.black,
    '--card': colorTokens.neutral.white,
    '--card-foreground': colorTokens.neutral.black,
    '--muted': colorTokens.neutral.gray100,
    '--muted-foreground': colorTokens.neutral.gray600,
    '--border': colorTokens.neutral.gray200,
    '--input': colorTokens.neutral.gray100,
    '--ring': colorTokens.mahfal.primary,
  },
} as const;

export type MahfalTheme = typeof mahfalTheme;
