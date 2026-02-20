import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as hyperPay from "./_core/hyperpay";
import * as db from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { appLogger } from "./logger";
import { extractIpFromRequest, logCriticalAudit } from "./security-audit";

export const hyperPayRouter = router({
  /**
   * Create a checkout session
   */
  createCheckout: protectedProcedure
    .input(
      z.object({
        bookingId: zLocalizedNumber(),
        amount: zLocalizedNumber(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Get booking details
        const booking = await db.getBookingById(input.bookingId);
        if (!booking) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
        }

        // Verify booking belongs to user
        if (booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        // Create HyperPay checkout
        const checkout = await hyperPay.createCheckout({
          amount: input.amount,
          customerId: ctx.user.id.toString(),
          customerEmail: ctx.user.email || "",
          customerName: ctx.user.name || "عميل",
          bookingId: input.bookingId,
          description: input.description,
        });

        // Create pending payment record
        await db.createPayment({
          bookingId: input.bookingId,
          userId: ctx.user.id,
          amount: input.amount.toFixed(2),
          method: "hyperpay",
          status: "pending",
          transactionId: checkout.checkoutId,
        });

        return {
          checkoutId: checkout.checkoutId,
          testMode: checkout.testMode,
        };
      } catch (error: any) {
        console.error("[HyperPay] Checkout creation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to create checkout",
        });
      }
    }),

  /**
   * Verify payment status
   */
  verifyPayment: protectedProcedure
    .input(
      z.object({
        checkoutId: z.string(),
        bookingId: zLocalizedNumber(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Get payment status from HyperPay
        const status = await hyperPay.getPaymentStatus(input.checkoutId);

        // Get booking
        const booking = await db.getBookingById(input.bookingId);
        if (!booking) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
        }

        // Verify booking belongs to user
        if (booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        // Update payment record
        if (status.success) {
          await db.updatePaymentByTransactionId(input.checkoutId, {
            status: "completed",
            hyperPayId: status.paymentId,
            hyperPayStatus: status.code,
          });

          // Update booking status
          await db.updateBookingStatus(input.bookingId, "confirmed");

          // Send confirmation notification
          await db.createNotification({
            userId: ctx.user.id,
            title: "تم تأكيد الدفع",
            message: `تم تأكيد دفع الحجز #${input.bookingId} بنجاح`,
            type: "payment_success",
          });

          await logCriticalAudit({
            actorId: ctx.user.id,
            action: "payment_success",
            entityType: "booking_payment",
            entityId: input.bookingId,
            ipAddress: extractIpFromRequest(ctx.req),
          });
        } else {
          await db.updatePaymentByTransactionId(input.checkoutId, {
            status: "failed",
            hyperPayStatus: status.code,
          });
          appLogger.error("payment.failed", {
            provider: "hyperpay",
            checkoutId: input.checkoutId,
            bookingId: input.bookingId,
            code: status.code,
          });
        }

        return {
          success: status.success,
          message: status.description,
          paymentBrand: status.paymentBrand,
        };
      } catch (error: any) {
        console.error("[HyperPay] Payment verification error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to verify payment",
        });
      }
    }),

  /**
   * Process refund
   */
  processRefund: protectedProcedure
    .input(
      z.object({
        bookingId: zLocalizedNumber(),
        amount: zLocalizedNumber(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Get booking
        const booking = await db.getBookingById(input.bookingId);
        if (!booking) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
        }

        // Verify booking belongs to user or user is admin
        if (booking.userId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        // Get original payment
        const payment = await db.getPaymentByBookingId(input.bookingId);
        if (!payment || !payment.hyperPayId) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Original payment not found",
          });
        }

        // Process refund through HyperPay
        const refund = await hyperPay.processRefund({
          paymentId: payment.hyperPayId,
          amount: input.amount,
        });

        if (refund.success) {
          // Update payment status
          await db.updatePaymentStatus(payment.id, "refunded");

          // Update booking status
          await db.updateBookingStatus(input.bookingId, "cancelled");

          // Send notification
          await db.createNotification({
            userId: booking.userId,
            title: "تم استرداد المبلغ",
            message: `تم استرداد ${input.amount.toFixed(2)} ر.س للحجز #${input.bookingId}`,
            type: "payment_success",
          });

          await logCriticalAudit({
            actorId: ctx.user.id,
            action: "refund_processed",
            entityType: "booking_payment",
            entityId: payment.id,
            ipAddress: extractIpFromRequest(ctx.req),
          });

          return {
            success: true,
            message: "تم استرداد المبلغ بنجاح",
            refundId: refund.refundId,
          };
        } else {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: refund.description || "Failed to process refund",
          });
        }
      } catch (error: any) {
        appLogger.error("payment.refund_failed", {
          provider: "hyperpay",
          bookingId: input.bookingId,
          message: error?.message,
        });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to process refund",
        });
      }
    }),
});
