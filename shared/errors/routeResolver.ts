/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Smart Route Decision Engine — محرك قرارات التنقل الذكي
 * 
 * يمنع 404 عشوائي بتحليل كل route قبل عرضه.
 * يقرر: هل الصفحة موجودة؟ قيد التطوير؟ تحتاج صلاحية؟ تحتاج إعداد؟
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ============================================================================
// Types
// ============================================================================

export type RouteDecision =
  | "OK"                    // الصفحة جاهزة ويمكن عرضها
  | "REAL_NOT_FOUND"        // الصفحة غير موجودة فعلاً
  | "FEATURE_SOON"          // الميزة قيد التطوير (draft/stub)
  | "FEATURE_DISABLED"      // الميزة معطلة بـ feature flag
  | "NO_PERMISSION"         // المستخدم لا يملك الصلاحية
  | "SETUP_REQUIRED"        // يحتاج إعداد أولاً
  | "LOGIN_REQUIRED"        // يحتاج تسجيل دخول
  | "WRONG_PORTAL"          // المستخدم في بوابة خاطئة
  | "MAINTENANCE";          // النظام تحت الصيانة

export interface RouteResolution {
  decision: RouteDecision;
  errorCode: string;
  title: string;
  description: string;
  suggestedAction: string;
  redirectTo?: string;
  featureKey?: string;
  requiredRole?: string;
  requiredSetup?: string[];
}

export interface RouteContext {
  path: string;
  isAuthenticated: boolean;
  userRole?: string;
  currentPortal?: string;
}

// ============================================================================
// Feature Status Type (imported concept from feature-registry)
// ============================================================================

export type FeatureStatus = "ready" | "draft" | "stub";

export interface FeatureInfo {
  key: string;
  route: string;
  status: FeatureStatus;
  label: string;
  requiresAuth: boolean;
  requiresRole?: string;
  portal: string;
  setupDependencies?: string[];
  featureFlag?: string;
  featureFlagEnabled?: boolean;
}

// ============================================================================
// Route Resolver
// ============================================================================

/**
 * Resolve a route and determine what to show the user.
 * This is the central decision engine that prevents random 404s.
 */
