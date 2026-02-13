import { detectPortal, getPortalConfig, type PortalId } from "@shared/portal-config";
export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// توجيه المستخدم إلى صفحة تسجيل الدخول حسب البوابة (مع اكتشاف المسار الحالي)
export const getLoginUrl = (portal?: PortalId, currentPath?: string) => {
  const resolvedPortal: PortalId =
    portal ??
    detectPortal(
      currentPath ??
      (typeof window !== "undefined" ? window.location.pathname : "/")
    );

  return getPortalConfig(resolvedPortal).loginRoute;
};

// توجيه المستخدم إلى صفحة التسجيل المخصصة
export const getRegisterUrl = () => {
  return '/register';
};
