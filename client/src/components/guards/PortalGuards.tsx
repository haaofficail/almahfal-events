/**
 * Portal Guards - حماية البوابات من الدخول غير المصرح
 * 
 * يتحقق من أن المستخدم له الصلاحيات للدخول إلى البوابة الحالية
 */

import { ReactNode } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { detectPortalFromHostname, PortalId } from '@/lib/portalDetection';

interface PortalGuardProps {
  children: ReactNode;
  allowedRoles: ('user' | 'vendor' | 'admin')[];
}

/**
 * Guard عام للبوابات
 */
export function PortalGuard({ children, allowedRoles }: PortalGuardProps) {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const currentPortal = detectPortalFromHostname();

  if (loading) {
    return null; // سيتم عرض loading screen من AutoAppShell
  }

  // إذا لم يكن المستخدم مسجل دخول
  if (!user) {
    // إعادة التوجيه إلى صفحة الدخول
    setLocation(`/login?redirect=${window.location.pathname}`);
    return null;
  }

  // التحقق من الصلاحيات
  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            ❌ لا يمكنك الدخول إلى هذه البوابة
          </h1>
          <p className="text-gray-600 mb-8">
            حسابك من نوع "{user.role}" ولا يمكنك الدخول إلى بوابة "{currentPortal}"
          </p>
          <button
            onClick={() => setLocation('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            العودة إلى الصفحة الرئيسية
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Guard لبوابة محفل (عملاء فقط)
 */
export function MahfalPortalGuard({ children }: { children: ReactNode }) {
  return (
    <PortalGuard allowedRoles={['user']}>
      {children}
    </PortalGuard>
  );
}

/**
 * Guard لبوابة نسق (موردون فقط)
 */
export function NasaqPortalGuard({ children }: { children: ReactNode }) {
  return (
    <PortalGuard allowedRoles={['vendor']}>
      {children}
    </PortalGuard>
  );
}

/**
 * Guard لبوابة السوق (عملاء وموردون)
 */
export function SouqPortalGuard({ children }: { children: ReactNode }) {
  return (
    <PortalGuard allowedRoles={['user', 'vendor']}>
      {children}
    </PortalGuard>
  );
}

/**
 * Guard لبوابة الأدمن (أدمن فقط)
 */
export function AdminPortalGuard({ children }: { children: ReactNode }) {
  return (
    <PortalGuard allowedRoles={['admin']}>
      {children}
    </PortalGuard>
  );
}

/**
 * Hook للتحقق من صلاحيات البوابة الحالية
 */
export function usePortalAccess(allowedRoles: ('user' | 'vendor' | 'admin')[]): boolean {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return false;
  }

  return allowedRoles.includes(user.role);
}

/**
 * Hook للتحقق من أن المستخدم في البوابة الصحيحة
 */
export function usePortalValidation() {
  const { user, loading } = useAuth();
  const currentPortal = detectPortalFromHostname();

  const portalRoleMap: Record<PortalId, ('user' | 'vendor' | 'admin')[]> = {
    mahfal: ['user'],
    nasaq: ['vendor'],
    souq: ['user', 'vendor'],
    admin: ['admin'],
  };

  const isValid = !loading && user && portalRoleMap[currentPortal].includes(user.role);

  return {
    isValid,
    currentPortal,
    userRole: user?.role,
    allowedRoles: portalRoleMap[currentPortal],
  };
}
