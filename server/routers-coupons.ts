import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { TRPCError } from "@trpc/server";
import * as dbCoupons from "./db-coupons";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

export const couponsRouter = router({
  /**
   * Get all coupons (admin only)
   */
  getAll: adminProcedure.query(async ({ ctx }) => {    
    return await dbCoupons.getAllCoupons();
  }),

  /**
   * Get coupon by ID (admin only)
   */
  getById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {      
      const coupon = await dbCoupons.getCouponById(input.id);
      if (!coupon) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Coupon not found" });
      }
      
      return coupon;
    }),

  /**
   * Create coupon (admin only)
   */
  create: adminProcedure
    .input(
      z.object({
        code: z.string().min(3).max(50),
        description: z.string().optional(),
        discountType: z.enum(["percentage", "fixed"]),
        discountValue: zLocalizedNumber().positive(),
        minOrderAmount: zLocalizedNumber().min(0).optional(),
        maxDiscountAmount: zLocalizedNumber().positive().optional(),
        usageLimit: zLocalizedInt().positive().optional(),
        perUserLimit: zLocalizedInt().positive().default(1),
        validFrom: z.date(),
        validUntil: z.date(),
        isActive: z.boolean().default(true),
        applicableCategories: z.array(zLocalizedNumber()).optional(),
        applicableServices: z.array(zLocalizedNumber()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {      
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
  update: adminProcedure
    .input(
      z.object({
        id: zLocalizedNumber(),
        code: z.string().min(3).max(50).optional(),
        description: z.string().optional(),
        discountType: z.enum(["percentage", "fixed"]).optional(),
        discountValue: zLocalizedNumber().positive().optional(),
        minOrderAmount: zLocalizedNumber().min(0).optional(),
        maxDiscountAmount: zLocalizedNumber().positive().optional(),
        usageLimit: zLocalizedInt().positive().optional(),
        perUserLimit: zLocalizedInt().positive().optional(),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        isActive: z.boolean().optional(),
        applicableCategories: z.array(zLocalizedNumber()).optional(),
        applicableServices: z.array(zLocalizedNumber()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {      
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
  delete: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {      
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
  toggleStatus: adminProcedure
    .input(z.object({ id: zLocalizedNumber(), isActive: z.boolean() }))
    .mutation(async ({ input, ctx }) => {      
      return await dbCoupons.toggleCouponStatus(input.id, input.isActive);
    }),

  /**
   * Validate coupon (public - for booking page)
   */
  validate: adminProcedure
    .input(
      z.object({
        code: z.string(),
        serviceId: zLocalizedNumber(),
        categoryId: zLocalizedNumber(),
        orderAmount: zLocalizedNumber(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const validation = await dbCoupons.validateCoupon(
        input.code,
        ctx.user.id, // Using user id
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
  getUsageHistory: adminProcedure
    .input(z.object({ couponId: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {      
      return await dbCoupons.getCouponUsageHistory(input.couponId);
    }),

  /**
   * Get coupon statistics (admin only)
   */
  getStats: adminProcedure
    .input(z.object({ couponId: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {      
      return await dbCoupons.getCouponStats(input.couponId);
    }),

  /**
   * Get all coupons statistics (admin dashboard)
   */
  getAllStats: adminProcedure.query(async ({ ctx }) => {    
    return await dbCoupons.getAllCouponsStats();
  }),
});
