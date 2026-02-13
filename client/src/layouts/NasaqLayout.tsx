/**
 * Nasaq Layout - تخطيط بوابة نسق
 * يطبق theme نسق على جميع صفحات نسق
 */

import { useEffect } from 'react';
import { usePortalTheme } from '@/themes';

interface NasaqLayoutProps {
  children: React.ReactNode;
}

export default function NasaqLayout({ children }: NasaqLayoutProps) {
  const { setPortal } = usePortalTheme();

  useEffect(() => {
    setPortal('nasaq');
  }, [setPortal]);

  return (
    <div className="nasaq-portal" data-theme="nasaq">
      {children}
    </div>
  );
}
