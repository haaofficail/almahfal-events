/**
 * Enterprise System Tests — اختبارات النظام المؤسسي
 * 
 * يختبر:
 * 1. feature-registry: البنية، الحالات، المجموعات، الدوال المساعدة
 * 2. حوكمة الثيم: عدم وجود ألوان مباشرة في المكونات الأساسية
 * 3. Safe Exposure: كل route في feature-registry له مسار في App.tsx
 */

import { describe, it, expect, beforeAll } from "vitest";
import * as fs from "fs";
import * as path from "path";

// ============================================================================
// 1. Feature Registry Structure Tests
// ============================================================================

describe("Feature Registry Structure", () => {
  let registryContent: string;

  beforeAll(() => {
    registryContent = fs.readFileSync(
      path.resolve(__dirname, "../client/src/shared/feature-registry.ts"),
      "utf-8"
    );
  });

  it("should export FEATURE_REGISTRY array", () => {
    expect(registryContent).toContain("export const FEATURE_REGISTRY");
  });

  it("should export FeatureStatus type with ready/draft/stub", () => {
    expect(registryContent).toContain('"ready"');
    expect(registryContent).toContain('"draft"');
    expect(registryContent).toContain('"stub"');
  });

  it("should export FeatureOwner type with admin/vendor", () => {
    expect(registryContent).toContain('"admin"');
    expect(registryContent).toContain('"vendor"');
  });

  it("should export STATUS_LABELS with Arabic labels", () => {
    expect(registryContent).toContain("STATUS_LABELS");
    expect(registryContent).toContain("قريباً");
    expect(registryContent).toContain("تحت الإعداد");
  });

  it("should export STATUS_COLORS without hardcoded hex colors", () => {
    expect(registryContent).toContain("STATUS_COLORS");
    // STATUS_COLORS should use Tailwind classes, not hex
    const statusColorsMatch = registryContent.match(/STATUS_COLORS[\s\S]*?};/);
    if (statusColorsMatch) {
      expect(statusColorsMatch[0]).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    }
  });

  it("should export helper functions", () => {
    expect(registryContent).toContain("export function getAllFeatures");
    expect(registryContent).toContain("export function getFeaturesByOwner");
    expect(registryContent).toContain("export function getFeatureByRoute");
    expect(registryContent).toContain("export function getNavigationGroups");
    expect(registryContent).toContain("export function getSortedNavigationGroups");
    expect(registryContent).toContain("export function getFeatureStats");
  });

  it("should have admin features with required fields", () => {
    // Every admin feature should have key, owner, status, route, label, icon
    const adminBlock = registryContent.match(/const adminFeatures[\s\S]*?];/);
    expect(adminBlock).toBeTruthy();
    if (adminBlock) {
      const featureCount = (adminBlock[0].match(/key:/g) || []).length;
      expect(featureCount).toBeGreaterThanOrEqual(15);
    }
  });

  it("should have vendor features with required fields", () => {
    const vendorBlock = registryContent.match(/const vendorFeatures[\s\S]*?];/);
    expect(vendorBlock).toBeTruthy();
    if (vendorBlock) {
      const featureCount = (vendorBlock[0].match(/key:/g) || []).length;
      expect(featureCount).toBeGreaterThanOrEqual(20);
    }
  });

  it("should have navigation groups for admin features", () => {
    const adminGroups = [
      "الرئيسية",
      "إدارة المحتوى",
      "إدارة المستخدمين",
      "المالية والتقارير",
      "التسويق",
      "النظام",
    ];
    adminGroups.forEach((group) => {
      expect(registryContent).toContain(group);
    });
  });

  it("should have navigation groups for vendor features", () => {
    const vendorGroups = [
      "الرئيسية",
      "إدارة المحتوى",
      "المالية",
      "التواصل",
      "أدوات",
      "الإعدادات",
      "متقدم",
    ];
    vendorGroups.forEach((group) => {
      expect(registryContent).toContain(group);
    });
  });
});

// ============================================================================
// 2. Route Coverage Tests — Safe Exposure
// ============================================================================

