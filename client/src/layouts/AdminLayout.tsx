/**
 * Admin Layout - تخطيط بوابة الأدمن
 * يطبق theme الأدمن ويوفر Sidebar كاملة للتنقل
 */

import { useEffect } from 'react';
import { usePortalTheme } from '@/themes';
import DashboardLayout from '@/components/DashboardLayout';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { setPortal } = usePortalTheme();

  // تطبيق ثيم الأدمن (AdminMintTheme)
  useEffect(() => {
    setPortal('admin');
  }, [setPortal]);

  // استخدام DashboardLayout مباشرة (يحتوي على Sidebar كاملة)
  return (
    <div data-theme="admin">
      <DashboardLayout>{children}</DashboardLayout>
    </div>
  );
}
