/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Diagnostics Engine — محرك التشخيص المركزي
 *
 * يربط بين Feature Registry + Error Catalog + Route Resolver
 * يقدم تشخيص ذاتي شامل لكل عنصر في النظام.
 *
 * الوظائف:
 * 1. diagnoseFeature — تشخيص feature واحد
 * 2. diagnosePortal — تشخيص بوابة كاملة
 * 3. diagnoseSystem — تشخيص النظام بالكامل
 * 4. generateReadinessReport — تقرير جاهزية مؤسسي
 * 5. generateBacklog — قائمة مهام مولّدة تلقائياً
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ============================================================================
// Types
// ============================================================================

export type DiagnosticSeverity = "critical" | "warning" | "info" | "ok";

export type IssueCategory =
  | "missing_page"
  | "missing_api"
  | "missing_test"
  | "missing_permission"
  | "missing_setting"
  | "incomplete_feature"
  | "orphaned_route"
  | "orphaned_component"
  | "theme_violation"
  | "accessibility"
  | "performance"
  | "security";

export interface DiagnosticIssue {
  id: string;
  featureKey: string;
  category: IssueCategory;
  severity: DiagnosticSeverity;
  title: string;
  description: string;
  reason: string;
  suggestedAction: string;
  relatedErrorCode?: string;
  autoFixable: boolean;
  estimatedEffort: "trivial" | "small" | "medium" | "large" | "epic";
}

export interface FeatureDiagnostic {
  featureKey: string;
  featureLabel: string;
  portal: string;
  status: string;
  overallHealth: DiagnosticSeverity;
  readinessScore: number; // 0-100
  issues: DiagnosticIssue[];
  children: FeatureDiagnostic[];
  metadata: {
    hasPage: boolean;
    hasApi: boolean;
    hasTest: boolean;
    hasPermission: boolean;
    hasSubpages: boolean;
    pageType: string;
    route: string;
  };
}

export interface PortalDiagnostic {
  portalId: string;
  portalLabel: string;
  overallHealth: DiagnosticSeverity;
  readinessScore: number;
  totalFeatures: number;
  readyFeatures: number;
  draftFeatures: number;
  stubFeatures: number;
  criticalIssues: number;
  warningIssues: number;
  features: FeatureDiagnostic[];
}

export interface SystemDiagnostic {
  timestamp: number;
  overallHealth: DiagnosticSeverity;
  readinessScore: number;
  portals: PortalDiagnostic[];
  summary: {
    totalFeatures: number;
    readyFeatures: number;
    draftFeatures: number;
    stubFeatures: number;
    totalIssues: number;
    criticalIssues: number;
    warningIssues: number;
    totalDbTables: number;
    totalApiRouters: number;
    totalTests: number;
    totalPages: number;
    totalComponents: number;
  };
  backlog: BacklogItem[];
}

export interface BacklogItem {
  id: string;
  priority: "P0" | "P1" | "P2" | "P3";
  title: string;
  description: string;
  featureKey: string;
  portal: string;
  category: IssueCategory;
  estimatedEffort: string;
  status: "open" | "in_progress" | "done";
}

export interface ReadinessReport {
  generatedAt: number;
  overallReadiness: number;
  launchReady: boolean;
  portals: {
    id: string;
    label: string;
    readiness: number;
    launchReady: boolean;
    blockers: string[];
    warnings: string[];
  }[];
  visibleFeatures: string[];
  hiddenFeatures: string[];
  incompleteFeatures: string[];
  launchBlockers: string[];
}

// ============================================================================
// Portal Labels
// ============================================================================

const PORTAL_LABELS: Record<string, string> = {
  nasaq: "نسق",
  souq: "سوق",
  mahfal: "محفل",
  admin: "لوحة التحكم",
  shared: "مشترك",
};

// ============================================================================
// Diagnose a Single Feature
// ============================================================================

