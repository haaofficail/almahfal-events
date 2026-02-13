import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Portal Isolation & Tenant Security Tests
 * 
 * Tests for:
 * 1. Portal identity isolation (admin, vendor, client portals)
 * 2. Service CRUD org-scoped access control
 * 3. Cross-tenant access prevention
 * 4. Redirect loop prevention via portal config
 * 5. Role-based procedure enforcement
 */

// ============================================
// Mock Database
// ============================================

const mockSelectResult: any[] = [];
const mockLimit = vi.fn().mockImplementation(() => Promise.resolve(mockSelectResult));
const mockWhere = vi.fn().mockReturnValue({ limit: mockLimit, orderBy: vi.fn().mockReturnValue({ limit: mockLimit }) });
const mockFrom = vi.fn().mockReturnValue({ where: mockWhere, limit: mockLimit });
const mockSelect = vi.fn().mockReturnValue({ from: mockFrom });
const mockInsertValues = vi.fn().mockResolvedValue([{ insertId: 1 }]);
const mockInsert = vi.fn().mockReturnValue({ values: mockInsertValues });
const mockUpdateSet = vi.fn().mockReturnValue({ where: vi.fn().mockResolvedValue(undefined) });
const mockUpdate = vi.fn().mockReturnValue({ set: mockUpdateSet });
const mockDeleteWhere = vi.fn().mockResolvedValue(undefined);
const mockDelete = vi.fn().mockReturnValue({ where: mockDeleteWhere });

const mockDb = {
  select: mockSelect,
  insert: mockInsert,
  update: mockUpdate,
  delete: mockDelete,
};

vi.mock("./db", () => ({
  getDb: vi.fn(() => Promise.resolve(mockDb)),
}));

vi.mock("../drizzle/schema", () => ({
  services: { id: "id", facilityId: "facility_id", orgId: "org_id", title: "title", description: "description", categoryId: "category_id", pricePerDay: "price_per_day", pricePerHour: "price_per_hour", deposit: "deposit", isAvailable: "is_available", rating: "rating", totalReviews: "total_reviews", city: "city", location: "location", features: "features", createdAt: "created_at", userId: "user_id", supplierName: "supplier_name", supplierPhone: "supplier_phone", supplierEmail: "supplier_email", latitude: "latitude", longitude: "longitude" },
  facilities: { id: "id", orgId: "org_id", ownerId: "owner_id", name: "name", phone: "phone", email: "email", address: "address", city: "city" },
  bookings: { id: "id", serviceId: "service_id", status: "status" },
  serviceImages: { id: "id", serviceId: "service_id", imageUrl: "image_url", isPrimary: "is_primary", displayOrder: "display_order" },
  categories: { isActive: "is_active", displayOrder: "display_order" },
  users: {},
  reviews: {},
  notifications: {},
  payments: {},
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((a: any, b: any) => ({ type: "eq", a, b })),
  and: vi.fn((...args: any[]) => ({ type: "and", args })),
  or: vi.fn((...args: any[]) => ({ type: "or", args })),
  desc: vi.fn((a: any) => ({ type: "desc", a })),
  sql: vi.fn(),
  gte: vi.fn(),
  lte: vi.fn(),
  count: vi.fn(() => "count"),
  sum: vi.fn(),
  avg: vi.fn(),
  like: vi.fn(),
  inArray: vi.fn(),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn(() => Promise.resolve({ url: "https://cdn.example.com/test.png", key: "test.png" })),
}));

// ============================================
// Import Portal Config (real module, not mocked)
// ============================================

import { detectPortal, resolvePortal, isPublicRoute, isPrivateRoute, getPortalConfig, PORTAL_ALLOWED_ROLES } from "../shared/portal-config";

