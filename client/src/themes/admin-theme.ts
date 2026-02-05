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
    primary: '#1E40AF', // blue-800
    primaryForeground: '#FFFFFF',
    
    // Secondary - رمادي فاتح
    secondary: '#F1F5F9', // slate-100
    secondaryForeground: '#1A1A1A',
    
    // Accent - أزرق فاتح
    accent: '#60A5FA', // blue-400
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
    
    // Brand Colors - أزرق داكن احترافي
    brand: '#1E40AF', // blue-800
    brandLight: '#3B82F6', // blue-500
    brandDark: '#1E3A8A', // blue-900
  },
  
  logo: '/admin-logo.svg',
  logoWhite: '/admin-logo-white.svg',
  gradient: 'linear-gradient(135deg, #1E3A8A 0%, #1E40AF 50%, #3B82F6 100%)',
  radius: '0.5rem', // أقل استدارة للأدمن
};
