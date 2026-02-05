/**
 * Neutral Layout - تخطيط محايد
 * يطبق theme محايد على صفحة التوجيه وصفحات الدخول
 */

import { useEffect } from 'react';
import { usePortalTheme } from '@/themes';

interface NeutralLayoutProps {
  children: React.ReactNode;
}

export default function NeutralLayout({ children }: NeutralLayoutProps) {
  const { setPortal } = usePortalTheme();

  useEffect(() => {
    setPortal('neutral');
  }, [setPortal]);

  return (
    <div className="neutral-portal">
      {children}
    </div>
  );
}
