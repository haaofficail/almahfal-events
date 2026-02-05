/**
 * Admin Layout - تخطيط بوابة الأدمن
 * يطبق theme الأدمن على جميع صفحات الأدمن
 */

import { useEffect } from 'react';
import { usePortalTheme } from '@/themes';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { setPortal } = usePortalTheme();

  useEffect(() => {
    setPortal('admin');
  }, [setPortal]);

  return (
    <div className="admin-portal">
      {children}
    </div>
  );
}
