/**
 * Admin Mint Theme - نظام ثيم مؤسسي مستقل للأدمن
 * 
 * هوية بصرية خضراء نعناعية (Mint) مستقلة تماماً عن باقي البوابات
 * لا تعتمد على index.css أو أي ثيم آخر
 */

import { ThemeTokens } from '../tokens';

export const adminMintTheme: ThemeTokens = {
  colors: {
    // Primary Colors - Mint Green
    primary: '#6BC7A1',           // اللون الأساسي - أخضر نعناعي
    primaryHover: '#5BB892',      // عند التمرير - أخضر داكن قليلاً
    accent: '#6BC7A1',            // لون التمييز
    
    // Backgrounds
    bg: '#FFFFFF',                // خلفية الصفحة - أبيض نقي
    surface: '#FFFFFF',           // خلفية البطاقات - أبيض
    surface2: '#EAF7F1',          // خلفية ثانوية - أخضر فاتح جداً
    
    // Text Colors
    text: '#2F3A37',              // نص أساسي - رمادي داكن مخضر
    mutedText: '#6B7876',         // نص ثانوي - رمادي متوسط
    
    // Borders
    border: '#CDEDE0',            // حدود أساسية - أخضر فاتح
    borderMuted: '#E5F4ED',       // حدود خفيفة
    ring: '#6BC7A1',              // حدود التركيز
    
    // Status Colors
    success: '#10B981',           // نجاح - أخضر
    warning: '#F59E0B',           // تحذير - برتقالي
    danger: '#EF4444',            // خطر - أحمر
    
    // Links
    link: '#6BC7A1',              // روابط
    linkHover: '#5BB892',         // روابط عند التمرير
  },
  
  borders: {
    borderDefault: '1px solid #CDEDE0',
    borderSubtle: '1px solid #E5F4ED',
    borderStrong: '2px solid #6BC7A1',
    borderFocus: '2px solid #6BC7A1',
    borderDanger: '1px solid #EF4444',
    borderWarning: '1px solid #F59E0B',
    borderSuccess: '1px solid #10B981',
  },
  
  shadows: {
    shadowSm: '0 1px 2px 0 rgba(107, 199, 161, 0.05)',
    shadowMd: '0 4px 6px -1px rgba(107, 199, 161, 0.1), 0 2px 4px -1px rgba(107, 199, 161, 0.06)',
    shadowLg: '0 10px 15px -3px rgba(107, 199, 161, 0.1), 0 4px 6px -2px rgba(107, 199, 161, 0.05)',
  },
  
  radius: {
    radiusSm: '0.375rem',   // 6px
    radiusMd: '0.5rem',     // 8px
    radiusLg: '0.75rem',    // 12px
    radiusXl: '1rem',       // 16px
  },
  
  typography: {
    fontFamilyBase: "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontFamilyHeading: "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSizeBase: '16px',
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
  },
  
  spacing: {
    space2: '0.5rem',   // 8px
    space3: '0.75rem',  // 12px
    space4: '1rem',     // 16px
    space6: '1.5rem',   // 24px
    space8: '2rem',     // 32px
    space12: '3rem',    // 48px
    space16: '4rem',    // 64px
  },
  
  brand: {
    brandName: 'لوحة التحكم الإدارية',
    brandTitleTemplate: '{brand} | {page}',
    logoSrc: '/admin-logo.svg',
    faviconSrc: '/admin-favicon.ico',
    themeColorMeta: '#6BC7A1',
  },
};
