/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * الهيدر المضغوط - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط بمعايير تطبيقات الجوال العالمية
 * 80% من المستخدمين على الجوال
 * 
 * المقاسات (iOS/Android Standards):
 * - ارتفاع الهيدر: 44-48px
 * - الشعار: h-6 (24px)
 * - الأيقونات: w-6 h-6 (24px)
 * - أزرار التنقل: w-11 h-11 (44px - minimum touch target)
 * - النص: text-xs (12px)
 * - المسافات: py-1.5 px-3
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, Store, Calendar, Sparkles, ShoppingBag, 
  Heart, Share2, ArrowRight, Bell, User, Menu, Plus
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
}

const defaultNavItems: NavItem[] = [
  { id: 'home', label: 'الرئيسية', href: '/', icon: Home },
  { id: 'marketplace', label: 'السوق', href: '/marketplace', icon: Store },
  { id: 'new', label: 'جديد', href: '/plan', icon: Plus },
  { id: 'events', label: 'مناسباتي', href: '/my-events', icon: Calendar },
  { id: 'offers', label: 'العروض', href: '/offers', icon: Sparkles },
];

interface CompactHeaderProps {
  title?: string;
  showBackButton?: boolean;
  backHref?: string;
  showActions?: boolean;
  showNav?: boolean;
  activeNavId?: string;
  navItems?: NavItem[];
  rightActions?: React.ReactNode;
  className?: string;
}

