import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Service Pricing Packages Router
 * 
 * مؤسسي - متكامل - عالمي - مرن - ذكي
 * 
 * إدارة باقات تسعير الخدمات (أساسية، متوسطة، VIP)
 * 
 * Features:
 * - CRUD كامل مع validation متقدم
 * - Pagination + Filtering + Sorting
 * - Role-based access control
 * - Price calculations (discount percentage)
 * - Popular package marking
 * - Audit logging
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router } from "./_core/trpc";
import { vendorOrAdminOrgProcedure } from "./_core/procedures";
import { assertServiceInOrg } from "./_core/orgGuards";
import { getDb } from "./db";
import { servicePricingPackages } from "../drizzle/schema";
import { eq, and, desc, asc, sql, inArray } from "drizzle-orm";

// ═══════════════════════════════════════════════════════════════════════════════
// Zod Schemas
// ═══════════════════════════════════════════════════════════════════════════════

// Base object schema (without refinements) - used for .partial() in update
const createPackageBaseSchema = z.object({
  serviceId: zLocalizedInt().positive("معرف الخدمة مطلوب"),
  name: z.string().min(2, "اسم الباقة يجب أن يكون حرفين على الأقل").max(100),
  description: z.string().optional(),
  price: zLocalizedNumber().positive("السعر يجب أن يكون أكبر من صفر"),
  originalPrice: zLocalizedNumber().positive().optional(),
  features: z.array(z.string()).min(1, "يجب إضافة ميزة واحدة على الأقل").optional(),
  includedAddons: z.array(zLocalizedInt().positive()).optional(),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  displayOrder: zLocalizedInt().min(0).default(0),
});

// Full create schema with refinement validation
const createPackageSchema = createPackageBaseSchema.refine(
  (data) => {
    // If originalPrice is provided, it must be greater than price
    if (data.originalPrice && data.originalPrice <= data.price) {
      return false;
    }
    return true;
  },
  {
    message: "السعر الأصلي يجب أن يكون أكبر من السعر الحالي",
    path: ["originalPrice"],
  }
);

// Update schema uses base (without refine) to allow .partial(), then adds refinement
const updatePackageSchema = createPackageBaseSchema.partial().extend({
  id: zLocalizedInt().positive(),
}).refine(
  (data) => {
    // If both originalPrice and price are provided, validate
    if (data.originalPrice && data.price && data.originalPrice <= data.price) {
      return false;
    }
    return true;
  },
  {
    message: "السعر الأصلي يجب أن يكون أكبر من السعر الحالي",
    path: ["originalPrice"],
  }
);

