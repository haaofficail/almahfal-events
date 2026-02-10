/**
 * ═══════════════════════════════════════════════════════════
 * اختبارات: getBrandAssets + finalizeAndExportAddon
 * ═══════════════════════════════════════════════════════════
 * 
 * اختبارات Additive — لا تلمس أي اختبار موجود
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ═══════════════════════════════════════════════════════════
// Part A: getBrandAssets
// ═══════════════════════════════════════════════════════════

// getBrandAssets is a client-side module, import directly
import { getBrandAssets, isValidPortalId } from "../client/src/lib/brand-assets";

describe("getBrandAssets — ربط الشعار بـ portalId", () => {

  it("يرجع شعار نسق عند تمرير 'nasaq'", () => {
    const brand = getBrandAssets("nasaq");
    expect(brand.brandName).toBe("نسق");
    expect(brand.logoUrl).toContain("PkRYyLenWeEWbSyx");
    expect(brand.logoFallbackChar).toBe("ن");
  });

  it("يرجع شعار محفل عند تمرير 'mahfal'", () => {
    const brand = getBrandAssets("mahfal");
    expect(brand.brandName).toBe("محفل");
    expect(brand.logoUrl).toContain("wQcmJmeNTDjtLIZF");
    expect(brand.logoFallbackChar).toBe("م");
  });

  it("يرجع شعار سوق عند تمرير 'souq'", () => {
    const brand = getBrandAssets("souq");
    expect(brand.brandName).toBe("سوق");
    expect(brand.logoUrl).toContain("QEZMoVfSviCtdGIW");
    expect(brand.logoFallbackChar).toBe("س");
  });

  it("يرجع شعار لوحة التحكم عند تمرير 'admin'", () => {
    const brand = getBrandAssets("admin");
    expect(brand.brandName).toBe("لوحة التحكم");
    expect(brand.logoFallbackChar).toBe("ت");
  });

  it("يرمي خطأ عند تمرير portalId غير معروف", () => {
    expect(() => getBrandAssets("unknown")).toThrow("portalId غير معروف");
  });

  it("يرمي خطأ عند تمرير string فارغ", () => {
    expect(() => getBrandAssets("")).toThrow("portalId غير معروف");
  });

  it("كل بوابة لها logoUrl فريد (لا تكرار بين نسق وسوق ومحفل)", () => {
    const nasaq = getBrandAssets("nasaq");
    const mahfal = getBrandAssets("mahfal");
    const souq = getBrandAssets("souq");
    
    expect(nasaq.logoUrl).not.toBe(mahfal.logoUrl);
    expect(nasaq.logoUrl).not.toBe(souq.logoUrl);
    expect(mahfal.logoUrl).not.toBe(souq.logoUrl);
  });

  it("كل بوابة لها brandName فريد", () => {
    const names = ["nasaq", "mahfal", "souq", "admin"].map(
      (id) => getBrandAssets(id).brandName
    );
    const unique = new Set(names);
    expect(unique.size).toBe(names.length);
  });

  it("isValidPortalId يرجع true للقيم الصحيحة", () => {
    expect(isValidPortalId("nasaq")).toBe(true);
    expect(isValidPortalId("mahfal")).toBe(true);
    expect(isValidPortalId("souq")).toBe(true);
    expect(isValidPortalId("admin")).toBe(true);
  });

  it("isValidPortalId يرجع false للقيم الخاطئة", () => {
    expect(isValidPortalId("unknown")).toBe(false);
    expect(isValidPortalId("")).toBe(false);
    expect(isValidPortalId("NASAQ")).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════
// Part B: finalizeAndExportAddon
// ═══════════════════════════════════════════════════════════

// Mock database
const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();

vi.mock("./db", () => ({
  getDb: vi.fn(() => Promise.resolve({
    select: mockSelect,
    insert: mockInsert,
    update: mockUpdate,
    delete: mockDelete,
  })),
}));

// Mock finalize-order (الأصلي) — لا نلمسه، فقط نتحقق أنه يُستدعى
vi.mock("./finalize-order", () => ({
  finalizeOrderAndExportService: vi.fn(),
}));

// Mock idempotency
vi.mock("./idempotency-system", () => ({
  withIdempotency: vi.fn(async ({ operation }) => ({
    result: await operation(),
    fromCache: false,
  })),
  generateIdempotencyKey: vi.fn(() => "test_idem_key_123"),
  checkIdempotencyKey: vi.fn(() => Promise.resolve({ isNew: true })),
  storeIdempotencyResult: vi.fn(() => Promise.resolve()),
}));

import { finalizeAndExportAddon } from "./finalize-order-addon";
import { finalizeOrderAndExportService } from "./finalize-order";

describe("finalizeAndExportAddon — تصدير الخدمة كـ Add-on", () => {

  beforeEach(() => {
    vi.clearAllMocks();

    // Default: booking exists, service exists
    mockSelect.mockReturnValue({
      from: vi.fn((table: any) => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => {
            // Determine which table is being queried based on call order
            const callCount = mockSelect.mock.calls.length;
            if (callCount <= 1) {
              // First call: bookings
              return Promise.resolve([{
                id: 1,
                serviceId: 10,
                userId: 100,
                totalPrice: "5000.00",
                status: "confirmed",
                modificationHistory: null,
                discountAmount: null,
              }]);
            } else if (callCount === 2) {
              // Second call: services
              return Promise.resolve([{
                id: 10,
                userId: 200,
                facilityId: 5,
                title: "قاعة الأفراح الكبرى",
                description: "قاعة فاخرة",
                pricePerDay: "5000.00",
                saleType: "outside_mahfal",
              }]);
            } else {
              // Subsequent calls: marketplace_offers check
              return Promise.resolve([]);
            }
          }),
        })),
        orderBy: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve([])),
        })),
      })),
    });

    mockInsert.mockReturnValue({
      values: vi.fn(() => ({
        $returningId: vi.fn(() => Promise.resolve([{ id: 999 }])),
      })),
    });

    mockUpdate.mockReturnValue({
      set: vi.fn(() => ({
        where: vi.fn(() => Promise.resolve()),
      })),
    });
  });

  it("يستدعي finalizeOrderAndExportService الأصلي", async () => {
    (finalizeOrderAndExportService as any).mockResolvedValue({
      success: true,
      bookingId: 1,
      invoiceId: 50,
      vendorTransactionId: 30,
      exportedToMarketplace: true,
    });

    const result = await finalizeAndExportAddon({
      bookingId: 1,
      userId: 200,
      userRole: "provider",
    });

    expect(finalizeOrderAndExportService).toHaveBeenCalledWith(
      expect.objectContaining({
        bookingId: 1,
        userId: 200,
        userRole: "provider",
      })
    );
    expect(result.success).toBe(true);
  });

  it("يرجع bookingId + serviceId + exportResult", async () => {
    (finalizeOrderAndExportService as any).mockResolvedValue({
      success: true,
      bookingId: 1,
      invoiceId: 50,
      vendorTransactionId: 30,
      exportedToMarketplace: true,
    });

    const result = await finalizeAndExportAddon({
      bookingId: 1,
      userId: 200,
      userRole: "provider",
    });

    expect(result.bookingId).toBe(1);
    expect(result.serviceId).toBe(10);
    expect(result.exportResult).toBeDefined();
    expect(result.exportResult.exported).toBe(true);
  });

  it("يفشل إذا كان الحجز غير موجود", async () => {
    // Override: no booking found
    mockSelect.mockReturnValue({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve([])),
        })),
      })),
    });

    const result = await finalizeAndExportAddon({
      bookingId: 999,
      userId: 200,
      userRole: "provider",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("غير موجود");
  });

  it("يفشل إذا فشل finalize الأصلي", async () => {
    (finalizeOrderAndExportService as any).mockResolvedValue({
      success: false,
      bookingId: 1,
      exportedToMarketplace: false,
      error: "فقط مقدم الخدمة أو الأدمن يمكنه إكمال الحجز",
    });

    const result = await finalizeAndExportAddon({
      bookingId: 1,
      userId: 999,
      userRole: "user",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("مقدم الخدمة");
  });

  it("لا يصدّر للسوق إذا كان saleType = inside_mahfal", async () => {
    // Override: service with inside_mahfal
    let callCount = 0;
    mockSelect.mockReturnValue({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => {
            callCount++;
            if (callCount === 1) {
              return Promise.resolve([{
                id: 1,
                serviceId: 10,
                userId: 100,
                totalPrice: "5000.00",
                status: "confirmed",
                modificationHistory: null,
                discountAmount: null,
              }]);
            } else if (callCount === 2) {
              return Promise.resolve([{
                id: 10,
                userId: 200,
                facilityId: 5,
                title: "خدمة داخلية",
                description: "خدمة داخل المحفل",
                pricePerDay: "3000.00",
                saleType: "inside_mahfal",
              }]);
            }
            return Promise.resolve([]);
          }),
        })),
        orderBy: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve([])),
        })),
      })),
    });

    (finalizeOrderAndExportService as any).mockResolvedValue({
      success: true,
      bookingId: 1,
      invoiceId: 50,
      vendorTransactionId: 30,
      exportedToMarketplace: false,
    });

    const result = await finalizeAndExportAddon({
      bookingId: 1,
      userId: 200,
      userRole: "provider",
    });

    expect(result.success).toBe(true);
    expect(result.exportResult.exported).toBe(false);
    expect(result.exportResult.skipReason).toContain("inside_mahfal");
  });

  it("يدعم Idempotency — withIdempotency يُستدعى مع المفتاح الصحيح", async () => {
    const { withIdempotency } = await import("./idempotency-system");

    (finalizeOrderAndExportService as any).mockResolvedValue({
      success: true,
      bookingId: 1,
      invoiceId: 50,
      vendorTransactionId: 30,
      exportedToMarketplace: true,
    });

    await finalizeAndExportAddon({
      bookingId: 1,
      userId: 200,
      userRole: "provider",
      idempotencyKey: "custom_key_abc",
    });

    // التحقق من أن withIdempotency استُدعي بالمفتاح الصحيح
    expect(withIdempotency).toHaveBeenCalledWith(
      expect.objectContaining({
        key: "addon_custom_key_abc",
        userId: 200,
        endpoint: "finalizeAndExportAddon",
      })
    );
  });
});
