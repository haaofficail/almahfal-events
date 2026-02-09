/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Governance Rules — قواعد الحوكمة
 *
 * قواعد خفيفة تمنع رجوع اللخبطة لكن بدون قتل التطوير:
 * 1. route بدون feature registry => تحذير
 * 2. hardcoded colors خارج tokens => تحذير
 * 3. صفحة status=ready بدون loading/empty/error => تحذير
 * 4. زر أساسي بدون handler => تحذير
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { FEATURE_REGISTRY } from "@/shared/feature-registry";

const FEATURES = FEATURE_REGISTRY;

export type GovernanceViolation = {
  rule: string;
  severity: "error" | "warn";
  message: string;
  file?: string;
  line?: number;
  suggestion?: string;
};

/**
 * فحص route بدون feature registry
 */
export function checkRouteWithoutFeature(route: string): GovernanceViolation | null {
  const feature = FEATURES.find((f) => f.route === route);
  
  if (!feature) {
    return {
      rule: "ROUTE_WITHOUT_FEATURE",
      severity: "warn",
      message: `Route "${route}" غير مسجل في Feature Registry`,
      suggestion: "أضف Route إلى feature-registry.ts أو احذفه من App.tsx",
    };
  }
  
  return null;
}

/**
 * فحص hardcoded colors خارج tokens
 */
export function checkHardcodedColor(code: string, file: string): GovernanceViolation[] {
  const violations: GovernanceViolation[] = [];
  
  // Regex للبحث عن ألوان hex (#...)
  const hexRegex = /#[0-9A-Fa-f]{3,8}/g;
  const hexMatches = code.match(hexRegex);
  
  if (hexMatches && hexMatches.length > 0) {
    violations.push({
      rule: "HARDCODED_HEX_COLOR",
      severity: "warn",
      message: `وجد ${hexMatches.length} لون hex في ${file}`,
      file,
      suggestion: "استخدم CSS Variables من /themes بدلاً من ألوان hex مباشرة",
    });
  }
  
  // Regex للبحث عن rgb/rgba
  const rgbRegex = /rgba?\\([^)]+\\)/g;
  const rgbMatches = code.match(rgbRegex);
  
  if (rgbMatches && rgbMatches.length > 0) {
    violations.push({
      rule: "HARDCODED_RGB_COLOR",
      severity: "warn",
      message: `وجد ${rgbMatches.length} لون rgb/rgba في ${file}`,
      file,
      suggestion: "استخدم CSS Variables من /themes بدلاً من ألوان rgb مباشرة",
    });
  }
  
  return violations;
}

/**
 * فحص صفحة ready بدون loading/empty/error
 */
export function checkPageWithoutUXStates(
  featureKey: string,
  hasLoading: boolean,
  hasEmpty: boolean,
  hasError: boolean
): GovernanceViolation[] {
  const violations: GovernanceViolation[] = [];
  const feature = FEATURES.find((f) => f.key === featureKey);
  
  if (!feature || feature.status !== "ready") {
    return violations;
  }
  
  if (!hasLoading) {
    violations.push({
      rule: "PAGE_NO_LOADING_STATE",
      severity: "warn",
      message: `صفحة "${feature.label}" (ready) بدون Loading state`,
      suggestion: "أضف Loading state (skeleton أو spinner)",
    });
  }
  
  if (!hasEmpty) {
    violations.push({
      rule: "PAGE_NO_EMPTY_STATE",
      severity: "warn",
      message: `صفحة "${feature.label}" (ready) بدون Empty state`,
      suggestion: "أضف Empty state (رسالة + CTA)",
    });
  }
  
  if (!hasError) {
    violations.push({
      rule: "PAGE_NO_ERROR_STATE",
      severity: "warn",
      message: `صفحة "${feature.label}" (ready) بدون Error state`,
      suggestion: "أضف Error state (رسالة + retry)",
    });
  }
  
  return violations;
}

/**
 * فحص زر أساسي بدون handler
 */
export function checkButtonWithoutHandler(
  buttonText: string,
  hasHandler: boolean,
  file: string
): GovernanceViolation | null {
  // أزرار أساسية يجب أن يكون لها handler
  const criticalButtons = ["حفظ", "التالي", "تأكيد", "إرسال", "إضافة", "تعديل", "حذف"];
  
  const isCritical = criticalButtons.some((btn) => buttonText.includes(btn));
  
  if (isCritical && !hasHandler) {
    return {
      rule: "BUTTON_WITHOUT_HANDLER",
      severity: "warn",
      message: `زر "${buttonText}" بدون handler في ${file}`,
      file,
      suggestion: "أضف onClick handler أو disabled prop",
    };
  }
  
  return null;
}

/**
 * تشغيل جميع قواعد الحوكمة
 */
export function runGovernanceChecks(): GovernanceViolation[] {
  const violations: GovernanceViolation[] = [];
  
  // TODO: فحص جميع routes في App.tsx
  // TODO: فحص جميع ملفات Components للبحث عن ألوان hardcoded
  // TODO: فحص جميع صفحات ready للتأكد من UX states
  // TODO: فحص جميع أزرار أساسية للتأكد من handlers
  
  return violations;
}
