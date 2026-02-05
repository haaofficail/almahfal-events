/**
 * AppShell Pattern - قالب التطبيق الموحد
 * Provides consistent layout structure with theme support
 */

import React, { useEffect } from 'react';
import type { ThemeName } from '../themes';

interface AppShellProps {
  theme: ThemeName;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * AppShell Component
 * Wraps pages with consistent layout and theme
 */
export function AppShell({ theme, header, footer, children, className = '' }: AppShellProps) {
  // Apply theme CSS variables to document root
  useEffect(() => {
    // Remove all theme classes
    document.documentElement.classList.remove('theme-mahfal', 'theme-souq', 'theme-nasaq');
    
    // Add current theme class
    document.documentElement.classList.add(`theme-${theme}`);
    
    return () => {
      document.documentElement.classList.remove(`theme-${theme}`);
    };
  }, [theme]);

  return (
    <div className={`min-h-screen flex flex-col ${className}`}>
      {header && <header className="flex-shrink-0">{header}</header>}
      
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      
      {footer && <footer className="flex-shrink-0">{footer}</footer>}
    </div>
  );
}

/**
 * Mahfal AppShell - محفل
 */
export function MahfalAppShell({ header, footer, children, className }: Omit<AppShellProps, 'theme'>) {
  return (
    <AppShell theme="mahfal" header={header} footer={footer} className={className}>
      {children}
    </AppShell>
  );
}

/**
 * Souq AppShell - السوق
 */
export function SouqAppShell({ header, footer, children, className }: Omit<AppShellProps, 'theme'>) {
  return (
    <AppShell theme="souq" header={header} footer={footer} className={className}>
      {children}
    </AppShell>
  );
}

/**
 * Nasaq AppShell - نسق
 */
export function NasaqAppShell({ header, footer, children, className }: Omit<AppShellProps, 'theme'>) {
  return (
    <AppShell theme="nasaq" header={header} footer={footer} className={className}>
      {children}
    </AppShell>
  );
}
