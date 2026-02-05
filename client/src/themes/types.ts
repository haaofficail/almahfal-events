/**
 * Theme System Types
 * نظام الثيمات المركزي - التعريفات
 */

export type PortalType = 'client' | 'marketplace' | 'nasaq' | 'admin' | 'neutral';

export interface ThemeColors {
  // Primary Colors
  primary: string;
  primaryForeground: string;
  
  // Secondary Colors
  secondary: string;
  secondaryForeground: string;
  
  // Accent Colors
  accent: string;
  accentForeground: string;
  
  // Background Colors
  background: string;
  foreground: string;
  
  // Card Colors
  card: string;
  cardForeground: string;
  
  // Muted Colors
  muted: string;
  mutedForeground: string;
  
  // Border & Input
  border: string;
  input: string;
  ring: string;
  
  // Status Colors
  destructive: string;
  destructiveForeground: string;
  
  // Custom Brand Colors
  brand?: string;
  brandLight?: string;
  brandDark?: string;
}

export interface ThemeConfig {
  portal: PortalType;
  name: string;
  nameAr: string;
  colors: ThemeColors;
  logo?: string;
  logoWhite?: string;
  gradient?: string;
  radius?: string;
}

export interface ThemeContextValue {
  currentPortal: PortalType;
  theme: ThemeConfig;
  setPortal: (portal: PortalType) => void;
}
