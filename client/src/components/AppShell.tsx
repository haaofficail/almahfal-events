import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { 
  Home, ShoppingBag, ListTodo, User, Plus, ArrowRight,
  Bell, Settings, Search, Menu
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

  // إخفاء مناسباتي عن الأدمن والمورد - فقط العملاء يرونها
  const isAdminOrVendor = user?.role === 'admin' || user?.role === 'provider';

  const navItems = [
    { href: "/", icon: Home, label: "الرئيسية", active: location === "/" },
    { href: "/marketplace", icon: ShoppingBag, label: "السوق", active: location.startsWith("/marketplace") || location.startsWith("/facility") },
    { href: "/plan", icon: Plus, label: "جديد", isMain: true },
    // إخفاء مناسباتي عن الأدمن والمورد
    ...(isAdminOrVendor ? [] : [{ href: "/my-events", icon: ListTodo, label: "مناسباتي", active: location.startsWith("/my-events") || location.startsWith("/event") }]),
    { href: "/dashboard", icon: User, label: "حسابي", active: location.startsWith("/dashboard") },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      {/* Header الفاخر */}
      {showHeader && (
        <header className={`
          fixed top-0 left-0 right-0 z-50 
          ${transparent ? 'bg-transparent' : 'bg-background/80 backdrop-blur-xl border-b border-border/50'}
          safe-area-top
        `}>
          <div className="container">
            <div className="flex items-center justify-between h-14 md:h-16">
              {/* الجانب الأيمن */}
              <div className="flex items-center gap-3">
                {showBack ? (
                  <Link href={backHref}>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="w-10 h-10 rounded-full hover:bg-primary/10"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                ) : (
                  <Link href="/">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
                        <span className="text-white font-bold text-lg">م</span>
                      </div>
                      <span className="font-bold text-lg text-foreground hidden sm:block">محفل</span>
                    </div>
                  </Link>
                )}
                
                {title && (
                  <h1 className="font-bold text-lg text-foreground truncate max-w-[200px]">
                    {title}
                  </h1>
                )}
              </div>

              {/* الجانب الأيسر */}
              <div className="flex items-center gap-2">
                {headerRight || (
                  <>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="w-10 h-10 rounded-full hover:bg-primary/10 hidden sm:flex"
                    >
                      <Search className="w-5 h-5 text-muted-foreground" />
                    </Button>
                    {user && (
                      <Link href="/notifications">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-10 h-10 rounded-full hover:bg-primary/10 relative"
                        >
                          <Bell className="w-5 h-5 text-muted-foreground" />
                          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                        </Button>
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
        ${showHeader ? 'pt-14 md:pt-16' : ''} 
        ${showBottomNav ? 'pb-20 md:pb-24' : ''}
      `}>
        {children}
      </main>

      {/* Bottom Navigation الفاخر */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
          {/* خلفية ضبابية */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-t border-border/50" />
          
          <div className="container relative">
            <div className="flex items-center justify-around h-16 md:h-20">
              {navItems.map((item) => {
                const Icon = item.icon;
                
                if (item.isMain) {
                  return (
                    <Link key={item.href} href={item.href}>
                      <div className="relative -mt-6">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-xl shadow-primary/30 hover:shadow-primary/40 hover:scale-105 transition-all">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </Link>
                  );
                }
                
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`
                      flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all
                      ${item.active 
                        ? 'text-primary' 
                        : 'text-muted-foreground hover:text-foreground'
                      }
                    `}>
                      <div className={`
                        w-10 h-10 rounded-xl flex items-center justify-center transition-all
                        ${item.active 
                          ? 'bg-primary/10' 
                          : 'hover:bg-muted'
                        }
                      `}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-medium">{item.label}</span>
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
    <div className="sticky top-14 md:top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border/50 -mx-4 px-4 py-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={backHref}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 rounded-full hover:bg-primary/10 shrink-0"
            >
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="font-bold text-xl text-foreground">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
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