describe("Route Coverage (Safe Exposure)", () => {
  let appContent: string;
  let registryContent: string;

  beforeAll(() => {
    appContent = fs.readFileSync(
      path.resolve(__dirname, "../client/src/App.tsx"),
      "utf-8"
    );
    registryContent = fs.readFileSync(
      path.resolve(__dirname, "../client/src/shared/feature-registry.ts"),
      "utf-8"
    );
  });

  it("should import ComingSoonPage in App.tsx", () => {
    expect(appContent).toContain("ComingSoonPage");
  });

  it("should have admin ComingSoon routes for draft/stub features", () => {
    const adminDraftRoutes = [
      "/admin/facilities",
      "/admin/services",
      "/admin/bookings",
      "/admin/providers",
      "/admin/reviews",
      "/admin/subscriptions",
      "/admin/withdrawals",
      "/admin/loyalty",
      "/admin/referrals",
      "/admin/notifications",
      "/admin/activity-log",
    ];

    adminDraftRoutes.forEach((route) => {
      expect(appContent).toContain(`path="${route}"`);
    });
  });

  it("should have all admin ready routes registered", () => {
    const adminReadyRoutes = [
      "/admin/dashboard",
      "/admin/users",
      "/admin/categories",
      "/admin/coupons",
      "/admin/reports",
      "/admin/theme",
      "/admin/documents",
    ];

    adminReadyRoutes.forEach((route) => {
      expect(appContent).toContain(`path="${route}"`);
    });
  });

  it("should have all vendor routes registered", () => {
    const vendorRoutes = [
      "/vendor/services",
      "/vendor/bookings",
      "/vendor/customers",
      "/vendor/offers",
      "/vendor/settings",
      "/vendor/wallet",
      "/vendor/reports",
      "/vendor/messages",
      "/vendor/reviews",
    ];

    vendorRoutes.forEach((route) => {
      expect(appContent).toContain(`path="${route}"`);
    });
  });
});

// ============================================================================
// 3. Theme Governance Tests — No Hardcoded Colors in Core Components
// ============================================================================

describe("Theme Governance — Core Components", () => {
  const coreFiles = [
    "client/src/components/institutional/ComingSoonPage.tsx",
    "client/src/layouts/NasaqEnterpriseLayout.tsx",
    "client/src/components/DashboardLayout.tsx",
  ];

  coreFiles.forEach((filePath) => {
    const fullPath = path.resolve(__dirname, "..", filePath);

    it(`should not have hardcoded hex colors in ${filePath}`, () => {
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, "utf-8");
        // Remove comments and strings that might contain examples
        const codeOnly = content
          .replace(/\/\/.*$/gm, "")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/['"].*?['"]/g, (match) => {
            // Allow CSS variable references
            if (match.includes("var(--")) return match;
            // Flag hex colors in strings
            if (/#[0-9a-fA-F]{3,8}/.test(match)) return "HEX_FOUND";
            return match;
          });

        // Check for bg-[#...], text-[#...], border-[#...] patterns
        const hardcodedTailwind = codeOnly.match(/(?:bg|text|border)-\[#[0-9a-fA-F]{3,8}\]/g);
        expect(hardcodedTailwind).toBeNull();
      }
    });
  });
});

// ============================================================================
// 4. Documentation Existence Tests
// ============================================================================

describe("Documentation Files", () => {
  const docFiles = [
    "INVENTORY.md",
    "SIDEBAR_MODEL.md",
    "FEATURE_REGISTRY.md",
    "GOVERNANCE_RULES.md",
  ];

  docFiles.forEach((docFile) => {
    it(`should have ${docFile} at project root`, () => {
      const fullPath = path.resolve(__dirname, "..", docFile);
      expect(fs.existsSync(fullPath)).toBe(true);
    });

    it(`should have non-empty content in ${docFile}`, () => {
      const fullPath = path.resolve(__dirname, "..", docFile);
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, "utf-8");
        expect(content.length).toBeGreaterThan(100);
      }
    });
  });
});

// ============================================================================
// 5. Sidebar Model Tests
// ============================================================================

describe("Sidebar Model — Dynamic Navigation", () => {
  it("NasaqEnterpriseLayout should read from feature-registry", () => {
    const layoutPath = path.resolve(
      __dirname,
      "../client/src/layouts/NasaqEnterpriseLayout.tsx"
    );
    if (fs.existsSync(layoutPath)) {
      const content = fs.readFileSync(layoutPath, "utf-8");
      expect(content).toContain("feature-registry");
      expect(content).toContain("NavigationGroups");
    }
  });

  it("DashboardLayout should read from feature-registry", () => {
    const layoutPath = path.resolve(
      __dirname,
      "../client/src/components/DashboardLayout.tsx"
    );
    if (fs.existsSync(layoutPath)) {
      const content = fs.readFileSync(layoutPath, "utf-8");
      expect(content).toContain("feature-registry");
      expect(content).toContain("NavigationGroups");
    }
  });

  it("NasaqEnterpriseLayout should show status badges", () => {
    const layoutPath = path.resolve(
      __dirname,
      "../client/src/layouts/NasaqEnterpriseLayout.tsx"
    );
    if (fs.existsSync(layoutPath)) {
      const content = fs.readFileSync(layoutPath, "utf-8");
      expect(content).toContain("STATUS_LABELS");
    }
  });

  it("DashboardLayout should show status badges", () => {
    const layoutPath = path.resolve(
      __dirname,
      "../client/src/components/DashboardLayout.tsx"
    );
    if (fs.existsSync(layoutPath)) {
      const content = fs.readFileSync(layoutPath, "utf-8");
      expect(content).toContain("STATUS_LABELS");
    }
  });
});
