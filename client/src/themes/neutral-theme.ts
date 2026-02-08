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
    primary: "var(--gray-800)", // gray-800
    primaryForeground: "var(--white)",
    
    // Secondary - رمادي فاتح
    secondary: "var(--gray-100)", // gray-100
    secondaryForeground: "var(--gray-800)",
    
    // Accent - رمادي متوسط
    accent: "var(--gray-500)", // gray-500
    accentForeground: "var(--white)",
    
    // Background
    background: "var(--white)",
    foreground: 'var(--color-text-primary)', // gray-900
    
    // Card
    card: "var(--white)",
    cardForeground: 'var(--color-text-primary)',
    
    // Muted
    muted: "var(--gray-50)", // gray-50
    mutedForeground: "var(--gray-500)",
    
    // Border & Input
    border: "var(--gray-200)", // gray-200
    input: "var(--gray-200)",
    ring: "var(--gray-800)",
    
    // Destructive
    destructive: "var(--red-500)",
    destructiveForeground: "var(--white)",
    
    // Brand Colors
    brand: "var(--gray-800)",
    brandLight: "var(--gray-700)",
    brandDark: 'var(--color-text-primary)',
  },
  
  gradient: 'linear-gradient(135deg, var(--color-text-primary) 0%, #374151 100%)',
  radius: '0.75rem',
};
