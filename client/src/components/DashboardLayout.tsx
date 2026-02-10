/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DashboardLayout — Enterprise Admin Sidebar
 * 
 * Slate Navy Theme (var(--color-text)) + Gold Accent (#C8A97E)
 * Collapsible groups · Proper spacing · No text overlap
 * Single source: index.css [data-portal="admin"]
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
  ChevronDown,
  Shield,
  X,
  Menu,
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";

/* ─── Collapsed groups persistence ─── */
const COLLAPSED_KEY = "admin-collapsed-groups";

function loadCollapsed(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(COLLAPSED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/* ─── Status Badge ─── */
function StatusBadge({ status }: { status: FeatureStatus }) {
  if (status === "ready") return null;
  const label = STATUS_LABELS[status];
  return (
    <span
      className={`
        inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium
        leading-none whitespace-nowrap shrink-0
        ${status === "stub"
          ? "bg-[var(--admin-surface)] text-[var(--admin-text-muted)] border border-[var(--admin-border)]"
          : "bg-amber-50 text-amber-600 border border-amber-200/60"
        }
      `}
    >
      {label}
    </span>
  );
}

/* ─── Collapsible Sidebar Group ─── */
function NavGroup({
  label,
  features,
  collapsed,
  onToggle,
  currentPath,
  onNav,
  mobile,
}: {
  label: string;
  features: Feature[];
  collapsed: boolean;
  onToggle: () => void;
  currentPath: string;
  onNav: (f: Feature) => void;
  mobile: boolean;
}) {
  return (
    <div className="mb-1">
      <button
        onClick={onToggle}
        className="
          w-full flex items-center justify-between px-3 py-2
          text-[11px] font-semibold uppercase tracking-wider
          text-[var(--admin-text-muted)]
          hover:text-[var(--admin-text-secondary)] transition-colors
        "
      >
        <span>{label}</span>
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-200 ${
            collapsed ? "-rotate-90" : ""
          }`}
        />
      </button>

      {!collapsed && (
        <div className="space-y-0.5 px-2">
          {features.map((f) => {
            const active = currentPath === f.route;
            const Icon = f.icon;
            return (
              <button
                key={f.key}
                onClick={() => onNav(f)}
                data-active={active}
                className={`
                  admin-nav-item w-full flex items-center gap-3 px-3 rounded-lg text-right
                  ${mobile ? "py-2.5" : "py-2"}
                  ${f.status === "stub" ? "opacity-50" : ""}
                  ${active
                    ? "bg-[var(--admin-accent-tint)] text-[var(--admin-primary)] font-medium"
                    : "text-[var(--admin-text-secondary)] hover:bg-[var(--admin-accent-tint)]"
                  }
                `}
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: active ? "var(--admin-accent)" : undefined }}
                />
                <span className="flex-1 truncate min-w-0 text-sm">
                  {f.label}
                </span>
                <StatusBadge status={f.status} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   Main Export
   ═══════════════════════════════════════════════════════════════════════════════ */

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading, user } = useAuth();

  if (loading) return <DashboardLayoutSkeleton />;

  /* ─── Role-based redirect ─── */
  if (user?.role) {
    const correct = getHomePathByRole(user.role as "user" | "provider" | "admin");
    const cur = window.location.pathname;
    if (user.role === "provider" && !cur.startsWith("/nasaq")) {
      window.location.href = correct;
      return <DashboardLayoutSkeleton />;
    }
    if (user.role === "user" && !cur.startsWith("/mahfal")) {
      window.location.href = correct;
      return <DashboardLayoutSkeleton />;
    }
    if (user.role === "admin" && !cur.startsWith("/admin")) {
      window.location.href = correct;
      return <DashboardLayoutSkeleton />;
    }
  }

  /* ─── Not authenticated ─── */
  if (!user) {
    const cur = window.location.pathname;
    if (cur.startsWith("/admin")) {
      window.location.href = "/admin/login";
      return (
        <div className="flex items-center justify-center min-h-screen bg-[var(--admin-bg-warm)]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--admin-primary)]" />
            <p className="text-sm text-[var(--admin-text-muted)]">
              جاري التوجيه لصفحة تسجيل الدخول...
            </p>
          </div>
        </div>
      );
    }

    let portal: "mahfal" | "nasaq" | "souq" = "mahfal";
    if (cur.startsWith("/nasaq") || cur.startsWith("/vendor")) portal = "nasaq";
    else if (cur.startsWith("/souq")) portal = "souq";

    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--admin-bg-warm)]">
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-[var(--admin-primary)] flex items-center justify-center">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-[var(--admin-text)]">
              تسجيل الدخول مطلوب
            </h1>
            <p className="text-sm text-[var(--admin-text-muted)] text-center">
              الوصول إلى لوحة التحكم يتطلب المصادقة
            </p>
          </div>
          <Button
            onClick={() => {
              window.location.href = getLoginUrl(portal);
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

  return <Shell>{children}</Shell>;
}

/* ═══════════════════════════════════════════════════════════════════════════════
   Shell — sidebar + content area
   ═══════════════════════════════════════════════════════════════════════════════ */

function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const mobile = useIsMobile();
  const { toast } = useToast();

  const [open, setOpen] = useState(!mobile);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(loadCollapsed);

  const groups = getSortedNavigationGroups("admin");

  /* persist collapsed state */
  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify(collapsed));
  }, [collapsed]);

  /* close sidebar on mobile route change */
  useEffect(() => {
    if (mobile) setOpen(false);
  }, [location, mobile]);

  const toggle = useCallback(
    (g: string) => setCollapsed((p) => ({ ...p, [g]: !p[g] })),
    [],
  );

  const nav = useCallback(
    (f: Feature) => {
      if (f.status === "stub") {
        toast({
          title: "تحت الإعداد",
          description: `قسم "${f.label}" سيتوفر قريباً`,
        });
        return;
      }
      setLocation(f.route);
      if (mobile) setOpen(false);
    },
    [setLocation, mobile, toast],
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--admin-bg-warm)]" dir="rtl">
      {/* ── Mobile overlay ── */}
      {mobile && open && (
        <div
          className="fixed inset-0 bg-black/25 z-40 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ══════════════════════ SIDEBAR ══════════════════════ */}
      <aside
        className={`
          ${mobile ? "fixed inset-y-0 right-0 z-50" : "relative"}
          w-[260px] flex flex-col bg-[var(--admin-bg)] border-l border-[var(--admin-border)]
          transition-transform duration-300 ease-in-out shrink-0
          ${mobile && !open ? "translate-x-full" : "translate-x-0"}
          ${!mobile && !open ? "hidden" : ""}
        `}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--admin-border)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[var(--admin-primary)] flex items-center justify-center shrink-0">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--admin-text)] truncate">
                لوحة التحكم
              </h2>
              <p className="text-[10px] text-[var(--admin-text-muted)]">
                إدارة النظام
              </p>
            </div>
          </div>
          {mobile && (
            <button
              onClick={() => setOpen(false)}
              className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-[var(--admin-surface)] transition-colors"
            >
              <X className="h-4 w-4 text-[var(--admin-text-muted)]" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3">
          {groups.map(([label, features]) => (
            <NavGroup
              key={label}
              label={label}
              features={features}
              collapsed={!!collapsed[label]}
              onToggle={() => toggle(label)}
              currentPath={location}
              onNav={nav}
              mobile={mobile}
            />
          ))}
        </nav>

        {/* Footer — user */}
        <div className="border-t border-[var(--admin-border)] p-3 shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[var(--admin-surface)] transition-colors text-right">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback
                    className="text-xs font-medium text-white"
                    style={{ background: "var(--admin-primary)" }}
                  >
                    {user?.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--admin-text)] truncate leading-tight">
                    {user?.name || "-"}
                  </p>
                  <p className="text-[11px] text-[var(--admin-text-muted)] truncate mt-0.5">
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
        </div>
      </aside>

      {/* ══════════════════════ MAIN ══════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 flex items-center justify-between px-4 bg-[var(--admin-bg)] border-b border-[var(--admin-border)] shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen((p) => !p)}
              className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-[var(--admin-surface)] transition-colors"
              aria-label="Toggle sidebar"
            >
              {mobile ? (
                <Menu className="h-5 w-5 text-[var(--admin-text-secondary)]" />
              ) : (
                <PanelLeft className="h-4 w-4 text-[var(--admin-text-muted)]" />
              )}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-[var(--admin-text-muted)]">متصل</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 max-w-[1400px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
