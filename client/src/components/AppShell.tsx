import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { 
  Home, ShoppingBag, ListTodo, User, Plus, ArrowRight,
  Bell, Search
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  backHref?: string;
  showHeader?: boolean;
  showBottomNav?: boolean;
  headerRight?: ReactNode;
  transparent?: boolean;
}

export function AppShell({ 
  children, 
  title,
  showBack = false,
  backHref = "/",
  showHeader = true,
  showBottomNav = true,
  headerRight,
  transparent = false
}: AppShellProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  const navItems = [
    { href: "/", icon: Home, label: "الرئيسية", active: location === "/" },
    { href: "/marketplace", icon: ShoppingBag, label: "السوق", active: location.startsWith("/marketplace") || location.startsWith("/facility") },
    { href: "/plan", icon: Plus, label: "", isMain: true },
    { href: "/my-events", icon: ListTodo, label: "مناسباتي", active: location.startsWith("/my-events") || location.startsWith("/event") },
    { href: "/dashboard", icon: User, label: "حسابي", active: location.startsWith("/dashboard") },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col" dir="rtl">
      {/* Header - Minimal Luxury */}
      {showHeader && (
        <header className={`
          fixed top-0 left-0 right-0 z-50 
          ${transparent ? 'bg-transparent' : 'bg-white/90 backdrop-blur-md border-b border-[#E5E5E5]'}
          safe-area-top
        `}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between h-14">
              {/* الجانب الأيمن */}
              <div className="flex items-center gap-3">
                {showBack ? (
                  <Link href={backHref}>
                    <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F0F0F0] transition-colors">
                      <ArrowRight className="w-4 h-4 text-[#666]" strokeWidth={1.5} />
                    </button>
                  </Link>
                ) : (
                  <Link href="/">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#1A1A1A] flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">م</span>
                      </div>
                      <span className="font-medium text-[#1A1A1A] hidden sm:block tracking-wide">محفل</span>
                    </div>
                  </Link>
                )}
                
                {title && (
                  <h1 className="font-medium text-sm text-[#1A1A1A] truncate max-w-[200px] tracking-wide">
                    {title}
                  </h1>
                )}
              </div>

              {/* الجانب الأيسر */}
              <div className="flex items-center gap-1">
                {headerRight || (
                  <>
                    <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F0F0F0] transition-colors hidden sm:flex">
                      <Search className="w-4 h-4 text-[#999]" strokeWidth={1.5} />
                    </button>
                    {user && (
                      <Link href="/notifications">
                        <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F0F0F0] transition-colors relative">
                          <Bell className="w-4 h-4 text-[#999]" strokeWidth={1.5} />
                          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#1A1A1A] rounded-full" />
                        </button>
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </header>
      )}

      {/* المحتوى الرئيسي */}
      <main className={`
        flex-1 
        ${showHeader ? 'pt-14' : ''} 
        ${showBottomNav ? 'pb-20' : ''}
      `}>
        {children}
      </main>

      {/* Bottom Navigation - Minimal Luxury */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
          {/* خلفية */}
          <div className="absolute inset-0 bg-white/95 backdrop-blur-md border-t border-[#E5E5E5]" />
          
          <div className="max-w-md mx-auto px-4 relative">
            <div className="flex items-center justify-around h-16">
              {navItems.map((item) => {
                const Icon = item.icon;
                
                if (item.isMain) {
                  return (
                    <Link key={item.href} href={item.href}>
                      <div className="relative -mt-5">
                        <div className="w-12 h-12 rounded-2xl bg-[#1A1A1A] flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.15)] hover:shadow-[0_6px_25px_rgba(0,0,0,0.2)] hover:scale-105 transition-all duration-300">
                          <Icon className="w-5 h-5 text-white" strokeWidth={1.5} />
                        </div>
                      </div>
                    </Link>
                  );
                }
                
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`
                      flex flex-col items-center gap-0.5 px-3 py-1.5 transition-all duration-300
                      ${item.active 
                        ? 'text-[#1A1A1A]' 
                        : 'text-[#999] hover:text-[#666]'
                      }
                    `}>
                      <div className={`
                        w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300
                        ${item.active 
                          ? 'bg-[#F0F0F0]' 
                          : ''
                        }
                      `}>
                        <Icon className="w-[18px] h-[18px]" strokeWidth={item.active ? 2 : 1.5} />
                      </div>
                      <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}

// مكون PageHeader للصفحات الداخلية
export function PageHeader({ 
  title, 
  subtitle,
  backHref = "/",
  actions
}: { 
  title: string; 
  subtitle?: string;
  backHref?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="sticky top-14 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] -mx-4 px-4 py-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={backHref}>
            <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F0F0F0] transition-colors">
              <ArrowRight className="w-4 h-4 text-[#666]" strokeWidth={1.5} />
            </button>
          </Link>
          <div>
            <h1 className="font-medium text-[#1A1A1A] tracking-wide">{title}</h1>
            {subtitle && (
              <p className="text-xs text-[#999] mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex items-center gap-2">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

export default AppShell;
