import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useLocation } from 'wouter';
import { mahfalTheme } from '@/themes/mahfal.theme';
import { nasaqTheme } from '@/themes/nasaq.theme';
import { marketplaceTheme } from '@/themes/marketplace.theme';

type Theme = typeof mahfalTheme | typeof nasaqTheme | typeof marketplaceTheme;

interface ThemeContextType {
  theme: Theme;
  portalName: string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * تحويل Theme Object إلى CSS Variables
 */
function applyThemeToDOM(theme: Theme, portalName: string) {
  const root = document.documentElement;
  
  // إزالة جميع CSS Variables القديمة
  root.style.cssText = '';
  
  // تطبيق الألوان
  if (theme.colors.primary) {
    if (typeof theme.colors.primary === 'object') {
      root.style.setProperty('--color-primary', theme.colors.primary.solid);
      root.style.setProperty('--color-primary-light', theme.colors.primary.light);
      root.style.setProperty('--color-primary-dark', theme.colors.primary.dark);
      root.style.setProperty('--color-primary-gradient', theme.colors.primary.gradient);
      root.style.setProperty('--color-primary-rgb', theme.colors.primary.rgb);
    } else {
      root.style.setProperty('--color-primary', theme.colors.primary);
    }
  }
  
  if (theme.colors.secondary) {
    if (typeof theme.colors.secondary === 'object') {
      root.style.setProperty('--color-secondary', theme.colors.secondary.solid);
      root.style.setProperty('--color-secondary-light', theme.colors.secondary.light);
      root.style.setProperty('--color-secondary-dark', theme.colors.secondary.dark);
      root.style.setProperty('--color-secondary-gradient', theme.colors.secondary.gradient);
    } else {
      root.style.setProperty('--color-secondary', theme.colors.secondary);
    }
  }
  
  if (theme.colors.accent) {
    if (typeof theme.colors.accent === 'object') {
      root.style.setProperty('--color-accent', theme.colors.accent.solid);
      root.style.setProperty('--color-accent-light', theme.colors.accent.light);
      root.style.setProperty('--color-accent-dark', theme.colors.accent.dark);
      root.style.setProperty('--color-accent-gradient', theme.colors.accent.gradient);
    } else {
      root.style.setProperty('--color-accent', theme.colors.accent);
    }
  }
  
  // تطبيق الخلفيات
  if (theme.colors.background) {
    if (typeof theme.colors.background === 'object') {
      root.style.setProperty('--color-bg-primary', theme.colors.background.primary);
      root.style.setProperty('--color-bg-secondary', theme.colors.background.secondary);
      root.style.setProperty('--color-bg-tertiary', theme.colors.background.tertiary);
      root.style.setProperty('--color-bg-elevated', theme.colors.background.elevated);
      root.style.setProperty('--color-bg-overlay', theme.colors.background.overlay);
      if ('gradientSubtle' in theme.colors.background && theme.colors.background.gradientSubtle) {
        root.style.setProperty('--color-bg-gradient-subtle', theme.colors.background.gradientSubtle);
      }
    } else {
      root.style.setProperty('--color-bg-primary', theme.colors.background);
    }
  }
  
  // تطبيق النصوص
  if (theme.colors.text) {
    if (typeof theme.colors.text === 'object') {
      root.style.setProperty('--color-text-primary', theme.colors.text.primary);
      root.style.setProperty('--color-text-secondary', theme.colors.text.secondary);
      root.style.setProperty('--color-text-tertiary', theme.colors.text.tertiary);
      root.style.setProperty('--color-text-inverse', theme.colors.text.inverse);
      root.style.setProperty('--color-text-muted', theme.colors.text.muted);
      if ('accent' in theme.colors.text && theme.colors.text.accent) {
        root.style.setProperty('--color-text-accent', theme.colors.text.accent);
      }
    } else {
      root.style.setProperty('--color-text-primary', theme.colors.text);
    }
  }
  
  // تطبيق الحدود
  if (theme.colors.border) {
    if (typeof theme.colors.border === 'object') {
      root.style.setProperty('--color-border-light', theme.colors.border.light);
      root.style.setProperty('--color-border-base', theme.colors.border.base);
      root.style.setProperty('--color-border-dark', theme.colors.border.dark);
      if ('primary' in theme.colors.border && theme.colors.border.primary) {
        root.style.setProperty('--color-border-primary', theme.colors.border.primary);
      }
    } else {
      root.style.setProperty('--color-border-base', theme.colors.border);
    }
  }
  
  // تطبيق الخطوط
  if (theme.fonts) {
    root.style.setProperty('--font-primary', theme.fonts.primary);
    root.style.setProperty('--font-secondary', theme.fonts.secondary);
    if ('english' in theme.fonts && theme.fonts.english) {
      root.style.setProperty('--font-english', theme.fonts.english);
    }
    if ('mono' in theme.fonts && theme.fonts.mono) {
      root.style.setProperty('--font-mono', theme.fonts.mono);
    }
    
    // أحجام الخطوط
    if (theme.fonts.sizes) {
      Object.entries(theme.fonts.sizes).forEach(([key, value]) => {
        root.style.setProperty(`--font-size-${key}`, value);
      });
    }
    
    // أوزان الخطوط
    if (theme.fonts.weights) {
      Object.entries(theme.fonts.weights).forEach(([key, value]) => {
        root.style.setProperty(`--font-weight-${key}`, value.toString());
      });
    }
    
    // ارتفاع السطر
    if (theme.fonts.lineHeights) {
      Object.entries(theme.fonts.lineHeights).forEach(([key, value]) => {
        root.style.setProperty(`--line-height-${key}`, value.toString());
      });
    }
  }
  
  // تطبيق المسافات
  if (theme.spacing) {
    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });
  }
  
  // تطبيق الظلال
  if (theme.shadows) {
    Object.entries(theme.shadows).forEach(([key, value]) => {
      root.style.setProperty(`--shadow-${key}`, value);
    });
  }
  
  // تطبيق الحدود (Borders)
  if (theme.borders) {
    if (theme.borders.radius) {
      Object.entries(theme.borders.radius).forEach(([key, value]) => {
        root.style.setProperty(`--radius-${key}`, value);
      });
    }
    if (theme.borders.widths) {
      Object.entries(theme.borders.widths).forEach(([key, value]) => {
        root.style.setProperty(`--border-width-${key}`, value);
      });
    }
  }
  
  // تطبيق الانتقالات
  if (theme.transitions) {
    if (theme.transitions.durations) {
      Object.entries(theme.transitions.durations).forEach(([key, value]) => {
        root.style.setProperty(`--transition-duration-${key}`, value);
      });
    }
    if (theme.transitions.timings) {
      Object.entries(theme.transitions.timings).forEach(([key, value]) => {
        root.style.setProperty(`--transition-timing-${key}`, value);
      });
    }
  }
  
  // إضافة data attribute للـ Portal
  root.setAttribute('data-portal', portalName);
  
  console.log(`✅ Theme applied: ${portalName}`);
}

