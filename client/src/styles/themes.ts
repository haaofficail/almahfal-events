/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام Theme المركزي الموحد
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * هذا الملف هو المصدر الوحيد لجميع الألوان والأنماط في النظام.
 * يستورد الألوان مباشرة من AutoAppShell (الدستور المرجعي) لضمان التطابق 100%.
 * 
 * القاعدة الذهبية:
 * - AutoAppShell = الدستور المرجعي
 * - themes.ts = النظام المركزي الذي يطبق الدستور
 * - جميع الصفحات تستخدم themes.ts فقط (بدون تكرار)
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

/**
 * الألوان المرجعية من AutoAppShell (الدستور)
 */
export const PORTAL_COLORS = {
  mahfal: {
    primary: '#7e001c',      // عنابي (من AutoAppShell)
    primaryHover: '#5a0014', // عنابي داكن
  },
  souq: {
    primary: '#b57edc',      // بنفسجي (من AutoAppShell)
    primaryHover: '#a060cc', // بنفسجي داكن
  },
  nasaq: {
    primary: '#5B9BD5',      // أزرق (من AutoAppShell)
    primaryHover: '#4A8AC5', // أزرق داكن
  },
} as const;

/**
 * Theme كامل لكل بوابة
 */
export const PORTAL_THEMES = {
  mahfal: {
    name: 'محفل',
    primary: PORTAL_COLORS.mahfal.primary,
    primaryDark: PORTAL_COLORS.mahfal.primaryHover,
    primaryLight: '#a31a35',
    border: '#f0e6e9',
    bgLight: '#faf8f9',
    gradient: `linear-gradient(135deg, ${PORTAL_COLORS.mahfal.primary}, ${PORTAL_COLORS.mahfal.primaryHover})`,
  },
  souq: {
    name: 'سوق',
    primary: PORTAL_COLORS.souq.primary,
    primaryDark: PORTAL_COLORS.souq.primaryHover,
    primaryLight: '#c99de6',
    border: '#f3ebf8',
    bgLight: '#faf7fc',
    gradient: `linear-gradient(135deg, ${PORTAL_COLORS.souq.primary}, ${PORTAL_COLORS.souq.primaryHover})`,
  },
  nasaq: {
    name: 'نسق',
    primary: PORTAL_COLORS.nasaq.primary,
    primaryDark: PORTAL_COLORS.nasaq.primaryHover,
    primaryLight: '#7AAFE1',
    border: '#e8f2f9',
    bgLight: '#f7fafd',
    gradient: `linear-gradient(135deg, ${PORTAL_COLORS.nasaq.primary}, ${PORTAL_COLORS.nasaq.primaryHover})`,
  },
} as const;

export type PortalType = keyof typeof PORTAL_THEMES;

/**
 * الحصول على theme حسب نوع البوابة
 */
export function getPortalTheme(portal: PortalType) {
  return PORTAL_THEMES[portal];
}

/**
 * تطبيق theme على CSS variables
 * يتم استدعاؤها تلقائياً عند mount أي صفحة نسق
 */
export function applyThemeVariables(portal: PortalType) {
  const theme = getPortalTheme(portal);
  const root = document.documentElement;
  
  // CSS Variables للاستخدام في Tailwind
  root.style.setProperty('--portal-primary', theme.primary);
  root.style.setProperty('--portal-primary-dark', theme.primaryDark);
  root.style.setProperty('--portal-primary-light', theme.primaryLight);
  root.style.setProperty('--portal-border', theme.border);
  root.style.setProperty('--portal-bg-light', theme.bgLight);
  root.style.setProperty('--portal-gradient', theme.gradient);
}

/**
 * تحديد نوع البوابة من المسار الحالي
 */
export function detectPortalFromPath(pathname: string): PortalType {
  if (pathname.startsWith('/nasaq') || pathname.startsWith('/vendor') || pathname.startsWith('/facility')) {
    return 'nasaq';
  } else if (pathname.startsWith('/souq') || pathname.startsWith('/marketplace')) {
    return 'souq';
  } else {
    return 'mahfal';
  }
}

/**
 * Hook للحصول على theme الحالي
 */
export function usePortalTheme() {
  const portal = detectPortalFromPath(window.location.pathname);
  return getPortalTheme(portal);
}
