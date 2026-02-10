/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - مكون التخطيط الرئيسي
 * Nasaq Layout Component
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * كل الألوان من ملف الثيم المركزي index.css — var()
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  Users, 
  Plus, 
  Calendar, 
  MoreHorizontal,
  Bell,
  Settings,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import NasaqSupportBanner from "@/components/NasaqSupportBanner";

interface NasaqLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  backUrl?: string;
  actions?: ReactNode;
  hideHeader?: boolean;
  customHeader?: ReactNode;
}

// عناصر التنقل العلوي
const navItems = [
  { icon: Home, label: "الرئيسية", path: "/vendor" },
  { icon: Users, label: "العملاء", path: "/vendor/customers" },
  { icon: Plus, label: "جديد", path: "/vendor/add", isMain: true },
  { icon: Calendar, label: "الحجوزات", path: "/vendor/bookings" },
  { icon: MoreHorizontal, label: "المزيد", path: "/vendor/more" },
];

export function NasaqLayout({ 
  children, 
  title, 
  subtitle,
  showBackButton,
  backUrl,
  actions,
  hideHeader,
  customHeader
}: NasaqLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {customHeader}

      {/* Header مع شريط التنقل */}
      <header 
        className="sticky top-0 z-50 nasaq-bg-surface/95 backdrop-blur-md"
        style={{ boxShadow: "var(--nasaq-shadow-sm)" }}
      >
        {/* الصف الأول: الشعار + العنوان + الإجراءات */}
        <div 
          className="h-10 px-3 flex items-center justify-between border-b"
          style={{ borderColor: "var(--nasaq-border)" }}
        >
          <div className="flex items-center gap-2">
            {showBackButton && backUrl ? (
              <Link href={backUrl}>
                <button 
                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: "var(--nasaq-gradient-soft)",
                    color: "var(--nasaq-primary)"
                  }}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </Link>
            ) : (
              <Link href="/vendor">
                <div className="flex items-center gap-1.5">
                  <div 
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: "var(--nasaq-gradient)" }}
                  >
                    ن
                  </div>
                  <span 
                    className="text-sm font-bold"
                    style={{ color: "var(--nasaq-primary)" }}
                  >
                    نَسق
                  </span>
                </div>
              </Link>
            )}
            {title && !hideHeader && (
              <div className="mr-2">
                <h1 className="text-sm font-bold truncate max-w-[150px] nasaq-text-primary">
                  {title}
                </h1>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            {actions}
            <Link href="/vendor/notifications">
              <button 
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "var(--nasaq-bg-light)" }}
              >
                <Bell className="w-3.5 h-3.5 nasaq-text-sec" />
              </button>
            </Link>
            <Link href="/vendor/settings">
              <button 
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "var(--nasaq-bg-light)" }}
              >
                <Settings className="w-3.5 h-3.5 nasaq-text-sec" />
              </button>
            </Link>
          </div>
        </div>
        
        {/* الصف الثاني: شريط التنقل الرئيسي */}
        <div className="h-12 px-2 flex items-center justify-around">
          {navItems.map((item) => {
            const isActive = location === item.path || 
              (item.path !== "/vendor" && location.startsWith(item.path));
            const Icon = item.icon;

            if (item.isMain) {
              return (
                <Link key={item.path} href={item.path}>
                  <button 
                    className="w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-95"
                    style={{
                      background: "var(--nasaq-gradient)",
                      boxShadow: "var(--nasaq-shadow-md)"
                    }}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </button>
                </Link>
              );
            }

            return (
              <Link key={item.path} href={item.path}>
                <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 transition-colors">
                  <Icon 
                    className="w-5 h-5"
                    style={{ color: isActive ? "var(--nasaq-primary)" : "var(--nasaq-text-secondary)" }}
                  />
                  <span 
                    className="text-[9px] font-medium"
                    style={{ color: isActive ? "var(--nasaq-primary)" : "var(--nasaq-text-secondary)" }}
                  >
                    {item.label}
                  </span>
                </button>
              </Link>
            );
          })}
        </div>
        
        {/* عبارة نسق كمشغل */}
        <div 
          className="text-center py-1 text-[9px] border-t"
          style={{ 
            color: "var(--nasaq-text-secondary)",
            borderColor: "var(--nasaq-border)",
            background: "var(--nasaq-bg-light)"
          }}
        >
          <span>تشغيل وإدارة </span>
          <span style={{ color: "var(--nasaq-primary)", fontWeight: 500 }}>نَسق®</span>
          <span> لحلول الأعمال</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-4">
        {children}
      </main>

      {/* بانر دعم نسق */}
      <NasaqSupportBanner />
    </div>
  );
}

export default NasaqLayout;
