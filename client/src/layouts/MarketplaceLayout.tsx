/**
 * Marketplace Layout - تخطيط بوابة السوق
 * يطبق theme محفل على جميع صفحات السوق
 */

import { useEffect } from 'react';
import { usePortalTheme } from '@/themes';

interface MarketplaceLayoutProps {
  children: React.ReactNode;
}

export default function MarketplaceLayout({ children }: MarketplaceLayoutProps) {
  const { setPortal } = usePortalTheme();

  useEffect(() => {
    setPortal('marketplace');
  }, [setPortal]);

  return (
    <div className="marketplace-portal">
      {children}
    </div>
  );
}
