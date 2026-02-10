/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Smart 404 Page — صفحة ذكية تستخدم Route Resolver
 *
 * بدلاً من عرض "الصفحة غير موجودة" عشوائياً، تحلل المسار وتعرض:
 * - FEATURE_SOON → صفحة "قريباً" مع تفاصيل الميزة
 * - WRONG_PORTAL → توجيه للبوابة الصحيحة
 * - NO_PERMISSION → رسالة صلاحيات مع تسجيل دخول
 * - REAL_NOT_FOUND → صفحة 404 حقيقية
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Home,
  AlertCircle,
  ArrowRight,
  Clock,
  Construction,
  Shield,
  ArrowLeftRight,
  LogIn,
  Search,
  Settings,
} from "lucide-react";
import { useLocation, Link } from "wouter";
import { resolveRoute, type RouteResolution, type RouteContext } from "../../../shared/errors/routeResolver";
import { getFeatureByRoute, FEATURE_REGISTRY } from "@/shared/feature-registry";
import { useAuth } from "@/_core/hooks/useAuth";

// ═══ Portal Detection ═══
function detectPortal(path: string): { id: string; name: string; homeUrl: string; gradient: string } {
  if (path.startsWith("/vendor") || path.startsWith("/nasaq")) {
    return {
      id: "nasaq",
      name: "نَسق",
      homeUrl: "/nasaq",
      gradient: "linear-gradient(to left, var(--color-accent, var(--color-primary-hover)), var(--color-primary))",
    };
  }
  if (path.startsWith("/admin")) {
    return {
      id: "admin",
      name: "لوحة التحكم",
      homeUrl: "/admin/dashboard",
      gradient: "linear-gradient(135deg, var(--color-text) 0%, #334155 100%)",
    };
  }
  if (path.startsWith("/souq")) {
    return {
      id: "souq",
      name: "سوق",
      homeUrl: "/souq",
      gradient: "linear-gradient(135deg, var(--souq-primary, var(--color-primary-hover)) 0%, var(--souq-primary-light, #A78BFA) 100%)",
    };
  }
  return {
    id: "mahfal",
    name: "محفل",
    homeUrl: "/",
    gradient: "linear-gradient(135deg, var(--mahfal-primary, var(--color-primary-hover)) 0%, var(--mahfal-gradient-end, #5C0018) 100%)",
  };
}

// ═══ Feature lookup adapter ═══
function featureLookup(path: string) {
  const feature = getFeatureByRoute(path);
  if (!feature) return undefined;
  return {
    key: feature.key,
    route: feature.route,
    portal: feature.portal as string,
    status: feature.status,
    label: feature.label,
    requiresAuth: feature.requiresAuth ?? false,
    requiresRole: feature.requiresRole as string | undefined,
    featureFlag: undefined as string | undefined,
    featureFlagEnabled: true,
    setupDependencies: [] as string[],
  };
}

// ═══ Decision Icon Map ═══
const DECISION_ICONS: Record<string, typeof Clock> = {
  FEATURE_SOON: Clock,
  FEATURE_DISABLED: Construction,
  WRONG_PORTAL: ArrowLeftRight,
  NO_PERMISSION: Shield,
  LOGIN_REQUIRED: LogIn,
  SETUP_REQUIRED: Settings,
  REAL_NOT_FOUND: AlertCircle,
  MAINTENANCE: Construction,
  OK: Home,
};

