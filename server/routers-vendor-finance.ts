import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { vendorBalances, vendorTransactions, withdrawalRequests, users } from "../drizzle/schema";
import { eq, desc, and, sql } from "drizzle-orm";

/**
 * النظام المالي للمورد
 * - عرض الرصيد والمعاملات
 * - طلب السحب
 * - إدارة الحساب البنكي
 */

export const vendorFinanceRouter = router({
  // الحصول على رصيد المورد
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
    }

    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

    const vendorId = ctx.user.id;

    // جلب رصيد المورد
    const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, vendorId)).limit(1);

    if (!balance) {
      // إنشاء سجل رصيد جديد للمورد
      await db.insert(vendorBalances).values({
        vendorId,
        availableBalance: "0.00",
        pendingBalance: "0.00",
        totalEarnings: "0.00",
        totalWithdrawn: "0.00",
        totalCommission: "0.00",
      });

      const [newBalance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, vendorId)).limit(1);
      return newBalance;
    }

    return balance;
  }),

  // الحصول على المعاملات المالية
  getTransactions: protectedProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      type: z.enum(["booking_earning", "commission_deducted", "withdrawal", "refund", "adjustment", "bonus"]).optional(),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const vendorId = ctx.user.id;
      const offset = (input.page - 1) * input.limit;

      let query = db.select().from(vendorTransactions).where(eq(vendorTransactions.vendorId, vendorId));
      
      if (input.type) {
        query = db.select().from(vendorTransactions).where(
          and(eq(vendorTransactions.vendorId, vendorId), eq(vendorTransactions.type, input.type))
        );
      }

      const transactions = await query.orderBy(desc(vendorTransactions.createdAt)).limit(input.limit).offset(offset);

      const [countResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(vendorTransactions)
        .where(eq(vendorTransactions.vendorId, vendorId));

      return {
        transactions,
        total: countResult?.count || 0,
        page: input.page,
        totalPages: Math.ceil((countResult?.count || 0) / input.limit),
      };
    }),

  // تحديث معلومات الحساب البنكي
  updateBankInfo: protectedProcedure
    .input(z.object({
      bankName: z.string().min(2, "اسم البنك مطلوب"),
      bankAccountName: z.string().min(2, "اسم صاحب الحساب مطلوب"),
      bankAccountNumber: z.string().min(10, "رقم الحساب غير صحيح"),
      bankIban: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "provider") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const vendorId = ctx.user.id;

      await db
        .update(vendorBalances)
        .set({
          bankName: input.bankName,
          bankAccountName: input.bankAccountName,
          bankAccountNumber: input.bankAccountNumber,
          bankIban: input.bankIban,
        })
        .where(eq(vendorBalances.vendorId, vendorId));

      return { success: true, message: "تم تحديث معلومات الحساب البنكي" };
    }),

  // طلب سحب
  requestWithdrawal: protectedProcedure
    .input(z.object({
      amount: z.number().positive("المبلغ يجب أن يكون موجباً"),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "provider") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const vendorId = ctx.user.id;

      // جلب رصيد المورد
      const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, vendorId)).limit(1);

      if (!balance) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على رصيدك" });
      }

      // التحقق من الرصيد المتاح
      const availableBalance = parseFloat(balance.availableBalance as string);
      if (input.amount > availableBalance) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "الرصيد المتاح غير كافٍ" });
      }

      // التحقق من الحد الأدنى للسحب
      const minimumWithdrawal = parseFloat(balance.minimumWithdrawal as string || "100");
      if (input.amount < minimumWithdrawal) {
        throw new TRPCError({ code: "BAD_REQUEST", message: `الحد الأدنى للسحب هو ${minimumWithdrawal} ر.س` });
      }

      // التحقق من وجود معلومات الحساب البنكي
      if (!balance.bankName || !balance.bankAccountNumber) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "يرجى إضافة معلومات الحساب البنكي أولاً" });
      }

      // إنشاء طلب السحب
      const [withdrawalResult] = await db.insert(withdrawalRequests).values({
        vendorId,
        amount: input.amount.toString(),
        bankName: balance.bankName,
        bankAccountName: balance.bankAccountName || "",
        bankAccountNumber: balance.bankAccountNumber,
        bankIban: balance.bankIban,
        status: "pending",
      });

      // خصم المبلغ من الرصيد المتاح
      const newAvailableBalance = availableBalance - input.amount;
      await db
        .update(vendorBalances)
        .set({ availableBalance: newAvailableBalance.toString() })
        .where(eq(vendorBalances.vendorId, vendorId));

      // تسجيل المعاملة
      await db.insert(vendorTransactions).values({
        vendorId,
        type: "withdrawal",
        amount: (-input.amount).toString(),
        balanceBefore: availableBalance.toString(),
        balanceAfter: newAvailableBalance.toString(),
        withdrawalId: withdrawalResult.insertId,
        description: "طلب سحب",
        status: "pending",
      });

      return { success: true, message: "تم إرسال طلب السحب بنجاح" };
    }),

  // الحصول على طلبات السحب
  getWithdrawalRequests: protectedProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(10),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const vendorId = ctx.user.id;
      const offset = (input.page - 1) * input.limit;

      const requests = await db.select().from(withdrawalRequests)
        .where(eq(withdrawalRequests.vendorId, vendorId))
        .orderBy(desc(withdrawalRequests.createdAt))
        .limit(input.limit)
        .offset(offset);

      return requests;
    }),

  // إحصائيات مالية للمورد
  getFinancialStats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
    }

    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

    const vendorId = ctx.user.id;

    // جلب الرصيد
    const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, vendorId)).limit(1);

    // جلب إحصائيات الشهر الحالي
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyTransactions = await db.select().from(vendorTransactions)
      .where(and(
        eq(vendorTransactions.vendorId, vendorId),
        eq(vendorTransactions.type, "booking_earning"),
      ));

    const monthlyEarnings = monthlyTransactions
      .filter((t) => new Date(t.createdAt) >= startOfMonth)
      .reduce((sum, t) => sum + parseFloat(t.amount as string), 0);

    // طلبات السحب المعلقة
    const pendingWithdrawals = await db.select().from(withdrawalRequests)
      .where(and(
        eq(withdrawalRequests.vendorId, vendorId),
        eq(withdrawalRequests.status, "pending"),
      ));

    return {
      availableBalance: parseFloat(balance?.availableBalance as string || "0"),
      pendingBalance: parseFloat(balance?.pendingBalance as string || "0"),
      totalEarnings: parseFloat(balance?.totalEarnings as string || "0"),
      totalWithdrawn: parseFloat(balance?.totalWithdrawn as string || "0"),
      totalCommission: parseFloat(balance?.totalCommission as string || "0"),
      monthlyEarnings,
      pendingWithdrawalsCount: pendingWithdrawals.length,
      pendingWithdrawalsAmount: pendingWithdrawals.reduce((sum, w) => sum + parseFloat(w.amount as string), 0),
    };
  }),
});

