import { adminProcedure } from "./_core/procedures";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات tRPC لنظام SMS/WhatsApp
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";

// إجراء الأدمن فقط
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك" });
  }
  return next({ ctx });
});
import {
  sendSMS,
  sendWhatsApp,
  sendReminderNotification,
  sendBookingNotification,
  sendInvoiceNotification,
  isUnifonicEnabled,
  getUnifonicBalance,
  formatPhoneNumber,
} from "./sms-whatsapp-system";

export const smsRouter = router({
  // التحقق من حالة Unifonic
  getStatus: protectedProcedure.query(async () => {
    const enabled = isUnifonicEnabled();
    
    if (!enabled) {
      return {
        enabled: false,
        balance: null,
        message: "Unifonic غير مفعّل - يرجى إضافة UNIFONIC_APP_SID",
      };
    }

    const balanceResult = await getUnifonicBalance();
    
    return {
      enabled: true,
      balance: balanceResult.success ? balanceResult.balance : null,
      currency: balanceResult.currency,
      message: balanceResult.success ? "Unifonic مفعّل" : balanceResult.error,
    };
  }),

  // إرسال SMS (للأدمن فقط)
  sendSMS: adminProcedure
    .input(z.object({
      phone: z.string().min(9),
      message: z.string().min(1).max(160),
    }))
    .mutation(async ({ input }) => {
      const result = await sendSMS({
        to: input.phone,
        message: input.message,
      });

      return result;
    }),

  // إرسال WhatsApp (للأدمن فقط)
  sendWhatsApp: adminProcedure
    .input(z.object({
      phone: z.string().min(9),
      message: z.string().min(1).max(1000),
    }))
    .mutation(async ({ input }) => {
      const result = await sendWhatsApp({
        to: input.phone,
        message: input.message,
      });

      return result;
    }),

  // إرسال تذكير
  sendReminder: protectedProcedure
    .input(z.object({
      phone: z.string().min(9),
      eventName: z.string(),
      eventDate: z.string(),
      reminderType: z.enum(["7_days", "3_days", "1_day"]),
      channel: z.enum(["sms", "whatsapp", "both"]).default("sms"),
    }))
    .mutation(async ({ input, ctx }) => {
      const result = await sendReminderNotification({
        userId: ctx.user.id,
        phone: input.phone,
        eventName: input.eventName,
        eventDate: input.eventDate,
        reminderType: input.reminderType,
        preferredChannel: input.channel,
      });

      return result;
    }),

  // إرسال إشعار حجز
  sendBookingNotification: protectedProcedure
    .input(z.object({
      phone: z.string().min(9),
      type: z.enum(["confirmed", "rejected", "completed"]),
      serviceName: z.string(),
      date: z.string().optional(),
      reason: z.string().optional(),
      channel: z.enum(["sms", "whatsapp", "both"]).default("sms"),
    }))
    .mutation(async ({ input }) => {
      const result = await sendBookingNotification({
        phone: input.phone,
        type: input.type,
        serviceName: input.serviceName,
        date: input.date,
        reason: input.reason,
        channel: input.channel,
      });

      return result;
    }),

  // إرسال إشعار فاتورة
  sendInvoiceNotification: protectedProcedure
    .input(z.object({
      phone: z.string().min(9),
      invoiceNumber: z.string(),
      amount: zLocalizedNumber().positive(),
      type: z.enum(["new", "reminder"]),
      channel: z.enum(["sms", "whatsapp", "both"]).default("sms"),
    }))
    .mutation(async ({ input }) => {
      const result = await sendInvoiceNotification(
        input.phone,
        input.invoiceNumber,
        input.amount,
        input.type,
        input.channel
      );

      return result;
    }),

  // تنسيق رقم الجوال
  formatPhone: protectedProcedure
    .input(z.object({
      phone: z.string(),
    }))
    .query(({ input }) => {
      return {
        original: input.phone,
        formatted: formatPhoneNumber(input.phone),
      };
    }),
});
