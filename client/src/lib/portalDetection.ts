/**
 * نظام اكتشاف البوابة من الـ path
 * 
 * يكتشف البوابة من الـ path في الرابط:
 * - getnasaq.com/mahfal/* → mahfal (عملاء)
 * - getnasaq.com/nasaq/* → nasaq (موردون)
 * - getnasaq.com/souq/* → souq (سوق)
 * - getnasaq.com/admin/* → admin (أدمن)
 * - getnasaq.com/ → mahfal (افتراضي)
 */

export type PortalId = 'mahfal' | 'nasaq' | 'souq' | 'admin';

/**
 * الحصول على البوابة الحالية من الـ path
 */
export function detectPortalFromPath(): PortalId {
  if (typeof window === 'undefined') {
    return 'mahfal'; // SSR fallback
  }

  const pathname = window.location.pathname;
  
  // استخراج الـ path الأول
  const parts = pathname.split('/').filter(Boolean);
  
  if (parts.length > 0) {
    const firstPart = parts[0].toLowerCase();
    
    // التحقق من أن الـ path الأول هو بوابة معروفة
    if (firstPart === 'mahfal' || firstPart === 'nasaq' || firstPart === 'souq' || firstPart === 'admin') {
      return firstPart as PortalId;
    }
  }
  
  // الافتراضي: mahfal (عملاء)
  return 'mahfal';
}

/**
 * الحصول على البوابة من الـ hostname (للتوافق مع النظام القديم)
 */
export function detectPortalFromHostname(): PortalId {
  if (typeof window === 'undefined') {
    return 'mahfal'; // SSR fallback
  }

  const hostname = window.location.hostname;
  
  // استخراج الـ subdomain
  const parts = hostname.split('.');
  
  // إذا كان هناك subdomain (مثل mahfal.getnasaq.com)
  if (parts.length > 2) {
    const subdomain = parts[0].toLowerCase();
    
    // التحقق من أن الـ subdomain هو بوابة معروفة
    if (subdomain === 'mahfal' || subdomain === 'nasaq' || subdomain === 'souq' || subdomain === 'admin') {
      return subdomain as PortalId;
    }
  }
  
  // الافتراضي: mahfal (عملاء)
  return 'mahfal';
}

/**
 * الحصول على البوابة الحالية (يحاول الـ path أولاً، ثم الـ subdomain)
 */
export function detectPortal(): PortalId {
  // جرب الـ path أولاً
  const pathPortal = detectPortalFromPath();
  if (pathPortal !== 'mahfal' || window.location.pathname.startsWith('/mahfal')) {
    return pathPortal;
  }
  
  // ثم جرب الـ subdomain
  return detectPortalFromHostname();
}

/**
 * الحصول على رابط البوابة الكامل
 */
export function getPortalUrl(portalId: PortalId, path: string = ''): string {
  const protocol = window.location.protocol;
  const domain = window.location.hostname;
  
  // إذا كان الدومين يحتوي على subdomain
  if (domain.includes('.') && !domain.includes('localhost')) {
    // استخدم النظام القديم (subdomains)
    if (portalId === 'mahfal') {
      return `${protocol}//${domain}${path}`;
    }
    return `${protocol}//${portalId}.${domain}${path}`;
  }
  
  // استخدم النظام الجديد (paths)
  if (portalId === 'mahfal') {
    return `${protocol}//${domain}/${portalId}${path}`;
  }
  
  return `${protocol}//${domain}/${portalId}${path}`;
}

/**
 * الحصول على معلومات البوابة
 */
export function getPortalInfo(portalId: PortalId) {
  const info = {
    mahfal: {
      name: 'محفل',
      description: 'منصة الفعاليات والمناسبات',
      type: 'customer',
      icon: '🎉',
    },
    nasaq: {
      name: 'نسق',
      description: 'منصة الموردين والخدمات',
      type: 'vendor',
      icon: '🏢',
    },
    souq: {
      name: 'السوق',
      description: 'سوق المنتجات والخدمات',
      type: 'marketplace',
      icon: '🛍️',
    },
    admin: {
      name: 'الإدارة',
      description: 'لوحة التحكم الإدارية',
      type: 'admin',
      icon: '⚙️',
    },
  };
  
  return info[portalId];
}

/**
 * إعادة التوجيه إلى البوابة الصحيحة
 */
export function redirectToPortal(portalId: PortalId, path: string = '/') {
  const url = getPortalUrl(portalId, path);
  window.location.href = url;
}

/**
 * التحقق من أن المستخدم في البوابة الصحيحة
 */
export function isCorrectPortal(expectedPortal: PortalId): boolean {
  return detectPortal() === expectedPortal;
}

/**
 * الحصول على البادئة (prefix) للبوابة الحالية
 */
export function getPortalPrefix(): string {
  const portal = detectPortal();
  return `/${portal}`;
}

/**
 * إزالة بادئة البوابة من الـ path
 */
export function stripPortalPrefix(path: string): string {
  const portals = ['mahfal', 'nasaq', 'souq', 'admin'];
  
  for (const portal of portals) {
    if (path.startsWith(`/${portal}`)) {
      return path.slice(`/${portal}`.length) || '/';
    }
  }
  
  return path;
}

/**
 * إضافة بادئة البوابة إلى الـ path
 */
export function addPortalPrefix(path: string, portalId?: PortalId): string {
  const portal = portalId || detectPortal();
  const cleanPath = stripPortalPrefix(path);
  
  return `/${portal}${cleanPath}`;
}
