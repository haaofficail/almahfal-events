/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Higher Order Components لحماية المسارات
 * Route Guard HOCs - Wrap components with portal protection
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ComponentType } from "react";
import { AdminGuard, VendorGuard, ClientGuard } from "./RouteGuard";
import NasaqEnterpriseLayout from "@/layouts/NasaqEnterpriseLayout";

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
 * يطبق NasaqEnterpriseLayout تلقائياً على جميع صفحات المورد
 */
export function withVendorGuard<P extends object>(Component: ComponentType<P>) {
  return function VendorGuardedComponent(props: P) {
    return (
      <VendorGuard>
        <NasaqEnterpriseLayout>
          <Component {...props} />
        </NasaqEnterpriseLayout>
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
