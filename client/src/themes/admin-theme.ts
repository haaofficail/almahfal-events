/**
 * Admin Theme - ثيم الأدمن
 * للوحة التحكم (Admin Panel)
 * اللون الأساسي: أزرق رمادي محايد
 */

import { ThemeConfig } from './types';

export const adminTheme: ThemeConfig = {
  portal: 'admin',
  name: 'Admin Panel',
  nameAr: 'لوحة التحكم',
  
  colors: {
    // Primary - أزرق داكن احترافي
    primary: "var(--nasaq-primary-dark)", // blue-800
    primaryForeground: "var(--white)",
    
    // Secondary - رمادي فاتح
    secondary: '#F1F5F9', // slate-100
    secondaryForeground: 'var(--color-bg-dark)',
    
    // Accent - أزرق فاتح
    accent: "var(--nasaq-primary-light)", // blue-400
    accentForeground: "var(--white)",
    
    // Background
    background: '#F8FAFC', // slate-50
    foreground: '#0F172A', // slate-900
    
    // Card
    card: "var(--white)",
    cardForeground: '#0F172A',
    
    // Muted
    muted: '#F1F5F9', // slate-100
    mutedForeground: "var(--gray-500)", // slate-500
    
    // Border & Input
    border: '#E2E8F0', // slate-200
    input: '#E2E8F0',
    ring: '#475569',
    
    // Destructive
    destructive: "var(--red-500)",
    destructiveForeground: "var(--white)",
    
    // Brand Colors - أزرق داكن احترافي
    brand: "var(--nasaq-primary-dark)", // blue-800
    brandLight: "var(--nasaq-primary)", // blue-500
    brandDark: '#1E3A8A', // blue-900
  },
  
  logo: '/admin-logo.svg',
  logoWhite: '/admin-logo-white.svg',
  gradient: 'linear-gradient(135deg, #1E3A8A 0%, #1E40AF 50%, var(--color-primary) 100%)',
  radius: '0.5rem', // أقل استدارة للأدمن
};
