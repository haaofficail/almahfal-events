/**
 * Nasaq Theme - ثيم نسق
 * لمقدمي الخدمات (Vendors/Suppliers)
 * اللون الأساسي: بنفسجي var(--color-accent)
 * المرجع: https://getnasaq.com/nasaq?locale=ar
 */

import { ThemeConfig } from './types';

export const nasaqTheme: ThemeConfig = {
  portal: 'nasaq',
  name: 'Nasaq',
  nameAr: 'نسق',
  
  colors: {
    // Primary - بنفسجي نسق (gradient من وردي إلى بنفسجي)
    primary: "var(--souq-primary-light)", // violet-500
    primaryForeground: "var(--white)",
    
    // Secondary - وردي فاتح
    secondary: '#F3E8FF', // violet-100
    secondaryForeground: 'var(--color-bg-dark)',
    
    // Accent - بنفسجي فاتح
    accent: "var(--souq-accent)", // violet-400
    accentForeground: "var(--white)",
    
    // Background
    background: "var(--white)",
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
    ring: "var(--souq-primary-light)",
    
    // Destructive
    destructive: "var(--red-500)",
    destructiveForeground: "var(--white)",
    
    // Brand Colors - بنفسجي أنيق مريح للعين
    brand: "var(--souq-primary-light)", // violet-500
    brandLight: '#C4B5FD', // violet-300
    brandDark: "var(--souq-primary-dark)", // violet-700
  },
  
  logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
  logoWhite: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
  
  // Gradient مريح للعين - بنفسجي أنيق
  gradient: 'linear-gradient(135deg, var(--souq-accent-light) 0%, var(--color-accent) 50%, #6D28D9 100%)',
  radius: '0.75rem',
};
