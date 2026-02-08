/**
 * 🏛️ الأمر الدستوري رقم 1: نظام Tokens المركزي لنسق
 * 
 * هذا الملف هو Contract/Mapping للـ Tokens فقط.
 * ممنوع وضع قيم ألوان Hex/RGB هنا - فقط أسماء CSS Variables.
 * 
 * مصدر الحقيقة الوحيد: index.css → [data-portal="nasaq"]
 */

/**
 * Tokens Interface - يضمن اكتمال جميع المتغيرات
 */
export interface NasaqTokens {
  // COLORS
  colors: {
    primary: string;
    primaryHover: string;
    accent: string;
    bg: string;
    surface: string;
    surface2: string;
    text: string;
    mutedText: string;
    border: string;
    ring: string;
    link: string;
    linkHover: string;
    success: string;
    warning: string;
    danger: string;
  };
  
  // RADIUS
  radius: {
    sm: string;
    md: string;
    lg: string;
  };
  
  // SHADOW
  shadow: {
    sm: string;
    md: string;
  };
  
  // TYPOGRAPHY
  typography: {
    fontFamilyBase: string;
    fontFamilyHeading: string;
    fontSizeBase: string;
    fontWeightRegular: string;
    fontWeightMedium: string;
    fontWeightBold: string;
  };
  
  // SPACING
  spacing: {
    space2: string;
    space3: string;
    space4: string;
    space6: string;
    space8: string;
  };
  
  // GRADIENTS
  gradients: {
    primary: string;
    subtle: string;
  };
}

/**
 * Nasaq Theme Tokens - Mapping إلى CSS Variables فقط
 * 
 * ⚠️ ممنوع وضع قيم Hex/RGB هنا
 * ⚠️ فقط أسماء CSS Variables
 */
export const nasaqTheme: NasaqTokens = {
  colors: {
    primary: 'var(--nasaq-primary)',
    primaryHover: 'var(--nasaq-primary-hover)',
    accent: 'var(--nasaq-accent)',
    bg: 'var(--nasaq-bg)',
    surface: 'var(--nasaq-surface)',
    surface2: 'var(--nasaq-surface-2)',
    text: 'var(--nasaq-text)',
    mutedText: 'var(--nasaq-muted-text)',
    border: 'var(--nasaq-border)',
    ring: 'var(--nasaq-ring)',
    link: 'var(--nasaq-link)',
    linkHover: 'var(--nasaq-link-hover)',
    success: 'var(--nasaq-success)',
    warning: 'var(--nasaq-warning)',
    danger: 'var(--nasaq-danger)',
  },
  
  radius: {
    sm: 'var(--nasaq-radius-sm)',
    md: 'var(--nasaq-radius-md)',
    lg: 'var(--nasaq-radius-lg)',
  },
  
  shadow: {
    sm: 'var(--nasaq-shadow-sm)',
    md: 'var(--nasaq-shadow-md)',
  },
  
  typography: {
    fontFamilyBase: 'var(--nasaq-font-family-base)',
    fontFamilyHeading: 'var(--nasaq-font-family-heading)',
    fontSizeBase: 'var(--nasaq-font-size-base)',
    fontWeightRegular: 'var(--nasaq-font-weight-regular)',
    fontWeightMedium: 'var(--nasaq-font-weight-medium)',
    fontWeightBold: 'var(--nasaq-font-weight-bold)',
  },
  
  spacing: {
    space2: 'var(--nasaq-space-2)',
    space3: 'var(--nasaq-space-3)',
    space4: 'var(--nasaq-space-4)',
    space6: 'var(--nasaq-space-6)',
    space8: 'var(--nasaq-space-8)',
  },
  
  gradients: {
    primary: 'var(--nasaq-gradient)',
    subtle: 'var(--nasaq-gradient-subtle)',
  },
};

/**
 * دالة مساعدة لتطبيق data-portal على العنصر
 * 
 * @param element - العنصر المراد تطبيق البوابة عليه
 */
export function applyNasaqPortal(element: HTMLElement = document.documentElement): void {
  element.setAttribute('data-portal', 'nasaq');
}

/**
 * دالة مساعدة للتحقق من البوابة الحالية
 */
export function isNasaqPortal(): boolean {
  return document.documentElement.getAttribute('data-portal') === 'nasaq';
}

/**
 * Hook للاستخدام في React Components
 */
export function useNasaqTheme(): NasaqTokens {
  return nasaqTheme;
}

/**
 * التصدير الافتراضي
 */
export default nasaqTheme;