export function diagnoseFeature(
  featureKey: string,
  status: string,
  portal: string,
  label: string,
  route: string,
  pageType: string,
  hasSubpages: boolean,
  permissions: string[],
  parentKey?: string,
): FeatureDiagnostic {
  const issues: DiagnosticIssue[] = [];
  let readinessScore = 100;

  // Check status-based issues
  if (status === "stub") {
    issues.push({
      id: `${featureKey}-stub`,
      featureKey,
      category: "incomplete_feature",
      severity: "warning",
      title: `${label} — مخطط لكن غير مبني`,
      description: `الميزة "${label}" مسجلة كـ stub ولم يبدأ تطويرها بعد`,
      reason: "الميزة في مرحلة التخطيط فقط ولم يتم إنشاء صفحة أو API لها",
      suggestedAction: "ابدأ بإنشاء الصفحة والـ API ثم غيّر الحالة إلى draft",
      relatedErrorCode: "SYS-FEAT-503-002",
      autoFixable: false,
      estimatedEffort: "large",
    });
    readinessScore = 10;
  } else if (status === "draft") {
    issues.push({
      id: `${featureKey}-draft`,
      featureKey,
      category: "incomplete_feature",
      severity: "info",
      title: `${label} — قيد التطوير`,
      description: `الميزة "${label}" بدأ تطويرها لكنها غير مكتملة`,
      reason: "الميزة تحتاج إكمال الواجهة أو الـ API أو الاختبارات",
      suggestedAction: "أكمل الصفحة والـ API والاختبارات ثم غيّر الحالة إلى ready",
      relatedErrorCode: "SYS-FEAT-503-001",
      autoFixable: false,
      estimatedEffort: "medium",
    });
    readinessScore = 50;
  }

  // Check permissions
  if (permissions.length === 0 && status === "ready" && !["auth", "landing"].includes(pageType)) {
    issues.push({
      id: `${featureKey}-no-perms`,
      featureKey,
      category: "missing_permission",
      severity: "info",
      title: `${label} — بدون صلاحيات محددة`,
      description: `الميزة "${label}" لا تحتوي على صلاحيات RBAC محددة`,
      reason: "لم يتم تعريف permissions لهذه الميزة في الـ registry",
      suggestedAction: "أضف permissions مناسبة في feature-registry.ts",
      autoFixable: false,
      estimatedEffort: "small",
    });
    readinessScore = Math.max(readinessScore - 5, 0);
  }

  // Determine overall health
  let overallHealth: DiagnosticSeverity = "ok";
  if (issues.some((i) => i.severity === "critical")) overallHealth = "critical";
  else if (issues.some((i) => i.severity === "warning")) overallHealth = "warning";
  else if (issues.some((i) => i.severity === "info")) overallHealth = "info";

  return {
    featureKey,
    featureLabel: label,
    portal,
    status,
    overallHealth,
    readinessScore,
    issues,
    children: [],
    metadata: {
      hasPage: status !== "stub",
      hasApi: status === "ready",
      hasTest: false, // Will be enriched externally
      hasPermission: permissions.length > 0,
      hasSubpages: hasSubpages,
      pageType,
      route,
    },
  };
}

// ============================================================================
// Diagnose a Portal
// ============================================================================

export function diagnosePortal(
  portalId: string,
  features: FeatureDiagnostic[]
): PortalDiagnostic {
  const totalFeatures = features.length;
  const readyFeatures = features.filter((f) => f.status === "ready").length;
  const draftFeatures = features.filter((f) => f.status === "draft").length;
  const stubFeatures = features.filter((f) => f.status === "stub").length;

  const allIssues = features.flatMap((f) => f.issues);
  const criticalIssues = allIssues.filter((i) => i.severity === "critical").length;
  const warningIssues = allIssues.filter((i) => i.severity === "warning").length;

  const readinessScore = totalFeatures > 0
    ? Math.round(features.reduce((sum, f) => sum + f.readinessScore, 0) / totalFeatures)
    : 0;

  let overallHealth: DiagnosticSeverity = "ok";
  if (criticalIssues > 0) overallHealth = "critical";
  else if (warningIssues > 0) overallHealth = "warning";
  else if (draftFeatures > 0) overallHealth = "info";

  return {
    portalId,
    portalLabel: PORTAL_LABELS[portalId] || portalId,
    overallHealth,
    readinessScore,
    totalFeatures,
    readyFeatures,
    draftFeatures,
    stubFeatures,
    criticalIssues,
    warningIssues,
    features,
  };
}

