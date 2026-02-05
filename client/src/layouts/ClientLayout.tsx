/**
 * Client Layout - تخطيط بوابة العميل
 * يطبق theme محفل على جميع صفحات العميل
 */

import { useEffect } from 'react';
import { usePortalTheme } from '@/themes';

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  const { setPortal } = usePortalTheme();

  useEffect(() => {
    setPortal('client');
  }, [setPortal]);

  return (
    <div className="client-portal">
      {children}
    </div>
  );
}
