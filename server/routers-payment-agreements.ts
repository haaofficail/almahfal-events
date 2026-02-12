import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Payment Agreements Router - نظام الدفع المرن خارج المنصة
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * يوفر APIs لإدارة اتفاقيات الدفع الموثقة بين العميل ومقدم الخدمة
 * - إنشاء اتفاقيات دفع مرنة (نقدي، تحويل، أقساط، شيك، آجل)
 * - رفع إثباتات الدفع (صور إيصالات، تحويلات، شيكات)
 * - تأكيد الدفعات من مقدم الخدمة
 * - تتبع حالة الدفع والأقساط
 * - سجل أحداث الدفع (Timeline)
 */

import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { storagePut } from "./storage";
import crypto from "crypto";

/**
 * Payment Agreements Router
 */
export const paymentAgreementsRouter = router({
  /**
   * إنشاء اتفاقية دفع موثقة
   * يستخدمها العميل عند إنشاء حجز جديد
   */
  createAgreement: protectedProcedure
    .input(
      z.object({
        bookingId: zLocalizedNumber(),
        facilityId: zLocalizedNumber(),
        totalAmount: z.string(), // decimal as string
        paymentMethod: z.enum(["cash", "bank_transfer", "installments", "check", "deferred", "mixed"]),
        
        // للأقساط
        installmentsCount: zLocalizedNumber().optional(),
        installmentAmount: z.string().optional(),
        installmentFrequency: z.enum(["weekly", "monthly", "custom"]).optional(),
        
        // الشروط
        terms: z.string().optional(),
        notes: z.string().optional(),
        dueDate: zLocalizedNumber().optional(), // Unix timestamp
      })
    )
    .mutation(async ({ ctx, input }) => {
      // التحقق من الحجز
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // التحقق من أن المستخدم هو صاحب الحجز
      if (booking.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بإنشاء اتفاقية لهذا الحجز" });
      }

      // إنشاء hash للتوثيق
      const agreementHash = crypto
        .createHash("sha256")
        .update(`${input.bookingId}-${ctx.user.id}-${input.facilityId}-${Date.now()}`)
        .digest("hex");

      // إنشاء الاتفاقية
      const agreement = await db.createPaymentAgreement({
        bookingId: input.bookingId,
        customerId: ctx.user.id,
        vendorId: booking.providerId!,
        facilityId: input.facilityId,
        totalAmount: input.totalAmount,
        paidAmount: "0.00",
        remainingAmount: input.totalAmount,
        paymentMethod: input.paymentMethod,
        status: "pending",
        installmentsCount: input.installmentsCount,
        installmentAmount: input.installmentAmount,
        installmentFrequency: input.installmentFrequency,
        terms: input.terms,
        notes: input.notes,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        customerAgreedAt: new Date(),
        agreementHash,
      });

      // إنشاء الأقساط إذا كانت الطريقة installments
      if (input.paymentMethod === "installments" && input.installmentsCount && input.installmentAmount) {
        const installments = [];
        const now = Date.now();
        const frequencyMs = input.installmentFrequency === "weekly" ? 7 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;

        for (let i = 1; i <= input.installmentsCount; i++) {
          installments.push({
            agreementId: agreement.id,
            installmentNumber: i,
            amount: input.installmentAmount,
            dueDate: new Date(now + i * frequencyMs),
            status: "pending" as const,
          });
        }

        await db.createAgreementInstallments(installments);
      }

      // تسجيل الحدث في Timeline
      await db.createPaymentTimelineEvent({
        agreementId: agreement.id,
        eventType: "agreement_created",
        actorId: ctx.user.id,
        actorRole: "customer",
        amount: input.totalAmount,
        description: `تم إنشاء اتفاقية دفع ${input.paymentMethod}`,
        metadata: { bookingId: input.bookingId },
      });

      return { agreement, success: true };
    }),

  /**
   * جلب اتفاقيات الدفع الخاصة بالعميل
   */
  getMyAgreements: protectedProcedure
    .input(
      z.object({
        status: z.enum(["pending", "partial", "completed", "disputed", "cancelled"]).optional(),
        limit: zLocalizedNumber().default(20),
        offset: zLocalizedNumber().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const agreements = await db.getCustomerPaymentAgreements(ctx.user.id, {
        status: input.status,
        limit: input.limit,
        offset: input.offset,
      });

      return { agreements };
    }),

  /**
   * جلب اتفاقيات الدفع الخاصة بمقدم الخدمة
   */
  getVendorAgreements: protectedProcedure
    .input(
      z.object({
        facilityId: zLocalizedNumber().optional(),
        status: z.enum(["pending", "partial", "completed", "disputed", "cancelled"]).optional(),
        limit: zLocalizedNumber().default(20),
        offset: zLocalizedNumber().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const agreements = await db.getVendorPaymentAgreements(ctx.user.id, {
        facilityId: input.facilityId,
        status: input.status,
        limit: input.limit,
        offset: input.offset,
      });

      return { agreements };
    }),

  /**
   * جلب تفاصيل اتفاقية دفع مع Timeline
   */
  getAgreementDetails: protectedProcedure
    .input(z.object({ agreementId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const agreement = await db.getPaymentAgreementById(input.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية
      if (agreement.customerId !== ctx.user.id && agreement.vendorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بعرض هذه الاتفاقية" });
      }

      // جلب الأقساط
      const installments = await db.getAgreementInstallments(input.agreementId);

      // جلب الإثباتات
      const proofs = await db.getAgreementProofs(input.agreementId);

      // جلب Timeline
      const timeline = await db.getAgreementTimeline(input.agreementId);

      return { agreement, installments, proofs, timeline };
    }),

  /**
   * رفع إثبات دفع (صورة إيصال، تحويل، شيك، إلخ)
   */
  uploadProof: protectedProcedure
    .input(
      z.object({
        agreementId: zLocalizedNumber(),
        installmentId: zLocalizedNumber().optional(),
        type: z.enum(["receipt", "transfer_proof", "check_image", "invoice", "other"]),
        fileData: z.string(), // base64
        fileName: z.string(),
        mimeType: z.string(),
        amount: z.string().optional(),
        paymentDate: zLocalizedNumber().optional(), // Unix timestamp
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const agreement = await db.getPaymentAgreementById(input.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية (العميل فقط)
      if (agreement.customerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك برفع إثبات لهذه الاتفاقية" });
      }

      // رفع الملف إلى S3
      const fileBuffer = Buffer.from(input.fileData, "base64");
      const fileKey = `payment-proofs/${agreement.id}/${Date.now()}-${input.fileName}`;
      const { url: fileUrl } = await storagePut(fileKey, fileBuffer, input.mimeType);

      // حفظ الإثبات في قاعدة البيانات
      const proof = await db.createPaymentProof({
        agreementId: input.agreementId,
        installmentId: input.installmentId,
        uploadedBy: ctx.user.id,
        uploaderRole: "customer",
        type: input.type,
        fileUrl,
        fileKey,
        fileName: input.fileName,
        fileSize: fileBuffer.length,
        mimeType: input.mimeType,
        amount: input.amount,
        paymentDate: input.paymentDate ? new Date(input.paymentDate) : undefined,
        notes: input.notes,
        status: "pending",
      });

      // تسجيل الحدث في Timeline
      await db.createPaymentTimelineEvent({
        agreementId: input.agreementId,
        eventType: "proof_uploaded",
        actorId: ctx.user.id,
        actorRole: "customer",
        amount: input.amount,
        description: `تم رفع إثبات دفع (${input.type})`,
        metadata: { proofId: proof.id, installmentId: input.installmentId },
      });

      // إرسال إشعار لمقدم الخدمة
      await db.createNotification({
        userId: agreement.vendorId,
        type: "payment_proof_uploaded",
        title: "إثبات دفع جديد",
        message: `تم رفع إثبات دفع جديد من العميل للاتفاقية #${agreement.id}`,
        actionUrl: `/nasaq/payments/${agreement.id}`,
      });

      return { proof, success: true };
    }),

  /**
   * تأكيد استلام الدفع (مقدم الخدمة فقط)
   */
  confirmPayment: protectedProcedure
    .input(
      z.object({
        proofId: zLocalizedNumber(),
        verified: z.boolean(), // true = موثق، false = مرفوض
        rejectionReason: z.string().optional(),
        vendorNotes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const proof = await db.getPaymentProofById(input.proofId);
      if (!proof) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الإثبات غير موجود" });
      }

      const agreement = await db.getPaymentAgreementById(proof.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية (مقدم الخدمة فقط)
      if (agreement.vendorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بتأكيد هذا الإثبات" });
      }

      // تحديث حالة الإثبات
      await db.updatePaymentProofStatus(input.proofId, {
        status: input.verified ? "verified" : "rejected",
        verifiedBy: ctx.user.id,
        verifiedAt: new Date(),
        rejectionReason: input.rejectionReason,
        vendorNotes: input.vendorNotes,
      });

      // إذا تم التوثيق، تحديث المبلغ المدفوع في الاتفاقية
      if (input.verified && proof.amount) {
        const newPaidAmount = parseFloat(agreement.paidAmount) + parseFloat(proof.amount);
        const newRemainingAmount = parseFloat(agreement.totalAmount) - newPaidAmount;

        await db.updatePaymentAgreement(agreement.id, {
          paidAmount: newPaidAmount.toFixed(2),
          remainingAmount: newRemainingAmount.toFixed(2),
          status: newRemainingAmount <= 0 ? "completed" : "partial",
          completedAt: newRemainingAmount <= 0 ? new Date() : undefined,
        });

        // تحديث حالة القسط إذا كان مرتبطاً
        if (proof.installmentId) {
          await db.updateInstallmentStatus(proof.installmentId, "paid", {
            paidAmount: proof.amount,
            paidAt: new Date(),
          });
        }

        // تسجيل الحدث في Timeline
        await db.createPaymentTimelineEvent({
          agreementId: agreement.id,
          eventType: input.verified ? "proof_verified" : "proof_rejected",
          actorId: ctx.user.id,
          actorRole: "vendor",
          amount: proof.amount ?? undefined,
          description: input.verified
            ? `تم توثيق إثبات الدفع`
            : `تم رفض إثبات الدفع: ${input.rejectionReason}`,
          metadata: { proofId: input.proofId },
        });

        // إرسال إشعار للعميل
        await db.createNotification({
          userId: agreement.customerId,
          type: input.verified ? "payment_verified" : "payment_rejected",
          title: input.verified ? "تم توثيق الدفع" : "تم رفض إثبات الدفع",
          message: input.verified
            ? `تم توثيق دفعتك للاتفاقية #${agreement.id}`
            : `تم رفض إثبات الدفع: ${input.rejectionReason}`,
          actionUrl: `/client/payments/${agreement.id}`,
        });
      }

      return { success: true };
    }),

  /**
   * إضافة قسط يدوياً (مقدم الخدمة فقط)
   */
  addInstallment: protectedProcedure
    .input(
      z.object({
        agreementId: zLocalizedNumber(),
        amount: z.string(),
        dueDate: zLocalizedNumber(), // Unix timestamp
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const agreement = await db.getPaymentAgreementById(input.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية (مقدم الخدمة فقط)
      if (agreement.vendorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بإضافة قسط لهذه الاتفاقية" });
      }

      // الحصول على رقم القسط التالي
      const existingInstallments = await db.getAgreementInstallments(input.agreementId);
      const nextNumber = existingInstallments.length + 1;

      // إنشاء القسط
      const installment = await db.createAgreementInstallment({
        agreementId: input.agreementId,
        installmentNumber: nextNumber,
        amount: input.amount,
        dueDate: new Date(input.dueDate),
        status: "pending",
        notes: input.notes,
      });

      return { installment, success: true };
    }),

  /**
   * توثيق إثبات دفع (مقدم الخدمة فقط)
   */
  verifyProof: protectedProcedure
    .input(
      z.object({
        proofId: zLocalizedNumber(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const proof = await db.getPaymentProofById(input.proofId);
      if (!proof) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الإثبات غير موجود" });
      }

      const agreement = await db.getPaymentAgreementById(proof.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية (مقدم الخدمة فقط)
      if (agreement.vendorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بتوثيق هذا الإثبات" });
      }

      // تحديث حالة الإثبات
      await db.updatePaymentProofStatus(input.proofId, {
        status: "verified",
        verifiedBy: ctx.user.id,
        verifiedAt: new Date(),
      });

      // تسجيل الحدث في Timeline
      await db.createPaymentTimelineEvent({
        agreementId: proof.agreementId,
        eventType: "proof_verified",
        actorId: ctx.user.id,
        actorRole: "vendor",
        amount: proof.amount ?? undefined,
        description: `تم توثيق إثبات الدفع`,
        metadata: { proofId: proof.id },
      });

      // إرسال إشعار للعميل
      await db.createNotification({
        userId: agreement.customerId,
        type: "payment_verified",
        title: "تم توثيق إثبات الدفع",
        message: `تم توثيق إثبات الدفع للاتفاقية #${agreement.id}`,
        actionUrl: `/client/payments/${agreement.id}`,
      });

      return { success: true };
    }),

  /**
   * رفض إثبات دفع (مقدم الخدمة فقط)
   */
  rejectProof: protectedProcedure
    .input(
      z.object({
        proofId: zLocalizedNumber(),
        reason: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const proof = await db.getPaymentProofById(input.proofId);
      if (!proof) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الإثبات غير موجود" });
      }

      const agreement = await db.getPaymentAgreementById(proof.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية (مقدم الخدمة فقط)
      if (agreement.vendorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك برفض هذا الإثبات" });
      }

      // تحديث حالة الإثبات
      await db.updatePaymentProofStatus(input.proofId, {
        status: "rejected",
        verifiedBy: ctx.user.id,
        verifiedAt: new Date(),
        rejectionReason: input.reason,
      });

      // تسجيل الحدث في Timeline
      await db.createPaymentTimelineEvent({
        agreementId: proof.agreementId,
        eventType: "proof_rejected",
        actorId: ctx.user.id,
        actorRole: "vendor",
        amount: proof.amount ?? undefined,
        description: `تم رفض إثبات الدفع: ${input.reason}`,
        metadata: { proofId: proof.id },
      });

      // إرسال إشعار للعميل
      await db.createNotification({
        userId: agreement.customerId,
        type: "payment_rejected",
        title: "تم رفض إثبات الدفع",
        message: `تم رفض إثبات الدفع للاتفاقية #${agreement.id}: ${input.reason}`,
        actionUrl: `/client/payments/${agreement.id}`,
      });

      return { success: true };
    }),

  /**
   * جلب الإثباتات المعلقة (مقدم الخدمة فقط)
   */
  getPendingProofs: protectedProcedure.query(async ({ ctx }) => {
    // جلب جميع الإثباتات المعلقة لمنشآت مقدم الخدمة
    const proofs = await db.getPendingProofsForVendor(ctx.user.id);
    return { proofs };
  }),

  /**
   * توليد عقد PDF
   */
  generateContract: protectedProcedure
    .input(
      z.object({
        agreementId: zLocalizedNumber(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const agreement = await db.getPaymentAgreementById(input.agreementId);
      if (!agreement) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاتفاقية غير موجودة" });
      }

      // التحقق من الصلاحية (العميل أو مقدم الخدمة)
      if (agreement.customerId !== ctx.user.id && agreement.vendorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بتوليد عقد لهذه الاتفاقية" });
      }

      // جلب بيانات العقد
      const details = await db.getPaymentAgreementById(input.agreementId);
      
      // TODO: استخدام generateContract من contract-generator.ts بعد تثبيت المكتبات
      // const contractPdf = await generateContract({...});
      
      // مؤقتاً: إرجاع رابط placeholder
      return {
        success: true,
        contractUrl: `/api/contracts/${agreement.id}/download`,
        message: "سيتم توليد العقد قريباً",
      };
    }),
});
