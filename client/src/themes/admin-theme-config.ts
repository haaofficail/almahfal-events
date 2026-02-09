/**
 * Admin Theme Config - ثيم الأدمن (ThemeConfig format)
 * اللون الأساسي: أخضر نعناعي #6BC7A1
 * يُستخدم بواسطة PortalThemeProvider لتطبيق --primary, --background, إلخ
 */

import { ThemeConfig } from './types';

export const adminThemeConfig: ThemeConfig = {
  portal: 'admin',
  name: 'Admin Panel',
  nameAr: 'لوحة التحكم',
  
  colors: {
    // Primary - أخضر نعناعي
    primary: '#6BC7A1',
    primaryForeground: '#FFFFFF',
    
    // Secondary
    secondary: '#EAF7F1',
    secondaryForeground: '#2F3A37',
    
    // Accent
    accent: '#7DD4B0',
    accentForeground: '#FFFFFF',
    
    // Background
    background: '#FFFFFF',
    foreground: '#2F3A37',
    
    // Card
    card: '#FFFFFF',
    cardForeground: '#2F3A37',
    
    // Muted
    muted: '#F0FAF5',
    mutedForeground: '#6B7280',
    
    // Border & Input
    border: '#CDEDE0',
    input: '#CDEDE0',
    ring: '#6BC7A1',
    
    // Destructive
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',
    
    // Brand Colors
    brand: '#6BC7A1',
    brandLight: '#7DD4B0',
    brandDark: '#5BB892',
  },
  
  logo: '/admin-logo.svg',
  logoWhite: '/admin-logo-white.svg',
  gradient: 'linear-gradient(135deg, #6BC7A1 0%, #5BB892 100%)',
  radius: '0.5rem',
};
