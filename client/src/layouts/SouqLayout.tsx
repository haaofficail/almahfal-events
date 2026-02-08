/**
 * Souq Layout - التخطيط الموحد لبوابة السوق
 * 
 * يطبق تلقائياً على جميع مسارات /souq و /marketplace
 * - Header موحد
 * - Footer موحد
 * - Theme السوق (souq.ts)
 * - portalId = "souq"
 */

import { ReactNode } from "react";
import { PortalHeader } from "@/components/PortalHeader";
import { PortalFooter } from "@/components/PortalFooter";

interface SouqLayoutProps {
  children: ReactNode;
}

export default function SouqLayout({ children }: SouqLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col" data-portal="souq">
      <PortalHeader portal="souq" />
      
      <main className="flex-1">
        {children}
      </main>

      <PortalFooter portal="souq" />
    </div>
  );
}
