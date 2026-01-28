import { ReactNode } from "react";
import { UnifiedHeader } from "./UnifiedHeader";
import { UnifiedFooter } from "./UnifiedFooter";

interface UnifiedLayoutProps {
  children: ReactNode;
  showBack?: boolean;
  backHref?: string;
  title?: string;
  showFooter?: boolean;
  className?: string;
}

export function UnifiedLayout({ 
  children, 
  showBack = false, 
  backHref = "/",
  title,
  showFooter = true,
  className = ""
}: UnifiedLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col" dir="rtl">
      <UnifiedHeader showBack={showBack} backHref={backHref} title={title} />
      
      <main className={`flex-1 ${className}`}>
        {children}
      </main>
      
      {showFooter && <UnifiedFooter />}
    </div>
  );
}

export default UnifiedLayout;