// إجراءات الأدمن لإدارة طلبات السحب
export const adminFinanceRouter = router({
  // الحصول على جميع طلبات السحب
  getAllWithdrawalRequests: protectedProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      status: z.enum(["pending", "processing", "completed", "rejected"]).optional(),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const offset = (input.page - 1) * input.limit;

      let requests;
      if (input.status) {
        requests = await db.select().from(withdrawalRequests)
          .where(eq(withdrawalRequests.status, input.status))
          .orderBy(desc(withdrawalRequests.createdAt))
          .limit(input.limit)
          .offset(offset);
      } else {
        requests = await db.select().from(withdrawalRequests)
          .orderBy(desc(withdrawalRequests.createdAt))
          .limit(input.limit)
          .offset(offset);
      }

      // جلب معلومات الموردين
      const vendorIds = Array.from(new Set(requests.map((r) => r.vendorId)));
      let vendors: Array<{ id: number; name: string | null; phone: string | null }> = [];
      
      if (vendorIds.length > 0) {
        vendors = await db.select({ id: users.id, name: users.name, phone: users.phone })
          .from(users)
          .where(sql`id IN (${sql.join(vendorIds.map(id => sql`${id}`), sql`, `)})`);
      }

      const vendorMap = new Map(vendors.map((v) => [v.id, v]));

      return requests.map((r) => ({
        ...r,
        vendor: vendorMap.get(r.vendorId),
      }));
    }),

  // معالجة طلب السحب
  processWithdrawal: protectedProcedure
    .input(z.object({
      requestId: z.number(),
      action: z.enum(["approve", "reject"]),
      transactionReference: z.string().optional(),
      rejectionReason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const [request] = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.id, input.requestId)).limit(1);

      if (!request) {
        throw new TRPCError({ code: "NOT_FOUND", message: "طلب السحب غير موجود" });
      }

      if (request.status !== "pending" && request.status !== "processing") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن معالجة هذا الطلب" });
      }

      if (input.action === "approve") {
        // الموافقة على طلب السحب
        await db
          .update(withdrawalRequests)
          .set({
            status: "completed",
            processedBy: ctx.user.id,
            processedAt: new Date(),
            transactionReference: input.transactionReference,
          })
          .where(eq(withdrawalRequests.id, input.requestId));

        // تحديث رصيد المورد
        const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, request.vendorId)).limit(1);

        if (balance) {
          const totalWithdrawn = parseFloat(balance.totalWithdrawn as string) + parseFloat(request.amount as string);
          await db
            .update(vendorBalances)
            .set({ totalWithdrawn: totalWithdrawn.toString() })
            .where(eq(vendorBalances.vendorId, request.vendorId));
        }

        // تحديث حالة المعاملة
        await db
          .update(vendorTransactions)
          .set({ status: "completed" })
          .where(eq(vendorTransactions.withdrawalId, input.requestId));

        return { success: true, message: "تمت الموافقة على طلب السحب" };
      } else {
        // رفض طلب السحب
        await db
          .update(withdrawalRequests)
          .set({
            status: "rejected",
            processedBy: ctx.user.id,
            processedAt: new Date(),
            rejectionReason: input.rejectionReason,
          })
          .where(eq(withdrawalRequests.id, input.requestId));

        // إعادة المبلغ للرصيد المتاح
        const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, request.vendorId)).limit(1);

        if (balance) {
          const newAvailableBalance = parseFloat(balance.availableBalance as string) + parseFloat(request.amount as string);
          await db
            .update(vendorBalances)
            .set({ availableBalance: newAvailableBalance.toString() })
            .where(eq(vendorBalances.vendorId, request.vendorId));
        }

        // تحديث حالة المعاملة
        await db
          .update(vendorTransactions)
          .set({ status: "cancelled" })
          .where(eq(vendorTransactions.withdrawalId, input.requestId));

        return { success: true, message: "تم رفض طلب السحب" };
      }
    }),

  // إحصائيات مالية عامة للأدمن
  getOverallFinancialStats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالوصول" });
    }

    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

    // إجمالي الأرباح
    const [totalEarnings] = await db
      .select({ total: sql<number>`COALESCE(SUM(total_earnings), 0)` })
      .from(vendorBalances);

    // إجمالي العمولات
    const [totalCommissions] = await db
      .select({ total: sql<number>`COALESCE(SUM(total_commission), 0)` })
      .from(vendorBalances);

    // إجمالي المسحوبات
    const [totalWithdrawn] = await db
      .select({ total: sql<number>`COALESCE(SUM(total_withdrawn), 0)` })
      .from(vendorBalances);

    // طلبات السحب المعلقة
    const [pendingWithdrawals] = await db
      .select({ 
        count: sql<number>`COUNT(*)`,
        total: sql<number>`COALESCE(SUM(amount), 0)` 
      })
      .from(withdrawalRequests)
      .where(eq(withdrawalRequests.status, "pending"));

    // عدد الموردين النشطين
    const [activeVendors] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(vendorBalances);

    return {
      totalEarnings: totalEarnings?.total || 0,
      totalCommissions: totalCommissions?.total || 0,
      totalWithdrawn: totalWithdrawn?.total || 0,
      pendingWithdrawalsCount: pendingWithdrawals?.count || 0,
      pendingWithdrawalsAmount: pendingWithdrawals?.total || 0,
      activeVendorsCount: activeVendors?.count || 0,
    };
  }),
});
