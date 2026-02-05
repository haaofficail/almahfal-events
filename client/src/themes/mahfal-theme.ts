/**
 * Mahfal Theme - ثيم محفل
 * للعميل والسوق (Client & Marketplace)
 * اللون الأساسي: عنابي #8B1538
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
    secondaryForeground: '#1A1A1A',
    
    // Accent - عنابي فاتح
    accent: '#A91D42',
    accentForeground: "var(--white)",
    
    // Background
    background: "var(--white)",
    foreground: '#1A1A1A',
    
    // Card
    card: "var(--white)",
    cardForeground: '#1A1A1A',
    
    // Muted
    muted: '#F5F5F5',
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
    brandLight: '#A91D42',
    brandDark: '#6B0F28',
  },
  
  logo: '/mahfal-logo.svg',
  logoWhite: '/mahfal-logo-white.svg',
  gradient: 'linear-gradient(135deg, #8B1538 0%, #A91D42 100%)',
  radius: '0.75rem',
};

// Marketplace theme (same as client)
export const marketplaceTheme: ThemeConfig = {
  ...mahfalTheme,
  portal: 'marketplace',
  name: 'Mahfal Marketplace',
  nameAr: 'محفل السوق',
};
