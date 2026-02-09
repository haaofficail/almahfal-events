/**
 * Theme Provider - مزود الثيمات المركزي
 * يدير الثيمات المختلفة للبوابات الأربع
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeConfig, ThemeContextValue, PortalType } from './types';
import { mahfalTheme, marketplaceTheme } from './mahfal-theme';
import { nasaqTheme } from './nasaq-theme';
import { adminThemeConfig } from './admin-theme-config';
import { neutralTheme } from './neutral-theme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const themes: Record<PortalType, ThemeConfig> = {
  client: mahfalTheme,
  marketplace: marketplaceTheme,
  nasaq: nasaqTheme,
  admin: adminThemeConfig,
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

    // Add portal class to body
    document.body.className = `portal-${currentPortal}`;
    
    // Add data-portal attribute to <html> for CSS selector [data-portal="..."]
    root.setAttribute('data-portal', currentPortal);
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
