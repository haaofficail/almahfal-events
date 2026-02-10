/**
 * PortalHeader — Header موحد لكل البوابات الثلاث
 * تصميم أنيق فاخر بسيط — بدون inline styles
 */
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Menu, X, User, Calendar, Search, ShoppingBag,
  BarChart3, Bell, Heart, MessageSquare, ChevronDown,
  LogOut, Settings, LayoutDashboard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ShellType } from "./AutoAppShell";
import { trpc } from "@/lib/trpc";
import { getBrandAssets } from "@/lib/brand-assets";

/* ═══ Portal Config ═══ */
const PORTAL_CONFIG = {
  mahfal: {
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/wQcmJmeNTDjtLIZF.png",
    name: "محفل",
    accentClass: "text-[var(--mahfal-primary)]",
    btnClass: "bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-white",
    navItems: [
      { href: "/mahfal", label: "الرئيسية" },
      { href: "/mahfal/events", label: "فعالياتي", icon: Calendar },
      { href: "/mahfal/bookings", label: "حجوزاتي" },
    ],
    dashboardHref: "/mahfal/events",
  },
  souq: {
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/QEZMoVfSviCtdGIW.png",
    name: "سوق",
    accentClass: "text-[var(--souq-primary)]",
    btnClass: "bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-hover)] text-white",
    navItems: [
      { href: "/souq", label: "الرئيسية" },
      { href: "/souq/services", label: "الخدمات" },
      { href: "/souq/offers", label: "العروض" },
      { href: "/souq/stores", label: "المتاجر" },
      { href: "/souq/directory", label: "الدليل" },
    ],
    dashboardHref: "/mahfal/events",
  },
  nasaq: {
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/PkRYyLenWeEWbSyx.png",
    name: "نسق",
    accentClass: "text-[var(--nasaq-primary)]",
    btnClass: "bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white",
    navItems: [
      { href: "/nasaq", label: "الرئيسية" },
      { href: "/nasaq/join", label: "انضم كمورد" },
    ],
    dashboardHref: "/nasaq/dashboard",
  },
};

interface PortalHeaderProps {
  portal: Exclude<ShellType, "none" | "nasaq-enterprise">;
}

export function PortalHeader({ portal }: PortalHeaderProps) {
  const config = PORTAL_CONFIG[portal];
  const brand = getBrandAssets(portal);
  const { user, loading } = useAuth();
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const logoutMutation = trpc.auth.logout.useMutation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on navigation
  useEffect(() => {
    setMobileMenu(false);
  }, [location]);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/";
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur-xl border-b border-border shadow-sm"
          : "bg-background border-b border-border/50"
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        {/* Logo + Portal Name */}
        <Link href={config.navItems[0]?.href || "/"} className="flex items-center gap-2.5 shrink-0 group">
          <img 
            src={brand.logoUrl} 
            alt={brand.brandName} 
            className="h-10 md:h-12 w-auto object-contain transition-all duration-300 ease-out group-hover:scale-110 group-hover:brightness-110 cursor-pointer"
            onError={(e) => {
              // إخفاء الصورة عند فشل التحميل — الحرف البديل يظهر
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          {portal !== "souq" && (
            <span className={`text-base font-bold ${config.accentClass} transition-all duration-300 group-hover:scale-105`}>
              {brand.brandName}
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-0.5">
          {config.navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? `${config.accentClass} bg-muted/60`
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {user ? (
            <>
              {/* Favorites - mahfal only */}
              {portal === "mahfal" && (
                <Link href="/mahfal/favorites">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                    <Heart className="h-4 w-4" />
                  </Button>
                </Link>
              )}

              {/* Messages */}
              {portal === "mahfal" && (
                <Link href="/mahfal/messages">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </Link>
              )}

              {/* Notifications */}
              <Link href="/mahfal/notifications">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <Bell className="h-4 w-4" />
                </Button>
              </Link>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2 text-muted-foreground hover:text-foreground">
                    <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <span className="hidden sm:inline text-xs font-medium max-w-[80px] truncate">
                      {user.name || "حسابي"}
                    </span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href={config.dashboardHref} className="flex items-center gap-2 w-full cursor-pointer">
                      <LayoutDashboard className="h-4 w-4" />
                      لوحة التحكم
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/customer/profile" className="flex items-center gap-2 w-full cursor-pointer">
                      <User className="h-4 w-4" />
                      الملف الشخصي
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2 w-full cursor-pointer">
                      <Settings className="h-4 w-4" />
                      الإعدادات
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                    <LogOut className="h-4 w-4 ml-2" />
                    تسجيل الخروج
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <a href={getLoginUrl(portal)} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2">
                تسجيل الدخول
              </a>
              <a href={getLoginUrl(portal)} className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm hover:shadow-md ${config.btnClass}`}>
                ابدأ مجاناً
              </a>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-lg hover:bg-muted/60 text-foreground"
            aria-label="القائمة"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border">
          <div className="px-4 py-3 space-y-1">
            {config.navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    isActive ? `${config.accentClass} bg-muted/60` : "text-foreground hover:bg-muted/40"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {!user && (
              <div className="pt-2 border-t border-border mt-2">
                <a href={getLoginUrl(portal)} className={`block w-full text-center px-4 py-2.5 text-sm font-semibold rounded-xl ${config.btnClass}`}>
                  تسجيل الدخول
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
