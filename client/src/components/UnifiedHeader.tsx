import { Link, useLocation } from "wouter";
import { 
  Home, ShoppingBag, ListTodo, User, Plus, Bell,
  ArrowRight
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toArabicNumber } from "@/lib/arabicNumbers";

interface UnifiedHeaderProps {
  showBack?: boolean;
  backHref?: string;
  title?: string;
}

// مكون جرس الإشعارات
function NotificationBell() {
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery();
  const count = unreadCount?.count || 0;
  
  return (
    <Link href="/notifications">
      <div className="relative">
        <div className="w-10 h-10 rounded-full bg-[#F5F5F5] flex items-center justify-center hover:bg-[#8B1538]/10 transition-colors">
          <Bell className="w-5 h-5 text-[#666]" />
        </div>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-[#8B1538] rounded-full text-white text-xs flex items-center justify-center font-bold">
            {toArabicNumber(count > 99 ? 99 : count)}{count > 99 ? '+' : ''}
          </span>
        )}
      </div>
    </Link>
  );
}

export function UnifiedHeader({ showBack = false, backHref = "/", title }: UnifiedHeaderProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  // إخفاء مناسباتي عن الأدمن والمورد - فقط العملاء يرونها
  const isAdminOrVendor = user?.role === 'admin' || user?.role === 'provider';

  const navItems = [
    { href: "/", icon: Home, label: "الرئيسية", active: location === "/" },
    { href: "/marketplace", icon: ShoppingBag, label: "السوق", active: location.startsWith("/marketplace") || location.startsWith("/facility") || location.startsWith("/service") },
    { href: "/plan", icon: Plus, label: "جديد", isMain: true },
    // إخفاء مناسباتي عن الأدمن والمورد
    ...(isAdminOrVendor ? [] : [{ href: "/my-events", icon: ListTodo, label: "مناسباتي", active: location.startsWith("/my-events") || location.startsWith("/event") }]),
    { href: "/dashboard", icon: User, label: "حسابي", active: location.startsWith("/dashboard") },
  ];

  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm" dir="rtl">
      {/* الصف الأول: الشعار والإشعارات */}
      <div className="px-5 py-4">
        <div className="flex items-center justify-between">
          {showBack ? (
            <div className="flex items-center gap-3">
              <Link href={backHref}>
                <div className="w-10 h-10 rounded-full bg-[#F5F5F5] flex items-center justify-center hover:bg-[#8B1538]/10 transition-colors">
                  <ArrowRight className="w-5 h-5 text-[#666]" />
                </div>
              </Link>
              {title && (
                <h1 className="font-bold text-lg text-[#1A1A1A]">{title}</h1>
              )}
            </div>
          ) : (
            <Link href="/">
              <img src="/logo.png" alt="محفل®" className="h-12 w-auto" />
            </Link>
          )}
          {user && <NotificationBell />}
        </div>
      </div>
      
      {/* الصف الثاني: التنقل */}
      <div className="px-5 pb-4">
        <div className="flex items-center justify-center gap-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            
            if (item.isMain) {
              return (
                <Link key={item.href} href={item.href}>
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg shadow-[#8B1538]/30 hover:shadow-[#8B1538]/50 hover:scale-105 transition-all">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-xs text-[#8B1538] font-medium">{item.label}</span>
                  </div>
                </Link>
              );
            }
            
            return (
              <Link key={item.href} href={item.href}>
                <div className="flex flex-col items-center gap-1.5 group">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                    item.active 
                      ? 'bg-[#8B1538]/10' 
                      : 'bg-[#F5F5F5] group-hover:bg-[#8B1538]/10'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      item.active 
                        ? 'text-[#8B1538]' 
                        : 'text-[#666] group-hover:text-[#8B1538]'
                    }`} />
                  </div>
                  <span className={`text-xs ${
                    item.active 
                      ? 'text-[#8B1538] font-medium' 
                      : 'text-[#666] group-hover:text-[#8B1538]'
                  }`}>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}

export default UnifiedHeader;
