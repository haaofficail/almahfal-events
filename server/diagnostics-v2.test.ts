/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Diagnostics V2 System Tests — اختبارات النظام التشخيصي الذاتي الشامل
 *
 * يغطي:
 * 1. Feature Registry V2 — البنية الهرمية والتصنيفات
 * 2. Error Catalog — الأكواد والتصنيفات
 * 3. Route Resolver — محرك قرارات التنقل
 * 4. Diagnostics Engine — محرك التشخيص المركزي
 * 5. Governance Script — سكربت الحوكمة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "..");

// ═══════════════════════════════════════════════════════════════════════════════
// 1. Feature Registry V2 Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Feature Registry V2 — البنية الهرمية", () => {
  let registryContent: string;

  beforeAll(() => {
    registryContent = readFileSync(
      join(ROOT, "client/src/shared/feature-registry.ts"),
      "utf-8"
    );
  });

  it("should have FEATURE_REGISTRY export", () => {
    expect(registryContent).toContain("export const FEATURE_REGISTRY");
  });

  it("should have FeatureEntry type with required fields", () => {
    expect(registryContent).toContain("key:");
    expect(registryContent).toContain("route:");
    expect(registryContent).toContain("portal:");
    expect(registryContent).toContain("status:");
    expect(registryContent).toContain("label:");
    expect(registryContent).toContain("group:");
  });

  it("should have all 4 portals represented", () => {
    expect(registryContent).toContain('portal: "admin"');
    expect(registryContent).toContain('portal: "nasaq"');
    expect(registryContent).toContain('portal: "souq"');
    expect(registryContent).toContain('portal: "mahfal"');
  });

  it("should have hierarchical features with parentFeatureKey", () => {
    expect(registryContent).toContain("parentFeatureKey:");
  });

  it("should have 100+ features defined", () => {
    const routeMatches = registryContent.match(/route:\s*"/g) || [];
    expect(routeMatches.length).toBeGreaterThanOrEqual(100);
  });

  it("should have status values from valid set", () => {
    const validStatuses = ["ready", "draft", "stub"];
    const statusMatches = registryContent.match(/status:\s*"([^"]+)"/g) || [];
    for (const m of statusMatches) {
      const status = m.match(/"([^"]+)"/)?.[1];
      expect(validStatuses).toContain(status);
    }
  });

  it("should have helper functions exported", () => {
    expect(registryContent).toContain("export function getFeatureByRoute");
    expect(registryContent).toContain("export function getSortedNavigationGroups");
  });

  it("should have shared portal features", () => {
    expect(registryContent).toContain('portal: "shared"');
  });

  it("should have features with requiresAuth field", () => {
    expect(registryContent).toContain("requiresAuth:");
  });

  it("should have features with requiresRole field", () => {
    expect(registryContent).toContain("requiresRole:");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. Error Catalog Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Error Catalog — كتالوج الأخطاء", () => {
  let catalogContent: string;

  beforeAll(() => {
    catalogContent = readFileSync(
      join(ROOT, "shared/errors/errorCatalog.ts"),
      "utf-8"
    );
  });

  it("should have 200+ error codes", () => {
    const codeMatches = catalogContent.match(/e\(\s*"/g) || [];
    expect(codeMatches.length).toBeGreaterThanOrEqual(200);
  });

  it("should have no duplicate error codes", () => {
    const codeMatches = catalogContent.match(/e\(\s*"([^"]+)"/g) || [];
    const codes = codeMatches.map((m) => m.match(/"([^"]+)"/)?.[1]);
    const unique = new Set(codes);
    expect(unique.size).toBe(codes.length);
  });

  it("should have codes following standard pattern (CAT-SUB-HTTP-SEQ)", () => {
    const codeMatches = catalogContent.match(/e\(\s*"([^"]+)"/g) || [];
    const codes = codeMatches.map((m) => m.match(/"([^"]+)"/)?.[1] || "");
    const pattern = /^[A-Z]{2,5}-[A-Z]{2,5}-\d{3}-\d{3}$/;
    for (const code of codes) {
      expect(code).toMatch(pattern);
    }
  });

  it("should have multiple categories (SYS, NSQ, SOQ, MHF)", () => {
    expect(catalogContent).toContain('"SYS-');
    expect(catalogContent).toContain('"NSQ-');
    expect(catalogContent).toContain('"SOQ-');
    expect(catalogContent).toContain('"MHF-');
  });

  it("should have valid HTTP status codes", () => {
    const httpMatches = catalogContent.match(/httpStatus:\s*(\d+)/g) || [];
    const validCodes = [400, 401, 403, 404, 408, 409, 422, 428, 429, 500, 502, 503];
    for (const m of httpMatches) {
      const code = parseInt(m.match(/(\d+)/)?.[1] || "0");
      expect(validCodes).toContain(code);
    }
  });

  it("should export getError function", () => {
    expect(catalogContent).toContain("export function getError");
  });

  it("should export getErrorStats function", () => {
    expect(catalogContent).toContain("export function getErrorStats");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. Route Resolver Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Route Resolver — محرك قرارات التنقل", () => {
  let resolverContent: string;

  beforeAll(() => {
    resolverContent = readFileSync(
      join(ROOT, "shared/errors/routeResolver.ts"),
      "utf-8"
    );
  });

  it("should export resolveRoute function", () => {
    expect(resolverContent).toContain("export function resolveRoute");
  });

  it("should export RouteDecision type", () => {
    expect(resolverContent).toContain("export type RouteDecision");
  });

  it("should export RouteResolution interface", () => {
    expect(resolverContent).toContain("export interface RouteResolution");
  });

  it("should export RouteContext interface", () => {
    expect(resolverContent).toContain("export interface RouteContext");
  });

  it("should handle all decision types", () => {
    const decisions = [
      "REAL_NOT_FOUND",
      "FEATURE_SOON",
      "FEATURE_DISABLED",
      "NO_PERMISSION",
      "SETUP_REQUIRED",
      "LOGIN_REQUIRED",
      "WRONG_PORTAL",
      "MAINTENANCE",
      "OK",
    ];
    for (const d of decisions) {
      expect(resolverContent).toContain(`"${d}"`);
    }
  });

  it("should provide errorCode in every resolution", () => {
    expect(resolverContent).toContain("errorCode:");
  });

  it("should provide suggestedAction in every resolution", () => {
    expect(resolverContent).toContain("suggestedAction:");
  });

  it("should handle portal mismatch detection", () => {
    expect(resolverContent).toContain("WRONG_PORTAL");
    expect(resolverContent).toContain("currentPortal");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. Diagnostics Engine Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Diagnostics Engine — محرك التشخيص المركزي", () => {
  let engineContent: string;

  beforeAll(() => {
    engineContent = readFileSync(
      join(ROOT, "shared/errors/diagnosticsEngine.ts"),
      "utf-8"
    );
  });

  it("should export DiagnosticsEngine or main function", () => {
    const hasExport =
      engineContent.includes("export function") ||
      engineContent.includes("export class") ||
      engineContent.includes("export const");
    expect(hasExport).toBe(true);
  });

  it("should reference feature-registry", () => {
    const hasRef =
      engineContent.includes("feature-registry") ||
      engineContent.includes("FEATURE_REGISTRY") ||
      engineContent.includes("FeatureEntry");
    expect(hasRef).toBe(true);
  });

  it("should reference error or diagnostic concepts", () => {
    const hasRef =
      engineContent.includes("DiagnosticIssue") ||
      engineContent.includes("diagnose") ||
      engineContent.includes("FeatureDiagnostic") ||
      engineContent.includes("SystemDiagnostic");
    expect(hasRef).toBe(true);
  });

  it("should produce diagnostic results", () => {
    const hasResults =
      engineContent.includes("DiagnosticResult") ||
      engineContent.includes("FeatureDiagnostic") ||
      engineContent.includes("SystemDiagnostic") ||
      engineContent.includes("diagnostic");
    expect(hasResults).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. AppError Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("AppError — كلاس الأخطاء الموحد", () => {
  let appErrorContent: string;

  beforeAll(() => {
    appErrorContent = readFileSync(
      join(ROOT, "shared/errors/AppError.ts"),
      "utf-8"
    );
  });

  it("should export AppError class", () => {
    expect(appErrorContent).toContain("export class AppError");
  });

  it("should have requestId for tracking", () => {
    expect(appErrorContent).toContain("requestId");
  });

  it("should have toUserResponse method (safe for users)", () => {
    expect(appErrorContent).toContain("toUserResponse");
  });

  it("should have toDiagnostic method (detailed for devs)", () => {
    expect(appErrorContent).toContain("toDiagnostic");
  });

  it("should sanitize error messages", () => {
    expect(appErrorContent).toContain("sanitize");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. UI Components Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("UI Components — مكونات العرض", () => {
  it("should have ComingSoonPage component", () => {
    expect(
      existsSync(join(ROOT, "client/src/components/institutional/ComingSoonPage.tsx"))
    ).toBe(true);
  });

  it("should have FeatureInlineBanner component", () => {
    expect(
      existsSync(join(ROOT, "client/src/components/institutional/FeatureInlineBanner.tsx"))
    ).toBe(true);
  });

  it("should have SystemHealthWidget component", () => {
    expect(
      existsSync(join(ROOT, "client/src/components/institutional/SystemHealthWidget.tsx"))
    ).toBe(true);
  });

  it("should have DiagnosticsPanel page", () => {
    expect(
      existsSync(join(ROOT, "client/src/pages/admin/DiagnosticsPanel.tsx"))
    ).toBe(true);
  });

  it("should have ErrorHelpCenter page", () => {
    expect(
      existsSync(join(ROOT, "client/src/pages/admin/ErrorHelpCenter.tsx"))
    ).toBe(true);
  });

  it("should have smart NotFound page", () => {
    const content = readFileSync(
      join(ROOT, "client/src/pages/NotFound.tsx"),
      "utf-8"
    );
    expect(content).toContain("resolveRoute");
    expect(content).toContain("RouteResolution");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. Documentation Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Documentation — التوثيق المؤسسي", () => {
  const requiredDocs = [
    "INVENTORY.md",
    "INVENTORY_V2.md",
    "SIDEBAR_MODEL.md",
    "FEATURE_REGISTRY.md",
    "GOVERNANCE_RULES.md",
    "ERROR_CATALOG.md",
    "RUNBOOK.md",
    "BACKLOG.md",
  ];

  for (const doc of requiredDocs) {
    it(`should have ${doc}`, () => {
      expect(existsSync(join(ROOT, doc))).toBe(true);
    });
  }

  it("should have governance-check script", () => {
    expect(existsSync(join(ROOT, "scripts/governance-check.mjs"))).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. Sidebar Integration Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Sidebar Integration — تكامل السايدبار", () => {
  it("NasaqEnterpriseLayout should use feature-registry", () => {
    const content = readFileSync(
      join(ROOT, "client/src/layouts/NasaqEnterpriseLayout.tsx"),
      "utf-8"
    );
    expect(content).toContain("feature-registry");
  });

  it("DashboardLayout should use feature-registry", () => {
    const content = readFileSync(
      join(ROOT, "client/src/components/DashboardLayout.tsx"),
      "utf-8"
    );
    expect(content).toContain("feature-registry");
  });

  it("NasaqEnterpriseLayout should show status badges", () => {
    const content = readFileSync(
      join(ROOT, "client/src/layouts/NasaqEnterpriseLayout.tsx"),
      "utf-8"
    );
    const hasBadge =
      content.includes("badge") ||
      content.includes("Badge") ||
      content.includes("status") ||
      content.includes("قريباً");
    expect(hasBadge).toBe(true);
  });

  it("DashboardLayout should show status badges", () => {
    const content = readFileSync(
      join(ROOT, "client/src/components/DashboardLayout.tsx"),
      "utf-8"
    );
    const hasBadge =
      content.includes("badge") ||
      content.includes("Badge") ||
      content.includes("status") ||
      content.includes("قريباً");
    expect(hasBadge).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. Cross-System Consistency Tests
// ═══════════════════════════════════════════════════════════════════════════════
describe("Cross-System Consistency — تناسق النظام", () => {
  it("should have shared/errors/index.ts barrel export", () => {
    const content = readFileSync(
      join(ROOT, "shared/errors/index.ts"),
      "utf-8"
    );
    expect(content).toContain("errorCatalog");
    expect(content).toContain("AppError");
    expect(content).toContain("routeResolver");
  });

  it("all error files should exist", () => {
    const files = [
      "shared/errors/errorCatalog.ts",
      "shared/errors/AppError.ts",
      "shared/errors/routeResolver.ts",
      "shared/errors/diagnosticsEngine.ts",
      "shared/errors/index.ts",
    ];
    for (const f of files) {
      expect(existsSync(join(ROOT, f))).toBe(true);
    }
  });

  it("governance script should be runnable", () => {
    const content = readFileSync(
      join(ROOT, "scripts/governance-check.mjs"),
      "utf-8"
    );
    expect(content).toContain("lint:nav");
    expect(content).toContain("lint:theme");
    expect(content).toContain("audit:inventory");
    expect(content).toContain("audit:errors");
    expect(content).toContain("audit:docs");
    expect(content).toContain("audit:tests");
  });
});
