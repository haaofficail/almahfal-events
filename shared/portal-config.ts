/**
 * Portal Configuration - تعريف البوابات المستقلة
 * كل بوابة مستقلة تماماً في: التوجيه، تسجيل الدخول، تسجيل الخروج
 */

export type PortalId = 'nasaq' | 'souq' | 'mahfal' | 'admin';

export interface PortalConfig {
  id: PortalId;
  name: string;
  nameAr: string;
  pathPrefixes: string[];
  loginRoute: string;
  defaultPublicLanding: string;
  defaultPrivateLanding: string;
  publicPatterns: string[];
  privatePatterns: string[];
}

export const PORTAL_CONFIGS: Record<PortalId, PortalConfig> = {
  nasaq: {
    id: 'nasaq',
    name: 'Nasaq',
    nameAr: 'نسق',
    pathPrefixes: ['/nasaq', '/vendor'],
    loginRoute: '/vendor/auth/login',
    defaultPublicLanding: '/nasaq',
    defaultPrivateLanding: '/nasaq/dashboard',
    publicPatterns: [
      '/nasaq',
      '/nasaq/auth/login',
      '/vendor/auth/login',
      '/nasaq/login',
      '/nasaq/register',
      '/nasaq/join',
      '/vendor/login',
      '/vendor/register',
      '/b/:slug',
    ],
    privatePatterns: [
      '/nasaq/dashboard',
      '/nasaq/bookings',
      '/nasaq/bookings/:id',
      '/nasaq/services',
      '/nasaq/services/new',
      '/nasaq/services/:id/edit',
      '/nasaq/calendar',
      '/nasaq/offers',
      '/nasaq/inquiries',
      '/nasaq/bulk-upload',
      '/nasaq/legal-documents',
      '/vendor/dashboard',
      '/vendor/services',
      '/vendor/bookings',
      '/vendor/calendar',
      '/vendor/calendar-sync',
      '/vendor/settings',
      '/vendor/settings/:rest*',
      '/vendor/profile',
      '/vendor/reports',
      '/vendor/offers',
      '/vendor/invoices',
      '/vendor/subscription',
      '/vendor/activity-log',
      '/vendor/more',
      '/vendor/add',
      '/vendor/add/:rest*',
      '/vendor/facilities/create',
      '/vendor/finance',
      '/vendor/wallet',
      '/vendor/customers',
      '/vendor/messages',
      '/vendor/reviews',
      '/vendor/alerts',
      '/vendor/daily',
      '/vendor/projects',
      '/vendor/providers',
      '/vendor/help',
      '/vendor/microsite',
      '/vendor/addons',
      '/vendor/custom-fields',
      '/vendor/deposit-settings',
      '/vendor/external-bookings',
    ],
  },

  souq: {
    id: 'souq',
    name: 'Souq',
    nameAr: 'سوق',
    pathPrefixes: ['/souq', '/marketplace', '/market', '/facility', '/offer', '/offers', '/vendors'],
    loginRoute: '/souq/auth/login',
    defaultPublicLanding: '/souq',
    defaultPrivateLanding: '/souq',
    publicPatterns: [
      '/souq',
      '/souq/auth/login',
      '/souq/marketplace',
      '/souq/services',
      '/souq/stores',
      '/souq/store/:id',
      '/souq/offers',
      '/souq/offer/:id',
      '/souq/directory',
      '/souq/facilities/:id',
      '/souq/facilities/compare',
      '/marketplace',
      '/marketplace/:rest*',
      '/marketplace/services',
      '/marketplace-info',
      '/market',
      '/facility',
      '/facility/:id',
      '/offers',
      '/offer/:id',
      '/vendors',
      '/vendors-info',
    ],
    privatePatterns: [
      '/souq/facilities/:id/dashboard',
      '/souq/facilities/:id/bookings',
      '/souq/facilities/:id/services',
      '/souq/facilities/:id/employees',
      '/souq/facilities/:id/invoices',
      '/souq/facilities/:id/messages',
      '/souq/facilities/:id/pricing',
      '/souq/facilities/:id/roles',
      '/souq/facilities/:id/availability',
      '/souq/facilities/dashboard',
    ],
  },

  mahfal: {
    id: 'mahfal',
    name: 'Mahfal',
    nameAr: 'محفل',
    pathPrefixes: ['/mahfal', '/client', '/auth', '/dashboard', '/my-', '/booking', '/invoice', '/customer', '/events', '/loyalty', '/referrals', '/business'],
    loginRoute: '/mahfal/auth/login',
    defaultPublicLanding: '/mahfal',
    defaultPrivateLanding: '/mahfal/dashboard',
    publicPatterns: [
      '/',
      '/home',
      '/mahfal',
      '/about',
      '/faq',
      '/privacy',
      '/links',
      '/terms',
      '/portal',
      '/register',
      '/join',
      '/partner',
      '/planning-info',
      '/auth/magic',
      '/auth/magic-login',
      '/auth/otp',
      '/auth/complete-profile',
      '/mahfal/auth/login',
      '/client/login',
      '/e/:slug',
    ],
    privatePatterns: [
      '/mahfal/dashboard',
      '/mahfal/events',
      '/mahfal/events/new',
      '/mahfal/events/:id',
      '/mahfal/events/:eventId/website',
      '/mahfal/events/:eventId/guests',
      '/mahfal/events/:eventId/budget',
      '/mahfal/events/:eventId/timeline',
      '/mahfal/events/:eventId/vendors',
      '/mahfal/events/:eventId/tasks',
      '/mahfal/events/:eventId/members',
      '/mahfal/events/:eventId/rsvp',
      '/mahfal/bookings',
      '/mahfal/calendar',
      '/mahfal/projects',
      '/mahfal/my-tasks',
      '/mahfal/favorites',
      '/mahfal/messages',
      '/mahfal/notifications',
      '/mahfal/notification-center',
      '/mahfal/subscription',
      '/mahfal/invitations',
      '/mahfal/features',
      '/mahfal/plan',
      '/mahfal/plan/templates',
      '/mahfal/plan/custom',
      '/mahfal/plan/details',
      '/mahfal/plan/drafts',
      '/mahfal/plan/:templateId',
      '/dashboard',
      '/my-bookings',
      '/my-projects',
      '/my-events',
      '/my-subscription',
      '/notifications/settings',
      '/booking-details/:id',
      '/booking-review/:id',
      '/invoice/:id',
      '/loyalty',
      '/referrals',
      '/customer/profile',
      '/client',
      '/business',
      '/settings',
      '/task/:id',
      '/subscription-status',
      '/subscriptions',
    ],
  },

  admin: {
    id: 'admin',
    name: 'Admin',
    nameAr: 'الإدارة',
    pathPrefixes: ['/admin'],
    loginRoute: '/admin/login',
    defaultPublicLanding: '/admin/login',
    defaultPrivateLanding: '/admin/dashboard',
    publicPatterns: [
      '/admin/login',
    ],
    privatePatterns: [
      '/admin',
      '/admin/dashboard',
      '/admin/users',
      '/admin/categories',
      '/admin/coupons',
      '/admin/reports',
      '/admin/theme',
      '/admin/stats',
      '/admin/:rest*',
    ],
  },
};

