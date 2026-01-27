/**
 * نظام الإدارة المالية المتقدم للأدمن
 * Advanced Financial Management System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { 
  users, 
  vendorBalances,
  withdrawalRequests,
  payments,
  bookings,
} from "../drizzle/schema";
import { eq, and, or, like, desc, asc, sql, count, sum, avg, gte, lte, between } from "drizzle-orm";

// Admin procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'يجب أن تكون مسؤولاً للوصول إلى هذه الميزة' });
  }
  return next({ ctx });
});

// دالة تسجيل نشاط الأدمن
async function logAdminActivity(
  adminId: number,
  activityType: string,
  activityCategory: string,
  description: string,
  entityType?: string,
  entityId?: number,
  oldData?: any,
  newData?: any
) {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    INSERT INTO admin_activity_log 
    (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data)
    VALUES (${adminId}, ${activityType}, ${activityCategory}, ${description}, ${entityType || null}, ${entityId || null}, 
            ${oldData ? JSON.stringify(oldData) : null}, ${newData ? JSON.stringify(newData) : null})
  `);
}

export const adminFinanceAdvancedRouter = router({
  /**
   * لوحة التحكم المالية
   */
  getDashboard: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // إجمالي الإيرادات
    const [totalRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments).where(eq(payments.status, 'completed'));
    
    // إيرادات اليوم
    const [todayRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments)
      .where(and(eq(payments.status, 'completed'), gte(payments.createdAt, sql`CURDATE()`)));
    
    // إيرادات هذا الأسبوع
    const [weekRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments)
      .where(and(eq(payments.status, 'completed'), gte(payments.createdAt, sql`DATE_SUB(NOW(), INTERVAL 7 DAY)`)));
    
    // إيرادات هذا الشهر
    const [monthRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments)
      .where(and(eq(payments.status, 'completed'), gte(payments.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`)));
    
    // إجمالي العمولات
    const [totalCommissions] = await db.select({ sum: sum(vendorBalances.totalCommission) }).from(vendorBalances);
    
    // إجمالي أرباح الموردين
    const [totalVendorEarnings] = await db.select({ sum: sum(vendorBalances.totalEarnings) }).from(vendorBalances);
    
    // الأرصدة المعلقة
    const [pendingBalances] = await db.select({ sum: sum(vendorBalances.pendingBalance) }).from(vendorBalances);
    
    // الأرصدة المتاحة للسحب
    const [availableBalances] = await db.select({ sum: sum(vendorBalances.availableBalance) }).from(vendorBalances);
    
    // طلبات السحب المعلقة
    const [pendingWithdrawals] = await db.select({ count: count(), sum: sum(withdrawalRequests.amount) }).from(withdrawalRequests)
      .where(eq(withdrawalRequests.status, 'pending'));
    
    // المدفوعات المعلقة
    const [pendingPayments] = await db.select({ count: count(), sum: sum(payments.amount) }).from(payments)
      .where(eq(payments.status, 'pending'));
    
    return {
      revenue: {
        total: totalRevenue?.sum || '0.00',
        today: todayRevenue?.sum || '0.00',
        thisWeek: weekRevenue?.sum || '0.00',
        thisMonth: monthRevenue?.sum || '0.00',
      },
      commissions: {
        total: totalCommissions?.sum || '0.00',
      },
      vendorEarnings: {
        total: totalVendorEarnings?.sum || '0.00',
        pending: pendingBalances?.sum || '0.00',
        available: availableBalances?.sum || '0.00',
      },
      withdrawals: {
        pendingCount: pendingWithdrawals?.count || 0,
        pendingAmount: pendingWithdrawals?.sum || '0.00',
      },
      payments: {
        pendingCount: pendingPayments?.count || 0,
        pendingAmount: pendingPayments?.sum || '0.00',
      },
    };
  }),

  /**
   * قائمة طلبات السحب
   */
  listWithdrawals: adminProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      status: z.enum(['all', 'pending', 'approved', 'processing', 'completed', 'rejected', 'cancelled']).default('all'),
      search: z.string().optional(),
      minAmount: z.number().optional(),
      maxAmount: z.number().optional(),
      sortBy: z.enum(['newest', 'oldest', 'amount_high', 'amount_low']).default('newest'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, status = 'all', search, minAmount, maxAmount, sortBy = 'newest' } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND wr.status = ${status}`;
      }
      if (minAmount) {
        whereClause = sql`${whereClause} AND wr.amount >= ${minAmount}`;
      }
      if (maxAmount) {
        whereClause = sql`${whereClause} AND wr.amount <= ${maxAmount}`;
      }
      if (search) {
        whereClause = sql`${whereClause} AND (u.name LIKE ${`%${search}%`} OR u.email LIKE ${`%${search}%`})`;
      }
      
      let orderBy = 'wr.created_at DESC';
      switch (sortBy) {
        case 'oldest': orderBy = 'wr.created_at ASC'; break;
        case 'amount_high': orderBy = 'CAST(wr.amount AS DECIMAL(10,2)) DESC'; break;
        case 'amount_low': orderBy = 'CAST(wr.amount AS DECIMAL(10,2)) ASC'; break;
      }
      
      const withdrawals = await db.execute(sql`
        SELECT 
          wr.*,
          u.name as vendor_name,
          u.email as vendor_email,
          u.phone as vendor_phone,
          vb.available_balance,
          vb.total_earnings
        FROM withdrawal_requests wr
        INNER JOIN users u ON wr.vendor_id = u.id
        LEFT JOIN vendor_balances vb ON wr.vendor_id = vb.vendor_id
        WHERE ${whereClause}
        ORDER BY ${sql.raw(orderBy)}
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count
        FROM withdrawal_requests wr
        INNER JOIN users u ON wr.vendor_id = u.id
        WHERE ${whereClause}
      `);
      
      return {
        withdrawals: (withdrawals as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل طلب سحب
   */
  getWithdrawalById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [withdrawal] = await db.execute(sql`
        SELECT 
          wr.*,
          u.name as vendor_name,
          u.email as vendor_email,
          u.phone as vendor_phone,
          vb.available_balance,
          vb.pending_balance,
          vb.total_earnings,
          vb.total_commission
        FROM withdrawal_requests wr
        INNER JOIN users u ON wr.vendor_id = u.id
        LEFT JOIN vendor_balances vb ON wr.vendor_id = vb.vendor_id
        WHERE wr.id = ${input.id}
      `);
      
      if (!(withdrawal as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'طلب السحب غير موجود' });
      }
      
      // جلب سجل طلبات السحب السابقة للمورد
      const previousWithdrawals = await db.execute(sql`
        SELECT id, amount, status, created_at, processed_at
        FROM withdrawal_requests
        WHERE vendor_id = ${(withdrawal as any)[0].vendor_id} AND id != ${input.id}
        ORDER BY created_at DESC
        LIMIT 10
      `);
      
      return {
        withdrawal: (withdrawal as any)[0],
        previousWithdrawals: (previousWithdrawals as any)[0] || [],
      };
    }),

  /**
   * الموافقة على طلب سحب
   */
  approveWithdrawal: adminProcedure
    .input(z.object({
      id: z.number(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [withdrawal] = await db.execute(sql`
        SELECT wr.*, u.name as vendor_name
        FROM withdrawal_requests wr
        INNER JOIN users u ON wr.vendor_id = u.id
        WHERE wr.id = ${input.id}
      `);
      
      if (!(withdrawal as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'طلب السحب غير موجود' });
      }
      
      const wd = (withdrawal as any)[0];
      
      if (wd.status !== 'pending') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'لا يمكن الموافقة على هذا الطلب' });
      }
      
      // التحقق من الرصيد المتاح
      const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, wd.vendor_id));
      
      if (!balance || parseFloat(balance.availableBalance || '0') < parseFloat(wd.amount)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'الرصيد المتاح غير كافٍ' });
      }
      
      // تحديث حالة الطلب
      await db.execute(sql`
        UPDATE withdrawal_requests 
        SET status = 'approved', approved_by = ${ctx.user.id}, approved_at = NOW(), admin_notes = ${input.notes || null}
        WHERE id = ${input.id}
      `);
      
      // خصم المبلغ من الرصيد المتاح
      await db.execute(sql`
        UPDATE vendor_balances 
        SET available_balance = available_balance - ${wd.amount}
        WHERE vendor_id = ${wd.vendor_id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'withdrawal_approved',
        'finance',
        `الموافقة على طلب سحب #${input.id} للمورد: ${wd.vendor_name} - المبلغ: ${wd.amount}`,
        'withdrawal_request',
        input.id,
        { status: 'pending' },
        { status: 'approved', notes: input.notes }
      );
      
      return { success: true, message: 'تمت الموافقة على طلب السحب' };
    }),

  /**
   * رفض طلب سحب
   */
  rejectWithdrawal: adminProcedure
    .input(z.object({
      id: z.number(),
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [withdrawal] = await db.execute(sql`
        SELECT wr.*, u.name as vendor_name
        FROM withdrawal_requests wr
        INNER JOIN users u ON wr.vendor_id = u.id
        WHERE wr.id = ${input.id}
      `);
      
      if (!(withdrawal as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'طلب السحب غير موجود' });
      }
      
      const wd = (withdrawal as any)[0];
      
      if (wd.status !== 'pending' && wd.status !== 'approved') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'لا يمكن رفض هذا الطلب' });
      }
      
      // إذا كان الطلب موافق عليه، إرجاع المبلغ للرصيد
      if (wd.status === 'approved') {
        await db.execute(sql`
          UPDATE vendor_balances 
          SET available_balance = available_balance + ${wd.amount}
          WHERE vendor_id = ${wd.vendor_id}
        `);
      }
      
      // تحديث حالة الطلب
      await db.execute(sql`
        UPDATE withdrawal_requests 
        SET status = 'rejected', rejection_reason = ${input.reason}, rejected_by = ${ctx.user.id}, rejected_at = NOW()
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'withdrawal_rejected',
        'finance',
        `رفض طلب سحب #${input.id} للمورد: ${wd.vendor_name} - السبب: ${input.reason}`,
        'withdrawal_request',
        input.id,
        { status: wd.status },
        { status: 'rejected', reason: input.reason }
      );
      
      return { success: true, message: 'تم رفض طلب السحب' };
    }),

  /**
   * معالجة طلب سحب (تحويل المبلغ)
   */
  processWithdrawal: adminProcedure
    .input(z.object({
      id: z.number(),
      transactionId: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [withdrawal] = await db.execute(sql`
        SELECT wr.*, u.name as vendor_name
        FROM withdrawal_requests wr
        INNER JOIN users u ON wr.vendor_id = u.id
        WHERE wr.id = ${input.id}
      `);
      
      if (!(withdrawal as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'طلب السحب غير موجود' });
      }
      
      const wd = (withdrawal as any)[0];
      
      if (wd.status !== 'approved') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'يجب الموافقة على الطلب أولاً' });
      }
      
      // تحديث حالة الطلب إلى مكتمل
      await db.execute(sql`
        UPDATE withdrawal_requests 
        SET status = 'completed', processed_at = NOW(), transaction_id = ${input.transactionId || null}, admin_notes = ${input.notes || null}
        WHERE id = ${input.id}
      `);
      
      // تحديث إجمالي المسحوب
      await db.execute(sql`
        UPDATE vendor_balances 
        SET total_withdrawn = COALESCE(total_withdrawn, 0) + ${wd.amount}
        WHERE vendor_id = ${wd.vendor_id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'withdrawal_processed',
        'finance',
        `معالجة طلب سحب #${input.id} للمورد: ${wd.vendor_name} - المبلغ: ${wd.amount}`,
        'withdrawal_request',
        input.id,
        { status: 'approved' },
        { status: 'completed', transactionId: input.transactionId }
      );
      
      return { success: true, message: 'تم معالجة طلب السحب بنجاح' };
    }),

  /**
   * قائمة المدفوعات
   */
  listPayments: adminProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      status: z.enum(['all', 'pending', 'completed', 'failed', 'refunded']).default('all'),
      type: z.enum(['all', 'booking', 'subscription', 'deposit']).default('all'),
      search: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, status = 'all', type = 'all', search, startDate, endDate } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND p.status = ${status}`;
      }
      if (type !== 'all') {
        whereClause = sql`${whereClause} AND p.type = ${type}`;
      }
      if (startDate) {
        whereClause = sql`${whereClause} AND p.created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND p.created_at <= ${endDate}`;
      }
      if (search) {
        whereClause = sql`${whereClause} AND (u.name LIKE ${`%${search}%`} OR u.email LIKE ${`%${search}%`} OR p.transaction_id LIKE ${`%${search}%`})`;
      }
      
      const paymentsData = await db.execute(sql`
        SELECT 
          p.*,
          u.name as user_name,
          u.email as user_email
        FROM payments p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE ${whereClause}
        ORDER BY p.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count
        FROM payments p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE ${whereClause}
      `);
      
      return {
        payments: (paymentsData as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * استرداد مبلغ
   */
  refundPayment: adminProcedure
    .input(z.object({
      paymentId: z.number(),
      amount: z.number().optional(), // إذا لم يُحدد، يتم استرداد المبلغ كاملاً
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [payment] = await db.select().from(payments).where(eq(payments.id, input.paymentId));
      
      if (!payment) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الدفعة غير موجودة' });
      }
      
      if (payment.status !== 'completed') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'لا يمكن استرداد هذه الدفعة' });
      }
      
      const refundAmount = input.amount || parseFloat(payment.amount || '0');
      
      // تحديث حالة الدفعة
      await db.execute(sql`
        UPDATE payments 
        SET status = 'refunded'
        WHERE id = ${input.paymentId}
      `);
      
      // إذا كانت الدفعة مرتبطة بحجز، تحديث حالة الحجز
      if (payment.bookingId) {
        await db.execute(sql`
          UPDATE bookings 
          SET refund_amount = ${String(refundAmount)}, refund_status = 'processed'
          WHERE id = ${payment.bookingId}
        `);
      }
      
      await logAdminActivity(
        ctx.user.id,
        'payment_refunded',
        'finance',
        `استرداد مبلغ ${refundAmount} من الدفعة #${input.paymentId} - السبب: ${input.reason}`,
        'payment',
        input.paymentId,
        { status: 'completed' },
        { status: 'refunded', refundAmount, reason: input.reason }
      );
      
      return { success: true, message: 'تم استرداد المبلغ بنجاح' };
    }),

  /**
   * تعديل نسبة العمولة العامة
   */
  updateGlobalCommission: adminProcedure
    .input(z.object({
      rate: z.number().min(0).max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // تحديث الإعداد في جدول الإعدادات
      await db.execute(sql`
        INSERT INTO system_settings (setting_key, setting_value, updated_by)
        VALUES ('global_commission_rate', ${String(input.rate)}, ${ctx.user.id})
        ON DUPLICATE KEY UPDATE setting_value = ${String(input.rate)}, updated_by = ${ctx.user.id}, updated_at = NOW()
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'commission_updated',
        'finance',
        `تعديل نسبة العمولة العامة إلى ${input.rate}%`,
        'system_setting',
        undefined,
        undefined,
        { rate: input.rate }
      );
      
      return { success: true, message: 'تم تحديث نسبة العمولة' };
    }),

  /**
   * أرصدة الموردين
   */
  listVendorBalances: adminProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      search: z.string().optional(),
      sortBy: z.enum(['earnings_high', 'earnings_low', 'balance_high', 'balance_low']).default('earnings_high'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, search, sortBy = 'earnings_high' } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`u.role = 'provider'`;
      if (search) {
        whereClause = sql`${whereClause} AND (u.name LIKE ${`%${search}%`} OR u.email LIKE ${`%${search}%`})`;
      }
      
      let orderBy = 'CAST(vb.total_earnings AS DECIMAL(10,2)) DESC';
      switch (sortBy) {
        case 'earnings_low': orderBy = 'CAST(vb.total_earnings AS DECIMAL(10,2)) ASC'; break;
        case 'balance_high': orderBy = 'CAST(vb.available_balance AS DECIMAL(10,2)) DESC'; break;
        case 'balance_low': orderBy = 'CAST(vb.available_balance AS DECIMAL(10,2)) ASC'; break;
      }
      
      const balances = await db.execute(sql`
        SELECT 
          u.id, u.name, u.email, u.phone,
          COALESCE(vb.available_balance, '0.00') as available_balance,
          COALESCE(vb.pending_balance, '0.00') as pending_balance,
          COALESCE(vb.total_earnings, '0.00') as total_earnings,
          COALESCE(vb.total_commission, '0.00') as total_commission,
          COALESCE(vb.total_withdrawn, '0.00') as total_withdrawn,
          COALESCE(vb.commission_rate, '10.00') as commission_rate
        FROM users u
        LEFT JOIN vendor_balances vb ON u.id = vb.vendor_id
        WHERE ${whereClause}
        ORDER BY ${sql.raw(orderBy)}
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count
        FROM users u
        WHERE ${whereClause}
      `);
      
      return {
        balances: (balances as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تعديل رصيد مورد يدوياً
   */
  adjustVendorBalance: adminProcedure
    .input(z.object({
      vendorId: z.number(),
      amount: z.number(),
      type: z.enum(['add', 'subtract']),
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [vendor] = await db.select().from(users).where(and(eq(users.id, input.vendorId), eq(users.role, 'provider')));
      
      if (!vendor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المورد غير موجود' });
      }
      
      const adjustmentAmount = input.type === 'add' ? input.amount : -input.amount;
      
      // التحقق من وجود رصيد
      const [balance] = await db.select().from(vendorBalances).where(eq(vendorBalances.vendorId, input.vendorId));
      
      if (balance) {
        await db.execute(sql`
          UPDATE vendor_balances 
          SET available_balance = available_balance + ${adjustmentAmount}
          WHERE vendor_id = ${input.vendorId}
        `);
      } else {
        await db.execute(sql`
          INSERT INTO vendor_balances (vendor_id, available_balance)
          VALUES (${input.vendorId}, ${adjustmentAmount > 0 ? adjustmentAmount : 0})
        `);
      }
      
      // تسجيل التعديل
      await db.execute(sql`
        INSERT INTO admin_balance_adjustments 
        (vendor_id, admin_id, amount, type, reason)
        VALUES (${input.vendorId}, ${ctx.user.id}, ${input.amount}, ${input.type}, ${input.reason})
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'balance_adjusted',
        'finance',
        `تعديل رصيد المورد: ${vendor.name} - ${input.type === 'add' ? 'إضافة' : 'خصم'} ${input.amount} - السبب: ${input.reason}`,
        'vendor_balance',
        input.vendorId,
        { availableBalance: balance?.availableBalance },
        { adjustment: adjustmentAmount, reason: input.reason }
      );
      
      return { success: true, message: 'تم تعديل الرصيد بنجاح' };
    }),
});
