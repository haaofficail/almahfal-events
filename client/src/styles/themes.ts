/**
 * نظام Theme المركزي الموحد
 * 
 * هذا الملف هو المصدر الوحيد لجميع الألوان والأنماط في النظام.
 * يتم استيراد الألوان من AutoAppShell لضمان التطابق التام.
 */

export const PORTAL_THEMES = {
  mahfal: {
    name: 'محفل',
    primary: '#7e001c',      // عنابي
    primaryDark: '#5a0014',  // عنابي داكن
    primaryLight: '#a31a35', // عنابي فاتح
    border: '#f0e6e9',       // حدود فاتحة
    bgLight: '#faf8f9',      // خلفية فاتحة جداً
    gradient: 'linear-gradient(135deg, #7e001c, #5a0014)',
  },
  souq: {
    name: 'سوق',
    primary: '#b57edc',      // بنفسجي
    primaryDark: '#9a5fc4',  // بنفسجي داكن
    primaryLight: '#c99de6', // بنفسجي فاتح
    border: '#f3ebf8',       // حدود فاتحة
    bgLight: '#faf7fc',      // خلفية فاتحة جداً
    gradient: 'linear-gradient(135deg, #b57edc, #9a5fc4)',
  },
  nasaq: {
    name: 'نسق',
    primary: '#5B9BD5',      // أزرق
    primaryDark: '#4A8AC5',  // أزرق داكن
    primaryLight: '#7AAFE1', // أزرق فاتح
    border: '#e8f2f9',       // حدود فاتحة
    bgLight: '#f7fafد',      // خلفية فاتحة جداً
    gradient: 'linear-gradient(135deg, #5B9BD5, #4A8AC5)',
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
 */
export function applyThemeVariables(portal: PortalType) {
  const theme = getPortalTheme(portal);
  const root = document.documentElement;
  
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
  if (pathname.startsWith('/nasaq') || pathname.startsWith('/vendor')) {
    return 'nasaq';
  } else if (pathname.startsWith('/souq') || pathname.startsWith('/marketplace')) {
    return 'souq';
  } else {
    return 'mahfal';
  }
}
