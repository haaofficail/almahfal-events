import { useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { detectPortalFromPath, applyThemeVariables, getPortalTheme, type PortalType } from '@/styles/themes';

/**
 * Hook للحصول على theme الحالي وتطبيقه تلقائياً
 */
export function usePortalTheme() {
  const [location] = useLocation();
  
  const portalType: PortalType = useMemo(() => {
    return detectPortalFromPath(location);
  }, [location]);
  
  const theme = useMemo(() => {
    return getPortalTheme(portalType);
  }, [portalType]);
  
  // تطبيق CSS variables تلقائياً عند تغيير البوابة
  useEffect(() => {
    applyThemeVariables(portalType);
  }, [portalType]);
  
  return {
    portalType,
    theme,
    colors: {
      primary: theme.primary,
      primaryDark: theme.primaryDark,
      primaryLight: theme.primaryLight,
      border: theme.border,
      bgLight: theme.bgLight,
      gradient: theme.gradient,
    },
  };
}