export function resolveRoute(
  context: RouteContext,
  featureLookup: (path: string) => FeatureInfo | undefined,
  completedSetups?: Set<string>
): RouteResolution {
  const { path, isAuthenticated, userRole, currentPortal } = context;

  // Step 1: Look up the feature
  const feature = featureLookup(path);

  // Step 2: If no feature found, it's a real 404
  if (!feature) {
    return {
      decision: "REAL_NOT_FOUND",
      errorCode: "SYS-NAV-404-001",
      title: "صفحة غير موجودة",
      description: "المسار المطلوب غير مسجل في النظام",
      suggestedAction: "عُد للصفحة الرئيسية",
      redirectTo: "/",
    };
  }

  // Step 3: Check portal match
  if (currentPortal && feature.portal !== currentPortal && feature.portal !== "shared") {
    const portalRedirects: Record<string, string> = {
      nasaq: "/nasaq/dashboard",
      souq: "/souq",
      mahfal: "/mahfal",
      admin: "/admin/dashboard",
    };
    return {
      decision: "WRONG_PORTAL",
      errorCode: "SYS-AUTH-403-002",
      title: "بوابة خاطئة",
      description: `هذه الصفحة تابعة لبوابة ${feature.portal}`,
      suggestedAction: `انتقل لبوابة ${feature.portal}`,
      redirectTo: portalRedirects[feature.portal] || "/",
      featureKey: feature.key,
    };
  }

  // Step 4: Check feature flag
  if (feature.featureFlag && feature.featureFlagEnabled === false) {
    return {
      decision: "FEATURE_DISABLED",
      errorCode: "SYS-FEAT-503-003",
      title: "الميزة موقوفة",
      description: "تم إيقاف هذه الميزة مؤقتاً",
      suggestedAction: "تواصل مع الأدمن لتفعيل الميزة",
      featureKey: feature.key,
    };
  }

  // Step 5: Check feature status (draft/stub)
  if (feature.status === "stub") {
    return {
      decision: "FEATURE_SOON",
      errorCode: "SYS-FEAT-503-002",
      title: "قريباً",
      description: `${feature.label} — سيتم إطلاقها في تحديث قادم`,
      suggestedAction: "ترقب التحديثات القادمة",
      featureKey: feature.key,
    };
  }

  if (feature.status === "draft") {
    return {
      decision: "FEATURE_SOON",
      errorCode: "SYS-FEAT-503-001",
      title: "تحت الإعداد",
      description: `${feature.label} — قيد التطوير حالياً`,
      suggestedAction: "سيتم الإعلان عن الإطلاق قريباً",
      featureKey: feature.key,
    };
  }

  // Step 6: Check authentication
  if (feature.requiresAuth && !isAuthenticated) {
    return {
      decision: "LOGIN_REQUIRED",
      errorCode: "SYS-NAV-302-002",
      title: "يجب تسجيل الدخول",
      description: "هذه الصفحة تتطلب تسجيل الدخول",
      suggestedAction: "سجّل دخولك للمتابعة",
      redirectTo: "/login",
      featureKey: feature.key,
    };
  }

  // Step 7: Check role
  if (feature.requiresRole && userRole !== feature.requiresRole && userRole !== "admin") {
    return {
      decision: "NO_PERMISSION",
      errorCode: "SYS-RBAC-403-001",
      title: "صلاحية غير كافية",
      description: `هذه الصفحة تتطلب دور: ${feature.requiresRole}`,
      suggestedAction: "تواصل مع الأدمن لمنحك الصلاحية المطلوبة",
      featureKey: feature.key,
      requiredRole: feature.requiresRole,
    };
  }

  // Step 8: Check setup dependencies
  if (feature.setupDependencies && feature.setupDependencies.length > 0 && completedSetups) {
    const missingSetups = feature.setupDependencies.filter((s) => !completedSetups.has(s));
    if (missingSetups.length > 0) {
      return {
        decision: "SETUP_REQUIRED",
        errorCode: "SYS-FEAT-428-001",
        title: "إعداد مطلوب",
        description: `يجب إكمال: ${missingSetups.join("، ")}`,
        suggestedAction: "أكمل الإعدادات المطلوبة أولاً",
        featureKey: feature.key,
        requiredSetup: missingSetups,
      };
    }
  }

  // Step 9: All checks passed — OK
  return {
    decision: "OK",
    errorCode: "",
    title: feature.label,
    description: "",
    suggestedAction: "",
    featureKey: feature.key,
  };
}

// ============================================================================
// Decision Helpers
// ============================================================================

/** Check if the decision allows rendering the page */
export function isAccessible(resolution: RouteResolution): boolean {
  return resolution.decision === "OK";
}

/** Check if the decision should show ComingSoon page */
export function isComingSoon(resolution: RouteResolution): boolean {
  return resolution.decision === "FEATURE_SOON" || resolution.decision === "FEATURE_DISABLED";
}

/** Check if the decision requires redirect */
export function requiresRedirect(resolution: RouteResolution): boolean {
  return (
    resolution.decision === "LOGIN_REQUIRED" ||
    resolution.decision === "WRONG_PORTAL"
  );
}

/** Get the appropriate error page component type */
export function getErrorPageType(
  resolution: RouteResolution
): "coming-soon" | "not-found" | "no-permission" | "setup-required" | "redirect" | "ok" {
  switch (resolution.decision) {
    case "OK":
      return "ok";
    case "FEATURE_SOON":
    case "FEATURE_DISABLED":
    case "MAINTENANCE":
      return "coming-soon";
    case "REAL_NOT_FOUND":
      return "not-found";
    case "NO_PERMISSION":
      return "no-permission";
    case "SETUP_REQUIRED":
      return "setup-required";
    case "LOGIN_REQUIRED":
    case "WRONG_PORTAL":
      return "redirect";
  }
}