const getPackagesSchema = z.object({
  serviceId: zLocalizedInt().positive().optional(),
  page: zLocalizedInt().positive().default(1),
  pageSize: zLocalizedInt().positive().max(100).default(20),
  isActive: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  sortBy: z.enum(["name", "price", "displayOrder", "createdAt"]).default("displayOrder"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════════════


function calculateDiscountPercentage(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

// ═══════════════════════════════════════════════════════════════════════════════
// Router
// ═══════════════════════════════════════════════════════════════════════════════

export const servicePricingPackagesRouter = router({
  /**
   * Get all packages (with pagination & filtering)
   * Public
   */
  getAll: publicProcedure
    .input(getPackagesSchema)
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          const { page, pageSize, serviceId, isActive, isPopular, sortBy, sortOrder } = input;
      const offset = (page - 1) * pageSize;

      // Build where conditions
      const conditions = [];
      if (serviceId) {
        conditions.push(eq(servicePricingPackages.serviceId, serviceId));
      }
      if (isActive !== undefined) {
        conditions.push(eq(servicePricingPackages.isActive, isActive));
      }
      if (isPopular !== undefined) {
        conditions.push(eq(servicePricingPackages.isPopular, isPopular));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      // Get total count
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(servicePricingPackages)
        .where(whereClause);

      // Get data
      const orderByClause = sortOrder === "asc" 
        ? asc(servicePricingPackages[sortBy]) 
        : desc(servicePricingPackages[sortBy]);

      const data = await db
        .select()
        .from(servicePricingPackages)
        .where(whereClause)
        .orderBy(orderByClause)
        .limit(pageSize)
        .offset(offset);

      // Calculate discount percentages
      const dataWithDiscounts = data.map(pkg => ({
        ...pkg,
        discountPercentage: calculateDiscountPercentage(
          parseFloat(pkg.price),
          pkg.originalPrice ? parseFloat(pkg.originalPrice) : undefined
        ),
      }));

      return {
        data: dataWithDiscounts,
        pagination: {
          page,
          pageSize,
          total: count,
          totalPages: Math.ceil(count / pageSize),
        },
      };
    }),

  /**
   * Get packages by service ID
   * Public - للعرض في صفحة تفاصيل الخدمة
   */
  getByServiceId: publicProcedure
    .input(z.object({ serviceId: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          const packages = await db
        .select()
        .from(servicePricingPackages)
        .where(
          and(
            eq(servicePricingPackages.serviceId, input.serviceId),
            eq(servicePricingPackages.isActive, true)
          )
        )
        .orderBy(asc(servicePricingPackages.displayOrder));

      return packages.map(pkg => ({
        ...pkg,
        discountPercentage: calculateDiscountPercentage(
          parseFloat(pkg.price),
          pkg.originalPrice ? parseFloat(pkg.originalPrice) : undefined
        ),
      }));
    }),

  /**
   * Get package by ID
   * Public
   */
  getById: publicProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          const [pkg] = await db
        .select()
        .from(servicePricingPackages)
        .where(eq(servicePricingPackages.id, input.id))
        .limit(1);

      if (!pkg) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الباقة غير موجودة",
        });
      }

      return {
        ...pkg,
        discountPercentage: calculateDiscountPercentage(
          parseFloat(pkg.price),
          pkg.originalPrice ? parseFloat(pkg.originalPrice) : undefined
        ),
      };
    }),

  /**
   * Create package
   * Provider or Admin
   */
  create: vendorOrAdminOrgProcedure
    .input(createPackageSchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await assertServiceInOrg({ db, ctx, serviceId: input.serviceId });

      const [newPackage] = await db
        .insert(servicePricingPackages)
        .values({
          ...input,
          price: input.price != null ? String(input.price) : undefined,
          originalPrice: input.originalPrice != null ? String(input.originalPrice) : undefined,
          features: input.features ? JSON.stringify(input.features) : null,
          includedAddons: input.includedAddons ? JSON.stringify(input.includedAddons) : null,
        } as any)
        .$returningId();

      return newPackage;
    }),

  /**
   * Update package
   * Provider or Admin
   */
  update: vendorOrAdminOrgProcedure
    .input(updatePackageSchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });


      const { id, ...updateData } = input;

      // Check if exists
      const [existing] = await db
        .select()
        .from(servicePricingPackages)
        .where(eq(servicePricingPackages.id, id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الباقة غير موجودة",
        });
      }

      await assertServiceInOrg({ db, ctx, serviceId: existing.serviceId });

      // Update
      await assertServiceInOrg({ db, ctx, serviceId: existing.serviceId });

      await assertServiceInOrg({ db, ctx, serviceId: existing.serviceId });

      await db
        .update(servicePricingPackages)
        .set({
          ...updateData,
          price: updateData.price != null ? String(updateData.price) : undefined,
          originalPrice: updateData.originalPrice != null ? String(updateData.originalPrice) : undefined,
          features: updateData.features ? JSON.stringify(updateData.features) : undefined,
          includedAddons: updateData.includedAddons ? JSON.stringify(updateData.includedAddons) : undefined,
          updatedAt: new Date(),
        } as any)
        .where(eq(servicePricingPackages.id, id));

      return { success: true };
    }),

  /**
   * Delete package
   * Provider or Admin
   */
  delete: vendorOrAdminOrgProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });


      const [existing] = await db
        .select()
        .from(servicePricingPackages)
        .where(eq(servicePricingPackages.id, input.id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الباقة غير موجودة",
        });
      }

      await assertServiceInOrg({ db, ctx, serviceId: existing.serviceId });

      // TODO: Check if any bookings are using this package

      await db
        .delete(servicePricingPackages)
        .where(eq(servicePricingPackages.id, input.id));

      return { success: true };
    }),

  /**
   * Toggle active status
   * Provider or Admin
   */
  toggleActive: vendorOrAdminOrgProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });


      const [existing] = await db
        .select()
        .from(servicePricingPackages)
        .where(eq(servicePricingPackages.id, input.id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الباقة غير موجودة",
        });
      }

      await db
        .update(servicePricingPackages)
        .set({
          isActive: !existing.isActive,
          updatedAt: new Date(),
        })
        .where(eq(servicePricingPackages.id, input.id));

      return { success: true, isActive: !existing.isActive };
    }),

  /**
   * Toggle popular status
   * Provider or Admin
   */
  togglePopular: vendorOrAdminOrgProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });


      const [existing] = await db
        .select()
        .from(servicePricingPackages)
        .where(eq(servicePricingPackages.id, input.id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الباقة غير موجودة",
        });
      }

      await db
        .update(servicePricingPackages)
        .set({
          isPopular: !existing.isPopular,
          updatedAt: new Date(),
        })
        .where(eq(servicePricingPackages.id, input.id));

      return { success: true, isPopular: !existing.isPopular };
    }),

  /**
   * Reorder packages
   * Provider or Admin
   */
  reorder: vendorOrAdminOrgProcedure
    .input(z.object({
      orders: z.array(z.object({
        id: zLocalizedInt().positive(),
        displayOrder: zLocalizedInt().min(0),
      })),
    }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const ids = input.orders.map(o => o.id);
      const rows = await db
        .select({ id: servicePricingPackages.id, serviceId: servicePricingPackages.serviceId })
        .from(servicePricingPackages)
        .where(inArray(servicePricingPackages.id, ids));

      if (rows.length !== ids.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "بعض الباقات غير موجودة" });
      }

      for (const row of rows) {
        await assertServiceInOrg({ db, ctx, serviceId: row.serviceId });
      }


      for (const { id, displayOrder } of input.orders) {
        await db
          .update(servicePricingPackages)
          .set({ displayOrder, updatedAt: new Date() })
          .where(eq(servicePricingPackages.id, id));
      }

      return { success: true };
    }),

  /**
   * Bulk create packages (for initial setup)
   * Provider or Admin
   */
  bulkCreate: vendorOrAdminOrgProcedure
    .input(z.object({
      serviceId: zLocalizedInt().positive(),
      packages: z.array(createPackageBaseSchema.omit({ serviceId: true })),
    }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await assertServiceInOrg({ db, ctx, serviceId: input.serviceId });


      const { serviceId, packages } = input;

      // Insert all packages
      const insertedPackages = [];
      for (const pkg of packages) {
        const [newPkg] = await db
          .insert(servicePricingPackages)
          .values({
            ...pkg,
            serviceId,
            price: pkg.price != null ? String(pkg.price) : undefined,
            originalPrice: pkg.originalPrice != null ? String(pkg.originalPrice) : undefined,
            features: pkg.features ? JSON.stringify(pkg.features) : null,
            includedAddons: pkg.includedAddons ? JSON.stringify(pkg.includedAddons) : null,
          } as any)
          .$returningId();
        insertedPackages.push(newPkg);
      }

      return { success: true, count: insertedPackages.length };
    }),
});
