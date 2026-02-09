/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * NasaqEnterpriseLayout — السايدبار المؤسسي لبوابة المورد (نسق)
 * 
 * يقرأ من feature-registry.ts (المصدر الوحيد للحقيقة)
 * يعرض جميع الأقسام مع badges حالة (جاهز / قريباً / تحت الإعداد)
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode, useState, useCallback } from "react";
import { Link, useLocation } from "wouter";
import {
  ChevronLeft, ChevronRight, Menu, X, User, LogOut, Settings,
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
import NotificationDropdown from "@/components/NotificationDropdown";
import {
  getSortedNavigationGroups,
  STATUS_LABELS,
  type Feature,
  type FeatureStatus,
} from "@/shared/feature-registry";
import { useToast } from "@/hooks/use-toast";
import { PageStatusBanner } from "@/components/PageStatusBanner";

interface NasaqEnterpriseLayoutProps {
  children: ReactNode;
}

// ═══ Status Badge Component ═══
function StatusBadge({ status }: { status: FeatureStatus }) {
  if (status === "ready") return null;
  
  const label = STATUS_LABELS[status];
  const isStub = status === "stub";
  
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium leading-none whitespace-nowrap ${
        isStub
          ? "bg-slate-100 text-slate-500"
          : "bg-amber-50 text-amber-600"
      }`}
    >
      {label}
    </span>
  );
}

// ═══ Sidebar Item Component ═══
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
      className={`flex items-center gap-3 px-3 py-2.5 mb-0.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
        isActive
          ? "bg-gradient-to-l from-[var(--nasaq-primary-lighter)]/20 to-transparent text-[var(--nasaq-primary)] shadow-sm border-r-2 border-[var(--nasaq-primary)]"
          : feature.status === "stub"
            ? "text-slate-400 hover:bg-slate-50"
            : "text-slate-600 hover:bg-slate-50 hover:text-[var(--nasaq-primary)]"
      } ${collapsed ? "justify-center px-2" : ""}`}
    >
      <Icon className={`w-[18px] h-[18px] shrink-0 ${feature.status === "stub" ? "opacity-50" : ""}`} />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{feature.label}</span>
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
          <TooltipContent side="left" className="text-xs">
            <span>{feature.label}</span>
            <span className="text-slate-400 mr-1">— تحت الإعداد</span>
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
          <TooltipContent side="left" className="text-xs">
            <span>{feature.label}</span>
            {feature.status !== "ready" && (
              <span className="text-amber-500 mr-1">— {STATUS_LABELS[feature.status]}</span>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  
  return linked;
}

// ═══ Main Layout ═══
export default function NasaqEnterpriseLayout({ children }: NasaqEnterpriseLayoutProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/nasaq/login";
  };

  const sidebarWidth = sidebarCollapsed ? "w-16" : "w-64";
  const navigationGroups = getSortedNavigationGroups("vendor");

  const isActiveRoute = (route: string) => {
    if (route === "/nasaq/dashboard") return location === route;
    return location === route || location.startsWith(route + "/");
  };

  // ═══ Sidebar Content (shared between desktop & mobile) ═══
  const renderNavigation = (collapsed: boolean, onItemClick?: () => void) => (
    <nav className="flex-1 overflow-y-auto py-3 px-2">
      {navigationGroups.map(([groupLabel, features]) => (
        <div key={groupLabel} className="mb-3">
          {/* Group Title */}
          {!collapsed && (
            <div className="px-3 py-1.5 mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {groupLabel}
              </span>
            </div>
          )}
          {collapsed && <div className="border-t border-slate-100 my-2 mx-2" />}
          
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

  return (
    <div className="min-h-screen bg-white flex" dir="rtl" data-portal="nasaq">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* ═══ Desktop Sidebar ═══ */}
      <aside className={`${sidebarWidth} bg-white border-l border-slate-100 flex-col fixed right-0 top-0 h-screen z-50 transition-all duration-300 ease-in-out hidden md:flex shadow-sm overflow-y-auto`}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between border-b border-slate-100 px-4">
          <Link href="/nasaq/dashboard">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm" style={{ background: 'var(--nasaq-gradient)' }}>
                ن
              </div>
              {!sidebarCollapsed && <span className="text-lg font-bold" style={{ color: 'var(--nasaq-primary)' }}>نَسق</span>}
            </div>
          </Link>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-50 transition-colors"
          >
            {sidebarCollapsed ? <ChevronLeft className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
          </button>
        </div>

        {/* Navigation */}
        {renderNavigation(sidebarCollapsed)}

        {/* User Info */}
        {!sidebarCollapsed && (
          <div className="border-t border-slate-100 p-4">
            <div className="flex items-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm" style={{ background: 'var(--nasaq-gradient)' }}>
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 truncate">{user?.name || "مورد"}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* ═══ Mobile Sidebar ═══ */}
      <aside className={`fixed right-0 top-0 h-screen w-72 bg-white border-l border-slate-100 z-50 transition-transform duration-300 md:hidden shadow-lg overflow-y-auto ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="h-16 flex items-center justify-between border-b border-slate-100 px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm" style={{ background: 'var(--nasaq-gradient)' }}>
              ن
            </div>
            <span className="text-lg font-bold" style={{ color: 'var(--nasaq-primary)' }}>نَسق</span>
          </div>
          <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-50">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        {renderNavigation(false, () => setMobileOpen(false))}
        
        {/* Mobile User Info */}
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm" style={{ background: 'var(--nasaq-gradient)' }}>
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 truncate">{user?.name || "مورد"}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ═══ Main Content ═══ */}
      <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "md:mr-16" : "md:mr-64"}`}>
        {/* Top Bar */}
        <header className={`h-16 bg-white/95 backdrop-blur-md border-b border-slate-100 fixed top-0 left-0 z-30 transition-all duration-300 shadow-sm ${sidebarCollapsed ? "md:right-16" : "md:right-64"} right-0`}>
          <div className="h-full px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-50 transition-colors">
                <Menu className="w-5 h-5" />
              </button>
              <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="text-sm gap-2 h-9 hover:bg-slate-50">
                <ChevronLeft className="w-4 h-4" />
                رجوع
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <NotificationDropdown />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-50">
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/profile" className="flex items-center gap-2 w-full text-sm">
                      <User className="w-4 h-4" /> الملف الشخصي
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/settings" className="flex items-center gap-2 w-full text-sm">
                      <Settings className="w-4 h-4" /> الإعدادات
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 text-sm">
                    <LogOut className="w-4 h-4 ml-2" /> تسجيل الخروج
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="pt-16 min-h-screen bg-white">
          <PageStatusBanner enableAutoScan={true} />
          {children}
        </main>
      </div>
    </div>
  );
}
