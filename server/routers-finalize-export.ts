import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * ═══════════════════════════════════════════════════════════
 * routers-finalize-export.ts — tRPC Router لتصدير الخدمة
 * ═══════════════════════════════════════════════════════════
 * 
 * ملف مستقل (Additive) — لا يلمس أي router موجود
 * يوفر procedure واحد: completeAndExport
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { finalizeAndExportAddon } from "./finalize-order-addon";
import { generateIdempotencyKey } from "./idempotency-system";
import { getDb } from "./db";
import { assertBookingInOrg } from "./_core/orgGuards";

export const finalizeExportRouter = router({
  /**
   * completeAndExport — إكمال الحجز + تصدير الخدمة للسوق
   * 
   * يستدعي finalizeOrderAndExportService الحالي ثم يتحقق من التصدير
   * مع Idempotency لمنع التكرار
   * 
   * @returns { bookingId, serviceId, exportResult }
   */
  completeAndExport: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      reason: z.string().optional(),
      idempotencyKey: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      if (ctx.orgId != null) {
        await assertBookingInOrg({ db, ctx, bookingId: input.bookingId });
      }

      const idemKey = input.idempotencyKey || generateIdempotencyKey();

      const result = await finalizeAndExportAddon({
        bookingId: input.bookingId,
        userId: ctx.user.id,
        userRole: ctx.user.role || "user",
        orgId: ctx.orgId,
        reason: input.reason,
        idempotencyKey: idemKey,
      });

      if (!result.success) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: result.error || "فشل في إكمال الحجز وتصدير الخدمة",
        });
      }

      return {
        bookingId: result.bookingId,
        serviceId: result.serviceId,
        exportResult: result.exportResult,
        invoiceId: result.invoiceId,
        vendorTransactionId: result.vendorTransactionId,
        idempotencyKey: idemKey,
      };
    }),
});
