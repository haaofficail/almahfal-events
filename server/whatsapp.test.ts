/**
 * ═══════════════════════════════════════════════════════════════
 * 📱 WhatsApp System Tests
 * Tests for WhatsApp accounts, templates, campaigns, contacts,
 * notification settings, and message log functionality
 * ═══════════════════════════════════════════════════════════════
 */
import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: {
      protocol: "https",
      headers: { origin: "https://test.example.com" },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createVendorContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "vendor-user",
    email: "vendor@example.com",
    name: "Vendor User",
    loginMethod: "manus",
    role: "vendor",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: {
      protocol: "https",
      headers: { origin: "https://test.example.com" },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("WhatsApp System", () => {
  const adminCaller = appRouter.createCaller(createAdminContext());
  const vendorCaller = appRouter.createCaller(createVendorContext());
  const unauthCaller = appRouter.createCaller(createUnauthContext());

  // ═══════════════════════════════════════
  // 1. Dashboard
  // ═══════════════════════════════════════
  describe("Dashboard", () => {
    it("should return dashboard data for admin", async () => {
      const result = await adminCaller.whatsapp.dashboard();
      expect(result).toBeDefined();
      expect(result.stats).toBeDefined();
      expect(result.recentMessages).toBeDefined();
      expect(typeof result.stats.totalAccounts).toBe("number");
      expect(typeof result.stats.activeAccounts).toBe("number");
      expect(typeof result.stats.totalMessages).toBe("number");
      expect(Array.isArray(result.recentMessages)).toBe(true);
    });

    it("should reject unauthenticated access", async () => {
      await expect(unauthCaller.whatsapp.dashboard()).rejects.toThrow();
    });
  });

  // ═══════════════════════════════════════
  // 2. Accounts
  // ═══════════════════════════════════════
  describe("Accounts", () => {
    it("should list accounts", async () => {
      const accounts = await adminCaller.whatsapp.accounts.list();
      expect(Array.isArray(accounts)).toBe(true);
    });

    it("should create a new account", async () => {
      const result = await adminCaller.whatsapp.accounts.create({
        accountName: "حساب اختبار واتساب",
        phoneNumber: "+966500000001",
        provider: "whatsapp_cloud",
        apiKey: "test-api-key-123",
        isDefault: true,
      });
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
    });

    it("should list accounts after creation", async () => {
      // Create first to ensure at least one exists
      await adminCaller.whatsapp.accounts.create({
        accountName: "حساب للقائمة-" + Date.now(),
        phoneNumber: "+966500000099",
        provider: "twilio",
      });
      const accounts = await adminCaller.whatsapp.accounts.list();
      expect(accounts.length).toBeGreaterThanOrEqual(1);
    });

    it("should reject unauthenticated account creation", async () => {
      await expect(
        unauthCaller.whatsapp.accounts.create({
          accountName: "حساب غير مصرح",
          phoneNumber: "+966500000002",
          provider: "whatsapp_business_api",
        })
      ).rejects.toThrow();
    });
  });

  // ═══════════════════════════════════════
  // 3. Templates (with correct schema)
  // ═══════════════════════════════════════
  describe("Templates", () => {
    it("should list templates", async () => {
      const templates = await adminCaller.whatsapp.templates.list();
      expect(Array.isArray(templates)).toBe(true);
    });

    it("should create a template with correct schema", async () => {
      const result = await adminCaller.whatsapp.templates.create({
        name: "قالب تأكيد الحجز",
        slug: "booking-confirmation-test-" + Date.now(),
        category: "booking_confirmed",
        bodyTemplate: "مرحباً {{customerName}}، تم تأكيد حجزك رقم {{bookingId}} بتاريخ {{date}}.",
      });
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.success).toBe(true);
    });

    it("should list templates after creation", async () => {
      // Create first to ensure at least one exists
      const slug = "list-test-" + Date.now();
      await adminCaller.whatsapp.templates.create({
        name: "قالب اختبار القائمة",
        slug,
        category: "custom",
        bodyTemplate: "مرحباً {{name}}",
      });
      const templates = await adminCaller.whatsapp.templates.list();
      expect(templates.length).toBeGreaterThanOrEqual(1);
    });

    it("should reject unauthenticated template creation", async () => {
      await expect(
        unauthCaller.whatsapp.templates.create({
          name: "قالب غير مصرح",
          slug: "unauthorized-template",
          category: "custom",
          bodyTemplate: "test",
        })
      ).rejects.toThrow();
    });
  });

  // ═══════════════════════════════════════
  // 4. Notification Settings
  // ═══════════════════════════════════════
  describe("Notification Settings", () => {
    it("should list notification settings", async () => {
      const settings = await adminCaller.whatsapp.notificationSettings.list();
      expect(Array.isArray(settings)).toBe(true);
    });

    it("should upsert a notification setting", async () => {
      const result = await adminCaller.whatsapp.notificationSettings.upsert({
        eventType: "client_booking_confirmed",
        targetRole: "client",
        isEnabled: true,
        reminderHours: 24,
      });
      expect(result).toBeDefined();
    });

    it("should persist notification setting", async () => {
      const settings = await adminCaller.whatsapp.notificationSettings.list();
      const confirmed = settings.find(
        (s: any) => s.eventType === "client_booking_confirmed" && s.targetRole === "client"
      );
      expect(confirmed).toBeDefined();
      expect(confirmed?.isEnabled).toBe(true);
    });
  });

  // ═══════════════════════════════════════
  // 5. Contact Groups
  // ═══════════════════════════════════════
  describe("Contact Groups", () => {
    it("should list contact groups", async () => {
      const groups = await adminCaller.whatsapp.contactGroups.list();
      expect(Array.isArray(groups)).toBe(true);
    });

    it("should create a contact group", async () => {
      const result = await adminCaller.whatsapp.contactGroups.create({
        name: "عملاء VIP",
        description: "مجموعة العملاء المميزين",
        color: "#FFD700",
      });
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
    });

    it("should list groups after creation", async () => {
      const groups = await adminCaller.whatsapp.contactGroups.list();
      expect(groups.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ═══════════════════════════════════════
  // 6. Contacts
  // ═══════════════════════════════════════
  describe("Contacts", () => {
    it("should list contacts", async () => {
      const contacts = await adminCaller.whatsapp.contacts.list({});
      expect(Array.isArray(contacts)).toBe(true);
    });

    it("should create a contact", async () => {
      const result = await adminCaller.whatsapp.contacts.create({
        phone: "+966500000010",
        firstName: "أحمد",
        lastName: "محمد",
      });
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
    });

    it("should search contacts by phone", async () => {
      const contacts = await adminCaller.whatsapp.contacts.list({ search: "+966500000010" });
      expect(contacts.length).toBeGreaterThanOrEqual(1);
    });

    it("should bulk create contacts", async () => {
      const result = await adminCaller.whatsapp.contacts.bulkCreate({
        contacts: [
          { phone: "+966500000011", firstName: "سارة" },
          { phone: "+966500000012", firstName: "فاطمة" },
          { phone: "+966500000013", firstName: "خالد" },
        ],
      });
      expect(result).toBeDefined();
      expect(result.created).toBeGreaterThanOrEqual(3);
    });
  });

  // ═══════════════════════════════════════
  // 7. Campaigns
  // ═══════════════════════════════════════
  describe("Campaigns", () => {
    it("should list campaigns", async () => {
      const campaigns = await adminCaller.whatsapp.campaigns.list();
      expect(Array.isArray(campaigns)).toBe(true);
    });

    it("should reject unauthenticated campaign listing", async () => {
      await expect(unauthCaller.whatsapp.campaigns.list()).rejects.toThrow();
    });
  });

  // ═══════════════════════════════════════
  // 8. Messages Log
  // ═══════════════════════════════════════
  describe("Messages Log", () => {
    it("should list messages", async () => {
      const messages = await adminCaller.whatsapp.messages.list({});
      expect(Array.isArray(messages)).toBe(true);
    });

    it("should return message stats", async () => {
      const stats = await adminCaller.whatsapp.messages.stats();
      expect(Array.isArray(stats)).toBe(true);
    });
  });

  // ═══════════════════════════════════════
  // 9. Vendor Accounts (Nasaq) - requires facilityId
  // ═══════════════════════════════════════
  describe("Vendor Accounts", () => {
    it("should list vendor accounts with facilityId", async () => {
      const accounts = await vendorCaller.whatsapp.vendorAccounts.list({ facilityId: 1 });
      expect(Array.isArray(accounts)).toBe(true);
    });

    it("should reject unauthenticated vendor account listing", async () => {
      await expect(
        unauthCaller.whatsapp.vendorAccounts.list({ facilityId: 1 })
      ).rejects.toThrow();
    });
  });
});
