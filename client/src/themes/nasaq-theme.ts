/**
 * Nasaq Theme - ثيم نسق
 * لمقدمي الخدمات (Vendors/Suppliers)
 * اللون الأساسي: بنفسجي #8B5CF6
 * المرجع: https://getnasaq.com/nasaq?locale=ar
 */

import { ThemeConfig } from './types';

export const nasaqTheme: ThemeConfig = {
  portal: 'nasaq',
  name: 'Nasaq',
  nameAr: 'نسق',
  
  colors: {
    // Primary - بنفسجي نسق (gradient من وردي إلى بنفسجي)
    primary: '#8B5CF6', // violet-500
    primaryForeground: '#FFFFFF',
    
    // Secondary - وردي فاتح
    secondary: '#F3E8FF', // violet-100
    secondaryForeground: '#1A1A1A',
    
    // Accent - وردي
    accent: '#EC4899', // pink-500
    accentForeground: '#FFFFFF',
    
    // Background
    background: '#FFFFFF',
    foreground: '#1A1A1A',
    
    // Card
    card: '#FFFFFF',
    cardForeground: '#1A1A1A',
    
    // Muted
    muted: '#F9FAFB',
    mutedForeground: '#6B7280',
    
    // Border & Input
    border: '#E5E7EB',
    input: '#E5E7EB',
    ring: '#8B5CF6',
    
    // Destructive
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',
    
    // Brand Colors - Gradient من وردي إلى بنفسجي
    brand: '#8B5CF6', // violet
    brandLight: '#A78BFA', // violet-400
    brandDark: '#7C3AED', // violet-600
  },
  
  logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
  logoWhite: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
  
  // Gradient مريح للعين من وردي إلى بنفسجي
  gradient: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
  radius: '0.75rem',
};
