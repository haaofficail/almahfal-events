/**
 * Theme Engine - Admin Portal Theme
 * 
 * المرجع النهائي لهوية الأدمن البصرية (AdminMintTheme - أخضر نعناعي)
 */

import { ThemeTokens } from '../tokens';

export const adminTheme: ThemeTokens = {
  // ═══════════════════════════════════════════════════════════
  // COLORS - AdminMintTheme
  // ═══════════════════════════════════════════════════════════
  colors: {
    // Primary: أخضر نعناعي (Mint Green)
    primary: '#6BC7A1',
    primaryHover: '#5BB892',
    accent: '#7DD4B0',

    // Backgrounds
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    surface2: '#EAF7F1', // Soft mint background

    // Text
    text: '#2F3A37',
    mutedText: '#6B7280',

    // Borders
    border: '#CDEDE0', // Mint border
    borderMuted: '#E8F5EF',

    // Ring
    ring: '#6BC7A1',

    // States
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',

    // Links
    link: '#6BC7A1',
    linkHover: '#5BB892',

    // Payment methods (standard brand colors)
    paymentVisa: '#1A1F71',
    paymentMastercard: '#EB001B',
    paymentMada: '#00A651',
    paymentApplePay: '#000000',
    paymentStc: '#4B0082',
    paymentTabby: '#3EBDB6',
    paymentTamara: '#00D09C',

    // Charts (data visualization - mint palette)
    chartPrimary: '#6BC7A1',
    chartSecondary: '#7DD4B0',
    chartTertiary: '#5BB892',
    chartQuaternary: '#9FE0C7',
    chartQuinary: '#4AA882',

    // Status indicators (semantic)
    statusPending: '#F59E0B',
    statusConfirmed: '#10B981',
    statusInProgress: '#6BC7A1',
    statusCompleted: '#10B981',
    statusCancelled: '#6B7280',
    statusRefunded: '#EF4444',
  },

  // ═══════════════════════════════════════════════════════════
  // BORDERS
  // ═══════════════════════════════════════════════════════════
  borders: {
    borderDefault: '1px solid #CDEDE0',
    borderSubtle: '1px solid #E8F5EF',
    borderStrong: '2px solid #B8E5D3',
    borderFocus: '2px solid #6BC7A1',
    borderDanger: '1px solid #EF4444',
    borderWarning: '1px solid #F59E0B',
    borderSuccess: '1px solid #10B981',
  },

  // ═══════════════════════════════════════════════════════════
  // SHADOWS
  // ═══════════════════════════════════════════════════════════
  shadows: {
    shadowSm: '0 1px 2px 0 rgba(107, 199, 161, 0.05)',
    shadowMd: '0 4px 6px -1px rgba(107, 199, 161, 0.1), 0 2px 4px -1px rgba(107, 199, 161, 0.06)',
    shadowLg: '0 10px 15px -3px rgba(107, 199, 161, 0.1), 0 4px 6px -2px rgba(107, 199, 161, 0.05)',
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
    brandName: 'لوحة التحكم',
    brandTitleTemplate: 'لوحة التحكم | {page}',
    logoSrc: '/admin-logo.svg',
    faviconSrc: '/admin-favicon.ico',
    themeColorMeta: '#6BC7A1', // Mint green
  },
};
