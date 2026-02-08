/**
 * Theme Engine - نسق Portal Theme
 * 
 * المرجع النهائي لهوية نسق البصرية
 * Source: https://getnasaq.com/nasaq?locale=ar
 */

import { ThemeTokens } from '../tokens';

export const nasaqTheme: ThemeTokens = {
  // ═══════════════════════════════════════════════════════════
  // COLORS
  // ═══════════════════════════════════════════════════════════
  colors: {
    // Primary: الأزرق الأساسي من getnasaq.com
    primary: '#5B9BD5',
    primaryHover: '#4A8AC4',
    accent: '#7BAEE0',

    // Backgrounds: أبيض نقي + رمادي فاتح جداً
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
    ring: '#5B9BD5',

    // States
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',

    // Links
    link: '#5B9BD5',
    linkHover: '#4A8AC4',

    // Payment methods (standard brand colors)
    paymentVisa: '#1A1F71',        // Visa blue
    paymentMastercard: '#EB001B',  // Mastercard red
    paymentMada: '#00A651',        // Mada green
    paymentApplePay: '#000000',    // Apple Pay black
    paymentStc: '#4B0082',         // STC purple
    paymentTabby: '#3EBDB6',       // Tabby teal
    paymentTamara: '#00D09C',      // Tamara green

    // Charts (data visualization - نسق palette)
    chartPrimary: '#5B9BD5',       // Primary blue
    chartSecondary: '#7BAEE0',     // Light blue
    chartTertiary: '#4A8AC4',      // Dark blue
    chartQuaternary: '#9CC5E8',    // Very light blue
    chartQuinary: '#3A7AB3',       // Deeper blue

    // Status indicators (semantic)
    statusPending: '#F59E0B',      // Amber/warning
    statusConfirmed: '#10B981',    // Green/success
    statusInProgress: '#3B82F6',   // Blue/info
    statusCompleted: '#10B981',    // Green/success
    statusCancelled: '#6B7280',    // Gray/muted
    statusRefunded: '#EF4444',     // Red/danger
  },

  // ═══════════════════════════════════════════════════════════
  // BORDERS
  // ═══════════════════════════════════════════════════════════
  borders: {
    borderDefault: '1px solid #E5E7EB',
    borderSubtle: '1px solid #F3F4F6',
    borderStrong: '2px solid #D1D5DB',
    borderFocus: '2px solid #5B9BD5',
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
    radiusSm: '0.375rem',   // 6px
    radiusMd: '0.5rem',     // 8px
    radiusLg: '0.75rem',    // 12px
    radiusXl: '1rem',       // 16px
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
    space2: '0.5rem',    // 8px
    space3: '0.75rem',   // 12px
    space4: '1rem',      // 16px
    space6: '1.5rem',    // 24px
    space8: '2rem',      // 32px
    space12: '3rem',     // 48px
    space16: '4rem',     // 64px
  },

  // ═══════════════════════════════════════════════════════════
  // BRAND
  // ═══════════════════════════════════════════════════════════
  brand: {
    brandName: 'نسق',
    brandTitleTemplate: 'نسق | {page}',
    logoSrc: '/nasaq-logo.svg',
    faviconSrc: '/nasaq-favicon.ico',
    themeColorMeta: '#5B9BD5',
  },
};
