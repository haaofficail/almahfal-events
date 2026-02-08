/**
 * Nasaq Design System Tokens
 * المرجع الوحيد (Single Source of Truth) لجميع قيم التصميم في نسق
 * 
 * ⚠️ CRITICAL: لا تستخدم أي قيم مباشرة في الصفحات - استخدم هذه التوكنز فقط
 */

export const nasaqTokens = {
  /**
   * ═══ COLORS (الألوان) ═══
   */
  colors: {
    // Primary (الأزرق السماوي - اللون الأساسي لنسق)
    primary: '#5B9BD5',
    primaryHover: '#4A8AC4',
    primaryLight: '#7BAEE0',
    primaryLighter: '#A3C7EA',
    primaryDark: '#3A7AB3',
    
    // Backgrounds (الخلفيات)
    bg: '#FFFFFF',           // أبيض نقي
    surface: '#FAFAFA',      // السطح
    surfaceHover: '#F5F5F5', // hover للسطح
    muted: '#F0F0F0',        // الخلفية الخافتة
    
    // Text (النصوص)
    text: '#1A1A1A',         // النص الأساسي
    textMuted: '#6B7280',    // النص الخافت
    textLight: '#9CA3AF',    // النص الفاتح جداً
    
    // Borders (الحدود)
    border: '#E5E7EB',       // الحدود
    borderMuted: '#F3F4F6',  // الحدود الخافتة
    
    // States (الحالات)
    success: '#10B981',      // النجاح (أخضر)
    successLight: '#D1FAE5', // خلفية النجاح
    warning: '#F59E0B',      // التحذير (أصفر/برتقالي)
    warningLight: '#FEF3C7', // خلفية التحذير
    danger: '#EF4444',       // الخطر (أحمر)
    dangerLight: '#FEE2E2',  // خلفية الخطر
    info: '#3B82F6',         // المعلومات (أزرق)
    infoLight: '#DBEAFE',    // خلفية المعلومات
  },
  
  /**
   * ═══ SPACING (المسافات) ═══
   * استخدم scale موحد: 4px base
   */
  spacing: {
    xs: '4px',    // 0.25rem
    sm: '8px',    // 0.5rem
    md: '12px',   // 0.75rem
    lg: '16px',   // 1rem
    xl: '24px',   // 1.5rem
    '2xl': '32px', // 2rem
    '3xl': '48px', // 3rem
    '4xl': '64px', // 4rem
  },
  
  /**
   * ═══ TYPOGRAPHY (الخطوط) ═══
   */
  typography: {
    fontFamily: {
      base: "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      heading: "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    fontSize: {
      xs: '12px',   // 0.75rem
      sm: '14px',   // 0.875rem
      base: '16px', // 1rem
      lg: '18px',   // 1.125rem
      xl: '20px',   // 1.25rem
      '2xl': '24px', // 1.5rem
      '3xl': '30px', // 1.875rem
      '4xl': '36px', // 2.25rem
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  
  /**
   * ═══ SHADOWS (الظلال) ═══
   */
  shadow: {
    sm: '0 1px 2px 0 rgba(91, 155, 213, 0.05)',
    md: '0 4px 6px -1px rgba(91, 155, 213, 0.1), 0 2px 4px -1px rgba(91, 155, 213, 0.06)',
    lg: '0 10px 15px -3px rgba(91, 155, 213, 0.1), 0 4px 6px -2px rgba(91, 155, 213, 0.05)',
    xl: '0 20px 25px -5px rgba(91, 155, 213, 0.1), 0 10px 10px -5px rgba(91, 155, 213, 0.04)',
  },
  
  /**
   * ═══ RADIUS (الزوايا) ═══
   */
  radius: {
    none: '0',
    sm: '4px',   // 0.25rem
    md: '8px',   // 0.5rem
    lg: '12px',  // 0.75rem
    xl: '16px',  // 1rem
    full: '9999px', // دائري كامل
  },
  
  /**
   * ═══ Z-INDEX (الطبقات) ═══
   */
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
  
  /**
   * ═══ TRANSITIONS (الانتقالات) ═══
   */
  transition: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

/**
 * Type helper لاستخدام التوكنز بشكل آمن
 */
export type NasaqTokens = typeof nasaqTokens;
