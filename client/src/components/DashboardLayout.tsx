/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DashboardLayout — السايدبار المؤسسي الحديث لبوابة الأدمن
 * 
 * التصميم: Glassmorphism + Modern Animations + AdminMint Theme
 * المرجعية: index.css [data-portal="admin"] فقط
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { getLoginUrl } from "@/const";
import { getHomePathByRole } from "@/lib/portal-utils";
import { useIsMobile } from "@/hooks/useMobile";
import {
  getSortedNavigationGroups,
  STATUS_LABELS,
  type Feature,
  type FeatureStatus,
} from "@/shared/feature-registry";
import {
  LogOut,
  PanelLeft,
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";
import { PageStatusBanner } from "@/components/PageStatusBanner";
import { useToast } from "@/hooks/use-toast";

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 200;
const MAX_WIDTH = 480;

// ═══ Status Badge with Modern Styling ═══
function AdminStatusBadge({ status }: { status: FeatureStatus }) {
  if (status === "ready") return null;
  
  const label = STATUS_LABELS[status];
  const isStub = status === "stub";
  
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium leading-none whitespace-nowrap shrink-0 transition-all ${
        isStub
          ? "bg-slate-100/80 text-slate-500 border border-slate-200/50"
          : "bg-amber-50/80 text-amber-600 border border-amber-200/50"
      }`}
      style={{
        boxShadow: isStub ? 'none' : '0 1px 2px oklch(0.70 0.14 70 / 0.1)'
      }}
    >
      {label}
    </span>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();
  
  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);
  
  if (loading) {
    return <DashboardLayoutSkeleton />
  }
  
  // تحويل المستخدم للبوابة الصحيحة حسب role
  if (user && user.role) {
    const correctPath = getHomePathByRole(user.role as 'user' | 'provider' | 'admin');
    const currentPath = window.location.pathname;
    
    if (user.role === 'provider' && !currentPath.startsWith('/nasaq')) {
      window.location.href = correctPath;
      return <DashboardLayoutSkeleton />;
    }
    if (user.role === 'user' && !currentPath.startsWith('/mahfal')) {
      window.location.href = correctPath;
      return <DashboardLayoutSkeleton />;
    }
    if (user.role === 'admin' && !currentPath.startsWith('/admin')) {
      window.location.href = correctPath;
      return <DashboardLayoutSkeleton />;
    }
  }

  if (!user) {
    const currentPath = window.location.pathname;
    
    if (currentPath.startsWith('/admin')) {
      window.location.href = '/admin/login';
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
            <p className="text-xs text-muted-foreground">جاري التوجيه لصفحة تسجيل الدخول...</p>
          </div>
        </div>
      );
    }
    
    let loginPortal: 'mahfal' | 'nasaq' | 'souq' = 'mahfal';
    
    if (currentPath.startsWith('/nasaq') || currentPath.startsWith('/vendor')) {
      loginPortal = 'nasaq';
    } else if (currentPath.startsWith('/souq')) {
      loginPortal = 'souq';
    }

    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-6">
            <h1 className="text-2xl font-semibold tracking-tight text-center">
              تسجيل الدخول مطلوب
            </h1>
            <p className="text-xs text-muted-foreground text-center max-w-sm">
              الوصول إلى لوحة التحكم يتطلب المصادقة. انقر للمتابعة إلى صفحة تسجيل الدخول.
            </p>
          </div>
          <Button
            onClick={() => {
              window.location.href = getLoginUrl(loginPortal);
            }}
            size="lg"
            className="w-full admin-btn-primary"
          >
            تسجيل الدخول
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      side="right"
      style={
        {
          "--sidebar-width": `${sidebarWidth}px`,
        } as CSSProperties
      }
    >
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
};

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: DashboardLayoutContentProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const { toast } = useToast();

  useEffect(() => {
    if (isCollapsed) {
      setIsResizing(false);
    }
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        setSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  // Navigation groups from feature-registry
  const navigationGroups = getSortedNavigationGroups("admin");

  const handleNavClick = (feature: Feature) => {
    if (feature.status === "stub") {
      toast({
        title: "تحت الإعداد",
        description: `قسم "${feature.label}" سيتوفر قريباً`,
      });
      return;
    }
    setLocation(feature.route);
    
    // إغلاق Sidebar تلقائياً في الجوال
    if (isMobile && state === "expanded") {
      toggleSidebar();
    }
  };

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar
          data-slot="sidebar"
          collapsible="icon"
          disableTransition={isResizing}
          side="right"
          className="admin-sidebar-glass border-l-0"
        >
          {/* Modern Header with Gradient */}
          <SidebarHeader 
            className="h-16 justify-center border-b-0 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, var(--admin-primary) 0%, var(--admin-primary-dark) 100%)',
              boxShadow: 'var(--admin-shadow-sm)'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
            <div className="flex items-center gap-3 px-2 transition-all w-full relative z-10">
              <button
                onClick={toggleSidebar}
                className="h-8 w-8 flex items-center justify-center hover:bg-white/20 rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 shrink-0"
                aria-label="Toggle navigation"
              >
                <PanelLeft className="h-4 w-4 text-white" />
              </button>
              {!isCollapsed ? (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-bold text-lg tracking-tight truncate text-white drop-shadow-sm">
                    لوحة التحكم
                  </span>
                </div>
              ) : null}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0 py-3">
            {navigationGroups.map(([groupLabel, features]) => (
              <SidebarGroup key={groupLabel} className="px-2 py-1">
                {!isCollapsed && (
                  <SidebarGroupLabel className="text-xs font-semibold px-3 py-2" style={{ color: 'var(--admin-primary-dark)' }}>
                    {groupLabel}
                  </SidebarGroupLabel>
                )}
                <SidebarGroupContent>
                  <SidebarMenu>
                    {features.map(feature => {
                      const isActive = location === feature.route;
                      return (
                        <SidebarMenuItem key={feature.key}>
                          <SidebarMenuButton
                            isActive={isActive}
                            onClick={() => handleNavClick(feature)}
                            tooltip={feature.label}
                            className={`admin-nav-item ${isMobile ? 'h-11' : 'h-9'} transition-all font-normal rounded-lg mx-1 ${
                              feature.status === "stub" ? "opacity-50" : ""
                            }`}
                            data-active={isActive}
                            style={{
                              backgroundColor: isActive ? 'oklch(0.63 0.12 165 / 0.12)' : undefined,
                              color: isActive ? 'var(--admin-primary-dark)' : undefined,
                              fontWeight: isActive ? 500 : 400,
                            }}
                          >
                            <feature.icon
                              className={`h-4 w-4 shrink-0 transition-colors ${isActive ? "" : ""}`}
                              style={{ color: isActive ? 'var(--admin-primary)' : undefined }}
                            />
                            <span className="flex-1 truncate min-w-0">{feature.label}</span>
                            <AdminStatusBadge status={feature.status} />
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>

          {/* Modern Footer with Glassmorphism */}
          <SidebarFooter className="p-3 border-t-0 relative" style={{ 
            borderTop: '1px solid oklch(0.63 0.12 165 / 0.15)',
            background: 'linear-gradient(180deg, transparent 0%, oklch(0.99 0.005 165 / 0.5) 100%)'
          }}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/60 transition-all w-full text-right group-data-[collapsible=icon]:justify-center focus:outline-none admin-focus-ring backdrop-blur-sm" style={{
                  boxShadow: '0 1px 3px oklch(0.63 0.12 165 / 0.08)'
                }}>
                  <Avatar className="h-9 w-9 border-2 shrink-0 ring-2 ring-white/50" style={{ borderColor: 'var(--admin-primary-light)' }}>
                    <AvatarFallback className="text-xs font-medium text-white" style={{
                      background: 'linear-gradient(135deg, var(--admin-primary), var(--admin-primary-dark))'
                    }}>
                      {user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="text-xs font-medium truncate leading-none">
                      {user?.name || "-"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-1.5">
                      {user?.email || "-"}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>تسجيل الخروج</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        
        {/* Resize Handle with Glow Effect */}
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize transition-all ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => {
            if (isCollapsed) return;
            setIsResizing(true);
          }}
          style={{ 
            zIndex: 50,
            background: 'transparent',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--admin-primary-light)';
            e.currentTarget.style.boxShadow = '0 0 8px var(--admin-primary)';
          }}
          onMouseLeave={(e) => {
            if (!isResizing) {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
        />
      </div>

      <SidebarInset>
        {isMobile && (
          <div className="flex border-b h-14 items-center justify-between bg-background/95 px-2 backdrop-blur supports-[backdrop-filter]:backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-9 w-9 rounded-lg bg-background" />
              <span className="font-bold text-lg" style={{ color: 'var(--color-primary)' }}>
                لوحة التحكم
              </span>
            </div>
          </div>
        )}
        <main className="flex-1 overflow-auto" style={{ background: 'var(--portal-bg-warm)' }}>
          <PageStatusBanner enableAutoScan={true} />
          <div className="p-6">
            {children}
          </div>
        </main>
      </SidebarInset>
    </>
  );
}
