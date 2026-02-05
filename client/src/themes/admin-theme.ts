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
    // Primary - أزرق رمادي محايد
    primary: '#475569', // slate-600
    primaryForeground: '#FFFFFF',
    
    // Secondary - رمادي فاتح
    secondary: '#F1F5F9', // slate-100
    secondaryForeground: '#1A1A1A',
    
    // Accent - أزرق
    accent: '#3B82F6', // blue-500
    accentForeground: '#FFFFFF',
    
    // Background
    background: '#F8FAFC', // slate-50
    foreground: '#0F172A', // slate-900
    
    // Card
    card: '#FFFFFF',
    cardForeground: '#0F172A',
    
    // Muted
    muted: '#F1F5F9', // slate-100
    mutedForeground: '#64748B', // slate-500
    
    // Border & Input
    border: '#E2E8F0', // slate-200
    input: '#E2E8F0',
    ring: '#475569',
    
    // Destructive
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',
    
    // Brand Colors
    brand: '#475569',
    brandLight: '#64748B',
    brandDark: '#334155',
  },
  
  logo: '/admin-logo.svg',
  logoWhite: '/admin-logo-white.svg',
  gradient: 'linear-gradient(135deg, #475569 0%, #64748B 100%)',
  radius: '0.5rem', // أقل استدارة للأدمن
};
