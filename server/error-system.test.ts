/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Enterprise Error System Tests
 * 
 * اختبارات شاملة لنظام الأخطاء المؤسسي:
 * - Error Catalog (225+ كود)
 * - AppError class
 * - Route Resolver
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { describe, it, expect, beforeAll } from "vitest";
import {
  ERROR_CATALOG,
  getError,
  getErrorsByCategory,
  getErrorsByPortal,
  getErrorsBySeverity,
  searchErrors,
  getErrorStats,
  validateCatalog,
} from "../shared/errors/errorCatalog";
import { AppError } from "../shared/errors/AppError";
import { resolveRoute, isAccessible, isComingSoon, requiresRedirect, getErrorPageType, type FeatureInfo, type RouteContext } from "../shared/errors/routeResolver";

// ═══════════════════════════════════════════════════════════════════════════════
// ERROR CATALOG TESTS
// ═══════════════════════════════════════════════════════════════════════════════

describe("Error Catalog", () => {
  it("should have 200+ error codes", () => {
    expect(ERROR_CATALOG.length).toBeGreaterThanOrEqual(200);
  });

  it("should have unique error codes", () => {
    const codes = ERROR_CATALOG.map((e) => e.errorCode);
    const uniqueCodes = new Set(codes);
    expect(uniqueCodes.size).toBe(codes.length);
  });

  it("should follow the naming convention PORTAL-CATEGORY-HTTP-SEQ", () => {
    const pattern = /^(SYS|NSQ|SOQ|MHF)-(AUTH|NAV|FEATURE|FEAT|UI|DB|API|THEME|RBAC|IMPORT|IMP|SYSTEM|SYS)-\d{3}-\d{3}$/;
    for (const error of ERROR_CATALOG) {
      expect(error.errorCode).toMatch(pattern);
    }
  });

  it("should have Arabic title and description for every error", () => {
    for (const error of ERROR_CATALOG) {
      expect(error.title_ar.length).toBeGreaterThan(0);
      expect(error.description_ar.length).toBeGreaterThan(0);
      expect(error.why_it_happens_ar.length).toBeGreaterThan(0);
      expect(error.how_to_fix_ar.length).toBeGreaterThan(0);
    }
  });

  it("should have valid HTTP status codes", () => {
    const validCodes = [204, 301, 302, 400, 401, 403, 404, 408, 409, 413, 422, 428, 429, 500, 502, 503, 504];
    for (const error of ERROR_CATALOG) {
      expect(validCodes).toContain(error.httpStatus);
    }
  });

  it("should have valid severity levels", () => {
    const validSeverities = ["P0", "P1", "P2", "P3"];
    for (const error of ERROR_CATALOG) {
      expect(validSeverities).toContain(error.severity);
    }
  });
});

describe("Error Catalog — Lookup Functions", () => {
  it("getError should find existing error by code", () => {
    const error = getError("SYS-AUTH-401-001");
    expect(error).toBeDefined();
    expect(error?.errorCode).toBe("SYS-AUTH-401-001");
  });

  it("getError should return undefined for non-existent code", () => {
    const error = getError("FAKE-CODE-999-999");
    expect(error).toBeUndefined();
  });

  it("getErrorsByCategory should return errors for AUTH", () => {
    const authErrors = getErrorsByCategory("AUTH");
    expect(authErrors.length).toBeGreaterThan(0);
    for (const e of authErrors) {
      expect(e.category).toBe("AUTH");
    }
  });

  it("getErrorsByPortal should return errors for NSQ", () => {
    const nsqErrors = getErrorsByPortal("NSQ");
    expect(nsqErrors.length).toBeGreaterThan(0);
    for (const e of nsqErrors) {
      expect(e.portal).toBe("NSQ");
    }
  });

  it("getErrorsBySeverity should return P0 errors", () => {
    const p0Errors = getErrorsBySeverity("P0");
    expect(p0Errors.length).toBeGreaterThan(0);
    for (const e of p0Errors) {
      expect(e.severity).toBe("P0");
    }
  });

  it("searchErrors should find errors by Arabic keyword", () => {
    const results = searchErrors("جلسة");
    expect(results.length).toBeGreaterThan(0);
  });

  it("searchErrors should find errors by error code", () => {
    const results = searchErrors("SYS-AUTH");
    expect(results.length).toBeGreaterThan(0);
  });
});

describe("Error Catalog — Statistics", () => {
  it("getErrorStats should return correct total", () => {
    const stats = getErrorStats();
    expect(stats.total).toBe(ERROR_CATALOG.length);
  });

  it("getErrorStats should have all categories", () => {
    const stats = getErrorStats();
    expect(Object.keys(stats.byCategory).length).toBeGreaterThan(0);
  });

  it("getErrorStats should have all portals", () => {
    const stats = getErrorStats();
    expect(Object.keys(stats.byPortal)).toContain("SYS");
    expect(Object.keys(stats.byPortal)).toContain("NSQ");
  });

  it("getErrorStats category totals should sum to total", () => {
    const stats = getErrorStats();
    const categorySum = Object.values(stats.byCategory).reduce((a, b) => a + b, 0);
    expect(categorySum).toBe(stats.total);
  });
});

