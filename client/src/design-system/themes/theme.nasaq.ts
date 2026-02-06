/**
 * Nasaq Theme - نسق (وردي-بنفسجي مبتكر)
 * مرجعية: DESIGN_SYSTEM.md
 * Primary: #EC4899 (وردي) → #A855F7 (بنفسجي)
 * Secondary: #F472B6 → #C084FC
 * Accent: #FBBF24 (ذهبي)
 */

import { colorTokens } from '../tokens/colors';

export const nasaqTheme = {
  name: 'nasaq',
  displayName: 'نسق',
  
  colors: {
    // Primary brand colors (وردي)
    primary: colorTokens.nasaq.primary,
    primaryLight: colorTokens.nasaq.primaryLight,
    primaryDark: colorTokens.nasaq.primaryDark,
    
    // Secondary colors (بنفسجي)
    secondary: colorTokens.nasaq.secondary,
    secondaryLight: colorTokens.nasaq.secondaryLight,
    secondaryDark: colorTokens.nasaq.secondaryDark,
    
    // Accent colors (ذهبي)
    accent: colorTokens.nasaq.accent,
    accentLight: colorTokens.nasaq.accentLight,
    accentDark: colorTokens.nasaq.accentDark,
    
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
    ring: colorTokens.nasaq.primary,
    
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
    primary: 'conic-gradient(from 45deg, #EC4899, #A855F7, #EC4899)',
    secondary: 'linear-gradient(90deg, #F472B6, #C084FC)',
    accent: 'linear-gradient(135deg, #FBBF24, #F59E0B, #EC4899)',
    hero: 'linear-gradient(135deg, #EC4899 0%, #A855F7 50%, #FBBF24 100%)',
  },
  
  // CSS Variables mapping
  cssVariables: {
    '--brand-primary': colorTokens.nasaq.primary,
    '--brand-primary-light': colorTokens.nasaq.primaryLight,
    '--brand-primary-dark': colorTokens.nasaq.primaryDark,
    '--brand-secondary': colorTokens.nasaq.secondary,
    '--brand-accent': colorTokens.nasaq.accent,
    '--brand-accent-light': colorTokens.nasaq.accentLight,
    '--brand-accent-dark': colorTokens.nasaq.accentDark,
    
    '--primary': colorTokens.nasaq.primary,
    '--primary-foreground': colorTokens.neutral.white,
    '--secondary': colorTokens.nasaq.secondary,
    '--secondary-foreground': colorTokens.neutral.white,
    '--accent': colorTokens.nasaq.accent,
    '--accent-foreground': colorTokens.neutral.black,
    
    '--background': colorTokens.neutral.white,
    '--foreground': colorTokens.neutral.black,
    '--card': colorTokens.neutral.white,
    '--card-foreground': colorTokens.neutral.black,
    '--muted': colorTokens.neutral.gray100,
    '--muted-foreground': colorTokens.neutral.gray600,
    '--border': colorTokens.neutral.gray200,
    '--input': colorTokens.neutral.gray100,
    '--ring': colorTokens.nasaq.primary,
  },
} as const;

export type NasaqTheme = typeof nasaqTheme;
