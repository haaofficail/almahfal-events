/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * شريط التنقل الموحد - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال - شريط علوي فقط بدون شريط سفلي
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Link, useLocation } from "wouter";
import { 
  Home, Store, Calendar, User, Plus, Bell,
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

// مكون جرس الإشعارات - مضغوط
function NotificationBell() {
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery();
  const count = unreadCount?.count || 0;
  
  return (
    <Link href="/notifications">
      <div className="relative">
        <div className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center">
          <Bell className="w-3.5 h-3.5 text-[#666]" />
        </div>
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-0.5 bg-[#8B1538] rounded-full text-white text-[10px] flex items-center justify-center font-bold">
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
    { href: "/marketplace", icon: Store, label: "السوق", active: location.startsWith("/marketplace") || location.startsWith("/facility") || location.startsWith("/service") },
    { href: "/plan", icon: Plus, label: "جديد", isMain: true },
    // إظهار مناسباتي للعملاء فقط (وليس الأدمن أو المورد)
    ...(!isAdminOrVendor ? [{ href: "/my-events", icon: Calendar, label: "مناسباتي", active: location.startsWith("/my-events") || location.startsWith("/event") }] : []),
    { href: user ? "/dashboard" : "/login", icon: User, label: "حسابي", active: location.startsWith("/dashboard") },
  ];

  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm" dir="rtl">
      {/* الصف الأول: الشعار + الإشعارات */}
      <div className="h-10 px-3 flex items-center justify-between border-b border-gray-100">
        {showBack ? (
          <div className="flex items-center gap-2">
            <Link href={backHref}>
              <div className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-[#666]" />
              </div>
            </Link>
            {title && (
              <h1 className="font-bold text-sm text-[#1A1A1A] truncate max-w-[200px]">{title}</h1>
            )}
          </div>
        ) : (
          <Link href="/">
            <img src="/logo.png" alt="محفل®" className="h-5 w-auto" />
          </Link>
        )}
        
        <div className="flex items-center gap-1">
          {user && <NotificationBell />}
          {!showBack && (
            <Link href={user ? "/dashboard" : "/login"}>
              <div className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-[#666]" />
              </div>
            </Link>
          )}
        </div>
      </div>
      
      {/* الصف الثاني: شريط التنقل الرئيسي - مضغوط */}
      <div className="h-12 px-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.href} href={item.href}>
                <button className="w-11 h-11 rounded-full bg-[#8B1538] flex items-center justify-center shadow-md active:scale-95 transition-transform">
                  <Icon className="w-5 h-5 text-white" />
                </button>
              </Link>
            );
          }
          
          return (
            <Link key={item.href} href={item.href}>
              <button className={`flex flex-col items-center justify-center w-14 h-full gap-0.5 transition-colors ${
                item.active 
                  ? 'text-[#8B1538]' 
                  : 'text-[#666] hover:text-[#8B1538]'
              }`}>
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-medium">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </header>
  );
}

export default UnifiedHeader;
