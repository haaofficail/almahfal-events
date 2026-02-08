/**
 * Auth Logger - Logging قبل أي redirect
 * ممنوع أي redirect بدون redirectReason واضح
 */

import { getCurrentPortal, getCurrentPortalConfig, isPublicRoute, isPrivateRoute } from './portal-utils';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface RedirectLog {
  portalId: string;
  portalName: string;
  currentPath: string;
  isPublic: boolean;
  isPrivate: boolean;
  authStatus: AuthStatus;
  userId?: string | number;
  userRole?: string;
  redirectReason: string;
  redirectTarget: string;
  timestamp: string;
}

/** تسجيل redirect - إلزامي قبل أي توجيه */
export function logRedirect(params: {
  authStatus: AuthStatus;
  userId?: string | number;
  userRole?: string;
  redirectReason: string;
  redirectTarget: string;
}): RedirectLog {
  const portal = getCurrentPortal();
  const config = getCurrentPortalConfig();
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  const log: RedirectLog = {
    portalId: portal,
    portalName: config.nameAr,
    currentPath,
    isPublic: isPublicRoute(currentPath),
    isPrivate: isPrivateRoute(currentPath),
    authStatus: params.authStatus,
    userId: params.userId,
    userRole: params.userRole,
    redirectReason: params.redirectReason,
    redirectTarget: params.redirectTarget,
    timestamp: new Date().toISOString(),
  };

  console.log('[AUTH REDIRECT]', JSON.stringify(log, null, 2));
  return log;
}

/** تسجيل logout */
export function logLogout(params: { userId?: string | number; userRole?: string; reason?: string }): void {
  const portal = getCurrentPortal();
  const config = getCurrentPortalConfig();
  console.log('[LOGOUT]', JSON.stringify({
    portalId: portal,
    portalName: config.nameAr,
    currentPath: typeof window !== 'undefined' ? window.location.pathname : '',
    userId: params.userId || 'N/A',
    reason: params.reason || 'User initiated',
    redirectTo: config.defaultPublicLanding,
    timestamp: new Date().toISOString(),
  }, null, 2));
}

/** تسجيل منع redirect loop */
export function logRedirectLoopPrevented(params: { currentPath: string; attemptedTarget: string; reason: string }): void {
  console.error('[REDIRECT LOOP PREVENTED]', JSON.stringify({
    portalId: getCurrentPortal(),
    ...params,
    timestamp: new Date().toISOString(),
  }, null, 2));
}
