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
    primary: '#8B1538',
    primaryForeground: '#FFFFFF',
    
    // Secondary - ذهبي فاتح
    secondary: '#F5E6D3',
    secondaryForeground: '#1A1A1A',
    
    // Accent - عنابي فاتح
    accent: '#A91D42',
    accentForeground: '#FFFFFF',
    
    // Background
    background: '#FFFFFF',
    foreground: '#1A1A1A',
    
    // Card
    card: '#FFFFFF',
    cardForeground: '#1A1A1A',
    
    // Muted
    muted: '#F5F5F5',
    mutedForeground: '#6B7280',
    
    // Border & Input
    border: '#E5E7EB',
    input: '#E5E7EB',
    ring: '#8B1538',
    
    // Destructive
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',
    
    // Brand Colors
    brand: '#8B1538',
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
