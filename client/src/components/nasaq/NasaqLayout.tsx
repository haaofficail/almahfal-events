/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - مكون التخطيط الرئيسي
 * Nasaq Layout Component
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * الهوية البصرية: تدرج بنفسجي (#8B5CF6) ↔ أزرق هادئ (#6366F1)
 * الأسلوب: SaaS حديث | Minimal | راقٍ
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
  violet: "#8B5CF6",
  indigo: "#6366F1",
  violetDark: "#7C3AED",
  indigoDark: "#4F46E5",
  violetLight: "#A78BFA",
  indigoLight: "#818CF8",
  
  // التدرجات الرسمية
  gradient: "linear-gradient(to left, #8B5CF6, #6366F1)",
  gradientHover: "linear-gradient(to left, #7C3AED, #4F46E5)",
  gradientSoft: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(99, 102, 241, 0.03))",
  gradientBg: "linear-gradient(to bottom right, #FAF5FF, #EEF2FF, #FAFAF9)",
  
  // الخلفيات
  bgWarm: "#FAFAF9",
  bgViolet: "#FAF5FF",
  bgIndigo: "#EEF2FF",
  card: "#FFFFFF",
  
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
  primary: "#8B5CF6",
  primaryDark: "#4F46E5",
  secondary: "#64748b",
  accent: "#7C3AED",
  background: "#FAFAF9",
  text: "#1C1917",
  textLight: "#A8A29E",
};

// شريط التنقل السفلي
const bottomNavItems = [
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

      {/* Header */}
      {!hideHeader && title && (
        <header 
          className="sticky top-0 z-40 border-b px-4 py-3"
          style={{ 
            backgroundColor: "rgba(250, 250, 249, 0.9)",
            backdropFilter: "blur(12px)",
            borderColor: nasaqColors.border,
            boxShadow: nasaqColors.shadowSm
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {showBackButton && backUrl && (
                <Link href={backUrl}>
                  <button 
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
                    style={{
                      background: nasaqColors.gradientSoft,
                      color: nasaqColors.violet
                    }}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </Link>
              )}
              <div>
                <h1 
                  className="text-lg font-bold"
                  style={{ color: nasaqColors.textPrimary }}
                >
                  {title}
                </h1>
                {subtitle && (
                  <p 
                    className="text-sm"
                    style={{ color: nasaqColors.textMuted }}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {actions && (
              <div className="flex items-center gap-2">
                {actions}
              </div>
            )}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-24">
        {children}
      </main>

      {/* بانر دعم نسق */}
      <NasaqSupportBanner />

      {/* Bottom Navigation */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-50 border-t"
        style={{ 
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(12px)",
          borderColor: nasaqColors.border,
          boxShadow: "0 -4px 16px rgba(139, 92, 246, 0.04)"
        }}
      >
        {/* عبارة نسق كمشغل */}
        <div 
          className="text-center py-1 text-[10px] border-b"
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
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
          {bottomNavItems.map((item) => {
            const isActive = location === item.path || 
              (item.path !== "/vendor" && location.startsWith(item.path));
            const Icon = item.icon;

            if (item.isMain) {
              return (
                <Link key={item.path} href={item.path}>
                  <button 
                    className="w-14 h-14 -mt-6 rounded-2xl flex items-center justify-center transition-all hover:scale-105"
                    style={{
                      background: nasaqColors.gradient,
                      boxShadow: nasaqColors.shadowGlow
                    }}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </button>
                </Link>
              );
            }

            return (
              <Link key={item.path} href={item.path}>
                <button 
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl transition-all",
                    isActive ? "scale-105" : "hover:scale-105"
                  )}
                  style={{
                    background: isActive ? nasaqColors.gradientSoft : "transparent"
                  }}
                >
                  <Icon 
                    className="w-5 h-5 transition-colors"
                    style={{ 
                      color: isActive ? nasaqColors.violet : nasaqColors.textMuted 
                    }}
                  />
                  <span 
                    className="text-[10px] font-medium transition-colors"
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
      </nav>
    </div>
  );
}

export { nasaqColors };
export default NasaqLayout;
