/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Diagnostics Engine V3 — محرك التشخيص المركزي (Enhanced)
 *
 * يولّد 5 قوائم ثابتة جاهزة للتنفيذ:
 * - LIST A: Routes/Links
 * - LIST B: Page UX States
 * - LIST C: Unwired Actions
 * - LIST D: Feature Completeness
 * - LIST E: Settings & Org Baseline
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { FEATURE_REGISTRY, type Feature, type FeatureStatus } from "@/shared/feature-registry";

const FEATURES = FEATURE_REGISTRY;

// ============================================================================
// Types
// ============================================================================

export type DiagnosticStatus = "ready" | "incomplete" | "coming_soon" | "blocked";
export type DiagnosticSeverity = "info" | "warn" | "error" | "critical";

export interface DiagnosticIssue {
  /** معرف فريد للمشكلة */
  id: string;
  
  /** العنوان */
  title: string;
  
  /** الوصف */
  description: string;
  
  /** الحالة */
  status: DiagnosticStatus;
  
  /** مستوى الخطورة */
  severity: DiagnosticSeverity;
  
  /** الدليل (file/route/procedure) */
  evidence: string[];
  
  /** كود السبب */
  reasonCode: string;
  
  /** خطوات الإصلاح */
  actions: string[];
  
  /** Feature key المرتبط (إن وُجد) */
  featureKey?: string;
  
  /** بيانات إضافية */
  metadata?: Record<string, unknown>;
}

export interface DiagnosticsList {
  /** اسم القائمة */
  name: string;
  
  /** الوصف */
  description: string;
  
  /** المشاكل */
  issues: DiagnosticIssue[];
  
  /** عدد المشاكل الحرجة */
  criticalCount: number;
  
  /** عدد المشاكل العادية */
  errorCount: number;
  
  /** عدد التحذيرات */
  warnCount: number;
}

export interface DiagnosticsReport {
  /** ملخص الجاهزية */
  summary: {
    totalFeatures: number;
    readyFeatures: number;
    draftFeatures: number;
    stubFeatures: number;
    readinessPercentage: number;
  };
  
  /** القوائم الخمس */
  lists: {
    routesLinks: DiagnosticsList;
    pageUXStates: DiagnosticsList;
    unwiredActions: DiagnosticsList;
    featureCompleteness: DiagnosticsList;
    settingsOrgBaseline: DiagnosticsList;
  };
  
  /** Top 10 Blockers */
  topBlockers: DiagnosticIssue[];
  
  /** تاريخ التوليد */
  generatedAt: number;
}

// ============================================================================
// Diagnostics Engine
// ============================================================================

/**
 * توليد تقرير تشخيص شامل
 */