/** اكتشاف البوابة من المسار */
export function detectPortal(path: string): PortalId {
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/nasaq') || path.startsWith('/vendor')) return 'nasaq';
  if (path.startsWith('/souq') || path.startsWith('/marketplace') || path.startsWith('/market') || path.startsWith('/facility') || path === '/offers' || path.startsWith('/offer/') || path.startsWith('/vendors')) return 'souq';
  return 'mahfal';
}

/**
 * Resolve portal strictly from pathname only.
 * Alias for detectPortal - emphasizes pathname-only resolution.
 * Must never use session role, cookie, or any auth state.
 */
export const resolvePortal = detectPortal;

/**
 * Allowed roles per portal.
 * Used by RouteGuard to determine if a user can access a portal.
 */
export const PORTAL_ALLOWED_ROLES: Record<PortalId, string[]> = {
  admin: ['admin'],
  nasaq: ['provider', 'moderator'],
  souq: ['user', 'provider'],
  mahfal: ['user', 'provider'],
};

/** مطابقة المسار مع نمط */
function matchPattern(path: string, pattern: string): boolean {
  const regex = pattern
    .replace(/:\w+\*/g, '.*')
    .replace(/:\w+/g, '[^/]+');
  return new RegExp(`^${regex}$`).test(path);
}

/** هل المسار عام؟ */
export function isPublicRoute(path: string): boolean {
  const portal = detectPortal(path);
  const config = PORTAL_CONFIGS[portal];
  return config.publicPatterns.some(p => matchPattern(path, p));
}

/** هل المسار خاص؟ */
export function isPrivateRoute(path: string): boolean {
  const portal = detectPortal(path);
  const config = PORTAL_CONFIGS[portal];
  return config.privatePatterns.some(p => matchPattern(path, p));
}

/** الحصول على config البوابة */
export function getPortalConfig(portalId: PortalId): PortalConfig {
  return PORTAL_CONFIGS[portalId];
}