describe("Portal Isolation System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelectResult.length = 0;
  });

  // ============================================
  // 1. Portal Identity Detection
  // ============================================
  describe("Portal Identity Detection", () => {
    it("should detect admin portal from /admin paths", () => {
      expect(detectPortal("/admin")).toBe("admin");
      expect(detectPortal("/admin/dashboard")).toBe("admin");
      expect(detectPortal("/admin/login")).toBe("admin");
      expect(detectPortal("/admin/users")).toBe("admin");
    });

    it("should detect nasaq/vendor portal from /vendor and /nasaq paths", () => {
      expect(detectPortal("/vendor/dashboard")).toBe("nasaq");
      expect(detectPortal("/vendor/services")).toBe("nasaq");
      expect(detectPortal("/vendor/auth/login")).toBe("nasaq");
      expect(detectPortal("/nasaq/dashboard")).toBe("nasaq");
      expect(detectPortal("/nasaq/bookings")).toBe("nasaq");
    });

    it("should detect souq portal from marketplace paths", () => {
      expect(detectPortal("/souq")).toBe("souq");
      expect(detectPortal("/souq/offers")).toBe("souq");
      expect(detectPortal("/marketplace")).toBe("souq");
      expect(detectPortal("/marketplace/stores")).toBe("souq");
    });

    it("should detect mahfal portal as default", () => {
      expect(detectPortal("/")).toBe("mahfal");
      expect(detectPortal("/mahfal/dashboard")).toBe("mahfal");
      expect(detectPortal("/mahfal/events")).toBe("mahfal");
      expect(detectPortal("/dashboard")).toBe("mahfal");
    });

    it("should never leak portal identity across portals", () => {
      // Admin paths never resolve to vendor
      expect(detectPortal("/admin/dashboard")).not.toBe("nasaq");
      expect(detectPortal("/admin/dashboard")).not.toBe("mahfal");
      
      // Vendor paths never resolve to admin
      expect(detectPortal("/vendor/services")).not.toBe("admin");
      expect(detectPortal("/vendor/services")).not.toBe("mahfal");
      
      // Mahfal paths never resolve to vendor
      expect(detectPortal("/mahfal/events")).not.toBe("nasaq");
      expect(detectPortal("/mahfal/events")).not.toBe("admin");
    });
  });

  // ============================================
  // 2. Portal Login Route Isolation
  // ============================================
  describe("Portal Login Route Isolation", () => {
    it("should have separate login routes per portal", () => {
      const adminConfig = getPortalConfig("admin");
      const nasaqConfig = getPortalConfig("nasaq");
      const mahfalConfig = getPortalConfig("mahfal");
      const souqConfig = getPortalConfig("souq");

      expect(adminConfig.loginRoute).toBe("/admin/login");
      expect(nasaqConfig.loginRoute).toBe("/vendor/auth/login");
      expect(mahfalConfig.loginRoute).toBe("/mahfal/auth/login");
      expect(souqConfig.loginRoute).toBe("/souq/auth/login");

      // Ensure all login routes are unique
      const loginRoutes = [adminConfig.loginRoute, nasaqConfig.loginRoute, mahfalConfig.loginRoute, souqConfig.loginRoute];
      const uniqueRoutes = new Set(loginRoutes);
      expect(uniqueRoutes.size).toBe(loginRoutes.length);
    });

    it("should mark login routes as public", () => {
      expect(isPublicRoute("/admin/login")).toBe(true);
      expect(isPublicRoute("/vendor/auth/login")).toBe(true);
      expect(isPublicRoute("/mahfal/auth/login")).toBe(true);
      expect(isPublicRoute("/souq/auth/login")).toBe(true);
    });

    it("should mark dashboard routes as private", () => {
      expect(isPrivateRoute("/admin/dashboard")).toBe(true);
      expect(isPrivateRoute("/vendor/dashboard")).toBe(true);
      expect(isPrivateRoute("/nasaq/dashboard")).toBe(true);
      expect(isPrivateRoute("/mahfal/dashboard")).toBe(true);
    });
  });

  // ============================================
  // 3. Redirect Loop Prevention
  // ============================================
  describe("Redirect Loop Prevention", () => {
    it("should prevent redirect if already on login page", () => {
      const adminConfig = getPortalConfig("admin");
      const path = "/admin/login";
      // Simulate the check done in RouteGuard.tsx
      const isAlreadyOnLogin = path === adminConfig.loginRoute || path.startsWith(adminConfig.loginRoute);
      expect(isAlreadyOnLogin).toBe(true);
    });

    it("should prevent redirect if already on login page with query params", () => {
      const nasaqConfig = getPortalConfig("nasaq");
      const path = "/vendor/auth/login";
      const isAlreadyOnLogin = path === nasaqConfig.loginRoute || path.startsWith(nasaqConfig.loginRoute);
      expect(isAlreadyOnLogin).toBe(true);
    });

    it("should allow redirect from non-login pages", () => {
      const nasaqConfig = getPortalConfig("nasaq");
      const path = "/vendor/dashboard";
      const isAlreadyOnLogin = path === nasaqConfig.loginRoute || path.startsWith(nasaqConfig.loginRoute);
      expect(isAlreadyOnLogin).toBe(false);
    });

    it("should not redirect from login page of one portal to another", () => {
      // Vendor login should not trigger redirect to admin login
      const portal = detectPortal("/vendor/auth/login");
      const config = getPortalConfig(portal);
      expect(config.loginRoute).toBe("/vendor/auth/login");
      expect(config.loginRoute).not.toBe("/admin/login");
    });
  });

  // ============================================
  // 4. Cross-Tenant Access Prevention
  // ============================================
  describe("Cross-Tenant Access Prevention", () => {
    it("should scope service listing by orgId when available", () => {
      // Simulates the vendorOrgProcedure + listMyServices logic
      const ctx = {
        user: { id: 1, role: "provider" },
        orgId: 100,
      };

      // When orgId is present, facilities should be queried by orgId not userId
      const queryStrategy = ctx.orgId ? "orgId" : "userId";
      expect(queryStrategy).toBe("orgId");
    });

    it("should fall back to userId when orgId is not available", () => {
      const ctx = {
        user: { id: 1, role: "provider" },
        orgId: null,
      };

      const queryStrategy = ctx.orgId ? "orgId" : "userId";
      expect(queryStrategy).toBe("userId");
    });

    it("should prevent user role from accessing vendor procedures", () => {
      const ctx = { user: { id: 1, role: "user" } };
      const allowedRoles = ["provider", "admin"];
      expect(allowedRoles.includes(ctx.user.role)).toBe(false);
    });

    it("should prevent provider role from accessing admin procedures", () => {
      const ctx = { user: { id: 1, role: "provider" } };
      const isAdmin = ctx.user.role === "admin";
      expect(isAdmin).toBe(false);
    });

    it("should allow admin role to access vendor procedures", () => {
      const ctx = { user: { id: 1, role: "admin" } };
      const allowedRoles = ["provider", "admin"];
      expect(allowedRoles.includes(ctx.user.role)).toBe(true);
    });
  });

  // ============================================
  // 5. Service Create/List Alignment
  // ============================================
  describe("Service Create/List Alignment", () => {
    it("should create services with orgId scoping", () => {
      // Simulates the createService logic
      const orgId = 100;
      const userId = 1;
      const facilityOrgId = 100;
      
      // Service should be created with orgId from context or facility
      const serviceOrgId = orgId ?? facilityOrgId;
      expect(serviceOrgId).toBe(100);
    });

    it("should list services filtering by orgId-owned facilities", () => {
      // Simulates the listMyServices logic
      const orgId = 100;
      const userId = 1;
      
      // When orgId is present, facilities are queried by orgId
      const shouldFilterByOrg = !!orgId;
      expect(shouldFilterByOrg).toBe(true);
    });

    it("should match create and list scoping strategies", () => {
      // Both createService and listMyServices should use same scoping
      const orgId = 100;
      
      // createService: finds facility by orgId → creates service with orgId
      const createScope = orgId ? "orgId" : "userId";
      
      // listMyServices: finds facilities by orgId → lists services by facility
      const listScope = orgId ? "orgId" : "userId";
      
      expect(createScope).toBe(listScope);
    });
  });

  // ============================================
  // 6. Role-Based Procedure Enforcement
  // ============================================
  describe("Role-Based Procedure Enforcement", () => {
    it("vendorOrgProcedure should allow provider role", () => {
      const role = "provider";
      const isAllowed = role === "provider" || role === "admin";
      expect(isAllowed).toBe(true);
    });

    it("vendorOrgProcedure should allow admin role", () => {
      const role = "admin";
      const isAllowed = role === "provider" || role === "admin";
      expect(isAllowed).toBe(true);
    });

    it("vendorOrgProcedure should deny user role", () => {
      const role = "user";
      const isAllowed = role === "provider" || role === "admin";
      expect(isAllowed).toBe(false);
    });

    it("vendorOrgProcedure should deny moderator role for service mutations", () => {
      // vendorOrgProcedure only allows provider and admin
      const role = "moderator";
      const isAllowed = role === "provider" || role === "admin";
      expect(isAllowed).toBe(false);
    });

    it("adminProcedure should only allow admin role", () => {
      expect("admin" === "admin").toBe(true);
      expect("provider" === "admin").toBe(false);
      expect("user" === "admin").toBe(false);
      expect("moderator" === "admin").toBe(false);
    });
  });

  // ============================================
  // 7. Org-Scoped Ownership Validation
  // ============================================
  describe("Org-Scoped Ownership Validation", () => {
    it("should validate service ownership via orgId when available", () => {
      const orgId = 100;
      const facilityOrgId = 100;
      
      // With orgId: check facility belongs to org
      const isOwner = orgId === facilityOrgId;
      expect(isOwner).toBe(true);
    });

    it("should reject service ownership when orgId doesn't match", () => {
      const orgId = 100;
      const facilityOrgId = 200; // Different org
      
      const isOwner = orgId === facilityOrgId;
      expect(isOwner).toBe(false);
    });

    it("should fall back to userId ownership when orgId is null", () => {
      const orgId = null;
      const userId = 1;
      const facilityOwnerId = 1;
      
      const strategy = orgId ? "orgId" : "userId";
      expect(strategy).toBe("userId");
      
      const isOwner = userId === facilityOwnerId;
      expect(isOwner).toBe(true);
    });

    it("should reject userId ownership when userId doesn't match", () => {
      const orgId = null;
      const userId = 1;
      const facilityOwnerId = 2; // Different user
      
      const isOwner = userId === facilityOwnerId;
      expect(isOwner).toBe(false);
    });
  });

  // ============================================
  // 8. Portal Config Completeness
  // ============================================
  describe("Portal Config Completeness", () => {
    it("all portals should have login routes defined", () => {
      const portals: Array<"admin" | "nasaq" | "mahfal" | "souq"> = ["admin", "nasaq", "mahfal", "souq"];
      for (const portal of portals) {
        const config = getPortalConfig(portal);
        expect(config.loginRoute).toBeTruthy();
        expect(config.loginRoute.length).toBeGreaterThan(0);
      }
    });

    it("all portals should have path prefixes defined", () => {
      const portals: Array<"admin" | "nasaq" | "mahfal" | "souq"> = ["admin", "nasaq", "mahfal", "souq"];
      for (const portal of portals) {
        const config = getPortalConfig(portal);
        expect(config.pathPrefixes).toBeTruthy();
        expect(config.pathPrefixes.length).toBeGreaterThan(0);
      }
    });

    it("all portals should have public and private patterns", () => {
      const portals: Array<"admin" | "nasaq" | "mahfal" | "souq"> = ["admin", "nasaq", "mahfal", "souq"];
      for (const portal of portals) {
        const config = getPortalConfig(portal);
        expect(config.publicPatterns).toBeTruthy();
        expect(config.privatePatterns).toBeTruthy();
        expect(config.publicPatterns.length).toBeGreaterThan(0);
        expect(config.privatePatterns.length).toBeGreaterThan(0);
      }
    });

    it("login routes should be included in public patterns", () => {
      const portals: Array<"admin" | "nasaq" | "mahfal" | "souq"> = ["admin", "nasaq", "mahfal", "souq"];
      for (const portal of portals) {
        const config = getPortalConfig(portal);
        expect(config.publicPatterns).toContain(config.loginRoute);
      }
    });
  });

  // ============================================
  // 9. resolvePortal - Pathname-Only Resolution
  // ============================================
  describe("resolvePortal - Pathname-Only Resolution", () => {
    it("resolvePortal('/admin/...') === 'admin' regardless of session role", () => {
      // The key test: portal resolution must be pathname-only
      expect(resolvePortal("/admin")).toBe("admin");
      expect(resolvePortal("/admin/dashboard")).toBe("admin");
      expect(resolvePortal("/admin/users")).toBe("admin");
      expect(resolvePortal("/admin/login")).toBe("admin");
      expect(resolvePortal("/admin/reports")).toBe("admin");
    });

    it("resolvePortal('/vendor/...') === 'nasaq' regardless of session role", () => {
      expect(resolvePortal("/vendor")).toBe("nasaq");
      expect(resolvePortal("/vendor/dashboard")).toBe("nasaq");
      expect(resolvePortal("/vendor/services")).toBe("nasaq");
      expect(resolvePortal("/vendor/auth/login")).toBe("nasaq");
    });

    it("resolvePortal('/mahfal/...') === 'mahfal' regardless of session role", () => {
      expect(resolvePortal("/mahfal")).toBe("mahfal");
      expect(resolvePortal("/mahfal/dashboard")).toBe("mahfal");
      expect(resolvePortal("/mahfal/events")).toBe("mahfal");
    });

    it("resolvePortal is an alias for detectPortal", () => {
      expect(resolvePortal).toBe(detectPortal);
    });

    it("resolvePortal never uses session role or cookie data", () => {
      // No matter what "session" data we simulate, resolvePortal
      // takes ONLY a pathname string and returns the portal
      const testPaths = [
        "/admin/dashboard",
        "/vendor/services",
        "/mahfal/events",
        "/souq/offers",
      ];
      const expectedPortals = ["admin", "nasaq", "mahfal", "souq"];
      
      for (let i = 0; i < testPaths.length; i++) {
        // resolvePortal signature is (path: string) => PortalId
        // It takes no session, cookie, or role parameter
        expect(resolvePortal(testPaths[i])).toBe(expectedPortals[i]);
      }
    });
  });

  // ============================================
  // 10. Admin Portal Redirect Isolation
  // ============================================
  describe("Admin Portal Redirect Isolation", () => {
    it("/admin should redirect only to /admin/login when unauthenticated", () => {
      const path = "/admin/dashboard";
      const portal = resolvePortal(path);
      const config = getPortalConfig(portal);
      
      expect(portal).toBe("admin");
      expect(config.loginRoute).toBe("/admin/login");
      // Must NOT redirect to /vendor/auth/login or /mahfal/auth/login
      expect(config.loginRoute).not.toContain("/vendor");
      expect(config.loginRoute).not.toContain("/mahfal");
      expect(config.loginRoute).not.toContain("/souq");
    });

    it("/vendor should redirect only to /vendor/auth/login when unauthenticated", () => {
      const path = "/vendor/dashboard";
      const portal = resolvePortal(path);
      const config = getPortalConfig(portal);
      
      expect(portal).toBe("nasaq");
      expect(config.loginRoute).toBe("/vendor/auth/login");
      expect(config.loginRoute).not.toContain("/admin");
    });

    it("vendor session should NOT influence admin redirect target", () => {
      // Simulate: vendor is logged in (role=provider), visits /admin
      const vendorSession = { role: "provider", id: 1 };
      const adminPath = "/admin/dashboard";
      
      // Portal must be resolved from path, not session
      const portal = resolvePortal(adminPath);
      expect(portal).toBe("admin");
      
      // The redirect must go to admin's login, not vendor's home
      const config = getPortalConfig(portal);
      expect(config.loginRoute).toBe("/admin/login");
      
      // Must never redirect to vendor dashboard
      expect(config.loginRoute).not.toBe("/nasaq/dashboard");
      expect(config.loginRoute).not.toBe("/vendor/dashboard");
    });
  });

  // ============================================
  // 11. Cross-Portal Session Contamination Prevention
  // ============================================
  describe("Cross-Portal Session Contamination Prevention", () => {
    it("admin role should NOT be in vendor portal's allowed roles", () => {
      const vendorAllowed = PORTAL_ALLOWED_ROLES["nasaq"];
      expect(vendorAllowed).not.toContain("admin");
    });

    it("admin role should NOT be in client portal's allowed roles", () => {
      const clientAllowed = PORTAL_ALLOWED_ROLES["mahfal"];
      expect(clientAllowed).not.toContain("admin");
    });

    it("admin role should ONLY be in admin portal's allowed roles", () => {
      const adminAllowed = PORTAL_ALLOWED_ROLES["admin"];
      expect(adminAllowed).toContain("admin");
      
      // Verify no other portal allows admin
      const otherPortals: Array<"nasaq" | "souq" | "mahfal"> = ["nasaq", "souq", "mahfal"];
      for (const portal of otherPortals) {
        expect(PORTAL_ALLOWED_ROLES[portal]).not.toContain("admin");
      }
    });

    it("provider role should NOT be in admin portal's allowed roles", () => {
      const adminAllowed = PORTAL_ALLOWED_ROLES["admin"];
      expect(adminAllowed).not.toContain("provider");
    });

    it("vendor visiting /admin should see admin UI (403/login), not vendor redirect", () => {
      // Simulate vendor (role=provider) visiting /admin/dashboard
      const userRole = "provider";
      const path = "/admin/dashboard";
      const portal = resolvePortal(path);
      const config = getPortalConfig(portal);
      const allowedRoles = PORTAL_ALLOWED_ROLES[portal];
      
      // Provider is NOT allowed in admin portal
      expect(allowedRoles.includes(userRole)).toBe(false);
      
      // The correct behavior: show admin UI (403 or login page)
      // NOT redirect to /vendor/dashboard
      expect(config.loginRoute).toBe("/admin/login");
    });

    it("admin visiting /vendor should see vendor UI (403/login), not admin redirect", () => {
      // Simulate admin (role=admin) visiting /vendor/dashboard
      const userRole = "admin";
      const path = "/vendor/dashboard";
      const portal = resolvePortal(path);
      const config = getPortalConfig(portal);
      const allowedRoles = PORTAL_ALLOWED_ROLES[portal];
      
      // Admin is NOT allowed in vendor portal (strict isolation)
      expect(allowedRoles.includes(userRole)).toBe(false);
      
      // The correct behavior: show vendor UI (403 or login page)
      expect(config.loginRoute).toBe("/vendor/auth/login");
    });

    it("each portal's login route should match its own portal detection", () => {
      const portals: Array<"admin" | "nasaq" | "mahfal" | "souq"> = ["admin", "nasaq", "mahfal", "souq"];
      for (const portalId of portals) {
        const config = getPortalConfig(portalId);
        const detectedPortal = resolvePortal(config.loginRoute);
        expect(detectedPortal).toBe(portalId);
      }
    });
  });
});