// ============================================================================
// Generate Readiness Report
// ============================================================================

export function generateReadinessReport(
  portals: PortalDiagnostic[]
): ReadinessReport {
  const allFeatures = portals.flatMap((p) => p.features);
  const totalReadiness = portals.length > 0
    ? Math.round(portals.reduce((sum, p) => sum + p.readinessScore, 0) / portals.length)
    : 0;

  const visibleFeatures: string[] = [];
  const hiddenFeatures: string[] = [];
  const incompleteFeatures: string[] = [];
  const launchBlockers: string[] = [];

  for (const f of allFeatures) {
    if (f.status === "ready") {
      visibleFeatures.push(`${f.featureLabel} (${f.portal})`);
    } else if (f.status === "stub") {
      hiddenFeatures.push(`${f.featureLabel} (${f.portal})`);
    } else {
      incompleteFeatures.push(`${f.featureLabel} (${f.portal})`);
    }

    for (const issue of f.issues) {
      if (issue.severity === "critical") {
        launchBlockers.push(`[${f.featureLabel}] ${issue.title}`);
      }
    }
  }

  const portalReports = portals.map((p) => ({
    id: p.portalId,
    label: p.portalLabel,
    readiness: p.readinessScore,
    launchReady: p.criticalIssues === 0 && p.readinessScore >= 70,
    blockers: p.features
      .flatMap((f) => f.issues)
      .filter((i) => i.severity === "critical")
      .map((i) => i.title),
    warnings: p.features
      .flatMap((f) => f.issues)
      .filter((i) => i.severity === "warning")
      .map((i) => i.title),
  }));

  return {
    generatedAt: Date.now(),
    overallReadiness: totalReadiness,
    launchReady: launchBlockers.length === 0 && totalReadiness >= 70,
    portals: portalReports,
    visibleFeatures,
    hiddenFeatures,
    incompleteFeatures,
    launchBlockers,
  };
}

// ============================================================================
// Generate Backlog from Diagnostics
// ============================================================================

