/**
 * AutoAppShell — نظام ذكي لتطبيق Header/Footer تلقائياً حسب المسار
 * 
 * القواعد:
 * - "/" → لا shell (الصفحة الرئيسية لها header/footer خاص)
 * - "/mahfal/*" → MahfalShell
 * - "/souq/*" → SouqShell
 * - "/nasaq/dashboard/*" أو "/vendor/*" → لا shell (NasaqEnterpriseLayout يتولى)
 * - "/nasaq/*" → NasaqShell
 * - "/auth/*" → لا shell
 * - "/admin/*" → لا shell
 * - "/b/*" أو "/e/*" → لا shell (صفحات عامة)
 */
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

export type ShellType = "mahfal" | "souq" | "nasaq" | "nasaq-enterprise" | "none";

export function getShellType(path: string): ShellType {
  // صفحات بدون shell
  if (path === "/") return "none";
  if (path.startsWith("/auth/")) return "none";
  if (path.startsWith("/admin")) return "none";
  if (path.startsWith("/b/") || path.startsWith("/e/")) return "none";
  if (path === "/portal") return "none";
  if (path === "/404") return "none";
  if (path.startsWith("/login") || path.startsWith("/register")) return "none";
  if (path.startsWith("/invoice/")) return "none";
  // صفحات المصادقة للأنظمة الأربعة (بدون header/footer)
  if (path.startsWith("/mahfal/auth/")) return "none";
  if (path.startsWith("/nasaq/auth/")) return "none";
  if (path.startsWith("/souq/auth/")) return "none";
  if (path.startsWith("/vendor/auth/")) return "none";
  if (path === "/vendor/login" || path === "/vendor/forgot-password" || path === "/vendor/reset-password" || path === "/vendor/join") return "none";

  // صفحات نسق بدون sidebar (wizard فقط)
  if (path === "/nasaq/services/new" || path === "/vendor/add/service") return "none";

  // نسق Enterprise (sidebar layout) — تطبيق NasaqEnterpriseLayout
  if (path.startsWith("/nasaq/dashboard") || path.startsWith("/nasaq/services") || path.startsWith("/nasaq/bookings") || path.startsWith("/nasaq/calendar") || path.startsWith("/nasaq/legal") || path.startsWith("/nasaq/inquiries") || path.startsWith("/nasaq/finance") || path.startsWith("/nasaq/settings") || path.startsWith("/nasaq/whatsapp") || path.startsWith("/nasaq/employees") || path.startsWith("/nasaq/reports") || path.startsWith("/vendor/")) return "nasaq-enterprise";

  // بوابات محددة
  if (path.startsWith("/mahfal")) return "mahfal";
  if (path.startsWith("/souq") || path.startsWith("/marketplace")) return "souq";
  if (path.startsWith("/nasaq")) return "nasaq";

  // صفحات عامة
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
  const { loading } = useAuth();
  const shellType = useMemo(() => getShellType(location), [location]);

  // تطبيق Theme Engine تلقائياً عند تغيير المسار
  useEffect(() => {
    const portalId = resolvePortalId();
    applyTheme(portalId);

    // Runtime Guard: كشف أي كسر في تطبيق ثيم السوق
    if ((location.startsWith('/souq') || location.startsWith('/marketplace')) && portalId !== 'souq') {
      console.error(
        `⚠️ [Theme Guard] Portal mismatch detected!\n` +
        `Path: ${location}\n` +
        `Expected: souq\n` +
        `Actual: ${portalId}\n` +
        `This is a critical theme enforcement violation.`
      );
    }
  }, [location]);

  // عرض Loading Screen أثناء تحميل المصادقة
  if (loading && shellType !== "none") {
    if (shellType === "nasaq") return <NasaqLoadingScreen />;
    if (shellType === "souq") return <SouqLoadingScreen />;
    if (shellType === "mahfal") return <MahfalLoadingScreen />;
  }

  if (shellType === "none") {
    return <>{children}</>;
  }

  if (shellType === "nasaq-enterprise") {
    return <NasaqEnterpriseLayout>{children}</NasaqEnterpriseLayout>;
  }

  return (
    <div 
      className={`min-h-screen flex flex-col bg-white theme-${shellType}`}
      data-portal={shellType}
    >
      <PortalHeader portal={shellType} />
      <main className="flex-1">{children}</main>
      <PortalFooter portal={shellType} />
    </div>
  );
}
