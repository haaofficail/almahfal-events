import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { vendorDepositSettings, paymentInstallments, paymentReminders, bookings } from "../drizzle/schema";
import { eq, and, desc, lte } from "drizzle-orm";

// ============================================
// إعدادات العربون للمورد
// ============================================

export const depositSettingsRouter = router({
  // الحصول على إعدادات العربون
  get: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return null;
    
    const [settings] = await db
      .select()
      .from(vendorDepositSettings)
      .where(eq(vendorDepositSettings.userId, ctx.user.id));
    
    return settings || null;
  }),

  // تحديث إعدادات العربون
  update: protectedProcedure
    .input(z.object({
      isEnabled: z.boolean().optional(),
      depositPercentage: zLocalizedNumber().min(10).max(100).optional(),
      allowCustomPercentage: z.boolean().optional(),
      minPercentage: zLocalizedNumber().min(5).max(100).optional(),
      maxPercentage: zLocalizedNumber().min(5).max(100).optional(),
      remainingDueType: z.enum(["before_event", "on_arrival", "after_event", "custom"]).optional(),
      remainingDueDays: zLocalizedNumber().min(0).max(30).optional(),
      allowOnlinePayment: z.boolean().optional(),
      allowCashPayment: z.boolean().optional(),
      allowBankTransfer: z.boolean().optional(),
      refundPolicy: z.enum(["full_refund", "partial_refund", "no_refund"]).optional(),
      refundPercentage: zLocalizedNumber().min(0).max(100).optional(),
      refundDeadlineDays: zLocalizedNumber().min(0).max(30).optional(),
      sendReminderBeforeDue: z.boolean().optional(),
      reminderDaysBefore: zLocalizedNumber().min(1).max(7).optional(),
      depositTerms: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { success: false };
      
      // التحقق من وجود إعدادات سابقة
      const [existing] = await db
        .select()
        .from(vendorDepositSettings)
        .where(eq(vendorDepositSettings.userId, ctx.user.id));
      
      if (existing) {
        // تحديث الإعدادات الموجودة
        await db
          .update(vendorDepositSettings)
          .set({
            ...input,
            updatedAt: new Date(),
          })
          .where(eq(vendorDepositSettings.userId, ctx.user.id));
      } else {
        // إنشاء إعدادات جديدة
        await db.insert(vendorDepositSettings).values({
          userId: ctx.user.id,
          ...input,
        });
      }
      
      return { success: true };
    }),
});

// ============================================
// إدارة الدفعات
// ============================================

export const installmentsRouter = router({
  // الحصول على دفعات حجز معين
  getByBooking: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const installments = await db
        .select()
        .from(paymentInstallments)
        .where(eq(paymentInstallments.bookingId, input.bookingId))
        .orderBy(desc(paymentInstallments.createdAt));
      
      return installments;
    }),

  // إنشاء دفعة جديدة (للحجوزات الخارجية)
  create: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber().optional(),
      externalBookingId: zLocalizedNumber().optional(),
      installmentType: z.enum(["deposit", "remaining", "partial", "full"]),
      amount: zLocalizedNumber().positive(),
      dueDate: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) return { id: 0 };
      
      const [installment] = await db
        .insert(paymentInstallments)
        .values({
          bookingId: input.bookingId || 0,
          externalBookingId: input.externalBookingId,
          installmentType: input.installmentType,
          amount: input.amount.toString(),
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          notes: input.notes,
        })
        .$returningId();
      
      return { id: installment.id };
    }),

  // تأكيد استلام دفعة (نقدي/تحويل)
  confirmPayment: protectedProcedure
    .input(z.object({
      installmentId: zLocalizedNumber(),
      paymentMethod: z.enum(["cash", "bank_transfer", "other"]),
      paymentReference: z.string().optional(),
      receiptUrl: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { success: false };
      
      await db
        .update(paymentInstallments)
        .set({
          status: "paid",
          paidAt: new Date(),
          paymentMethod: input.paymentMethod,
          paymentReference: input.paymentReference,
          receiptUrl: input.receiptUrl,
          receivedBy: ctx.user.id,
          notes: input.notes,
          updatedAt: new Date(),
        })
        .where(eq(paymentInstallments.id, input.installmentId));
      
      // تحديث حالة الحجز إذا تم دفع جميع الدفعات
      const [installment] = await db
        .select()
        .from(paymentInstallments)
        .where(eq(paymentInstallments.id, input.installmentId));
      
      if (installment && installment.bookingId) {
        await updateBookingPaymentStatus(installment.bookingId);
      }
      
      return { success: true };
    }),

  // استرداد دفعة
  refund: protectedProcedure
    .input(z.object({
      installmentId: zLocalizedNumber(),
      refundAmount: zLocalizedNumber().positive(),
      refundReason: z.string(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) return { success: false };
      
      await db
        .update(paymentInstallments)
        .set({
          status: "refunded",
          refundedAt: new Date(),
          refundAmount: input.refundAmount.toString(),
          refundReason: input.refundReason,
          updatedAt: new Date(),
        })
        .where(eq(paymentInstallments.id, input.installmentId));
      
      return { success: true };
    }),

  // الحصول على الدفعات المعلقة للمورد
  getPendingForVendor: protectedProcedure
    .input(z.object({
      limit: zLocalizedNumber().min(1).max(100).default(20),
      offset: zLocalizedNumber().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const pendingInstallments = await db
        .select()
        .from(paymentInstallments)
        .where(eq(paymentInstallments.status, "pending"))
        .orderBy(paymentInstallments.dueDate)
        .limit(input.limit)
        .offset(input.offset);
      
      return pendingInstallments;
    }),

  // الحصول على الدفعات المتأخرة
  getOverdue: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    
    const now = new Date();
    const overdueInstallments = await db
      .select()
      .from(paymentInstallments)
      .where(
        and(
          eq(paymentInstallments.status, "pending"),
          lte(paymentInstallments.dueDate, now)
        )
      )
      .orderBy(paymentInstallments.dueDate);
    
    return overdueInstallments;
  }),
});

