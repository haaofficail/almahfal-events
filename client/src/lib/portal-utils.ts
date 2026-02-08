/**
 * دوال مساعدة لتحديد البوابة الصحيحة حسب role المستخدم
 */

export type UserRole = 'user' | 'provider' | 'admin';
export type Portal = 'mahfal' | 'nasaq' | 'souq' | 'admin';

/**
 * تحديد البوابة الصحيحة حسب role المستخدم
 */
export function getPortalByRole(role: UserRole): Portal {
  switch (role) {
    case 'user':
      return 'mahfal'; // العملاء → محفل
    case 'provider':
      return 'nasaq'; // الموردين → نسق
    case 'admin':
      return 'admin'; // الأدمن → لوحة الأدمن
    default:
      return 'mahfal'; // الافتراضي
  }
}

/**
 * تحديد المسار الرئيسي للبوابة
 */
export function getPortalHomePath(portal: Portal): string {
  switch (portal) {
    case 'mahfal':
      return '/mahfal/events';
    case 'nasaq':
      return '/nasaq/dashboard';
    case 'souq':
      return '/souq';
    case 'admin':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

/**
 * تحديد المسار الرئيسي حسب role المستخدم
 */
export function getHomePathByRole(role: UserRole): string {
  const portal = getPortalByRole(role);
  return getPortalHomePath(portal);
}
