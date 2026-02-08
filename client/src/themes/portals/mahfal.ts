/**
 * Theme Engine - محفل Portal Theme
 * 
 * المرجع النهائي لهوية محفل البصرية
 */

import { ThemeTokens } from '../tokens';

export const mahfalTheme: ThemeTokens = {
  // ═══════════════════════════════════════════════════════════
  // COLORS
  // ═══════════════════════════════════════════════════════════
  colors: {
    // Primary: بنفسجي/وردي (محفل)
    primary: '#A855F7',
    primaryHover: '#9333EA',
    accent: '#C084FC',

    // Backgrounds
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    surface2: '#F8F9FA',

    // Text
    text: '#1F2937',
    mutedText: '#6B7280',

    // Borders
    border: '#E5E7EB',
    borderMuted: '#F3F4F6',

    // Ring
    ring: '#A855F7',

    // States
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',

    // Links
    link: '#A855F7',
    linkHover: '#9333EA',

    // Payment methods (standard brand colors)
    paymentVisa: '#1A1F71',
    paymentMastercard: '#EB001B',
    paymentMada: '#00A651',
    paymentApplePay: '#000000',
    paymentStc: '#4B0082',
    paymentTabby: '#3EBDB6',
    paymentTamara: '#00D09C',

    // Charts (data visualization - محفل palette)
    chartPrimary: '#A855F7',
    chartSecondary: '#C084FC',
    chartTertiary: '#9333EA',
    chartQuaternary: '#D8B4FE',
    chartQuinary: '#7E22CE',

    // Status indicators (semantic)
    statusPending: '#F59E0B',
    statusConfirmed: '#10B981',
    statusInProgress: '#3B82F6',
    statusCompleted: '#10B981',
    statusCancelled: '#6B7280',
    statusRefunded: '#EF4444',
  },

  // ═══════════════════════════════════════════════════════════
  // BORDERS
  // ═══════════════════════════════════════════════════════════
  borders: {
    borderDefault: '1px solid #E5E7EB',
    borderSubtle: '1px solid #F3F4F6',
    borderStrong: '2px solid #D1D5DB',
    borderFocus: '2px solid #A855F7',
    borderDanger: '1px solid #EF4444',
    borderWarning: '1px solid #F59E0B',
    borderSuccess: '1px solid #10B981',
  },

  // ═══════════════════════════════════════════════════════════
  // SHADOWS
  // ═══════════════════════════════════════════════════════════
  shadows: {
    shadowSm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    shadowLg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },

  // ═══════════════════════════════════════════════════════════
  // RADIUS
  // ═══════════════════════════════════════════════════════════
  radius: {
    radiusSm: '0.375rem',
    radiusMd: '0.5rem',
    radiusLg: '0.75rem',
    radiusXl: '1rem',
  },

  // ═══════════════════════════════════════════════════════════
  // TYPOGRAPHY
  // ═══════════════════════════════════════════════════════════
  typography: {
    fontFamilyBase: '"IBM Plex Sans Arabic", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontFamilyHeading: '"IBM Plex Sans Arabic", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSizeBase: '16px',
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
  },

  // ═══════════════════════════════════════════════════════════
  // SPACING
  // ═══════════════════════════════════════════════════════════
  spacing: {
    space2: '0.5rem',
    space3: '0.75rem',
    space4: '1rem',
    space6: '1.5rem',
    space8: '2rem',
    space12: '3rem',
    space16: '4rem',
  },

  // ═══════════════════════════════════════════════════════════
  // BRAND
  // ═══════════════════════════════════════════════════════════
  brand: {
    brandName: 'محفل',
    brandTitleTemplate: 'محفل® | {page}',
    logoSrc: '/mahfal-logo.svg',
    faviconSrc: '/mahfal-favicon.ico',
    themeColorMeta: '#A855F7',
  },
};
