/**
 * Theme Engine - Admin Portal Theme
 * 
 * Slate Navy — هوية مؤسسية راقية للأدمن
 * Primary: #1E293B (كحلي داكن)
 * Accent: #C8A97E (ذهبي دافئ)
 */

import { ThemeTokens } from '../tokens';

export const adminTheme: ThemeTokens = {
  colors: {
    primary: '#1E293B',
    primaryHover: '#334155',
    accent: '#C8A97E',

    bg: '#FFFFFF',
    surface: '#F8FAFC',
    surface2: '#F1F5F9',

    text: '#0F172A',
    mutedText: '#64748B',

    border: '#E2E8F0',
    borderMuted: '#F1F5F9',

    ring: '#1E293B',

    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',

    link: '#1E293B',
    linkHover: '#334155',

    paymentVisa: '#1A1F71',
    paymentMastercard: '#EB001B',
    paymentMada: '#00A651',
    paymentApplePay: '#000000',
    paymentStc: '#4B0082',
    paymentTabby: '#3EBDB6',
    paymentTamara: '#00D09C',

    chartPrimary: '#1E293B',
    chartSecondary: '#C8A97E',
    chartTertiary: '#475569',
    chartQuaternary: '#94A3B8',
    chartQuinary: '#64748B',

    statusPending: '#F59E0B',
    statusConfirmed: '#10B981',
    statusInProgress: '#3B82F6',
    statusCompleted: '#10B981',
    statusCancelled: '#6B7280',
    statusRefunded: '#EF4444',
  },

  borders: {
    borderDefault: '1px solid #E2E8F0',
    borderSubtle: '1px solid #F1F5F9',
    borderStrong: '2px solid #CBD5E1',
    borderFocus: '2px solid #1E293B',
    borderDanger: '1px solid #EF4444',
    borderWarning: '1px solid #F59E0B',
    borderSuccess: '1px solid #10B981',
  },

  shadows: {
    shadowSm: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
    shadowMd: '0 4px 6px rgba(15, 23, 42, 0.04), 0 10px 20px rgba(15, 23, 42, 0.06)',
    shadowLg: '0 10px 25px rgba(15, 23, 42, 0.08), 0 20px 48px rgba(15, 23, 42, 0.05)',
  },

  radius: {
    radiusSm: '0.375rem',
    radiusMd: '0.5rem',
    radiusLg: '0.75rem',
    radiusXl: '1rem',
  },

  typography: {
    fontFamilyBase: '"IBM Plex Sans Arabic", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontFamilyHeading: '"IBM Plex Sans Arabic", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSizeBase: '16px',
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
  },

  spacing: {
    space2: '0.5rem',
    space3: '0.75rem',
    space4: '1rem',
    space6: '1.5rem',
    space8: '2rem',
    space12: '3rem',
    space16: '4rem',
  },

  brand: {
    brandName: 'لوحة التحكم',
    brandTitleTemplate: 'لوحة التحكم | {page}',
    logoSrc: '/admin-logo.svg',
    faviconSrc: '/admin-favicon.ico',
    themeColorMeta: '#1E293B',
  },
};
