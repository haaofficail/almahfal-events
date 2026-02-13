/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * NasaqEnterpriseLayout — التصميم المؤسسي الفاخر لبوابة المورد (نسق®)
 * 
 * Premium Enterprise Sidebar Layout
 * يقرأ من feature-registry.ts (المصدر الوحيد للحقيقة)
 * يعرض جميع الأقسام مع badges حالة (جاهز / قريباً / تحت الإعداد)
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode, useState, useCallback, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  ChevronLeft, ChevronRight, Menu, X, User, LogOut, Settings,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { getBrandAssets } from "@/lib/brand-assets";
import NotificationDropdown from "@/components/NotificationDropdown";
import {
  getSortedNavigationGroups,
  STATUS_LABELS,
  type Feature,
  type FeatureStatus,
} from "@/shared/feature-registry";
import { useToast } from "@/hooks/use-toast";
import { PageStatusBanner } from "@/components/PageStatusBanner";
import { usePortalTheme } from "@/themes";

interface NasaqEnterpriseLayoutProps {
  children: ReactNode;
}

// ═══ Status Badge — Premium Style ═══
function StatusBadge({ status }: { status: FeatureStatus }) {
  if (status === "ready") return null;
  
  const label = STATUS_LABELS[status];
  const isStub = status === "stub";
  
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold leading-none whitespace-nowrap tracking-wide ${
        isStub
          ? "bg-[var(--nasaq-surface-2)] text-[var(--nasaq-muted-text)]"
          : "bg-[var(--nasaq-gold-light)] text-[var(--nasaq-gold)]"
      }`}
      style={{ fontFamily: 'var(--nasaq-font-family-base)' }}
    >
      {label}
    </span>
  );
}

// ═══ Sidebar Item — Premium Enterprise ═══
function SidebarItem({
  feature,
  isActive,
  collapsed,
  onNavigate,
}: {
  feature: Feature;
  isActive: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { toast } = useToast();
  const Icon = feature.icon;
  
  const handleClick = useCallback(() => {
    if (feature.status === "stub") {
      toast({
        title: "تحت الإعداد",
        description: `قسم "${feature.label}" سيتوفر قريباً`,
      });
      return;
    }
    onNavigate?.();
  }, [feature, toast, onNavigate]);
  
  const content = (
    <div
      onClick={handleClick}
      className={`group flex items-center gap-3 px-3 py-2.5 mb-0.5 text-[13px] font-medium cursor-pointer transition-all duration-200 ${
        isActive
          ? "text-[var(--nasaq-text-on-primary)] rounded-xl"
          : feature.status === "stub"
            ? "text-[var(--nasaq-muted-text)] rounded-xl hover:bg-[var(--nasaq-primary-50)]"
            : "text-[var(--nasaq-text-secondary)] rounded-xl hover:bg-[var(--nasaq-primary-50)] hover:text-[var(--nasaq-primary)]"
      } ${collapsed ? "justify-center px-2" : ""}`}
      style={isActive ? {
        background: 'var(--nasaq-gradient)',
        boxShadow: 'var(--nasaq-shadow-md)',
      } : undefined}
    >
      <div className={`flex items-center justify-center w-[22px] h-[22px] shrink-0 ${
        isActive ? "" : feature.status === "stub" ? "opacity-40" : ""
      }`}>
        <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.8} />
      </div>
      {!collapsed && (
        <>
          <span className="flex-1 truncate" style={{ fontFamily: 'var(--nasaq-font-family-base)' }}>
            {feature.label}
          </span>
          <StatusBadge status={feature.status} />
        </>
      )}
    </div>
  );
  
  // If stub, don't wrap in Link
  if (feature.status === "stub") {
    return collapsed ? (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="left" className="text-xs bg-[var(--nasaq-surface)] border-[var(--nasaq-border)] shadow-lg">
            <span className="text-[var(--nasaq-text)]">{feature.label}</span>
            <span className="text-[var(--nasaq-muted-text)] mr-1">— تحت الإعداد</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ) : content;
  }
  
  const linked = <Link href={feature.route}>{content}</Link>;
  
  if (collapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{linked}</TooltipTrigger>
          <TooltipContent side="left" className="text-xs bg-[var(--nasaq-surface)] border-[var(--nasaq-border)] shadow-lg">
            <span className="text-[var(--nasaq-text)]">{feature.label}</span>
            {feature.status !== "ready" && (
              <span className="text-[var(--nasaq-gold)] mr-1">— {STATUS_LABELS[feature.status]}</span>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  
  return linked;
}

// ═══ Main Layout — Premium Enterprise ═══
export default function NasaqEnterpriseLayout({ children }: NasaqEnterpriseLayoutProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { setPortal } = usePortalTheme();

  useEffect(() => {
    setPortal("nasaq");
  }, [setPortal]);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/nasaq/login";
  };

  const sidebarWidth = sidebarCollapsed ? "w-[68px]" : "w-[260px]";
  const navigationGroups = getSortedNavigationGroups("vendor");

  const isActiveRoute = (route: string) => {
    if (route === "/nasaq/dashboard") return location === route;
    return location === route || location.startsWith(route + "/");
  };

  // ═══ Sidebar Navigation ═══
  const renderNavigation = (collapsed: boolean, onItemClick?: () => void) => (
    <nav className="flex-1 overflow-y-auto py-4 px-3" style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--nasaq-border) transparent' }}>
      {navigationGroups.map(([groupLabel, features]) => (
        <div key={groupLabel} className="mb-4">
          {/* Group Title */}
          {!collapsed && (
            <div className="px-3 py-2 mb-1">
              <span
                className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nasaq-muted-text)]"
                style={{ fontFamily: 'var(--nasaq-font-family-heading)' }}
              >
                {groupLabel}
              </span>
            </div>
          )}
          {collapsed && <div className="my-3 mx-2" style={{ height: '1px', background: 'linear-gradient(90deg, transparent, var(--nasaq-border), transparent)' }} />}
          
          {/* Group Items */}
          {features.map((feature) => (
            <SidebarItem
              key={feature.key}
              feature={feature}
              isActive={isActiveRoute(feature.route)}
              collapsed={collapsed}
              onNavigate={onItemClick}
            />
          ))}
        </div>
      ))}
    </nav>
  );

  // ═══ Logo Component (مربوط بـ getBrandAssets) ═══
  const nasaqBrand = getBrandAssets('nasaq');
  const renderLogo = (showText: boolean) => (
    <Link href="/nasaq/dashboard">
      <div className="flex items-center gap-3">
        <img
          src={nasaqBrand.logoUrl}
          alt={nasaqBrand.brandName}
          className="w-10 h-10 rounded-xl object-contain"
          style={{ boxShadow: 'var(--nasaq-shadow-md)' }}
          onError={(e) => {
            // fallback: عرض الحرف البديل إذا فشل تحميل الشعار
            const img = e.target as HTMLImageElement;
            img.style.display = 'none';
            const fallback = img.nextElementSibling as HTMLElement;
            if (fallback) fallback.style.display = 'flex';
          }}
        />
        <div
          className="w-10 h-10 rounded-xl items-center justify-center text-white text-base font-bold nasaq-gradient-animate"
          style={{
            background: 'var(--nasaq-gradient)',
            boxShadow: 'var(--nasaq-shadow-md)',
            display: 'none',
          }}
        >
          {nasaqBrand.logoFallbackChar}
        </div>
        {showText && (
          <div className="flex flex-col">
            <span
              className="text-lg font-bold tracking-tight text-[var(--nasaq-primary-dark)]"
              style={{ fontFamily: 'var(--nasaq-font-family-heading)', lineHeight: 1.2 }}
            >
              {nasaqBrand.brandName}
            </span>
            <span className="text-[9px] font-medium text-[var(--nasaq-muted-text)] tracking-[0.08em] uppercase">
              Enterprise
            </span>
          </div>
        )}
      </div>
    </Link>
  );

  // ═══ User Profile Section ═══
  const renderUserProfile = () => (
    <div className="p-4">
      <div
        className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200 hover:bg-[var(--nasaq-primary-50)]"
        style={{ border: '1px solid var(--nasaq-border-light)' }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
          style={{
            background: 'var(--nasaq-gradient)',
            boxShadow: 'var(--nasaq-shadow-sm)',
          }}
        >
          <User className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p
            className="font-semibold text-[13px] text-[var(--nasaq-text)] truncate"
            style={{ fontFamily: 'var(--nasaq-font-family-base)' }}
          >
            {user?.name || "مورد"}
          </p>
          <p className="text-[11px] text-[var(--nasaq-muted-text)] truncate">
            {user?.email}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen flex theme-nasaq"
      dir="rtl"
      data-theme="nasaq"
      data-portal="nasaq"
      style={{
        background: 'var(--nasaq-bg)',
        fontFamily: 'var(--nasaq-font-family-base)',
      }}
    >
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden transition-opacity duration-300"
          style={{ background: 'oklch(0.18 0.02 250 / 0.4)', backdropFilter: 'blur(4px)' }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ═══ Desktop Sidebar ═══ */}
      <aside
        className={`${sidebarWidth} flex-col fixed right-0 top-0 h-screen z-50 transition-all duration-300 ease-in-out hidden md:flex overflow-y-auto`}
        style={{
          background: 'var(--nasaq-sidebar-bg)',
          borderLeft: '1px solid var(--nasaq-border-light)',
          boxShadow: 'var(--nasaq-shadow-sm)',
        }}
      >
        {/* Logo */}
        <div
          className="h-16 flex items-center justify-between px-4 shrink-0"
          style={{ borderBottom: '1px solid var(--nasaq-border-light)' }}
        >
          {renderLogo(!sidebarCollapsed)}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 hover:bg-[var(--nasaq-primary-50)]"
            style={{ color: 'var(--nasaq-muted-text)' }}
          >
            {sidebarCollapsed
              ? <ChevronLeft className="w-4 h-4" />
              : <ChevronRight className="w-4 h-4" />
            }
          </button>
        </div>

        {/* Navigation */}
        {renderNavigation(sidebarCollapsed)}

        {/* Upgrade Banner (collapsed: hidden) */}
        {!sidebarCollapsed && (
          <div className="px-4 pb-2">
            <div
              className="p-3 rounded-xl text-center"
              style={{
                background: 'var(--nasaq-gradient-subtle)',
                border: '1px solid var(--nasaq-border-light)',
              }}
            >
              <Sparkles className="w-4 h-4 mx-auto mb-1.5" style={{ color: 'var(--nasaq-gold)' }} />
              <p className="text-[11px] font-semibold text-[var(--nasaq-text)]" style={{ fontFamily: 'var(--nasaq-font-family-heading)' }}>
                نسق® Enterprise
              </p>
              <p className="text-[10px] text-[var(--nasaq-muted-text)] mt-0.5">
                نظام إدارة الأعمال المتكامل
              </p>
            </div>
          </div>
        )}

        {/* User Info */}
        <div style={{ borderTop: '1px solid var(--nasaq-border-light)' }}>
          {!sidebarCollapsed ? renderUserProfile() : (
            <div className="p-3 flex justify-center">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
                style={{ background: 'var(--nasaq-gradient)', boxShadow: 'var(--nasaq-shadow-sm)' }}
              >
                <User className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ═══ Mobile Sidebar ═══ */}
      <aside
        className={`fixed right-0 top-0 h-screen w-[280px] z-50 transition-transform duration-300 md:hidden overflow-y-auto ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          background: 'var(--nasaq-sidebar-bg)',
          borderLeft: '1px solid var(--nasaq-border-light)',
          boxShadow: 'var(--nasaq-shadow-xl)',
        }}
      >
        <div
          className="h-16 flex items-center justify-between px-4"
          style={{ borderBottom: '1px solid var(--nasaq-border-light)' }}
        >
          {renderLogo(true)}
          <button
            onClick={() => setMobileOpen(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--nasaq-primary-50)] transition-colors"
          >
            <X className="w-5 h-5 text-[var(--nasaq-muted-text)]" />
          </button>
        </div>
        {renderNavigation(false, () => setMobileOpen(false))}
        <div style={{ borderTop: '1px solid var(--nasaq-border-light)' }}>
          {renderUserProfile()}
        </div>
      </aside>

      {/* ═══ Main Content ═══ */}
      <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "md:mr-[68px]" : "md:mr-[260px]"}`}>
        {/* Top Bar — Premium Glass */}
        <header
          className={`h-14 fixed top-0 left-0 z-30 transition-all duration-300 ${
            sidebarCollapsed ? "md:right-[68px]" : "md:right-[260px]"
          } right-0`}
          style={{
            background: 'oklch(1 0 0 / 0.88)',
            backdropFilter: 'blur(16px) saturate(1.8)',
            WebkitBackdropFilter: 'blur(16px) saturate(1.8)',
            borderBottom: '1px solid var(--nasaq-border-light)',
            boxShadow: 'var(--nasaq-shadow-xs)',
          }}
        >
          <div className="h-full px-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[var(--nasaq-primary-50)] transition-colors"
              >
                <Menu className="w-5 h-5 text-[var(--nasaq-text-secondary)]" />
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.history.back()}
                className="text-[13px] gap-1.5 h-8 rounded-lg text-[var(--nasaq-text-secondary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-50)]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                رجوع
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <NotificationDropdown />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-lg hover:bg-[var(--nasaq-primary-50)]"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                      style={{ background: 'var(--nasaq-gradient)', boxShadow: 'var(--nasaq-shadow-xs)' }}
                    >
                      <User className="w-4 h-4" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-52 rounded-xl p-1"
                  style={{
                    background: 'var(--nasaq-surface)',
                    border: '1px solid var(--nasaq-border)',
                    boxShadow: 'var(--nasaq-shadow-lg)',
                  }}
                >
                  {/* User info in dropdown */}
                  <div className="px-3 py-2.5 mb-1" style={{ borderBottom: '1px solid var(--nasaq-border-light)' }}>
                    <p className="text-[13px] font-semibold text-[var(--nasaq-text)]">{user?.name || "مورد"}</p>
                    <p className="text-[11px] text-[var(--nasaq-muted-text)]">{user?.email}</p>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/profile" className="flex items-center gap-2.5 w-full text-[13px] rounded-lg px-3 py-2 text-[var(--nasaq-text-secondary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-50)]">
                      <User className="w-4 h-4" /> الملف الشخصي
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/settings" className="flex items-center gap-2.5 w-full text-[13px] rounded-lg px-3 py-2 text-[var(--nasaq-text-secondary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-50)]">
                      <Settings className="w-4 h-4" /> الإعدادات
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-1" style={{ background: 'var(--nasaq-border-light)' }} />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 text-[13px] rounded-lg px-3 py-2 text-[var(--nasaq-danger)] hover:bg-[var(--nasaq-danger-light)]"
                  >
                    <LogOut className="w-4 h-4" /> تسجيل الخروج
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main
          className="pt-14 min-h-screen"
          style={{ background: 'var(--nasaq-bg)' }}
        >
          <PageStatusBanner enableAutoScan={true} />
          <div className="nasaq-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
