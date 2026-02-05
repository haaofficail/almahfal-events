/**
 * Neutral Theme - ثيم محايد
 * لصفحة التوجيه وصفحات الدخول
 * ألوان محايدة بدون هوية معينة
 */

import { ThemeConfig } from './types';

export const neutralTheme: ThemeConfig = {
  portal: 'neutral',
  name: 'Neutral',
  nameAr: 'محايد',
  
  colors: {
    // Primary - رمادي داكن محايد
    primary: '#1F2937', // gray-800
    primaryForeground: '#FFFFFF',
    
    // Secondary - رمادي فاتح
    secondary: '#F3F4F6', // gray-100
    secondaryForeground: '#1F2937',
    
    // Accent - رمادي متوسط
    accent: '#6B7280', // gray-500
    accentForeground: '#FFFFFF',
    
    // Background
    background: '#FFFFFF',
    foreground: '#111827', // gray-900
    
    // Card
    card: '#FFFFFF',
    cardForeground: '#111827',
    
    // Muted
    muted: '#F9FAFB', // gray-50
    mutedForeground: '#6B7280',
    
    // Border & Input
    border: '#E5E7EB', // gray-200
    input: '#E5E7EB',
    ring: '#1F2937',
    
    // Destructive
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',
    
    // Brand Colors
    brand: '#1F2937',
    brandLight: '#374151',
    brandDark: '#111827',
  },
  
  gradient: 'linear-gradient(135deg, #1F2937 0%, #374151 100%)',
  radius: '0.75rem',
};