/**
 * تحديد Theme حسب المسار الحالي
 * 
 * Admin → portalName 'admin' (يُعالج بواسطة applyTheme/AdminLayout)
 * Vendor/Nasaq → nasaqTheme
 * Souq → marketplaceTheme
 * Default → mahfalTheme
 */
function getThemeByPath(pathname: string): { theme: Theme; portalName: string } {
  // Admin Portal → لا نطبق theme قديم، نترك applyTheme يتولى الأمر
  if (pathname.startsWith('/admin')) {
    return { theme: nasaqTheme, portalName: 'admin' };
  }
  // Vendor/Nasaq Portal → Nasaq Theme (أزرق)
  else if (pathname.startsWith('/vendor') || pathname.startsWith('/nasaq')) {
    return { theme: nasaqTheme, portalName: 'nasaq' };
  }
  // Marketplace/Souq Portal → Marketplace Theme (بنفسجي)
  else if (pathname.startsWith('/souq') || pathname.startsWith('/marketplace')) {
    return { theme: marketplaceTheme, portalName: 'marketplace' };
  }
  // Default: Mahfal Theme (عنابي)
  else {
    return { theme: mahfalTheme, portalName: 'mahfal' };
  }
}

/**
 * Unified Portal Theme Resolver
 * Single source of truth for theme resolution
 */
export function resolvePortalTheme(pathname: string): { theme: Theme; portalName: string; themeKey: string } {
  const result = getThemeByPath(pathname);
  return {
    ...result,
    themeKey: result.portalName === 'marketplace' ? 'souq' : result.portalName
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { theme, portalName } = getThemeByPath(location);
  
  useEffect(() => {
    // Admin portal: لا نطبق ThemeContext DOM - نترك applyTheme.ts و PortalThemeProvider يتولون الأمر
    if (portalName === 'admin') {
      document.documentElement.setAttribute('data-portal', 'admin');
      return;
    }
    applyThemeToDOM(theme, portalName);
  }, [theme, portalName]);
  
  return (
    <ThemeContext.Provider value={{ theme, portalName }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
