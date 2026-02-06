/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - مكون التخطيط الرئيسي
 * Nasaq Layout Component
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * الهوية البصرية: تدرج بنفسجي (#8B5CF6) ↔ أزرق هادئ (#6366F1)
 * الأسلوب: SaaS حديث | Minimal | راقٍ
 * تصميم مضغوط - شريط علوي فقط بدون شريط سفلي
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

// ═══════════════════════════════════════════════════════════════════════════════
// ألوان نسق الرسمية - مستخرجة من الشعار المعتمد
// ═══════════════════════════════════════════════════════════════════════════════

const nasaqColors = {
  // الألوان الأساسية من الشعار
  violet: "var(--souq-primary-light)",
  indigo: "#6366F1",
  violetDark: "var(--souq-primary)",
  indigoDark: "#4F46E5",
  violetLight: "var(--souq-accent)",
  indigoLight: "#818CF8",
  
  // التدرجات الرسمية
  gradient: "linear-gradient(to left, #8B5CF6, #6366F1)",
  gradientHover: "linear-gradient(to left, var(--souq-primary), #4F46E5)",
  gradientSoft: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(99, 102, 241, 0.03))",
  gradientBg: "linear-gradient(to bottom right, #FAF5FF, #EEF2FF, #FAFAF9)",
  
  // الخلفيات
  bgWarm: "#FAFAF9",
  bgViolet: "#FAF5FF",
  bgIndigo: "#EEF2FF",
  card: "var(--white)",
  
  // الحدود
  border: "rgba(139, 92, 246, 0.06)",
  borderLight: "rgba(139, 92, 246, 0.08)",
  borderAccent: "#E9D5FF",
  
  // النصوص
  textPrimary: "#1C1917",
  textSecondary: "#44403C",
  textMuted: "#78716C",
  textSubtle: "#A8A29E",
  
  // الظلال
  shadowSm: "0 2px 8px rgba(139, 92, 246, 0.04)",
  shadowMd: "0 4px 16px rgba(139, 92, 246, 0.08)",
  shadowLg: "0 8px 32px rgba(139, 92, 246, 0.12)",
  shadowGlow: "0 4px 16px rgba(139, 92, 246, 0.25)",
  
  // التوافق مع الأسماء القديمة
  primary: "var(--souq-primary-light)",
  primaryDark: "#4F46E5",
  secondary: "var(--gray-500)",
  accent: "var(--souq-primary)",
  background: "#FAFAF9",
  text: "#1C1917",
  textLight: "#A8A29E",
};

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
    <div 
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: nasaqColors.bgWarm }}
    >
      {/* Custom Header */}
      {customHeader}

      {/* Header مع شريط التنقل - مضغوط */}
      <header 
        className="sticky top-0 z-50"
        style={{ 
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(12px)",
          boxShadow: nasaqColors.shadowSm
        }}
      >
        {/* الصف الأول: الشعار + العنوان + الإجراءات */}
        <div 
          className="h-10 px-3 flex items-center justify-between border-b"
          style={{ borderColor: nasaqColors.border }}
        >
          <div className="flex items-center gap-2">
            {showBackButton && backUrl ? (
              <Link href={backUrl}>
                <button 
                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: nasaqColors.gradientSoft,
                    color: nasaqColors.violet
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
                    style={{ background: nasaqColors.gradient }}
                  >
                    ن
                  </div>
                  <span 
                    className="text-sm font-bold"
                    style={{ color: nasaqColors.violet }}
                  >
                    نَسق
                  </span>
                </div>
              </Link>
            )}
            {title && !hideHeader && (
              <div className="mr-2">
                <h1 
                  className="text-sm font-bold truncate max-w-[150px]"
                  style={{ color: nasaqColors.textPrimary }}
                >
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
                style={{ backgroundColor: "rgba(139, 92, 246, 0.05)" }}
              >
                <Bell className="w-3.5 h-3.5" style={{ color: nasaqColors.textMuted }} />
              </button>
            </Link>
            <Link href="/vendor/settings">
              <button 
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "rgba(139, 92, 246, 0.05)" }}
              >
                <Settings className="w-3.5 h-3.5" style={{ color: nasaqColors.textMuted }} />
              </button>
            </Link>
          </div>
        </div>
        
        {/* الصف الثاني: شريط التنقل الرئيسي - مضغوط */}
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
                      background: nasaqColors.gradient,
                      boxShadow: nasaqColors.shadowMd
                    }}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </button>
                </Link>
              );
            }

            return (
              <Link key={item.path} href={item.path}>
                <button 
                  className="flex flex-col items-center justify-center w-14 h-full gap-0.5 transition-colors"
                >
                  <Icon 
                    className="w-5 h-5"
                    style={{ 
                      color: isActive ? nasaqColors.violet : nasaqColors.textMuted 
                    }}
                  />
                  <span 
                    className="text-[9px] font-medium"
                    style={{ 
                      color: isActive ? nasaqColors.violet : nasaqColors.textMuted 
                    }}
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
            color: nasaqColors.textSubtle,
            borderColor: nasaqColors.border,
            background: "rgba(139, 92, 246, 0.02)"
          }}
        >
          <span>تشغيل وإدارة </span>
          <span style={{ color: nasaqColors.violet, fontWeight: 500 }}>نَسق®</span>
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

export { nasaqColors };
export default NasaqLayout;
