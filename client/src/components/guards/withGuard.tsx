/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Higher Order Components لحماية المسارات
 * Route Guard HOCs - Wrap components with portal protection
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ComponentType } from "react";
import { AdminGuard, VendorGuard, ClientGuard } from "./RouteGuard";
// NasaqEnterpriseLayout removed — AutoAppShell handles layout via getShellType("nasaq-enterprise")

/**
 * HOC لحماية صفحات الأدمن
 */
export function withAdminGuard<P extends object>(Component: ComponentType<P>) {
  return function AdminGuardedComponent(props: P) {
    return (
      <AdminGuard>
        <Component {...props} />
      </AdminGuard>
    );
  };
}

/**
 * HOC لحماية صفحات المورد (نسق)
 * NasaqEnterpriseLayout يُطبَّق تلقائياً من AutoAppShell عبر getShellType()
 * لذلك لا نلفه هنا لتجنب التكرار
 */
export function withVendorGuard<P extends object>(Component: ComponentType<P>) {
  return function VendorGuardedComponent(props: P) {
    return (
      <VendorGuard>
        <Component {...props} />
      </VendorGuard>
    );
  };
}

/**
 * HOC لحماية صفحات العميل
 */
export function withClientGuard<P extends object>(Component: ComponentType<P>) {
  return function ClientGuardedComponent(props: P) {
    return (
      <ClientGuard>
        <Component {...props} />
      </ClientGuard>
    );
  };
}

export { AdminGuard, VendorGuard, ClientGuard };
