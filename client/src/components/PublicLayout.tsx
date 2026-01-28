import { ReactNode } from "react";
import { UnifiedHeader } from "./UnifiedHeader";
import { UnifiedFooter } from "./UnifiedFooter";

interface PublicLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function PublicLayout({ children, showFooter = true }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col" dir="rtl">
      <UnifiedHeader />
      <main className="flex-1">
        {children}
      </main>
      {showFooter && <UnifiedFooter />}
    </div>
  );
}

// HOC لتغليف الصفحات العامة
export function withPublicLayout<P extends object>(
  Component: React.ComponentType<P>,
  showFooter = true
) {
  return function WrappedComponent(props: P) {
    return (
      <PublicLayout showFooter={showFooter}>
        <Component {...props} />
      </PublicLayout>
    );
  };
}

export default PublicLayout;
