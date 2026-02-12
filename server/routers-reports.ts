import { adminProcedure } from "./_core/procedures";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as dbReports from "./db-reports";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const reportsRouter = router({
  /**
   * Get financial report for date range
   */
  getFinancialReport: adminProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }) => {
      return await dbReports.getFinancialReport(input.startDate, input.endDate);
    }),

  /**
   * Get daily revenue chart data
   */
  getDailyRevenue: adminProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }) => {
      return await dbReports.getDailyRevenue(input.startDate, input.endDate);
    }),

  /**
   * Get monthly revenue chart data
   */
  getMonthlyRevenue: adminProcedure
    .input(z.object({ year: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbReports.getMonthlyRevenue(input.year);
    }),

  /**
   * Get revenue statistics
   */
  getRevenueStats: adminProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }) => {
      return await dbReports.getRevenueStats(input.startDate, input.endDate);
    }),

  /**
   * Get top services by revenue
   */
  getTopServices: adminProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
        limit: zLocalizedNumber().optional(),
      })
    )
    .query(async ({ input }) => {
      return await dbReports.getTopServicesByRevenue(
        input.startDate,
        input.endDate,
        input.limit
      );
    }),

  /**
   * Get top customers by spending
   */
  getTopCustomers: adminProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
        limit: zLocalizedNumber().optional(),
      })
    )
    .query(async ({ input }) => {
      return await dbReports.getTopCustomers(
        input.startDate,
        input.endDate,
        input.limit
      );
    }),

  /**
   * Get booking trends
   */
  getBookingTrends: adminProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }) => {
      return await dbReports.getBookingTrends(input.startDate, input.endDate);
    }),
});
