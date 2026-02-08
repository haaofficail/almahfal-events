/**
 * Portal Utilities - Portal Detection & Helpers
 * كل بوابة مستقلة تماماً
 */

import { PortalId, PortalConfig, detectPortal, getPortalConfig, isPublicRoute, isPrivateRoute } from './portal-config';

export { detectPortal, getPortalConfig, isPublicRoute, isPrivateRoute };
export type { PortalId, PortalConfig };

/** الحصول على البوابة الحالية */
export function getCurrentPortal(): PortalId {
  if (typeof window === 'undefined') return 'mahfal';
  return detectPortal(window.location.pathname);
}

/** الحصول على config البوابة الحالية */
export function getCurrentPortalConfig(): PortalConfig {
  return getPortalConfig(getCurrentPortal());
}

/** صفحة تسجيل الدخول للبوابة الحالية */
export function getCurrentLoginRoute(): string {
  return getCurrentPortalConfig().loginRoute;
}

/** الصفحة العامة للبوابة الحالية */
export function getCurrentPublicLanding(): string {
  return getCurrentPortalConfig().defaultPublicLanding;
}

/** الصفحة الخاصة للبوابة الحالية */
export function getCurrentPrivateLanding(): string {
  return getCurrentPortalConfig().defaultPrivateLanding;
}
