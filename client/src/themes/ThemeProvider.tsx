/**
 * Theme Provider - مزود الثيمات المركزي
 * يدير الثيمات المختلفة للبوابات الأربع
 * 
 * ملاحظة: بوابة الأدمن تعتمد بالكامل على [data-portal="admin"] في index.css
 * لا تطبيق يدوي للـ CSS variables لتجنب التعارض
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeConfig, ThemeContextValue, PortalType } from './types';
import { mahfalTheme, marketplaceTheme } from './mahfal-theme';
import { nasaqTheme } from './nasaq-theme';
import { neutralTheme } from './neutral-theme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// Admin theme: يعتمد بالكامل على index.css [data-portal="admin"]
const adminTheme: ThemeConfig = {
  portal: 'admin',
  name: 'admin',
  nameAr: 'لوحة الإدارة',
  colors: {
    // هذه القيم للتوافق فقط - القيم الفعلية من index.css
    primary: 'oklch(0.63 0.12 165)',
    primaryForeground: 'oklch(0.98 0.005 0)',
    secondary: 'oklch(0.96 0.008 60)',
    secondaryForeground: 'oklch(0.30 0.06 350)',
    accent: 'oklch(0.72 0.10 80)',
    accentForeground: 'oklch(0.20 0.06 80)',
    background: 'oklch(1 0 0)',
    foreground: 'oklch(0.15 0.02 280)',
    card: 'oklch(1 0 0)',
    cardForeground: 'oklch(0.15 0.02 280)',
    muted: 'oklch(0.96 0.004 60)',
    mutedForeground: 'oklch(0.50 0.01 280)',
    border: 'oklch(0.91 0.006 60)',
    input: 'oklch(0.91 0.006 60)',
    ring: 'oklch(0.63 0.12 165)',
    destructive: 'oklch(0.55 0.22 27)',
    destructiveForeground: 'oklch(0.98 0 0)',
  },
  radius: '10px',
};

const themes: Record<PortalType, ThemeConfig> = {
  client: mahfalTheme,
  marketplace: marketplaceTheme,
  nasaq: nasaqTheme,
  admin: adminTheme,
  neutral: neutralTheme,
};

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultPortal?: PortalType;
}

export function PortalThemeProvider({ children, defaultPortal = 'neutral' }: ThemeProviderProps) {
  const [currentPortal, setCurrentPortal] = useState<PortalType>(defaultPortal);
  const theme = themes[currentPortal];

  // Apply theme colors to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    
    // Add data-portal attribute to <html> for CSS selector [data-portal="..."]
    root.setAttribute('data-portal', currentPortal);
    
    // Add portal class to body
    document.body.className = `portal-${currentPortal}`;

    // للأدمن: نعتمد بالكامل على [data-portal="admin"] في index.css
    // لا نطبق CSS variables يدوياً لتجنب التعارض
    if (currentPortal === 'admin') {
      return;
    }

    // للبوابات الأخرى: نطبق الثيم يدوياً
    const colors = theme.colors;

    // Apply all theme colors as CSS variables
    root.style.setProperty('--primary', colors.primary);
    root.style.setProperty('--primary-foreground', colors.primaryForeground);
    root.style.setProperty('--secondary', colors.secondary);
    root.style.setProperty('--secondary-foreground', colors.secondaryForeground);
    root.style.setProperty('--accent', colors.accent);
    root.style.setProperty('--accent-foreground', colors.accentForeground);
    root.style.setProperty('--background', colors.background);
    root.style.setProperty('--foreground', colors.foreground);
    root.style.setProperty('--card', colors.card);
    root.style.setProperty('--card-foreground', colors.cardForeground);
    root.style.setProperty('--muted', colors.muted);
    root.style.setProperty('--muted-foreground', colors.mutedForeground);
    root.style.setProperty('--border', colors.border);
    root.style.setProperty('--input', colors.input);
    root.style.setProperty('--ring', colors.ring);
    root.style.setProperty('--destructive', colors.destructive);
    root.style.setProperty('--destructive-foreground', colors.destructiveForeground);

    // Brand colors
    if (colors.brand) root.style.setProperty('--brand', colors.brand);
    if (colors.brandLight) root.style.setProperty('--brand-light', colors.brandLight);
    if (colors.brandDark) root.style.setProperty('--brand-dark', colors.brandDark);

    // Gradient
    if (theme.gradient) root.style.setProperty('--gradient', theme.gradient);

    // Radius
    if (theme.radius) root.style.setProperty('--radius', theme.radius);
  }, [theme, currentPortal]);

  const value: ThemeContextValue = {
    currentPortal,
    theme,
    setPortal: setCurrentPortal,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function usePortalTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('usePortalTheme must be used within PortalThemeProvider');
  }
  return context;
}