// ═══ Main Component ═══
export default function NotFound() {
  const [location, setLocation] = useLocation();
  const portal = detectPortal(location);
  const { user } = useAuth();

  // Build route context
  const routeContext: RouteContext = {
    path: location,
    isAuthenticated: !!user,
    userRole: user?.role || undefined,
    currentPortal: portal.id,
  };

  // Smart route resolution
  const resolution: RouteResolution = resolveRoute(routeContext, featureLookup);
  const DecisionIcon = DECISION_ICONS[resolution.decision] || AlertCircle;

  // Is it a real 404 or something smarter?
  const isReal404 = resolution.decision === "REAL_NOT_FOUND";
  const isFeatureRelated = ["FEATURE_SOON", "FEATURE_DISABLED", "SETUP_REQUIRED"].includes(resolution.decision);

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-4"
      dir="rtl"
      style={{ background: "var(--background)" }}
    >
      {/* Brand Logo */}
      <Link href={portal.homeUrl}>
        <div className="mb-8">
          <span
            className="text-3xl font-bold tracking-tight bg-clip-text text-transparent"
            style={{ backgroundImage: portal.gradient }}
          >
            {portal.name}
          </span>
        </div>
      </Link>

      {/* Icon */}
      <div
        className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-lg"
        style={{ background: isReal404 ? "var(--muted)" : portal.gradient }}
      >
        <DecisionIcon className={`w-10 h-10 ${isReal404 ? "text-muted-foreground" : "text-white"}`} />
      </div>

      {/* 404 number for real not found */}
      {isReal404 && (
        <h1
          className="text-6xl font-bold mb-2 bg-clip-text text-transparent"
          style={{ backgroundImage: portal.gradient }}
        >
          ٤٠٤
        </h1>
      )}

      {/* Status Badge for feature-related decisions */}
      {isFeatureRelated && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full mb-4 text-sm font-medium bg-accent text-accent-foreground">
          <DecisionIcon className="w-3.5 h-3.5" />
          {resolution.decision === "FEATURE_SOON" ? "قريباً" : resolution.decision === "FEATURE_DISABLED" ? "موقوف" : "يحتاج إعداد"}
        </div>
      )}

      {/* Title */}
      <h2 className="text-xl font-semibold text-foreground mb-4">
        {resolution.title}
      </h2>

      {/* Description */}
      <p className="text-muted-foreground text-center mb-6 max-w-md mx-auto leading-relaxed text-sm">
        {resolution.description}
      </p>

      {/* Suggested Action */}
      {resolution.suggestedAction && (
        <Card className="border-border/50 mb-6 max-w-sm mx-auto">
          <CardContent className="p-4 text-right">
            <p className="text-xs font-medium text-muted-foreground mb-2">الإجراء المقترح:</p>
            <p className="text-sm text-foreground flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              {resolution.suggestedAction}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={() => setLocation(resolution.redirectTo || portal.homeUrl)}
          className="text-white px-8 py-3 rounded-full transition-all duration-200 shadow-lg flex items-center gap-2"
          style={{
            background: portal.gradient,
            boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
          }}
        >
          <Home className="w-5 h-5" />
          {resolution.redirectTo && !isReal404 ? "الانتقال" : "الرئيسية"}
        </Button>

        <Button
          onClick={() => window.history.back()}
          variant="outline"
          className="px-8 py-3 rounded-full transition-all duration-200 flex items-center gap-2"
        >
          <ArrowRight className="w-5 h-5" />
          رجوع
        </Button>
      </div>

      {/* Helpful Links */}
      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground mb-3">روابط مفيدة</p>
        <div className="flex gap-4 text-sm">
          <Link href="/" className="text-primary hover:underline">الرئيسية</Link>
          <Link href="/souq" className="text-primary hover:underline">السوق</Link>
          <Link href="/nasaq" className="text-primary hover:underline">نسق</Link>
          <Link href="/mahfal/events" className="text-primary hover:underline">مناسباتي</Link>
        </div>
      </div>

      {/* Debug info (dev only) */}
      {import.meta.env.DEV && (
        <div className="mt-8 p-3 bg-muted/50 rounded-lg text-xs text-muted-foreground max-w-md w-full font-mono">
          <p>Path: {location}</p>
          <p>Decision: {resolution.decision}</p>
          <p>ErrorCode: {resolution.errorCode}</p>
          {resolution.featureKey && <p>Feature: {resolution.featureKey}</p>}
          {resolution.redirectTo && <p>Redirect: {resolution.redirectTo}</p>}
        </div>
      )}
    </div>
  );
}
