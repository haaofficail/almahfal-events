/**
 * Brand Assets Registry — ربط الشعار والهوية بـ portalId بشكل صريح
 * 
 * ═══════════════════════════════════════════════════════════
 * ملف مستقل (Additive) — لا يلمس CSS tokens أو ThemeProvider
 * ═══════════════════════════════════════════════════════════
 * 
 * كل بوابة لها شعار + اسم + حرف بديل محدد صراحةً.
 * لا يوجد fallback تلقائي — إذا لم يُعرف الـ portalId يُرمى خطأ.
 */

export type PortalBrandId = 'mahfal' | 'nasaq' | 'souq' | 'admin';

export interface BrandAssets {
  /** رابط الشعار (URL مباشر أو مسار محلي) */
  logoUrl: string;
  /** اسم البوابة بالعربي */
  brandName: string;
  /** حرف بديل يُعرض إذا فشل تحميل الشعار */
  logoFallbackChar: string;
  /** عنوان الصفحة */
  titleTemplate: string;
}

/**
 * سجل الشعارات — كل بوابة مربوطة صراحةً
 * لا يوجد default أو fallback
 */
const BRAND_REGISTRY: Record<PortalBrandId, BrandAssets> = {
  mahfal: {
    logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/116034946/wQcmJmeNTDjtLIZF.png',
    brandName: 'محفل',
    logoFallbackChar: 'م',
    titleTemplate: 'محفل® | {page}',
  },
  nasaq: {
    logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/116034946/PkRYyLenWeEWbSyx.png',
    brandName: 'نسق',
    logoFallbackChar: 'ن',
    titleTemplate: 'نسق | {page}',
  },
  souq: {
    logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/116034946/QEZMoVfSviCtdGIW.png',
    brandName: 'سوق',
    logoFallbackChar: 'س',
    titleTemplate: 'سوق | {page}',
  },
  admin: {
    logoUrl: 'https://files.manuscdn.com/user_upload_by_module/session_file/116034946/wQcmJmeNTDjtLIZF.png',
    brandName: 'لوحة التحكم',
    logoFallbackChar: 'ت',
    titleTemplate: 'لوحة التحكم | {page}',
  },
};

/**
 * getBrandAssets — الدالة الرئيسية لجلب هوية البوابة
 * 
 * @param portalId — معرف البوابة (mahfal | nasaq | souq | admin)
 * @returns BrandAssets — الشعار + الاسم + الحرف البديل
 * @throws Error إذا كان portalId غير معروف (لا fallback)
 */
export function getBrandAssets(portalId: string): BrandAssets {
  const assets = BRAND_REGISTRY[portalId as PortalBrandId];
  if (!assets) {
    throw new Error(
      `[getBrandAssets] portalId غير معروف: "${portalId}". ` +
      `القيم المسموحة: ${Object.keys(BRAND_REGISTRY).join(', ')}`
    );
  }
  return assets;
}

/**
 * isValidPortalId — فحص سريع للتحقق من صحة portalId
 */
export function isValidPortalId(id: string): id is PortalBrandId {
  return id in BRAND_REGISTRY;
}
