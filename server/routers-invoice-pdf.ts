import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات tRPC لتصدير الفاتورة PDF - منصة محفل
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getInvoiceData, generateInvoiceHTML } from "./invoice-pdf";
import { getDb } from "./db";
import { invoices, bookings } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const invoicePdfRouter = router({
  /**
   * الحصول على HTML الفاتورة للعرض أو الطباعة
   */
  getInvoiceHTML: protectedProcedure
    .input(z.object({
      invoiceId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من صلاحية الوصول للفاتورة
      const [invoice] = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, input.invoiceId))
        .limit(1);

      if (!invoice) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الفاتورة غير موجودة" });
      }

      // التحقق من أن المستخدم هو العميل أو المورد أو الأدمن
      const isCustomer = invoice.customerId === ctx.user.id;
      const isAdmin = ctx.user.role === 'admin';
      
      // التحقق من أن المستخدم مورد للمنشأة
      let isVendor = false;
      if (ctx.user.role === 'provider') {
        // يمكن إضافة تحقق إضافي هنا
        isVendor = true;
      }

      if (!isCustomer && !isVendor && !isAdmin) {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية لعرض هذه الفاتورة" });
      }

      const data = await getInvoiceData(input.invoiceId);
      if (!data) {
        throw new TRPCError({ code: "NOT_FOUND", message: "تعذر جلب بيانات الفاتورة" });
      }

      const html = generateInvoiceHTML(data);
      return { html, data };
    }),

  /**
   * الحصول على بيانات الفاتورة
   */
  getInvoiceData: protectedProcedure
    .input(z.object({
      invoiceId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const data = await getInvoiceData(input.invoiceId);
      if (!data) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الفاتورة غير موجودة" });
      }
      return data;
    }),

  /**
   * الحصول على فاتورة الحجز
   */
  getBookingInvoice: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من ملكية الحجز
      const [booking] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, input.bookingId))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // التحقق من الصلاحية
      if (booking.userId !== ctx.user.id && ctx.user.role !== 'admin' && ctx.user.role !== 'provider') {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية" });
      }

      // البحث عن فاتورة الحجز
      const [invoice] = await db
        .select()
        .from(invoices)
        .where(eq(invoices.bookingId, input.bookingId))
        .limit(1);

      if (!invoice) {
        return { hasInvoice: false, invoice: null, html: null };
      }

      const data = await getInvoiceData(invoice.id);
      if (!data) {
        return { hasInvoice: true, invoice, html: null };
      }

      const html = generateInvoiceHTML(data);
      return { hasInvoice: true, invoice, html, data };
    }),

  /**
   * قائمة فواتير المستخدم
   */
  getMyInvoices: protectedProcedure
    .input(z.object({
      limit: zLocalizedNumber().min(1).max(50).default(20),
      offset: zLocalizedNumber().min(0).default(0),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const userInvoices = await db
        .select()
        .from(invoices)
        .where(eq(invoices.customerId, ctx.user.id))
        .orderBy(invoices.createdAt)
        .limit(input.limit)
        .offset(input.offset);

      return userInvoices;
    }),
});
