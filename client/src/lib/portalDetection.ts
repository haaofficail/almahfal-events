/**
 * نظام اكتشاف البوابة من الـ subdomain
 * 
 * يكتشف البوابة من الـ subdomain في الرابط:
 * - mahfal.getnasaq.com → mahfal (عملاء)
 * - nasaq.getnasaq.com → nasaq (موردون)
 * - souq.getnasaq.com → souq (سوق)
 * - admin.getnasaq.com → admin (أدمن)
 * - getnasaq.com → mahfal (افتراضي)
 */

export type PortalId = 'mahfal' | 'nasaq' | 'souq' | 'admin';

/**
 * الحصول على البوابة الحالية من الـ hostname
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
 * الحصول على رابط البوابة الكامل
 */
export function getPortalUrl(portalId: PortalId, path: string = ''): string {
  const protocol = window.location.protocol;
  const domain = window.location.hostname.split('.').slice(1).join('.') || 'localhost:5173';
  
  if (portalId === 'mahfal') {
    // mahfal هو الافتراضي، لا نضيف subdomain
    return `${protocol}//${domain}${path}`;
  }
  
  return `${protocol}//${portalId}.${domain}${path}`;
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
  return detectPortalFromHostname() === expectedPortal;
}
