/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام حماية البوابات الجذري
 * Route Guard System - Prevents unauthorized access to portals
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * هذا المكون يمنع أي مستخدم من الدخول لبوابة ليست له:
 * - بوابة الأدمن: فقط للمستخدمين بدور admin
 * - بوابة المورد (نسق): فقط للمستخدمين بدور provider
 * - بوابة العميل (محفل): للمستخدمين بدور user أو غير مسجلين
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode } from "react";
import { Redirect, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, ShieldAlert, AlertTriangle } from "lucide-react";

// أنواع البوابات
type PortalType = "admin" | "vendor" | "client" | "public";

// خريطة الأدوار المسموح بها لكل بوابة
const PORTAL_ROLES: Record<PortalType, string[]> = {
  admin: ["admin"],
  vendor: ["provider"],
  client: ["user", "provider", "admin"], // العميل يمكنه أن يكون أي دور مسجل
  public: [], // عام للجميع
};

// صفحات تسجيل الدخول لكل بوابة
const LOGIN_PAGES: Record<PortalType, string> = {
  admin: "/admin/login",
  vendor: "/vendor/login",
  client: "/auth/login",
  public: "/auth/login",
};

// الصفحات الرئيسية لكل دور
const ROLE_HOME_PAGES: Record<string, string> = {
  admin: "/admin/dashboard",
  provider: "/vendor",
  user: "/dashboard",
};

interface RouteGuardProps {
  children: ReactNode;
  portal: PortalType;
  requireAuth?: boolean;
}

/**
 * مكون حماية المسارات
 * يتحقق من صلاحية المستخدم للوصول للبوابة المطلوبة
 */
export function RouteGuard({ children, portal, requireAuth = true }: RouteGuardProps) {
  const { user, loading } = useAuth();
  const [location] = useLocation();

  // Logging للتشخيص
  console.log('[RouteGuard]', {
    path: location,
    portal,
    requireAuth,
    authenticated: !!user,
    userRole: user?.role,
    loading
  });

  // حالة التحميل
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-[var(--nasaq-primary)]" />
          <p className="text-slate-600 font-medium">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  // البوابات العامة لا تحتاج تحقق
  if (portal === "public") {
    return <>{children}</>;
  }

  // إذا كانت البوابة تتطلب تسجيل دخول والمستخدم غير مسجل
  if (requireAuth && !user) {
    const loginUrl = `${LOGIN_PAGES[portal]}?next=${encodeURIComponent(location)}`;
    console.log('[RouteGuard] Redirecting to login:', loginUrl);
    return <Redirect to={loginUrl} />;
  }

  // التحقق من الدور
  const allowedRoles = PORTAL_ROLES[portal];
  const userRole = user?.role || "user";

  // إذا كان المستخدم مسجل ولكن دوره غير مسموح في هذه البوابة
  if (user && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    console.log('[RouteGuard] Unauthorized access:', { userRole, attemptedPortal: portal });
    return <UnauthorizedAccess userRole={userRole} attemptedPortal={portal} />;
  }

  return <>{children}</>;
}

/**
 * صفحة الوصول غير المصرح به
 * تظهر عندما يحاول مستخدم الدخول لبوابة ليست له
 */
function UnauthorizedAccess({ 
  userRole, 
  attemptedPortal 
}: { 
  userRole: string; 
  attemptedPortal: PortalType;
}) {
  const homePage = ROLE_HOME_PAGES[userRole] || "/";
  
  const portalNames: Record<PortalType, string> = {
    admin: "لوحة الإدارة",
    vendor: "لوحة المورد (نسق)",
    client: "لوحة العميل",
    public: "الصفحة العامة",
  };

  const roleNames: Record<string, string> = {
    admin: "مسؤول",
    provider: "مورد",
    user: "عميل",
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-4" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
          <ShieldAlert className="w-10 h-10 text-red-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-slate-800 mb-3">
          وصول غير مصرح به
        </h1>
        
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-center gap-2 text-amber-700 mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">تنبيه</span>
          </div>
          <p className="text-sm text-amber-800">
            أنت مسجل كـ <strong>{roleNames[userRole] || userRole}</strong> ولا يمكنك الوصول إلى <strong>{portalNames[attemptedPortal]}</strong>
          </p>
        </div>
        
        <p className="text-slate-600 mb-6">
          كل بوابة مخصصة لنوع معين من المستخدمين. يرجى التوجه للبوابة الصحيحة.
        </p>
        
        <div className="space-y-3">
          <a 
            href={homePage}
            className="block w-full py-3 px-6 bg-gradient-to-l from-violet-600 to-indigo-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
          >
            الذهاب للصفحة الرئيسية
          </a>
          
          <a 
            href="/"
            className="block w-full py-3 px-6 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-all"
          >
            العودة للرئيسية
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * مكون حماية بوابة الأدمن
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="admin">{children}</RouteGuard>;
}

/**
 * مكون حماية بوابة المورد (نسق)
 */
export function VendorGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="vendor">{children}</RouteGuard>;
}

/**
 * مكون حماية بوابة العميل
 */
export function ClientGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="client">{children}</RouteGuard>;
}

/**
 * مكون للصفحات العامة (لا تحتاج تسجيل دخول)
 */
export function PublicGuard({ children }: { children: ReactNode }) {
  return <RouteGuard portal="public" requireAuth={false}>{children}</RouteGuard>;
}

export default RouteGuard;