export function generateBacklog(
  portals: PortalDiagnostic[]
): BacklogItem[] {
  const backlog: BacklogItem[] = [];
  let counter = 1;

  for (const portal of portals) {
    for (const feature of portal.features) {
      for (const issue of feature.issues) {
        const priority = severityToPriority(issue.severity);
        backlog.push({
          id: `BL-${String(counter).padStart(4, "0")}`,
          priority,
          title: issue.title,
          description: `${issue.description}\n\nالسبب: ${issue.reason}\n\nالإجراء: ${issue.suggestedAction}`,
          featureKey: issue.featureKey,
          portal: portal.portalId,
          category: issue.category,
          estimatedEffort: issue.estimatedEffort,
          status: "open",
        });
        counter++;
      }
    }
  }

  // Sort by priority
  return backlog.sort((a, b) => {
    const priorityOrder = { P0: 0, P1: 1, P2: 2, P3: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

function severityToPriority(severity: DiagnosticSeverity): "P0" | "P1" | "P2" | "P3" {
  switch (severity) {
    case "critical": return "P0";
    case "warning": return "P1";
    case "info": return "P2";
    case "ok": return "P3";
  }
}

// ============================================================================
// Sidebar Badge Generator
// ============================================================================

export interface SidebarBadge {
  text: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  tooltip: string;
}

export function getFeatureSidebarBadge(
  status: string,
  issueCount: number,
  isNew?: boolean,
): SidebarBadge | null {
  if (isNew) {
    return { text: "جديد", variant: "default", tooltip: "ميزة جديدة" };
  }
  if (status === "stub") {
    return { text: "قريباً", variant: "outline", tooltip: "سيتم إطلاقها في تحديث قادم" };
  }
  if (status === "draft") {
    return { text: "تحت الإعداد", variant: "secondary", tooltip: "قيد التطوير حالياً" };
  }
  if (issueCount > 0) {
    return { text: String(issueCount), variant: "destructive", tooltip: `${issueCount} مشكلة تحتاج معالجة` };
  }
  return null;
}

// ============================================================================
// Inline Banner Generator
// ============================================================================

export interface InlineBanner {
  type: "info" | "warning" | "error" | "success";
  title: string;
  description: string;
  actions: { label: string; href?: string; action?: string }[];
}

export function getFeatureInlineBanner(
  diagnostic: FeatureDiagnostic
): InlineBanner | null {
  if (diagnostic.status === "stub") {
    return {
      type: "info",
      title: "هذا القسم قيد التخطيط",
      description: `${diagnostic.featureLabel} سيتم إطلاقه في تحديث قادم. ترقّب الجديد!`,
      actions: [{ label: "عودة للرئيسية", href: "/" }],
    };
  }

  if (diagnostic.status === "draft") {
    return {
      type: "warning",
      title: "هذا القسم تحت الإعداد",
      description: `${diagnostic.featureLabel} قيد التطوير حالياً. بعض الوظائف قد لا تعمل بشكل كامل.`,
      actions: [{ label: "عودة للرئيسية", href: "/" }],
    };
  }

  const criticalIssues = diagnostic.issues.filter((i) => i.severity === "critical");
  if (criticalIssues.length > 0) {
    return {
      type: "error",
      title: "يوجد مشاكل تحتاج معالجة",
      description: criticalIssues.map((i) => i.title).join("، "),
      actions: [{ label: "عرض التفاصيل", action: "showDiagnostics" }],
    };
  }

  return null;
}

// ============================================================================
// Dashboard Widget Data
// ============================================================================

export interface DashboardWidgetData {
  overallHealth: DiagnosticSeverity;
  readinessPercent: number;
  totalFeatures: number;
  readyCount: number;
  draftCount: number;
  stubCount: number;
  issueCount: number;
  criticalCount: number;
  topIssues: { title: string; severity: DiagnosticSeverity; featureKey: string }[];
}

export function getDashboardWidgetData(
  portals: PortalDiagnostic[]
): DashboardWidgetData {
  const allFeatures = portals.flatMap((p) => p.features);
  const allIssues = allFeatures.flatMap((f) => f.issues);

  const readyCount = allFeatures.filter((f) => f.status === "ready").length;
  const draftCount = allFeatures.filter((f) => f.status === "draft").length;
  const stubCount = allFeatures.filter((f) => f.status === "stub").length;
  const criticalCount = allIssues.filter((i) => i.severity === "critical").length;

  const readinessPercent = allFeatures.length > 0
    ? Math.round(allFeatures.reduce((sum, f) => sum + f.readinessScore, 0) / allFeatures.length)
    : 0;

  let overallHealth: DiagnosticSeverity = "ok";
  if (criticalCount > 0) overallHealth = "critical";
  else if (allIssues.some((i) => i.severity === "warning")) overallHealth = "warning";
  else if (draftCount > 0) overallHealth = "info";

  const topIssues = allIssues
    .sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2, ok: 3 };
      return order[a.severity] - order[b.severity];
    })
    .slice(0, 5)
    .map((i) => ({ title: i.title, severity: i.severity, featureKey: i.featureKey }));

  return {
    overallHealth,
    readinessPercent,
    totalFeatures: allFeatures.length,
    readyCount,
    draftCount,
    stubCount,
    issueCount: allIssues.length,
    criticalCount,
    topIssues,
  };
}