describe("Error Catalog — Validation", () => {
  it("validateCatalog should pass with no issues", () => {
    const result = validateCatalog();
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// APP ERROR TESTS
// ═══════════════════════════════════════════════════════════════════════════════

describe("AppError", () => {
  it("should create an error with catalog code", () => {
    const error = new AppError("SYS-AUTH-401-001");
    expect(error).toBeInstanceOf(Error);
    expect(error.errorCode).toBe("SYS-AUTH-401-001");
    expect(error.httpStatus).toBe(401);
  });

  it("should have Arabic message from catalog", () => {
    const error = new AppError("SYS-AUTH-401-001");
    expect(error.message.length).toBeGreaterThan(0);
  });

  it("should support custom context", () => {
    const error = new AppError("SYS-AUTH-401-001", { context: { userId: "123" } });
    expect(error.context).toEqual({ userId: "123" });
  });

  it("should serialize to safe user response (no sensitive data)", () => {
    const error = new AppError("SYS-AUTH-401-001", { context: { password: "secret123" } });
    const json = error.toUserResponse();
    expect(json.error.code).toBe("SYS-AUTH-401-001");
    expect(json.error.requestId).toBeDefined();
    // User response should NOT include context
    expect((json as any).diagnostic).toBeUndefined();
  });

  it("should serialize to full diagnostic for dev", () => {
    const error = new AppError("SYS-AUTH-401-001", { context: { userId: "123" } });
    const json = error.toDiagnostic();
    expect(json.error.code).toBe("SYS-AUTH-401-001");
    expect(json.diagnostic.context).toEqual({ userId: "123" });
  });

  it("should handle unknown error codes gracefully", () => {
    const error = new AppError("UNKNOWN-CODE-999-999");
    expect(error.errorCode).toBe("UNKNOWN-CODE-999-999");
    expect(error.httpStatus).toBe(500); // default
  });

  it("should generate a unique requestId", () => {
    const error1 = new AppError("SYS-AUTH-401-001");
    const error2 = new AppError("SYS-AUTH-401-001");
    expect(error1.requestId).not.toBe(error2.requestId);
  });

  it("should have a timestamp", () => {
    const before = Date.now();
    const error = new AppError("SYS-AUTH-401-001");
    const after = Date.now();
    expect(error.timestamp).toBeGreaterThanOrEqual(before);
    expect(error.timestamp).toBeLessThanOrEqual(after);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// ROUTE RESOLVER TESTS
// ═══════════════════════════════════════════════════════════════════════════════

describe("Route Resolver", () => {
  // Mock feature lookup
  const mockFeatures: Record<string, FeatureInfo> = {
    "/nasaq/dashboard": {
      key: "vendor_dashboard",
      route: "/nasaq/dashboard",
      status: "ready",
      label: "لوحة التحكم",
      requiresAuth: true,
      requiresRole: "provider",
      portal: "nasaq",
    },
    "/admin": {
      key: "admin_dashboard",
      route: "/admin",
      status: "ready",
      label: "لوحة الأدمن",
      requiresAuth: true,
      requiresRole: "admin",
      portal: "admin",
    },
    "/nasaq/invoices": {
      key: "vendor_invoices",
      route: "/nasaq/invoices",
      status: "draft",
      label: "الفواتير",
      requiresAuth: true,
      portal: "nasaq",
    },
  };
  const featureLookup = (path: string) => mockFeatures[path];

  it("resolveRoute should resolve known vendor route for authenticated provider", () => {
    const ctx: RouteContext = { path: "/nasaq/dashboard", isAuthenticated: true, userRole: "provider" };
    const result = resolveRoute(ctx, featureLookup);
    expect(result.decision).toBe("OK");
    expect(isAccessible(result)).toBe(true);
  });

  it("resolveRoute should require login for unauthenticated user", () => {
    const ctx: RouteContext = { path: "/nasaq/dashboard", isAuthenticated: false };
    const result = resolveRoute(ctx, featureLookup);
    expect(result.decision).toBe("LOGIN_REQUIRED");
    expect(requiresRedirect(result)).toBe(true);
  });

  it("resolveRoute should resolve admin routes for admin role", () => {
    const ctx: RouteContext = { path: "/admin", isAuthenticated: true, userRole: "admin" };
    const result = resolveRoute(ctx, featureLookup);
    expect(result.decision).toBe("OK");
  });

  it("resolveRoute should block non-admin from admin routes", () => {
    const ctx: RouteContext = { path: "/admin", isAuthenticated: true, userRole: "user" };
    const result = resolveRoute(ctx, featureLookup);
    expect(result.decision).toBe("NO_PERMISSION");
    expect(getErrorPageType(result)).toBe("no-permission");
  });

  it("resolveRoute should show coming-soon for draft features", () => {
    const ctx: RouteContext = { path: "/nasaq/invoices", isAuthenticated: true, userRole: "provider" };
    const result = resolveRoute(ctx, featureLookup);
    expect(result.decision).toBe("FEATURE_SOON");
    expect(isComingSoon(result)).toBe(true);
    expect(getErrorPageType(result)).toBe("coming-soon");
  });

  it("resolveRoute should return REAL_NOT_FOUND for unknown route", () => {
    const ctx: RouteContext = { path: "/completely/fake/route", isAuthenticated: true };
    const result = resolveRoute(ctx, featureLookup);
    expect(result.decision).toBe("REAL_NOT_FOUND");
    expect(getErrorPageType(result)).toBe("not-found");
  });

  it("isAccessible should return false for non-OK decisions", () => {
    const ctx: RouteContext = { path: "/nasaq/dashboard", isAuthenticated: false };
    const result = resolveRoute(ctx, featureLookup);
    expect(isAccessible(result)).toBe(false);
  });
});