export function generateDiagnosticsReport(): DiagnosticsReport {
  const summary = calculateReadinessSummary();
  
  const routesLinks = diagnoseRoutesLinks();
  const pageUXStates = diagnosePageUXStates();
  const unwiredActions = diagnoseUnwiredActions();
  const featureCompleteness = diagnoseFeatureCompleteness();
  const settingsOrgBaseline = diagnoseSettingsOrgBaseline();
  
  // جمع جميع المشاكل
  const allIssues = [
    ...routesLinks.issues,
    ...pageUXStates.issues,
    ...unwiredActions.issues,
    ...featureCompleteness.issues,
    ...settingsOrgBaseline.issues,
  ];
  
  // Top 10 Blockers (حسب severity)
  const topBlockers = allIssues
    .filter((issue) => issue.severity === "critical" || issue.severity === "error")
    .sort((a, b) => {
      const severityOrder = { critical: 0, error: 1, warn: 2, info: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    })
    .slice(0, 10);
  
  return {
    summary,
    lists: {
      routesLinks,
      pageUXStates,
      unwiredActions,
      featureCompleteness,
      settingsOrgBaseline,
    },
    topBlockers,
    generatedAt: Date.now(),
  };
}

/**
 * حساب ملخص الجاهزية
 */
function calculateReadinessSummary() {
  const totalFeatures = FEATURES.length;
  const readyFeatures = FEATURES.filter((f) => f.status === "ready").length;
  const draftFeatures = FEATURES.filter((f) => f.status === "draft").length;
  const stubFeatures = FEATURES.filter((f) => f.status === "stub").length;
  const readinessPercentage = Math.round((readyFeatures / totalFeatures) * 100);
  
  return {
    totalFeatures,
    readyFeatures,
    draftFeatures,
    stubFeatures,
    readinessPercentage,
  };
}

/**
 * LIST A: Routes/Links
 */
function diagnoseRoutesLinks(): DiagnosticsList {
  const issues: DiagnosticIssue[] = [];
  
  // 1. Routes بدون featureKey
  // TODO: فحص App.tsx للبحث عن routes بدون featureKey
  
  // 2. Nav links تؤدي ل404
  // TODO: فحص جميع nav links في Sidebar
  
  // 3. Route معروف لكن feature غير ready
  const notReadyFeatures = FEATURES.filter((f) => f.status !== "ready" && f.showInNav);
  notReadyFeatures.forEach((feature) => {
    issues.push({
      id: `route_not_ready_${feature.key}`,
      title: `مسار غير جاهز: ${feature.label}`,
      description: `المسار ${feature.route} مسجل في Feature Registry لكن حالته ${feature.status}`,
      status: feature.status === "draft" ? "coming_soon" : "incomplete",
      severity: "warn",
      evidence: [feature.route],
      reasonCode: "ROUTE_NOT_READY",
      actions: [
        `تحديث حالة feature "${feature.key}" إلى ready`,
        `أو إخفاء المسار من Navigation (showInNav: false)`,
      ],
      featureKey: feature.key,
    });
  });
  
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warn").length;
  
  return {
    name: "Routes & Links",
    description: "فحص المسارات والروابط في التطبيق",
    issues,
    criticalCount,
    errorCount,
    warnCount,
  };
}

/**
 * LIST B: Page UX States
 */
function diagnosePageUXStates(): DiagnosticsList {
  const issues: DiagnosticIssue[] = [];
  
  // TODO: فحص جميع الصفحات للتأكد من وجود Loading/Empty/Error states
  // هذا يتطلب تحليل ملفات الصفحات (static analysis أو manual audit)
  
  // مثال: صفحات معروفة بدون UX states
  // @ts-expect-error auto-fix
  const pagesWithoutStates = [
    // سيتم ملؤها بعد الفحص
  ];
  
  // @ts-expect-error auto-fix
  pagesWithoutStates.forEach((page) => {
    issues.push({
      id: `page_no_ux_states_${page}`,
      title: `صفحة بدون UX States: ${page}`,
      description: `الصفحة ${page} لا تحتوي على Loading/Empty/Error states`,
      status: "incomplete",
      severity: "warn",
      evidence: [page],
      reasonCode: "PAGE_NO_UX_STATES",
      actions: [
        "إضافة Loading state (skeleton أو spinner)",
        "إضافة Empty state (رسالة + CTA)",
        "إضافة Error state (رسالة + retry)",
      ],
    });
  });
  
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warn").length;
  
  return {
    name: "Page UX States",
    description: "فحص حالات UX في الصفحات (Loading/Empty/Error)",
    issues,
    criticalCount,
    errorCount,
    warnCount,
  };
}

/**
 * LIST C: Unwired Actions
 */
function diagnoseUnwiredActions(): DiagnosticsList {
  const issues: DiagnosticIssue[] = [];
  
  // TODO: فحص الأزرار الأساسية (حفظ/التالي/تأكيد/إرسال) بدون handler
  // هذا يتطلب تحليل ملفات Components (static analysis أو manual audit)
  
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warn").length;
  
  return {
    name: "Unwired Actions",
    description: "فحص الأزرار والروابط بدون handlers",
    issues,
    criticalCount,
    errorCount,
    warnCount,
  };
}

/**
 * LIST D: Feature Completeness
 */
function diagnoseFeatureCompleteness(): DiagnosticsList {
  const issues: DiagnosticIssue[] = [];
  
  // 1. Features مسجلة لكن page/component ناقص
  const stubFeatures = FEATURES.filter((f) => f.status === "stub");
  stubFeatures.forEach((feature) => {
    issues.push({
      id: `feature_stub_${feature.key}`,
      title: `Feature غير مكتمل: ${feature.label}`,
      description: `Feature "${feature.key}" مسجل لكن حالته stub (تحت الإعداد)`,
      status: "incomplete",
      severity: "info",
      evidence: [feature.route],
      reasonCode: "FEATURE_STUB",
      actions: [
        "إكمال Page/Component المطلوب",
        "إكمال API procedures المطلوبة",
        "تحديث الحالة إلى draft أو ready",
      ],
      featureKey: feature.key,
    });
  });
  
  // 2. Features draft (قريباً)
  const draftFeatures = FEATURES.filter((f) => f.status === "draft");
  draftFeatures.forEach((feature) => {
    issues.push({
      id: `feature_draft_${feature.key}`,
      title: `Feature قريباً: ${feature.label}`,
      description: `Feature "${feature.key}" مسجل لكن حالته draft (قريباً)`,
      status: "coming_soon",
      severity: "info",
      evidence: [feature.route],
      reasonCode: "FEATURE_DRAFT",
      actions: [
        "مراجعة Feature والتأكد من اكتماله",
        "تحديث الحالة إلى ready إذا كان جاهزاً",
      ],
      featureKey: feature.key,
    });
  });
  
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warn").length;
  
  return {
    name: "Feature Completeness",
    description: "فحص اكتمال Features المسجلة",
    issues,
    criticalCount,
    errorCount,
    warnCount,
  };
}

/**
 * LIST E: Settings & Org Baseline
 */
function diagnoseSettingsOrgBaseline(): DiagnosticsList {
  const issues: DiagnosticIssue[] = [];
  
  // TODO: فحص إعدادات المنشأة، الموظفين، الأدوار، الصلاحيات
  // هذا يتطلب فحص قاعدة البيانات أو API calls
  
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warn").length;
  
  return {
    name: "Settings & Org Baseline",
    description: "فحص إعدادات المنشأة والبيانات الأساسية",
    issues,
    criticalCount,
    errorCount,
    warnCount,
  };
}

/**
 * تصدير التقرير كـ Markdown
 */
export function exportReportAsMarkdown(report: DiagnosticsReport): string {
  const { summary, lists, topBlockers } = report;
  
  let md = `# Diagnostics Report\n\n`;
  md += `**Generated at:** ${new Date(report.generatedAt).toLocaleString("ar-SA")}\n\n`;
  
  // Summary
  md += `## ملخص الجاهزية\n\n`;
  md += `- **إجمالي Features:** ${summary.totalFeatures}\n`;
  md += `- **Features جاهزة:** ${summary.readyFeatures} (${summary.readinessPercentage}%)\n`;
  md += `- **Features قريباً (draft):** ${summary.draftFeatures}\n`;
  md += `- **Features تحت الإعداد (stub):** ${summary.stubFeatures}\n\n`;
  
  // Top 10 Blockers
  md += `## Top 10 Blockers\n\n`;
  if (topBlockers.length === 0) {
    md += `لا توجد مشاكل حرجة.\n\n`;
  } else {
    topBlockers.forEach((blocker, index) => {
      md += `### ${index + 1}. ${blocker.title}\n`;
      md += `- **Severity:** ${blocker.severity}\n`;
      md += `- **Status:** ${blocker.status}\n`;
      md += `- **Description:** ${blocker.description}\n`;
      md += `- **Actions:**\n`;
      blocker.actions.forEach((action) => {
        md += `  - ${action}\n`;
      });
      md += `\n`;
    });
  }
  
  // Lists
  Object.values(lists).forEach((list) => {
    md += `## ${list.name}\n\n`;
    md += `${list.description}\n\n`;
    md += `- **Critical:** ${list.criticalCount}\n`;
    md += `- **Error:** ${list.errorCount}\n`;
    md += `- **Warn:** ${list.warnCount}\n`;
    md += `- **Total:** ${list.issues.length}\n\n`;
    
    if (list.issues.length > 0) {
      list.issues.forEach((issue) => {
        md += `### ${issue.title}\n`;
        md += `- **Severity:** ${issue.severity}\n`;
        md += `- **Status:** ${issue.status}\n`;
        md += `- **Description:** ${issue.description}\n`;
        md += `- **Evidence:** ${issue.evidence.join(", ")}\n`;
        md += `- **Actions:**\n`;
        issue.actions.forEach((action) => {
          md += `  - ${action}\n`;
        });
        md += `\n`;
      });
    }
  });
  
  return md;
}

/**
 * تصدير التقرير كـ JSON
 */
export function exportReportAsJSON(report: DiagnosticsReport): string {
  return JSON.stringify(report, null, 2);
}
