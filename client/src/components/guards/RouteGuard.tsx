/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام حماية البوابات المستقلة - Route Guard System
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * كل بوابة مستقلة تماماً:
 * - نسق (nasaq): /nasaq/* + /vendor/* → login: /nasaq/auth/login
 * - سوق (souq): /souq/* + /marketplace/* → login: /souq/auth/login
 * - محفل (mahfal): /mahfal/* + /* → login: /mahfal/auth/login
 * - الإدارة (admin): /admin/* → login: /admin/login
 * 
 * القواعد:
 * 1. ممنوع redirect أثناء loading
 * 2. صفحات Public → لا تحتاج تسجيل دخول أبداً
 * 3. صفحات Private → تحتاج تسجيل دخول مع ?next=
 * 4. كل بوابة تحول لصفحة login الخاصة بها فقط
 * 5. logging إلزامي قبل أي redirect
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode } from "react";
import { Redirect, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, ShieldAlert, AlertTriangle } from "lucide-react";
import { detectPortal, getPortalConfig, isPublicRoute } from "../../../../shared/portal-config";
import type { PortalId } from "../../../../shared/portal-config";

// أنواع البوابات المدعومة في Guard
type GuardPortal = "admin" | "vendor" | "client" | "public";

// ربط Guard Portal بـ Portal Config
const GUARD_TO_PORTAL: Record<GuardPortal, PortalId> = {
  admin: 'admin',
  vendor: 'nasaq',
  client: 'mahfal',
  public: 'mahfal',
};

// الأدوار المسموح بها لكل بوابة
const PORTAL_ROLES: Record<GuardPortal, string[]> = {
  admin: ["admin"],
  vendor: ["provider"],
  client: ["user", "provider", "admin"],
  public: [],
};

// الصفحات الرئيسية لكل دور (عند وصول غير مصرح)
const ROLE_HOME_PAGES: Record<string, string> = {
  admin: "/admin/dashboard",
  provider: "/nasaq/dashboard",
  user: "/mahfal/dashboard",
};

interface RouteGuardProps {
  children: ReactNode;
  portal: GuardPortal;
  requireAuth?: boolean;
}

/**
 * مكون حماية المسارات - يستخدم portal-config المركزي
 */
