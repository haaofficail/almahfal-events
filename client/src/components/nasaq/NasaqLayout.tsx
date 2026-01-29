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

// ألوان نسق الجديدة - تدرجات متنوعة ومريحة للعين
const nasaqColors = {
  // الألوان الأساسية
  indigo: "#667eea",
  purple: "#764ba2",
  pink: "#f093fb",
  sky: "#4facfe",
  
  // التدرجات المتنوعة
  gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
  gradientHeader: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
  gradientSoft: "linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.08) 100%)",
  gradientCool: "linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)",
  gradientWarm: "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)",
  
  // الألوان الأساسية للواجهة
  primary: "#667eea",
  primaryDark: "#4f46e5",
  secondary: "#64748b",
  accent: "#f093fb",
  
  // الخلفيات
  background: "#f8fafc",
  card: "#ffffff",
  border: "#e2e8f0",
  borderLight: "#f1f5f9",
  
  // النصوص
  text: "#1e293b",
  textMuted: "#64748b",
  textLight: "#94a3b8",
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
      style={{ backgroundColor: nasaqColors.background }}
    >
      {/* Custom Header */}
      {customHeader}

      {/* Header */}
      {!hideHeader && title && (
        <header 
          className="sticky top-0 z-40 border-b px-4 py-3 shadow-sm"
          style={{ 
            backgroundColor: nasaqColors.card,
            borderColor: nasaqColors.borderLight 
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {showBackButton && backUrl && (
                <Link href={backUrl}>
                  <button 
                    className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                    style={{ color: nasaqColors.purple }}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </Link>
              )}
              <div>
                <h1 
                  className="text-lg font-bold"
                  style={{ color: nasaqColors.text }}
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
            <div className="flex items-center gap-2">
              {actions}
              <Link href="/vendor/alerts">
                <button 
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors relative"
                  style={{ color: nasaqColors.secondary }}
                >
                  <Bell className="h-5 w-5" />
                  <span 
                    className="absolute top-1 right-1 w-2 h-2 rounded-full" 
                    style={{ backgroundColor: nasaqColors.indigo }}
                  />
                </button>
              </Link>
              <Link href="/vendor/settings">
                <button 
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                  style={{ color: nasaqColors.secondary }}
                >
                  <Settings className="h-5 w-5" />
                </button>
              </Link>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav 
        className="fixed bottom-0 left-0 right-0 border-t z-50 shadow-lg"
        style={{ 
          backgroundColor: nasaqColors.card,
          borderColor: nasaqColors.borderLight 
        }}
      >
        <div className="flex items-center justify-around py-2">
          {bottomNavItems.map((item) => {
            const isActive = location === item.path || 
              (item.path !== "/vendor" && location.startsWith(item.path));
            const Icon = item.icon;

            if (item.isMain) {
              return (
                <Link key={item.path} href={item.path}>
                  <button 
                    className="flex flex-col items-center justify-center -mt-6 w-14 h-14 rounded-full shadow-lg transition-transform hover:scale-105"
                    style={{ background: nasaqColors.gradient }}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </button>
                </Link>
              );
            }

            return (
              <Link key={item.path} href={item.path}>
                <button 
                  className={cn(
                    "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors",
                    isActive ? "" : "hover:bg-slate-50"
                  )}
                  style={isActive ? { background: nasaqColors.gradientSoft } : {}}
                >
                  <Icon 
                    className="h-5 w-5" 
                    style={{ 
                      color: isActive ? nasaqColors.purple : nasaqColors.secondary 
                    }}
                  />
                  <span 
                    className="text-xs font-medium"
                    style={{ 
                      color: isActive ? nasaqColors.purple : nasaqColors.textMuted 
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
