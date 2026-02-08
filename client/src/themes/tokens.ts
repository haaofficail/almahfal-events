/**
 * Theme Engine - Design Tokens Type Definitions
 * 
 * Single Source of Truth للثيم - جميع البوابات تستخدم نفس الـ Tokens
 * ممنوع أي قيم UI صريحة خارج هذا النظام
 */

export interface ThemeTokens {
  // ═══════════════════════════════════════════════════════════
  // COLORS (Semantic)
  // ═══════════════════════════════════════════════════════════
  colors: {
    // Primary brand color
    primary: string;
    primaryHover: string;
    accent: string;

    // Backgrounds
    bg: string;              // Main background
    surface: string;         // Card/panel background
    surface2: string;        // Secondary surface

    // Text
    text: string;            // Primary text
    mutedText: string;       // Secondary/muted text

    // Borders
    border: string;          // Default border
    borderMuted: string;     // Subtle border

    // Focus/Ring
    ring: string;            // Focus ring color

    // States
    success: string;
    warning: string;
    danger: string;

    // Links
    link: string;
    linkHover: string;

    // Payment methods (semantic colors for icons)
    paymentVisa: string;
    paymentMastercard: string;
    paymentMada: string;
    paymentApplePay: string;
    paymentStc: string;
    paymentTabby: string;
    paymentTamara: string;

    // Charts (data visualization)
    chartPrimary: string;
    chartSecondary: string;
    chartTertiary: string;
    chartQuaternary: string;
    chartQuinary: string;

    // Status indicators
    statusPending: string;
    statusConfirmed: string;
    statusInProgress: string;
    statusCompleted: string;
    statusCancelled: string;
    statusRefunded: string;
  };

  // ═══════════════════════════════════════════════════════════
  // BORDERS (Semantic States)
  // ═══════════════════════════════════════════════════════════
  borders: {
    borderDefault: string;
    borderSubtle: string;
    borderStrong: string;
    borderFocus: string;
    borderDanger: string;
    borderWarning: string;
    borderSuccess: string;
  };

  // ═══════════════════════════════════════════════════════════
  // SHADOWS
  // ═══════════════════════════════════════════════════════════
  shadows: {
    shadowSm: string;
    shadowMd: string;
    shadowLg: string;
  };

  // ═══════════════════════════════════════════════════════════
  // RADIUS
  // ═══════════════════════════════════════════════════════════
  radius: {
    radiusSm: string;
    radiusMd: string;
    radiusLg: string;
    radiusXl: string;
  };

  // ═══════════════════════════════════════════════════════════
  // TYPOGRAPHY
  // ═══════════════════════════════════════════════════════════
  typography: {
    fontFamilyBase: string;
    fontFamilyHeading: string;
    fontSizeBase: string;
    fontWeightRegular: number;
    fontWeightMedium: number;
    fontWeightBold: number;
  };

  // ═══════════════════════════════════════════════════════════
  // SPACING
  // ═══════════════════════════════════════════════════════════
  spacing: {
    space2: string;
    space3: string;
    space4: string;
    space6: string;
    space8: string;
    space12: string;
    space16: string;
  };

  // ═══════════════════════════════════════════════════════════
  // BRAND (Portal Identity)
  // ═══════════════════════════════════════════════════════════
  brand: {
    brandName: string;                    // e.g., "نسق"
    brandTitleTemplate: string;           // e.g., "{brand} | {page}"
    logoSrc: string;                      // Logo URL/path
    faviconSrc: string;                   // Favicon URL/path
    themeColorMeta: string;               // Mobile browser theme color
  };
}

/**
 * Portal ID Type
 */
export type PortalId = 'nasaq' | 'souq' | 'mahfal' | 'admin';

/**
 * CSS Variable Names (موحدة عبر جميع البوابات)
 * القيم تختلف حسب portalId، لكن الأسماء ثابتة
 */
export const CSS_VAR_NAMES = {
  // Colors
  colorPrimary: '--color-primary',
  colorPrimaryHover: '--color-primary-hover',
  colorAccent: '--color-accent',
  colorBg: '--color-bg',
  colorSurface: '--color-surface',
  colorSurface2: '--color-surface2',
  colorText: '--color-text',
  colorMutedText: '--color-muted-text',
  colorBorder: '--color-border',
  colorBorderMuted: '--color-border-muted',
  colorRing: '--color-ring',
  colorSuccess: '--color-success',
  colorWarning: '--color-warning',
  colorDanger: '--color-danger',
  colorLink: '--color-link',
  colorLinkHover: '--color-link-hover',

  // Payment
  paymentVisa: '--payment-visa',
  paymentMastercard: '--payment-mastercard',
  paymentMada: '--payment-mada',
  paymentApplePay: '--payment-applepay',
  paymentStc: '--payment-stc',
  paymentTabby: '--payment-tabby',
  paymentTamara: '--payment-tamara',

  // Charts
  chartPrimary: '--chart-primary',
  chartSecondary: '--chart-secondary',
  chartTertiary: '--chart-tertiary',
  chartQuaternary: '--chart-quaternary',
  chartQuinary: '--chart-quinary',

  // Status
  statusPending: '--status-pending',
  statusConfirmed: '--status-confirmed',
  statusInProgress: '--status-inprogress',
  statusCompleted: '--status-completed',
  statusCancelled: '--status-cancelled',
  statusRefunded: '--status-refunded',

  // Borders
  borderDefault: '--border-default',
  borderSubtle: '--border-subtle',
  borderStrong: '--border-strong',
  borderFocus: '--border-focus',
  borderDanger: '--border-danger',
  borderWarning: '--border-warning',
  borderSuccess: '--border-success',

  // Shadows
  shadowSm: '--shadow-sm',
  shadowMd: '--shadow-md',
  shadowLg: '--shadow-lg',

  // Radius
  radiusSm: '--radius-sm',
  radiusMd: '--radius-md',
  radiusLg: '--radius-lg',
  radiusXl: '--radius-xl',

  // Typography
  fontFamilyBase: '--font-family-base',
  fontFamilyHeading: '--font-family-heading',
  fontSizeBase: '--font-size-base',
  fontWeightRegular: '--font-weight-regular',
  fontWeightMedium: '--font-weight-medium',
  fontWeightBold: '--font-weight-bold',

  // Spacing
  space2: '--space-2',
  space3: '--space-3',
  space4: '--space-4',
  space6: '--space-6',
  space8: '--space-8',
  space12: '--space-12',
  space16: '--space-16',
} as const;
