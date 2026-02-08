/**
 * Theme Engine - Apply Theme
 * 
 * تطبيق الثيم على DOM (CSS Variables + Brand Identity)
 */

import { ThemeTokens, PortalId, CSS_VAR_NAMES } from './tokens';
import { nasaqTheme } from './portals/nasaq';
import { souqTheme } from './portals/souq';
import { mahfalTheme } from './portals/mahfal';
import { adminTheme } from './portals/admin';

/**
 * الحصول على theme حسب portalId
 */
export function getTheme(portalId: PortalId): ThemeTokens {
  switch (portalId) {
    case 'nasaq':
      return nasaqTheme;
    case 'souq':
      return souqTheme;
    case 'mahfal':
      return mahfalTheme;
    case 'admin':
      return adminTheme;
    default:
      return mahfalTheme;
  }
}

/**
 * تطبيق الثيم على DOM
 * 
 * يقوم بـ:
 * 1. تعيين data-portal على root
 * 2. حقن جميع tokens كـ CSS Variables على :root
 * 3. تحديث title/favicon/meta theme-color
 */
export function applyTheme(portalId: PortalId, pageName?: string) {
  const theme = getTheme(portalId);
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
  // 2. حقن CSS Variables
  // ═══════════════════════════════════════════════════════════
  
  // Colors
  root.style.setProperty(CSS_VAR_NAMES.colorPrimary, theme.colors.primary);
  root.style.setProperty(CSS_VAR_NAMES.colorPrimaryHover, theme.colors.primaryHover);
  root.style.setProperty(CSS_VAR_NAMES.colorAccent, theme.colors.accent);
  root.style.setProperty(CSS_VAR_NAMES.colorBg, theme.colors.bg);
  root.style.setProperty(CSS_VAR_NAMES.colorSurface, theme.colors.surface);
  root.style.setProperty(CSS_VAR_NAMES.colorSurface2, theme.colors.surface2);
  root.style.setProperty(CSS_VAR_NAMES.colorText, theme.colors.text);
  root.style.setProperty(CSS_VAR_NAMES.colorMutedText, theme.colors.mutedText);
  root.style.setProperty(CSS_VAR_NAMES.colorBorder, theme.colors.border);
  root.style.setProperty(CSS_VAR_NAMES.colorBorderMuted, theme.colors.borderMuted);
  root.style.setProperty(CSS_VAR_NAMES.colorRing, theme.colors.ring);
  root.style.setProperty(CSS_VAR_NAMES.colorSuccess, theme.colors.success);
  root.style.setProperty(CSS_VAR_NAMES.colorWarning, theme.colors.warning);
  root.style.setProperty(CSS_VAR_NAMES.colorDanger, theme.colors.danger);
  root.style.setProperty(CSS_VAR_NAMES.colorLink, theme.colors.link);
  root.style.setProperty(CSS_VAR_NAMES.colorLinkHover, theme.colors.linkHover);

  // Borders
  root.style.setProperty(CSS_VAR_NAMES.borderDefault, theme.borders.borderDefault);
  root.style.setProperty(CSS_VAR_NAMES.borderSubtle, theme.borders.borderSubtle);
  root.style.setProperty(CSS_VAR_NAMES.borderStrong, theme.borders.borderStrong);
  root.style.setProperty(CSS_VAR_NAMES.borderFocus, theme.borders.borderFocus);
  root.style.setProperty(CSS_VAR_NAMES.borderDanger, theme.borders.borderDanger);
  root.style.setProperty(CSS_VAR_NAMES.borderWarning, theme.borders.borderWarning);
  root.style.setProperty(CSS_VAR_NAMES.borderSuccess, theme.borders.borderSuccess);

  // Shadows
  root.style.setProperty(CSS_VAR_NAMES.shadowSm, theme.shadows.shadowSm);
  root.style.setProperty(CSS_VAR_NAMES.shadowMd, theme.shadows.shadowMd);
  root.style.setProperty(CSS_VAR_NAMES.shadowLg, theme.shadows.shadowLg);

  // Radius
  root.style.setProperty(CSS_VAR_NAMES.radiusSm, theme.radius.radiusSm);
  root.style.setProperty(CSS_VAR_NAMES.radiusMd, theme.radius.radiusMd);
  root.style.setProperty(CSS_VAR_NAMES.radiusLg, theme.radius.radiusLg);
  root.style.setProperty(CSS_VAR_NAMES.radiusXl, theme.radius.radiusXl);

  // Typography
  root.style.setProperty(CSS_VAR_NAMES.fontFamilyBase, theme.typography.fontFamilyBase);
  root.style.setProperty(CSS_VAR_NAMES.fontFamilyHeading, theme.typography.fontFamilyHeading);
  root.style.setProperty(CSS_VAR_NAMES.fontSizeBase, theme.typography.fontSizeBase);
  root.style.setProperty(CSS_VAR_NAMES.fontWeightRegular, theme.typography.fontWeightRegular.toString());
  root.style.setProperty(CSS_VAR_NAMES.fontWeightMedium, theme.typography.fontWeightMedium.toString());
  root.style.setProperty(CSS_VAR_NAMES.fontWeightBold, theme.typography.fontWeightBold.toString());

  // Spacing
  root.style.setProperty(CSS_VAR_NAMES.space2, theme.spacing.space2);
  root.style.setProperty(CSS_VAR_NAMES.space3, theme.spacing.space3);
  root.style.setProperty(CSS_VAR_NAMES.space4, theme.spacing.space4);
  root.style.setProperty(CSS_VAR_NAMES.space6, theme.spacing.space6);
  root.style.setProperty(CSS_VAR_NAMES.space8, theme.spacing.space8);
  root.style.setProperty(CSS_VAR_NAMES.space12, theme.spacing.space12);
  root.style.setProperty(CSS_VAR_NAMES.space16, theme.spacing.space16);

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
 * الحصول على portalId الحالي من DOM
 */
export function getCurrentPortalId(): PortalId | null {
  const portalId = document.documentElement.dataset.portal;
  if (portalId === 'nasaq' || portalId === 'souq' || portalId === 'mahfal' || portalId === 'admin') {
    return portalId;
  }
  return null;
}
