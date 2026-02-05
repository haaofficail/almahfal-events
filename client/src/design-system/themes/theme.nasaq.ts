/**
 * Nasaq Theme - نسق (أزرق)
 * Primary brand color: Blue
 * Accent color: Light blue
 */

import { colorTokens } from '../tokens/colors';

export const nasaqTheme = {
  name: 'nasaq',
  displayName: 'نسق',
  
  colors: {
    // Primary brand colors
    primary: colorTokens.nasaq.primary,
    primaryLight: colorTokens.nasaq.primaryLight,
    primaryDark: colorTokens.nasaq.primaryDark,
    
    // Accent colors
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
  
  // CSS Variables mapping
  cssVariables: {
    '--brand-primary': colorTokens.nasaq.primary,
    '--brand-primary-light': colorTokens.nasaq.primaryLight,
    '--brand-primary-dark': colorTokens.nasaq.primaryDark,
    '--brand-accent': colorTokens.nasaq.accent,
    '--brand-accent-light': colorTokens.nasaq.accentLight,
    '--brand-accent-dark': colorTokens.nasaq.accentDark,
    
    '--primary': colorTokens.nasaq.primary,
    '--primary-foreground': colorTokens.neutral.white,
    '--accent': colorTokens.nasaq.accent,
    '--accent-foreground': colorTokens.neutral.white,
    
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
