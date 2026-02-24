import { ReactNode, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { PortalHeader } from "./PortalHeader";
import { PortalFooter } from "./PortalFooter";
import { NasaqLoadingScreen } from "./NasaqLoadingScreen";
import { SouqLoadingScreen } from "./SouqLoadingScreen";
import { MahfalLoadingScreen } from "./MahfalLoadingScreen";
import { useAuth } from "@/_core/hooks/useAuth";
import NasaqEnterpriseLayout from "@/layouts/NasaqEnterpriseLayout";
import { applyTheme, resolvePortalId } from "@/themes";
import { detectPortalFromHostname } from "@/lib/portalDetection";

export type ShellType = "mahfal" | "souq" | "nasaq" | "nasaq-enterprise" | "none";

export function getShellType(path: string): ShellType {
  if (path === "/") return "none";
  if (path.startsWith("/auth/")) return "none";
  if (path.startsWith("/admin")) return "none";
  if (path.startsWith("/b/") || path.startsWith("/e/")) return "none";
  if (path === "/portal") return "none";
  if (path === "/404") return "none";
  if (path.startsWith("/login") || path.startsWith("/register")) return "none";
  if (path.startsWith("/invoice/")) return "none";
  if (path.startsWith("/mahfal/auth/")) return "none";
  if (path.startsWith("/nasaq/auth/")) return "none";
  if (path.startsWith("/souq/auth/")) return "none";
  if (path === "/nasaq/services/new" || path === "/vendor/add/service") return "none";
  if (path.startsWith("/nasaq/dashboard") || path.startsWith("/nasaq/services") || path.startsWith("/nasaq/bookings") || path.startsWith("/nasaq/calendar") || path.startsWith("/nasaq/legal") || path.startsWith("/nasaq/inquiries") || path.startsWith("/nasaq/finance") || path.startsWith("/nasaq/settings") || path.startsWith("/nasaq/whatsapp") || path.startsWith("/nasaq/employees") || path.startsWith("/nasaq/reports") || path.startsWith("/vendor/")) return "nasaq-enterprise";
  if (path.startsWith("/mahfal")) return "mahfal";
  if (path.startsWith("/souq") || path.startsWith("/marketplace")) return "souq";
  if (path.startsWith("/nasaq")) return "nasaq";
  if (["/about", "/terms", "/privacy", "/faq", "/features"].some(p => path.startsWith(p))) return "mahfal";
  if (["/client", "/booking", "/customer", "/loyalty", "/referrals", "/notifications", "/settings", "/subscriptions", "/subscription-status"].some(p => path.startsWith(p))) return "mahfal";
  if (path === "/marketplace-info") return "souq";
  if (path === "/planning-info") return "mahfal";
  if (path === "/vendors-info" || path === "/facility") return "nasaq";
  if (path === "/home") return "mahfal";
  return "mahfal";
}

interface AutoAppShellProps {
  children: ReactNode;
}

export default function AutoAppShell({ children }: AutoAppShellProps) {
  const [location] = useLocation();
  const { loading, user } = useAuth();
  const shellType = useMemo(() => getShellType(location), [location]);
  const currentPortal = detectPortalFromHostname();

  useEffect(() => {
    const portalId = resolvePortalId();
    applyTheme(portalId);
    if ((location.startsWith('/souq') || location.startsWith('/marketplace')) && portalId !== 'souq') {
      console.error(`[Theme Guard] Portal mismatch detected! Path: ${location}, Expected: souq, Actual: ${portalId}`);
    }
  }, [location]);

  if (loading && shellType !== "none") {
    if (shellType === "nasaq") return <NasaqLoadingScreen />;
    if (shellType === "souq") return <SouqLoadingScreen />;
    if (shellType === "mahfal") return <MahfalLoadingScreen />;
  }

  if (user && !location.startsWith("/login") && !location.startsWith("/register")) {
    const portalRoleMap: Record<string, string[]> = {
      mahfal: ['user'],
      nasaq: ['vendor'],
      souq: ['user', 'vendor'],
      admin: ['admin'],
    };
    const allowedRoles = portalRoleMap[currentPortal] || ['user'];
    if (!allowedRoles.includes(user.role)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">لا يمكنك الدخول</h1>
            <p className="text-gray-600 mb-8">حسابك من نوع "{user.role}"</p>
            <button onClick={() => window.location.href = "/"} className="px-6 py-2 bg-blue-600 text-white rounded-lg">العودة</button>
          </div>
        </div>
      );
    }
  }

  if (shellType === "none") {
    return <>{children}</>;
  }

  if (shellType === "nasaq-enterprise") {
    return <NasaqEnterpriseLayout>{children}</NasaqEnterpriseLayout>;
  }

  return (
    <div className={`min-h-screen flex flex-col bg-white theme-${shellType}`} data-portal={shellType}>
      <PortalHeader portal={shellType} />
      <main className="flex-1">{children}</main>
      <PortalFooter portal={shellType} />
    </div>
  );
}
