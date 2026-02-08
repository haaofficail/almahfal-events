/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * NasaqThemeProvider - نظام Theme المركزي لنسق
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * هذا المكون يطبق الألوان تلقائياً على جميع صفحات نسق بدون تكرار.
 * 
 * الاستخدام:
 * <NasaqThemeProvider>
 *   <YourNasaqPage />
 * </NasaqThemeProvider>
 * 
 * الألوان المتاحة تلقائياً:
 * - bg-nasaq-primary → #5B9BD5 (أزرق نسق)
 * - text-nasaq-primary → #5B9BD5
 * - border-nasaq-primary → #5B9BD5
 * - hover:bg-nasaq-primary-dark → #4A8AC5
 * - bg-nasaq-light → #f7fafd
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useEffect, ReactNode } from 'react';
import { applyThemeVariables } from '@/styles/themes';

interface NasaqThemeProviderProps {
  children: ReactNode;
}

export function NasaqThemeProvider({ children }: NasaqThemeProviderProps) {
  useEffect(() => {
    // تطبيق theme نسق تلقائياً عند mount
    applyThemeVariables('nasaq');
    
    // إضافة class للـ body لتطبيق الألوان
    document.body.classList.add('nasaq-theme');
    
    return () => {
      document.body.classList.remove('nasaq-theme');
    };
  }, []);

  return <>{children}</>;
}
