/**
 * Nasaq Theme - ثيم نسق
 * لمقدمي الخدمات (Vendors/Suppliers)
 * اللون الأساسي: أزرق #5B9BD5
 * المرجع: https://getnasaq.com
 */

import { ThemeConfig } from './types';

export const nasaqTheme: ThemeConfig = {
  portal: 'nasaq',
  name: 'Nasaq',
  nameAr: 'نسق',
  
  colors: {
    // Primary - أزرق نسق #5B9BD5
    primary: "var(--nasaq-primary)", // #5B9BD5
    primaryForeground: "var(--white)",
    
    // Secondary - أزرق فاتح
    secondary: "var(--nasaq-primary-lighter)",
    secondaryForeground: 'var(--color-bg-dark)',
    
    // Accent - أزرق متوسط
    accent: "var(--nasaq-accent)",
    accentForeground: "var(--white)",
    
    // Background
    background: "var(--nasaq-bg)",
    foreground: 'var(--color-bg-dark)',
    
    // Card
    card: "var(--white)",
    cardForeground: 'var(--color-bg-dark)',
    
    // Muted
    muted: "var(--gray-50)",
    mutedForeground: "var(--gray-500)",
    
    // Border & Input
    border: "var(--gray-200)",
    input: "var(--gray-200)",
    ring: "var(--nasaq-primary)",
    
    // Destructive
    destructive: "var(--red-500)",
    destructiveForeground: "var(--white)",
    
    // Brand Colors - أزرق نسق #5B9BD5
    brand: "var(--nasaq-primary)",
    brandLight: "var(--nasaq-primary-light)",
    brandDark: "var(--nasaq-primary-dark)",
  },
  
  logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
  logoWhite: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
  
  // Gradient أزرق نسق
  gradient: 'linear-gradient(135deg, var(--nasaq-primary-light) 0%, var(--nasaq-primary) 50%, var(--nasaq-primary-dark) 100%)',
  radius: '0.75rem',
};
