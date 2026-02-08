/**
 * Mahfal Theme - ثيم محفل
 * للعميل والسوق (Client & Marketplace)
 * اللون الأساسي: عنابي var(--mahfal-primary)
 */

import { ThemeConfig } from './types';

export const mahfalTheme: ThemeConfig = {
  portal: 'client',
  name: 'Mahfal',
  nameAr: 'محفل',
  
  colors: {
    // Primary - عنابي محفل
    primary: "var(--mahfal-primary)",
    primaryForeground: "var(--white)",
    
    // Secondary - ذهبي فاتح
    secondary: '#F5E6D3',
    secondaryForeground: 'var(--color-bg-dark)',
    
    // Accent - عنابي فاتح
    accent: 'var(--mahfal-primary)',
    accentForeground: "var(--white)",
    
    // Background
    background: "var(--white)",
    foreground: 'var(--color-bg-dark)',
    
    // Card
    card: "var(--white)",
    cardForeground: 'var(--color-bg-dark)',
    
    // Muted
    muted: 'var(--color-bg-light)',
    mutedForeground: "var(--gray-500)",
    
    // Border & Input
    border: "var(--gray-200)",
    input: "var(--gray-200)",
    ring: "var(--mahfal-primary)",
    
    // Destructive
    destructive: "var(--red-500)",
    destructiveForeground: "var(--white)",
    
    // Brand Colors
    brand: "var(--mahfal-primary)",
    brandLight: 'var(--mahfal-primary)',
    brandDark: '#6B0F28',
  },
  
  logo: '/mahfal-logo.svg',
  logoWhite: '/mahfal-logo-white.svg',
  gradient: 'linear-gradient(135deg, var(--mahfal-primary) 0%, var(--mahfal-primary) 100%)',
  radius: '0.75rem',
};

// Marketplace theme (same as client)
export const marketplaceTheme: ThemeConfig = {
  ...mahfalTheme,
  portal: 'marketplace',
  name: 'Mahfal Marketplace',
  nameAr: 'محفل السوق',
};