export function RouteGuard({ children, portal, requireAuth = true }: RouteGuardProps) {
  const { user, loading } = useAuth();
  const [location] = useLocation();

  // الحصول على config البوابة من النظام المركزي
  const portalId = GUARD_TO_PORTAL[portal];
  const portalConfig = getPortalConfig(portalId);
  const loginBase =
    portal === "admin"
      ? "/admin/login"
      : portal === "vendor"
        ? "/vendor/login"
        : portalConfig.loginRoute;

  // اجمع كل مسارات تسجيل الدخول المعروفة (مثل /admin/login أو /vendor/auth/login)
  const loginAliasPatterns =
    // publicPatterns تتضمن مسارات مثل /admin/login أو /vendor/auth/login أو /nasaq/login
    portalConfig.publicPatterns?.filter(pattern => /\/login(?:[\/?#]|$)/.test(pattern)) ?? [];

  const loginAliases = Array.from(new Set([
    loginBase,
    portalConfig.loginRoute,
    ...loginAliasPatterns,
  ]));
  const isOnLoginPage = (path: string) =>
    loginAliases.some(base =>
      path === base ||
      path.startsWith(`${base}?`) ||
      path.startsWith(`${base}/`) ||
      path.startsWith(`${base}#`)
    );

  // === القاعدة 1: ممنوع redirect أثناء loading ===
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-slate-600 font-medium">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  // === القاعدة 2: صفحات Public → لا تحتاج تسجيل دخول أبداً ===
  if (portal === "public" || !requireAuth) {
    return <>{children}</>;
  }

  // تحقق إضافي: إذا كان المسار عام حسب portal-config → لا تحويل
  if (isPublicRoute(location)) {
    console.log('[RouteGuard] Public route detected, no redirect:', location);
    return <>{children}</>;
  }

  // === القاعدة 3: صفحات Private → تحتاج تسجيل دخول ===
  if (!user) {
    // القاعدة 4: كل بوابة تحول لصفحة login الخاصة بها فقط
    const loginUrl = `${loginBase}?next=${encodeURIComponent(location)}`;
    
    // القاعدة 5: logging إلزامي قبل أي redirect
    console.log('[RouteGuard] REDIRECT', JSON.stringify({
      portal: portalConfig.nameAr,
      portalId,
      currentPath: location,
      authStatus: 'unauthenticated',
      redirectReason: 'User not authenticated, private route requires login',
      redirectTarget: loginUrl,
      timestamp: new Date().toISOString(),
    }));
    
    // منع redirect loop
    if (isOnLoginPage(location)) {
      console.error('[RouteGuard] LOOP PREVENTED: Already on login page');
      return <>{children}</>;
    }
    
    return <Redirect to={loginUrl} />;
  }

  // === التحقق من الدور ===
  const allowedRoles = PORTAL_ROLES[portal];
  const userRole = (user?.role || "user").toLowerCase();

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    const loginUrl = `${loginBase}?next=${encodeURIComponent(location)}`;

    // منع الحلقة إذا كنا بالفعل في صفحة تسجيل الدخول
    if (
      isOnLoginPage(location)
    ) {
      console.error('[RouteGuard] LOOP PREVENTED: Already on login page with wrong role');
      return <UnauthorizedAccess userRole={userRole} attemptedPortal={portal} />;
    }

    console.log('[RouteGuard] UNAUTHORIZED', JSON.stringify({
      portal: portalConfig.nameAr,
      portalId,
      currentPath: location,
      userRole,
      allowedRoles,
      redirectTarget: loginUrl,
      redirectReason: 'User role not allowed in this portal',
      timestamp: new Date().toISOString(),
    }));
    return <Redirect to={loginUrl} />;
  }

  return <>{children}</>;
}

/**
 * صفحة الوصول غير المصرح به - 403 Forbidden
 * تعرض للمستخدم سبب الحظر مع خيارات: تبديل الحساب أو تسجيل الدخول كمسؤول
 */
function UnauthorizedAccess({ userRole, attemptedPortal }: { userRole: string; attemptedPortal: GuardPortal }) {
  const homePage = ROLE_HOME_PAGES[userRole] || "/";
  
  const portalNames: Record<GuardPortal, string> = {
    admin: "لوحة الإدارة",
    vendor: "لوحة المورد (نسق)",
    client: "لوحة العميل (محفل)",
    public: "الصفحة العامة",
  };

  const roleNames: Record<string, string> = {
    admin: "مسؤول",
    provider: "مورد",
    user: "عميل",
    moderator: "مشرف",
  };

  // Determine the login page for the portal the user is trying to access
  const portalId = GUARD_TO_PORTAL[attemptedPortal];
  const portalConfig = getPortalConfig(portalId);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-4" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
          <ShieldAlert className="w-10 h-10 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">403 - وصول غير مصرح به</h1>
        <p className="text-slate-500 text-sm mb-4">Forbidden</p>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-center gap-2 text-amber-700 mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">تنبيه</span>
          </div>
          <p className="text-sm text-amber-800">
            أنت مسجل كـ <strong>{roleNames[userRole] || userRole}</strong> ولا يمكنك الوصول إلى <strong>{portalNames[attemptedPortal]}</strong>.
          </p>
          <p className="text-xs text-amber-600 mt-2">
            يرجى تسجيل الدخول بحساب يملك الصلاحيات المناسبة.
          </p>
        </div>
        <div className="space-y-3">
          <a href={portalConfig.loginRoute} className="block w-full py-3 px-6 bg-gradient-to-l from-violet-600 to-indigo-600 text-white rounded-xl font-medium hover:shadow-lg transition-all">
            تسجيل الدخول بحساب آخر
          </a>
          <a href={homePage} className="block w-full py-3 px-6 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-all">
            الذهاب لصفحتي الرئيسية
          </a>
          <a href="/portal" className="block w-full py-3 px-6 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-all">
            اختيار بوابة أخرى
          </a>
        </div>
      </div>
    </div>
  );
}

export function AdminGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="admin">{children}</RouteGuard>;
}

export function VendorGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="vendor">{children}</RouteGuard>;
}

export function ClientGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="client">{children}</RouteGuard>;
}

export function PublicGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="public" requireAuth={false}>{children}</RouteGuard>;
}

export default RouteGuard;
