import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as dbCoupons from "./db-coupons";

export const couponsRouter = router({
  /**
   * Get all coupons (admin only)
   */
  getAll: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
    }
    
    return await dbCoupons.getAllCoupons();
  }),

  /**
   * Get coupon by ID (admin only)
   */
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      const coupon = await dbCoupons.getCouponById(input.id);
      if (!coupon) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Coupon not found" });
      }
      
      return coupon;
    }),

  /**
   * Create coupon (admin only)
   */
  create: protectedProcedure
    .input(
      z.object({
        code: z.string().min(3).max(50),
        description: z.string().optional(),
        discountType: z.enum(["percentage", "fixed"]),
        discountValue: z.number().positive(),
        minOrderAmount: z.number().min(0).optional(),
        maxDiscountAmount: z.number().positive().optional(),
        usageLimit: z.number().int().positive().optional(),
        perUserLimit: z.number().int().positive().default(1),
        validFrom: z.date(),
        validUntil: z.date(),
        isActive: z.boolean().default(true),
        applicableCategories: z.array(z.number()).optional(),
        applicableServices: z.array(z.number()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      // Validate dates
      if (input.validFrom >= input.validUntil) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: "تاريخ البداية يجب أن يكون قبل تاريخ الانتهاء" 
        });
      }
      
      // Validate discount value
      if (input.discountType === "percentage" && input.discountValue > 100) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: "نسبة الخصم يجب أن تكون بين 0 و 100" 
        });
      }
      
      // Check if code already exists
      const existing = await dbCoupons.getCouponByCode(input.code);
      if (existing) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: "كود الكوبون موجود بالفعل" 
        });
      }
      
      return await dbCoupons.createCoupon({
        ...input,
        minOrderAmount: input.minOrderAmount?.toString() || "0",
        maxDiscountAmount: input.maxDiscountAmount?.toString(),
        discountValue: input.discountValue.toString(),
        usageCount: 0,
      });
    }),

  /**
   * Update coupon (admin only)
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        code: z.string().min(3).max(50).optional(),
        description: z.string().optional(),
        discountType: z.enum(["percentage", "fixed"]).optional(),
        discountValue: z.number().positive().optional(),
        minOrderAmount: z.number().min(0).optional(),
        maxDiscountAmount: z.number().positive().optional(),
        usageLimit: z.number().int().positive().optional(),
        perUserLimit: z.number().int().positive().optional(),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        isActive: z.boolean().optional(),
        applicableCategories: z.array(z.number()).optional(),
        applicableServices: z.array(z.number()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      const { id, ...updateData } = input;
      
      // Check if coupon exists
      const existing = await dbCoupons.getCouponById(id);
      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Coupon not found" });
      }
      
      // Validate dates if both are provided
      if (updateData.validFrom && updateData.validUntil) {
        if (updateData.validFrom >= updateData.validUntil) {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: "تاريخ البداية يجب أن يكون قبل تاريخ الانتهاء" 
          });
        }
      }
      
      // Validate discount value
      if (updateData.discountType === "percentage" && updateData.discountValue && updateData.discountValue > 100) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: "نسبة الخصم يجب أن تكون بين 0 و 100" 
        });
      }
      
      // Check if new code conflicts with existing
      if (updateData.code && updateData.code !== existing.code) {
        const codeExists = await dbCoupons.getCouponByCode(updateData.code);
        if (codeExists) {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: "كود الكوبون موجود بالفعل" 
          });
        }
      }
      
      const dataToUpdate: any = { ...updateData };
      if (updateData.minOrderAmount !== undefined) {
        dataToUpdate.minOrderAmount = updateData.minOrderAmount.toString();
      }
      if (updateData.maxDiscountAmount !== undefined) {
        dataToUpdate.maxDiscountAmount = updateData.maxDiscountAmount.toString();
      }
      if (updateData.discountValue !== undefined) {
        dataToUpdate.discountValue = updateData.discountValue.toString();
      }
      
      return await dbCoupons.updateCoupon(id, dataToUpdate);
    }),

  /**
   * Delete coupon (admin only)
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      const coupon = await dbCoupons.getCouponById(input.id);
      if (!coupon) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Coupon not found" });
      }
      
      await dbCoupons.deleteCoupon(input.id);
      return { success: true };
    }),

  /**
   * Toggle coupon status (admin only)
   */
  toggleStatus: protectedProcedure
    .input(z.object({ id: z.number(), isActive: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      return await dbCoupons.toggleCouponStatus(input.id, input.isActive);
    }),

  /**
   * Validate coupon (public - for booking page)
   */
  validate: protectedProcedure
    .input(
      z.object({
        code: z.string(),
        serviceId: z.number(),
        categoryId: z.number(),
        orderAmount: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const validation = await dbCoupons.validateCoupon(
        input.code,
        Number(ctx.user.openId), // Using openId as userId
        input.serviceId,
        input.categoryId,
        input.orderAmount
      );
      
      if (!validation.valid || !validation.coupon) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: validation.message || "الكوبون غير صالح" 
        });
      }
      
      const discount = dbCoupons.calculateDiscount(validation.coupon, input.orderAmount);
      
      return {
        valid: true,
        coupon: validation.coupon,
        discountAmount: discount,
        finalAmount: input.orderAmount - discount,
      };
    }),

  /**
   * Get coupon usage history (admin only)
   */
  getUsageHistory: protectedProcedure
    .input(z.object({ couponId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      return await dbCoupons.getCouponUsageHistory(input.couponId);
    }),

  /**
   * Get coupon statistics (admin only)
   */
  getStats: protectedProcedure
    .input(z.object({ couponId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      return await dbCoupons.getCouponStats(input.couponId);
    }),

  /**
   * Get all coupons statistics (admin dashboard)
   */
  getAllStats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
    }
    
    return await dbCoupons.getAllCouponsStats();
  }),
});