// ============================================
// حساب العربون والدفعات
// ============================================

export const depositCalculatorRouter = router({
  // حساب مبلغ العربون
  calculate: publicProcedure
    .input(z.object({
      vendorId: zLocalizedNumber(),
      totalAmount: zLocalizedNumber().positive(),
      customPercentage: zLocalizedNumber().min(10).max(100).optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        return {
          depositRequired: false,
          depositAmount: 0,
          remainingAmount: input.totalAmount,
          depositPercentage: 0,
        };
      }
      
      // الحصول على إعدادات المورد
      const [settings] = await db
        .select()
        .from(vendorDepositSettings)
        .where(eq(vendorDepositSettings.userId, input.vendorId));
      
      if (!settings || !settings.isEnabled) {
        return {
          depositRequired: false,
          depositAmount: 0,
          remainingAmount: input.totalAmount,
          depositPercentage: 0,
        };
      }
      
      // تحديد نسبة العربون
      let percentage = settings.depositPercentage;
      if (settings.allowCustomPercentage && input.customPercentage) {
        percentage = Math.max(
          settings.minPercentage || 10,
          Math.min(settings.maxPercentage || 50, input.customPercentage)
        );
      }
      
      const depositAmount = (input.totalAmount * percentage) / 100;
      const remainingAmount = input.totalAmount - depositAmount;
      
      return {
        depositRequired: true,
        depositAmount: Math.round(depositAmount * 100) / 100,
        remainingAmount: Math.round(remainingAmount * 100) / 100,
        depositPercentage: percentage,
        settings: {
          remainingDueType: settings.remainingDueType,
          remainingDueDays: settings.remainingDueDays,
          allowOnlinePayment: settings.allowOnlinePayment,
          allowCashPayment: settings.allowCashPayment,
          allowBankTransfer: settings.allowBankTransfer,
          refundPolicy: settings.refundPolicy,
          refundPercentage: settings.refundPercentage,
          depositTerms: settings.depositTerms,
        },
      };
    }),

  // الحصول على خيارات الدفع المتاحة
  getPaymentOptions: publicProcedure
    .input(z.object({
      vendorId: zLocalizedNumber(),
      totalAmount: zLocalizedNumber().positive(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      
      const options: Array<{
        type: string;
        label: string;
        amount: number;
        remainingAmount?: number;
        description: string;
        terms?: string | null;
      }> = [];
      
      // خيار الدفع الكامل دائماً متاح
      options.push({
        type: "full",
        label: "دفع كامل",
        amount: input.totalAmount,
        description: "ادفع المبلغ كاملاً الآن",
      });
      
      if (!db) return options;
      
      const [settings] = await db
        .select()
        .from(vendorDepositSettings)
        .where(eq(vendorDepositSettings.userId, input.vendorId));
      
      // خيار العربون إذا مفعل
      if (settings?.isEnabled) {
        const depositAmount = (input.totalAmount * settings.depositPercentage) / 100;
        const remainingAmount = input.totalAmount - depositAmount;
        
        options.push({
          type: "deposit",
          label: `عربون ${settings.depositPercentage}%`,
          amount: Math.round(depositAmount * 100) / 100,
          remainingAmount: Math.round(remainingAmount * 100) / 100,
          description: `ادفع ${Math.round(depositAmount)} ر.س الآن والباقي ${Math.round(remainingAmount)} ر.س ${
            settings.remainingDueType === "before_event" 
              ? `قبل الموعد بـ ${settings.remainingDueDays} أيام`
              : settings.remainingDueType === "on_arrival"
              ? "عند الحضور"
              : "لاحقاً"
          }`,
          terms: settings.depositTerms,
        });
      }
      
      return options;
    }),
});

// ============================================
// دالة مساعدة لتحديث حالة الدفع
// ============================================

async function updateBookingPaymentStatus(bookingId: number) {
  const db = await getDb();
  if (!db) return;
  
  const installments = await db
    .select()
    .from(paymentInstallments)
    .where(eq(paymentInstallments.bookingId, bookingId));
  
  type InstallmentType = typeof installments[0];
  const allPaid = installments.every((i: InstallmentType) => i.status === "paid");
  const depositPaid = installments.some(
    (i: InstallmentType) => i.installmentType === "deposit" && i.status === "paid"
  );
  
  let paymentStatus: "pending" | "deposit_paid" | "paid" = "pending";
  if (allPaid) {
    paymentStatus = "paid";
  } else if (depositPaid) {
    paymentStatus = "deposit_paid";
  }
  
  await db
    .update(bookings)
    .set({ paymentStatus })
    .where(eq(bookings.id, bookingId));
}