export function CompactHeader({
  title,
  showBackButton = false,
  backHref = "/",
  showActions = true,
  showNav = true,
  activeNavId,
  navItems = defaultNavItems,
  rightActions,
  className,
}: CompactHeaderProps) {
  return (
    <header className={cn("bg-white sticky top-0 z-50 shadow-sm", className)}>
      {/* الصف الرئيسي - 44px height */}
      <div className="h-11 px-3 flex items-center justify-between">
        {/* الجانب الأيمن */}
        <div className="flex items-center gap-1.5">
          {showBackButton && (
            <Link href={backHref}>
              <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 transition-colors">
                <ArrowRight className="w-4 h-4 text-[#333]" />
              </button>
            </Link>
          )}
          <Link href="/">
            <img 
              src="/logo.png" 
              alt="محفل®" 
              className="h-6 w-auto" 
            />
          </Link>
        </div>
        
        {/* العنوان */}
        {title && (
          <h1 className="text-xs font-semibold text-[#1A1A1A] absolute left-1/2 -translate-x-1/2">
            {title}
          </h1>
        )}
        
        {/* الجانب الأيسر */}
        <div className="flex items-center gap-0.5">
          {rightActions || (
            showActions && (
              <>
                <button className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center hover:bg-[#EBEBEB] active:bg-[#E0E0E0] transition-colors">
                  <Heart className="w-3.5 h-3.5 text-[#666]" />
                </button>
                <button className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center hover:bg-[#EBEBEB] active:bg-[#E0E0E0] transition-colors">
                  <Share2 className="w-3.5 h-3.5 text-[#666]" />
                </button>
              </>
            )
          )}
        </div>
      </div>
      
      {/* شريط التنقل - Bottom Tab Bar Style */}
      {showNav && (
        <nav className="h-14 px-2 border-t border-gray-100 bg-white">
          <div className="h-full flex items-center justify-around">
            {navItems.map((item) => {
              const isActive = item.id === activeNavId;
              const isNew = item.id === 'new';
              
              if (isNew) {
                return (
                  <Link key={item.id} href={item.href}>
                    <button className="w-11 h-11 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                      <Plus className="w-5 h-5 text-white" />
                    </button>
                  </Link>
                );
              }
              
              const Icon = item.icon;
              return (
                <Link key={item.id} href={item.href}>
                  <button className={cn(
                    "flex flex-col items-center justify-center w-14 h-full gap-0.5 transition-colors",
                    isActive ? "text-[var(--mahfal-primary)]" : "text-[#999]"
                  )}>
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center",
                      isActive && "bg-[var(--mahfal-primary)]/10"
                    )}>
                      {Icon && <Icon className={cn("w-4 h-4", isActive && "text-[var(--mahfal-primary)]")} />}
                    </div>
                    <span className={cn(
                      "text-[10px] font-medium",
                      isActive ? "text-[var(--mahfal-primary)]" : "text-[#999]"
                    )}>
                      {item.label}
                    </span>
                  </button>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

/**
 * هيدر بسيط - للصفحات الداخلية (44px)
 */
export function SimpleHeader({
  title,
  backHref = "/",
  rightActions,
  className,
}: {
  title: string;
  backHref?: string;
  rightActions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("bg-white sticky top-0 z-50 shadow-sm h-11", className)}>
      <div className="h-full px-3 flex items-center justify-between">
        <Link href={backHref}>
          <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 transition-colors">
            <ArrowRight className="w-4 h-4 text-[#333]" />
          </button>
        </Link>
        
        <h1 className="text-xs font-semibold text-[#1A1A1A]">{title}</h1>
        
        <div className="w-8 flex justify-end">
          {rightActions}
        </div>
      </div>
    </header>
  );
}

/**
 * هيدر صفحة تسجيل الدخول - مع الشعار الأبيض المبتكر
 */
export function AuthHeader({ className }: { className?: string }) {
  return (
    <header className={cn(
      "bg-gradient-to-br from-[var(--mahfal-primary)] via-[#6B102B] to-[#4A0D1E]",
      "min-h-[160px] flex flex-col items-center justify-center relative overflow-hidden",
      className
    )}>
      {/* خلفية زخرفية خفيفة */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      </div>
      
      {/* الشعار */}
      <div className="relative z-10 text-center">
        <img 
          src="/logo-white.png" 
          alt="محفل®" 
          className="h-12 w-auto mx-auto drop-shadow-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const fallback = document.getElementById('auth-logo-fallback');
            if (fallback) fallback.style.display = 'block';
          }}
        />
        <div id="auth-logo-fallback" className="hidden">
          <h1 className="text-3xl font-bold text-white tracking-tight">محفل</h1>
        </div>
        <p className="text-white/70 text-xs mt-2">منصة الفعاليات والمناسبات</p>
      </div>
    </header>
  );
}

/**
 * Bottom Navigation Bar - شريط التنقل السفلي للجوال
 */
export function BottomNavBar({
  activeId,
  className,
}: {
  activeId?: string;
  className?: string;
}) {
  const items = [
    { id: 'home', label: 'الرئيسية', href: '/', icon: Home },
    { id: 'marketplace', label: 'السوق', href: '/marketplace', icon: Store },
    { id: 'new', label: 'جديد', href: '/plan', icon: Plus },
    { id: 'events', label: 'مناسباتي', href: '/my-events', icon: Calendar },
    { id: 'profile', label: 'حسابي', href: '/dashboard', icon: User },
  ];

  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 safe-area-pb",
      className
    )}>
      <div className="h-14 flex items-center justify-around px-2">
        {items.map((item) => {
          const isActive = item.id === activeId;
          const isNew = item.id === 'new';
          const Icon = item.icon;
          
          if (isNew) {
            return (
              <Link key={item.id} href={item.href}>
                <button className="w-12 h-12 -mt-4 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                  <Plus className="w-6 h-6 text-white" />
                </button>
              </Link>
            );
          }
          
          return (
            <Link key={item.id} href={item.href}>
              <button className={cn(
                "flex flex-col items-center justify-center w-14 h-full gap-0.5",
                isActive ? "text-[var(--mahfal-primary)]" : "text-[#999]"
              )}>
                <Icon className={cn("w-5 h-5", isActive && "text-[var(--mahfal-primary)]")} />
                <span className={cn(
                  "text-[10px] font-medium",
                  isActive ? "text-[var(--mahfal-primary)]" : "text-[#999]"
                )}>
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
