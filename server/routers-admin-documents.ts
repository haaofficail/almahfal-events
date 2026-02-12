import { adminProcedure } from "./_core/procedures";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * routers-admin-documents.ts
 * إجراءات مراجعة الوثائق للأدمن
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { vendorDocuments, facilities, users } from "../drizzle/schema";
import { eq, and, desc, inArray, or, like, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// Admin procedure - يتحقق من أن المستخدم مسؤول
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'يجب أن تكون مسؤولاً للوصول إلى هذه الميزة' });
  }
  return next({ ctx });
});

export const adminDocumentsRouter = router({
  // جلب الوثائق المعلقة (Pending)
  getPendingDocuments: adminProcedure
    .input(z.object({
      status: z.enum(["pending", "approved", "rejected", "expired"]).optional(),
      documentType: z.enum([
        "commercial_register",
        "municipal_license",
        "vat_certificate",
        "national_id",
        "freelance_certificate",
        "insurance_certificate",
        "health_certificate",
        "civil_defense_certificate",
        "other"
      ]).optional(),
      search: z.string().optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const offset = (input.page - 1) * input.limit;

      // بناء الشروط
      const conditions = [];
      if (input.status) {
        conditions.push(eq(vendorDocuments.status, input.status));
      }
      if (input.documentType) {
        conditions.push(eq(vendorDocuments.documentType, input.documentType));
      }

      // جلب الوثائق مع بيانات المورد
      const documents = await db
        .select({
          id: vendorDocuments.id,
          userId: vendorDocuments.userId,
          documentType: vendorDocuments.documentType,
          documentName: vendorDocuments.documentName,
          documentNumber: vendorDocuments.documentNumber,
          issueDate: vendorDocuments.issueDate,
          expiryDate: vendorDocuments.expiryDate,
          issuingAuthority: vendorDocuments.issuingAuthority,
          fileUrl: vendorDocuments.fileUrl,
          fileType: vendorDocuments.fileType,
          fileSize: vendorDocuments.fileSize,
          status: vendorDocuments.status,
          rejectionReason: vendorDocuments.rejectionReason,
          reviewedBy: vendorDocuments.reviewedBy,
          reviewedAt: vendorDocuments.reviewedAt,
          createdAt: vendorDocuments.createdAt,
          updatedAt: vendorDocuments.updatedAt,
          // بيانات المورد
          vendorName: users.name,
          vendorEmail: users.email,
          vendorPhone: users.phone,
        })
        .from(vendorDocuments)
        .leftJoin(users, eq(vendorDocuments.userId, users.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(vendorDocuments.createdAt))
        .limit(input.limit)
        .offset(offset);

      // عد الإجمالي
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(vendorDocuments)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return {
        documents,
        total: count,
        page: input.page,
        limit: input.limit,
        totalPages: Math.ceil(count / input.limit),
      };
    }),

  // جلب تفاصيل وثيقة واحدة
  getDocumentDetails: adminProcedure
    .input(z.object({ documentId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // جلب الوثيقة
      const [document] = await db
        .select({
          id: vendorDocuments.id,
          userId: vendorDocuments.userId,
          documentType: vendorDocuments.documentType,
          documentName: vendorDocuments.documentName,
          documentNumber: vendorDocuments.documentNumber,
          issueDate: vendorDocuments.issueDate,
          expiryDate: vendorDocuments.expiryDate,
          issuingAuthority: vendorDocuments.issuingAuthority,
          fileUrl: vendorDocuments.fileUrl,
          fileType: vendorDocuments.fileType,
          fileSize: vendorDocuments.fileSize,
          status: vendorDocuments.status,
          rejectionReason: vendorDocuments.rejectionReason,
          reviewedBy: vendorDocuments.reviewedBy,
          reviewedAt: vendorDocuments.reviewedAt,
          createdAt: vendorDocuments.createdAt,
          updatedAt: vendorDocuments.updatedAt,
          // بيانات المورد
          vendorName: users.name,
          vendorEmail: users.email,
          vendorPhone: users.phone,
          vendorRole: users.role,
        })
        .from(vendorDocuments)
        .leftJoin(users, eq(vendorDocuments.userId, users.id))
        .where(eq(vendorDocuments.id, input.documentId))
        .limit(1);

      if (!document) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الوثيقة غير موجودة" });
      }

      // جلب المنشآت التابعة للمورد
      const vendorFacilities = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, document.userId));

      return {
        document,
        facilities: vendorFacilities,
      };
    }),

  // قبول وثيقة
  approveDocument: adminProcedure
    .input(z.object({ documentId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db
        .update(vendorDocuments)
        .set({
          status: "approved",
          reviewedBy: ctx.user.id,
          reviewedAt: new Date(),
          rejectionReason: null,
        })
        .where(eq(vendorDocuments.id, input.documentId));

      return { success: true };
    }),

  // رفض وثيقة (مع سبب إلزامي)
  rejectDocument: adminProcedure
    .input(z.object({
      documentId: zLocalizedNumber(),
      rejectionReason: z.string().min(10, "سبب الرفض يجب أن يكون 10 أحرف على الأقل"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db
        .update(vendorDocuments)
        .set({
          status: "rejected",
          reviewedBy: ctx.user.id,
          reviewedAt: new Date(),
          rejectionReason: input.rejectionReason,
        })
        .where(eq(vendorDocuments.id, input.documentId));

      return { success: true };
    }),

  // جلب المنشآت المعلقة (Pending Facilities)
  getPendingFacilities: adminProcedure
    .input(z.object({
      status: z.enum(["pending", "verified", "rejected"]).optional(),
      city: z.string().optional(),
      search: z.string().optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const offset = (input.page - 1) * input.limit;

      // بناء الشروط
      const conditions = [];
      if (input.status) {
        conditions.push(eq(facilities.legalVerificationStatus, input.status));
      }
      if (input.city) {
        conditions.push(eq(facilities.city, input.city));
      }
      if (input.search) {
        conditions.push(like(facilities.name, `%${input.search}%`));
      }

      // جلب المنشآت مع بيانات المالك
      const facilitiesList = await db
        .select({
          id: facilities.id,
          name: facilities.name,
          ownerId: facilities.ownerId,
          city: facilities.city,
          region: facilities.region,
          commercialRegister: facilities.commercialRegister,
          activityLicense: facilities.activityLicense,
          taxNumber: facilities.taxNumber,
          legalVerificationStatus: facilities.legalVerificationStatus,
          verifiedAt: facilities.verifiedAt,
          verifiedBy: facilities.verifiedBy,
          rejectionReason: facilities.rejectionReason,
          isVerified: facilities.isVerified,
          createdAt: facilities.createdAt,
          // بيانات المالك
          ownerName: users.name,
          ownerEmail: users.email,
          ownerPhone: users.phone,
        })
        .from(facilities)
        .leftJoin(users, eq(facilities.ownerId, users.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(facilities.createdAt))
        .limit(input.limit)
        .offset(offset);

      // عد الإجمالي
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(facilities)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return {
        facilities: facilitiesList,
        total: count,
        page: input.page,
        limit: input.limit,
        totalPages: Math.ceil(count / input.limit),
      };
    }),

  // قبول منشأة
  approveFacility: adminProcedure
    .input(z.object({ facilityId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db
        .update(facilities)
        .set({
          legalVerificationStatus: "verified",
          isVerified: true,
          verifiedBy: ctx.user.id,
          verifiedAt: new Date(),
          rejectionReason: null,
        })
        .where(eq(facilities.id, input.facilityId));

      return { success: true };
    }),

  // رفض منشأة (مع سبب إلزامي)
  rejectFacility: adminProcedure
    .input(z.object({
      facilityId: zLocalizedNumber(),
      rejectionReason: z.string().min(10, "سبب الرفض يجب أن يكون 10 أحرف على الأقل"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db
        .update(facilities)
        .set({
          legalVerificationStatus: "rejected",
          isVerified: false,
          verifiedBy: ctx.user.id,
          verifiedAt: new Date(),
          rejectionReason: input.rejectionReason,
        })
        .where(eq(facilities.id, input.facilityId));

      return { success: true };
    }),

  // إحصائيات الوثائق
  getDocumentsStats: adminProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [stats] = await db
        .select({
          total: sql<number>`count(*)`,
          pending: sql<number>`sum(case when ${vendorDocuments.status} = 'pending' then 1 else 0 end)`,
          approved: sql<number>`sum(case when ${vendorDocuments.status} = 'approved' then 1 else 0 end)`,
          rejected: sql<number>`sum(case when ${vendorDocuments.status} = 'rejected' then 1 else 0 end)`,
          expired: sql<number>`sum(case when ${vendorDocuments.status} = 'expired' then 1 else 0 end)`,
        })
        .from(vendorDocuments);

      return stats;
    }),
});
