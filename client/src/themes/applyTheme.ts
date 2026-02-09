/**
 * Theme Engine - Apply Theme
 * 
 * المصدر الوحيد لتطبيق الثيم على DOM
 * أي تغيير في theme files يظهر فوراً هنا
 */

import { ThemeTokens, PortalId, CSS_VAR_NAMES } from './tokens';
import { nasaqTheme } from './portals/nasaq';
import { souqTheme } from './portals/souq';
import { mahfalTheme } from './portals/mahfal';
import { adminMintTheme } from './portals/admin-mint-theme';

/**
 * الحصول على theme حسب portalId
 */
export function getTheme(portalId: PortalId): { theme: ThemeTokens; themeFile: string } {
  switch (portalId) {
    case 'nasaq':
      return { theme: nasaqTheme, themeFile: 'portals/nasaq.ts' };
    case 'souq':
      return { theme: souqTheme, themeFile: 'portals/souq.ts' };
    case 'mahfal':
      return { theme: mahfalTheme, themeFile: 'portals/mahfal.ts' };
    case 'admin':
      return { theme: adminMintTheme, themeFile: 'portals/admin-mint-theme.ts' };
    default:
      return { theme: mahfalTheme, themeFile: 'portals/mahfal.ts (fallback)' };
  }
}

/**
 * تطبيق الثيم على DOM
 * 
 * يقوم بـ:
 * 1. تعيين data-portal على root
 * 2. حقن جميع tokens كـ CSS Variables على :root
 * 3. تحديث title/favicon/meta theme-color
 * 4. طباعة تقرير في console (dev mode)
 */
export function applyTheme(portalId: PortalId, pageName?: string) {
  const { theme, themeFile } = getTheme(portalId);
  const root = document.documentElement;

  // ═══════════════════════════════════════════════════════════
  // 1. تعيين data-portal + theme class
  // ═══════════════════════════════════════════════════════════
  root.dataset.portal = portalId;
  
  // إزالة جميع theme classes القديمة
  root.classList.remove('theme-mahfal', 'theme-souq', 'theme-nasaq', 'theme-admin');
  
  // تطبيق theme class الجديد
  root.classList.add(`theme-${portalId}`);

  // ═══════════════════════════════════════════════════════════
  // 1.5. تحميل admin-theme.css ديناميكياً (للأدمن فقط)
  // ═══════════════════════════════════════════════════════════
  if (portalId === 'admin') {
    loadAdminThemeCSS();
  } else {
    unloadAdminThemeCSS();
  }

  // ═══════════════════════════════════════════════════════════
  // 2. حقن CSS Variables
  // ═══════════════════════════════════════════════════════════
  
  let injectedCount = 0;
  const missingVars: string[] = [];

  // Colors
  const colorVars = [
    { name: CSS_VAR_NAMES.colorPrimary, value: theme.colors.primary },
    { name: CSS_VAR_NAMES.colorPrimaryHover, value: theme.colors.primaryHover },
    { name: CSS_VAR_NAMES.colorAccent, value: theme.colors.accent },
    { name: CSS_VAR_NAMES.colorBg, value: theme.colors.bg },
    { name: CSS_VAR_NAMES.colorSurface, value: theme.colors.surface },
    { name: CSS_VAR_NAMES.colorSurface2, value: theme.colors.surface2 },
    { name: CSS_VAR_NAMES.colorText, value: theme.colors.text },
    { name: CSS_VAR_NAMES.colorMutedText, value: theme.colors.mutedText },
    { name: CSS_VAR_NAMES.colorBorder, value: theme.colors.border },
    { name: CSS_VAR_NAMES.colorBorderMuted, value: theme.colors.borderMuted },
    { name: CSS_VAR_NAMES.colorRing, value: theme.colors.ring },
    { name: CSS_VAR_NAMES.colorSuccess, value: theme.colors.success },
    { name: CSS_VAR_NAMES.colorWarning, value: theme.colors.warning },
    { name: CSS_VAR_NAMES.colorDanger, value: theme.colors.danger },
    { name: CSS_VAR_NAMES.colorLink, value: theme.colors.link },
    { name: CSS_VAR_NAMES.colorLinkHover, value: theme.colors.linkHover },
  ];

  colorVars.forEach(({ name, value }) => {
    if (value) {
      root.style.setProperty(name, value);
      injectedCount++;
    } else {
      missingVars.push(name);
    }
  });

  // Borders
  const borderVars = [
    { name: CSS_VAR_NAMES.borderDefault, value: theme.borders.borderDefault },
    { name: CSS_VAR_NAMES.borderSubtle, value: theme.borders.borderSubtle },
    { name: CSS_VAR_NAMES.borderStrong, value: theme.borders.borderStrong },
    { name: CSS_VAR_NAMES.borderFocus, value: theme.borders.borderFocus },
    { name: CSS_VAR_NAMES.borderDanger, value: theme.borders.borderDanger },
    { name: CSS_VAR_NAMES.borderWarning, value: theme.borders.borderWarning },
    { name: CSS_VAR_NAMES.borderSuccess, value: theme.borders.borderSuccess },
  ];

  borderVars.forEach(({ name, value }) => {
    if (value) {
      root.style.setProperty(name, value);
      injectedCount++;
    } else {
      missingVars.push(name);
    }
  });

  // Shadows
  const shadowVars = [
    { name: CSS_VAR_NAMES.shadowSm, value: theme.shadows.shadowSm },
    { name: CSS_VAR_NAMES.shadowMd, value: theme.shadows.shadowMd },
    { name: CSS_VAR_NAMES.shadowLg, value: theme.shadows.shadowLg },
  ];

  shadowVars.forEach(({ name, value }) => {
    if (value) {
      root.style.setProperty(name, value);
      injectedCount++;
    } else {
      missingVars.push(name);
    }
  });

  // Radius
  const radiusVars = [
    { name: CSS_VAR_NAMES.radiusSm, value: theme.radius.radiusSm },
    { name: CSS_VAR_NAMES.radiusMd, value: theme.radius.radiusMd },
    { name: CSS_VAR_NAMES.radiusLg, value: theme.radius.radiusLg },
    { name: CSS_VAR_NAMES.radiusXl, value: theme.radius.radiusXl },
  ];

  radiusVars.forEach(({ name, value }) => {
    if (value) {
      root.style.setProperty(name, value);
      injectedCount++;
    } else {
      missingVars.push(name);
    }
  });

  // Typography
  const typographyVars = [
    { name: CSS_VAR_NAMES.fontFamilyBase, value: theme.typography.fontFamilyBase },
    { name: CSS_VAR_NAMES.fontFamilyHeading, value: theme.typography.fontFamilyHeading },
    { name: CSS_VAR_NAMES.fontSizeBase, value: theme.typography.fontSizeBase },
    { name: CSS_VAR_NAMES.fontWeightRegular, value: theme.typography.fontWeightRegular.toString() },
    { name: CSS_VAR_NAMES.fontWeightMedium, value: theme.typography.fontWeightMedium.toString() },
    { name: CSS_VAR_NAMES.fontWeightBold, value: theme.typography.fontWeightBold.toString() },
  ];

  typographyVars.forEach(({ name, value }) => {
    if (value) {
      root.style.setProperty(name, value);
      injectedCount++;
    } else {
      missingVars.push(name);
    }
  });

  // Spacing
  const spacingVars = [
    { name: CSS_VAR_NAMES.space2, value: theme.spacing.space2 },
    { name: CSS_VAR_NAMES.space3, value: theme.spacing.space3 },
    { name: CSS_VAR_NAMES.space4, value: theme.spacing.space4 },
    { name: CSS_VAR_NAMES.space6, value: theme.spacing.space6 },
    { name: CSS_VAR_NAMES.space8, value: theme.spacing.space8 },
    { name: CSS_VAR_NAMES.space12, value: theme.spacing.space12 },
    { name: CSS_VAR_NAMES.space16, value: theme.spacing.space16 },
  ];

  spacingVars.forEach(({ name, value }) => {
    if (value) {
      root.style.setProperty(name, value);
      injectedCount++;
    } else {
      missingVars.push(name);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 3. تحديث Brand Identity
  // ═══════════════════════════════════════════════════════════
  
  // Title
  const title = pageName 
    ? theme.brand.brandTitleTemplate.replace('{brand}', theme.brand.brandName).replace('{page}', pageName)
    : theme.brand.brandName;
  document.title = title;

  // Favicon
  updateFavicon(theme.brand.faviconSrc);

  // Meta theme-color
  updateThemeColor(theme.brand.themeColorMeta);

  // ═══════════════════════════════════════════════════════════
  // 4. تقرير Console (dev mode)
  // ═══════════════════════════════════════════════════════════
  if (import.meta.env.DEV) {
    console.group(`🎨 Theme Applied: ${portalId}`);
    console.log(`📁 Theme File: ${themeFile}`);
    console.log(`✅ Injected Variables: ${injectedCount}`);
    console.log(`⚠️ Missing Variables: ${missingVars.length}`);
    if (missingVars.length > 0) {
      console.warn('Missing vars:', missingVars);
    }
    console.log(`🎨 Primary Color: ${theme.colors.primary}`);
    console.log(`📄 Page Title: ${title}`);
    console.groupEnd();
  }
}

/**
 * تحديث favicon
 */
function updateFavicon(faviconSrc: string) {
  // إزالة favicon القديم
  const existingFavicon = document.querySelector('link[rel="icon"]');
  if (existingFavicon) {
    existingFavicon.remove();
  }

  // إضافة favicon جديد
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = faviconSrc;
  document.head.appendChild(link);
}

/**
 * تحديث meta theme-color
 */
function updateThemeColor(color: string) {
  let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
  
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }

  meta.content = color;
}

/**
 * تحميل admin-theme.css ديناميكياً
 */
function loadAdminThemeCSS() {
  // التحقق من عدم وجود الملف محملاً مسبقاً
  const existingLink = document.querySelector('link[data-admin-theme]');
  if (existingLink) return;

  // إنشاء link element
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/src/admin-theme.css';
  link.dataset.adminTheme = 'true';
  document.head.appendChild(link);

  if (import.meta.env.DEV) {
    console.log('✅ Admin theme CSS loaded');
  }
}

/**
 * إزالة admin-theme.css
 */
function unloadAdminThemeCSS() {
  const existingLink = document.querySelector('link[data-admin-theme]');
  if (existingLink) {
    existingLink.remove();
    if (import.meta.env.DEV) {
      console.log('🗑️ Admin theme CSS unloaded');
    }
  }
}

/**
 * الحصول على portalId الحالي من DOM
 */
export function getCurrentPortalId(): PortalId | null {
  const portalId = document.documentElement.dataset.portal;
  if (portalId === 'nasaq' || portalId === 'souq' || portalId === 'mahfal' || portalId === 'admin') {
    return portalId;
  }
  return null;
}
