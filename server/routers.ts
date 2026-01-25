import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as notificationService from "./notifications";
import * as db from "./db";
import { sendAllBookingConfirmations } from "./bookingMessages";
import { ENV } from "./_core/env";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { couponsRouter } from "./routers-coupons";
import { customerRouter } from "./routers-customer";
import { addonsRouter } from "./routers-addons";
import { hyperPayRouter } from "./routers-hyperpay";
import { referralsRouter } from "./routers-referrals";
import { reportsRouter } from "./routers-reports";
import { loyaltyRouter } from "./routers-loyalty";

// Admin procedure - يتحقق من أن المستخدم مسؤول
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'يجب أن تكون مسؤولاً للوصول إلى هذه الميزة' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCategoryById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string(),
        nameAr: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        icon: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createCategory(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        nameAr: z.string().optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCategory(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCategory(input.id);
        return { success: true };
      }),
  }),

  services: router({
    list: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        city: z.string().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        minRating: z.number().optional(),
        search: z.string().optional(),
        sortBy: z.enum(['newest', 'rating', 'price_asc', 'price_desc']).optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllServices(input);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const service = await db.getServiceById(input.id);
        if (!service) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Service not found' });
        }
        const images = await db.getServiceImages(input.id);
        const reviews = await db.getServiceReviews(input.id);
        return { ...service, images, reviews };
      }),
    
    create: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        title: z.string(),
        description: z.string(),
        supplierName: z.string(),
        supplierPhone: z.string(),
        supplierEmail: z.string().optional(),
        pricePerDay: z.string(),
        pricePerHour: z.string().optional(),
        deposit: z.string().optional(),
        location: z.string(),
        city: z.string(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        capacity: z.number().optional(),
        features: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createService(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        supplierName: z.string().optional(),
        supplierPhone: z.string().optional(),
        supplierEmail: z.string().optional(),
        pricePerDay: z.string().optional(),
        pricePerHour: z.string().optional(),
        deposit: z.string().optional(),
        location: z.string().optional(),
        city: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        capacity: z.number().optional(),
        features: z.string().optional(),
        isAvailable: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateService(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteService(input.id);
        return { success: true };
      }),
    
    addImage: adminProcedure
      .input(z.object({
        serviceId: z.number(),
        imageUrl: z.string(),
        isPrimary: z.boolean().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createServiceImage(input);
      }),
    
    deleteImage: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteServiceImage(input.id);
        return { success: true };
      }),
  }),

  bookings: router({
    myBookings: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return await db.getUserBookings(ctx.user.id, input?.status);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
        }
        
        // جلب معلومات الخدمة
        const service = await db.getServiceById(booking.serviceId);
        if (!service) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Service not found' });
        }
        
        // جلب معلومات المستخدم
        const user = await db.getUserById(booking.userId);
        
        return {
          ...booking,
          serviceName: service.title,
          serviceDescription: service.description,
          serviceCity: service.city,
          customerName: user?.name || 'غير متوفر',
          customerEmail: user?.email || 'غير متوفر',
          customerPhone: user?.email || 'غير متوفر', // TODO: إضافة حقل الهاتف للمستخدم
          guests: 1, // TODO: إضافة حقل guests في schema
          paymentStatus: 'paid' as const, // TODO: إضافة حقل paymentStatus في schema
        };
      }),
    
    checkAvailability: publicProcedure
      .input(z.object({
        serviceId: z.number(),
        startDate: z.number(),
        endDate: z.number(),
      }))
      .query(async ({ input }) => {
        const available = await db.checkAvailability(input.serviceId, input.startDate, input.endDate);
        return { available };
      }),
    
    create: protectedProcedure
      .input(z.object({
        serviceId: z.number(),
        startDate: z.number(),
        endDate: z.number(),
        totalPrice: z.string(),
        deposit: z.string().optional(),
        notes: z.string().optional(),
        couponId: z.number().optional(),
        discountAmount: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check availability
        const available = await db.checkAvailability(input.serviceId, input.startDate, input.endDate);
        if (!available) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Service not available for selected dates' });
        }
        
        const result = await db.createBooking({
          ...input,
          userId: ctx.user.id,
          status: 'pending',
          paymentStatus: 'pending',
        });
        
        // Record coupon usage if coupon was applied
        if (input.couponId && input.discountAmount) {
          const dbCoupons = await import('./db-coupons');
          await dbCoupons.recordCouponUsage(
            input.couponId,
            ctx.user.id,
            Number((result as any).insertId || 0),
            parseFloat(input.discountAmount)
          );
        }
        
        const bookingId = Number((result as any).insertId || 0);
        
        // Create notification
        await db.createNotification({
          userId: ctx.user.id,
          title: 'حجز جديد',
          message: 'تم إنشاء حجزك بنجاح. في انتظار التأكيد.',
          type: 'booking',
          relatedId: bookingId,
        });
        
        // إرسال رسائل تأكيد الحجز (بريد + واتساب)
        try {
          const service = await db.getServiceById(input.serviceId);
          if (service) {
            const bookingUrl = `https://almahfal.com/booking/${bookingId}`;
            
            await sendAllBookingConfirmations({
              bookingId,
              customerName: ctx.user.name || 'عزيزي العميل',
              customerEmail: ctx.user.email || '',
              customerPhone: ctx.user.email || undefined, // TODO: إضافة حقل الهاتف
              serviceName: service.title,
              startDate: new Date(input.startDate),
              endDate: new Date(input.endDate),
              guests: 1, // TODO: إضافة guests في input
              totalPrice: Number(input.totalPrice),
              bookingUrl,
            });
          }
        } catch (error) {
          console.error('[Booking] Failed to send confirmation messages:', error);
          // لا نفشل الحجز إذا فشل إرسال الرسائل
        }
        
        // Award loyalty points for booking
        try {
          const dbLoyalty = await import('./db-loyalty');
          const pointsEarned = dbLoyalty.calculateBookingPoints(Number(input.totalPrice));
          
          if (pointsEarned > 0) {
            await dbLoyalty.addLoyaltyPoints({
              userId: ctx.user.id,
              points: pointsEarned,
              source: 'booking',
              referenceId: bookingId,
              description: `نقاط الحجز #${bookingId}`,
            });
            
            // Send notification
            await db.createNotification({
              userId: ctx.user.id,
              title: 'تم إضافة نقاط الولاء',
              message: `تم إضافة ${pointsEarned} نقطة إلى حسابك من الحجز #${bookingId}`,
              type: 'loyalty',
            });
          }
        } catch (error) {
          console.error('[Loyalty] Failed to award points:', error);
          // لا نفشل الحجز إذا فشل إضافة النقاط
        }
        
        return { success: true, bookingId };
      }),
    
    cancel: protectedProcedure
      .input(z.object({
        id: z.number(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { canCancelBooking, calculateRefundPercentage, addModificationRecord } = await import('./cancellationPolicies');
        
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'لم يتم العثور على الحجز' });
        }
        
        // التحقق من الصلاحيات (المستخدم أو المسؤول)
        const isOwner = booking.userId === ctx.user.id;
        const isAdmin = ctx.user.role === 'admin';
        
        if (!isOwner && !isAdmin) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'غير مصرح لك بإلغاء هذا الحجز' });
        }
        
        // التحقق من إمكانية الإلغاء
        const bookingStartDate = new Date(Number(booking.startDate));
        const cancellationCheck = canCancelBooking(bookingStartDate, booking.status);
        
        if (!cancellationCheck.canCancel) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: cancellationCheck.reason || 'لا يمكن إلغاء هذا الحجز' 
          });
        }
        
        // حساب نسبة الاسترداد
        const refundCalculation = calculateRefundPercentage(bookingStartDate);
        const totalPrice = Number(booking.totalPrice);
        const refundAmount = (totalPrice * refundCalculation.refundPercentage) / 100;
        
        // إضافة سجل التعديل
        const modificationHistory = addModificationRecord(
          booking.modificationHistory,
          {
            timestamp: Date.now(),
            userId: ctx.user.id,
            type: 'cancelled',
            changes: [
              { field: 'status', oldValue: booking.status, newValue: 'cancelled' },
              { field: 'refundAmount', oldValue: 0, newValue: refundAmount },
              { field: 'refundPercentage', oldValue: 0, newValue: refundCalculation.refundPercentage }
            ],
            reason: input.reason
          }
        );
        
        // تحديث الحجز
        await db.updateBooking(input.id, {
          status: 'cancelled',
          cancellationReason: input.reason,
          cancelledBy: ctx.user.id,
          cancelledAt: new Date(),
          refundAmount: refundAmount.toString(),
          refundStatus: refundAmount > 0 ? 'pending' : 'none',
          modificationHistory,
        });
        
        // إنشاء إشعار
        const refundMessage = refundAmount > 0 
          ? `سيتم استرداد ${refundCalculation.refundPercentage}% من المبلغ (${refundAmount.toFixed(2)} ريال)`
          : 'لا يوجد استرداد بسبب سياسة الإلغاء';
        
        await db.createNotification({
          userId: booking.userId,
          title: 'إلغاء حجز',
          message: `تم إلغاء حجزك بنجاح. ${refundMessage}`,
          type: 'booking',
          relatedId: input.id,
        });
        
        // TODO: إرسال رسالة بريد إلكتروني وواتساب بتأكيد الإلغاء
        
        return { 
          success: true, 
          refundAmount,
          refundPercentage: refundCalculation.refundPercentage,
          policy: refundCalculation.policy
        };
      }),
    
    modify: protectedProcedure
      .input(z.object({
        id: z.number(),
        startDate: z.number(),
        endDate: z.number(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { canModifyBooking, addModificationRecord } = await import('./cancellationPolicies');
        
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'لم يتم العثور على الحجز' });
        }
        
        // التحقق من الصلاحيات
        const isOwner = booking.userId === ctx.user.id;
        const isAdmin = ctx.user.role === 'admin';
        
        if (!isOwner && !isAdmin) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'غير مصرح لك بتعديل هذا الحجز' });
        }
        
        // التحقق من إمكانية التعديل
        const bookingStartDate = new Date(Number(booking.startDate));
        const modificationCheck = canModifyBooking(bookingStartDate, booking.status);
        
        if (!modificationCheck.canModify) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: modificationCheck.reason || 'لا يمكن تعديل هذا الحجز' 
          });
        }
        
        // التحقق من التوافر للتواريخ الجديدة
        const available = await db.checkAvailability(
          booking.serviceId, 
          input.startDate, 
          input.endDate,
          input.id // استثناء الحجز الحالي
        );
        
        if (!available) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'الخدمة غير متاحة في التواريخ الجديدة' 
          });
        }
        
        // حساب السعر الجديد
        const service = await db.getServiceById(booking.serviceId);
        if (!service) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'لم يتم العثور على الخدمة' });
        }
        
        const days = Math.ceil((input.endDate - input.startDate) / (1000 * 60 * 60 * 24));
        const newTotalPrice = Number(service.pricePerDay) * days;
        const priceDifference = newTotalPrice - Number(booking.totalPrice);
        
        // إضافة سجل التعديل
        const modificationHistory = addModificationRecord(
          booking.modificationHistory,
          {
            timestamp: Date.now(),
            userId: ctx.user.id,
            type: 'modified',
            changes: [
              { field: 'startDate', oldValue: Number(booking.startDate), newValue: input.startDate },
              { field: 'endDate', oldValue: Number(booking.endDate), newValue: input.endDate },
              { field: 'totalPrice', oldValue: Number(booking.totalPrice), newValue: newTotalPrice }
            ],
            reason: input.reason
          }
        );
        
        // تحديث الحجز
        await db.updateBooking(input.id, {
          startDate: input.startDate,
          endDate: input.endDate,
          totalPrice: newTotalPrice.toString(),
          modificationHistory,
        });
        
        // إنشاء إشعار
        const priceChangeMessage = priceDifference > 0 
          ? `زيادة في السعر: ${priceDifference.toFixed(2)} ريال`
          : priceDifference < 0
          ? `انخفاض في السعر: ${Math.abs(priceDifference).toFixed(2)} ريال`
          : 'لا تغيير في السعر';
        
        await db.createNotification({
          userId: booking.userId,
          title: 'تعديل حجز',
          message: `تم تعديل حجزك بنجاح. ${priceChangeMessage}`,
          type: 'booking',
          relatedId: input.id,
        });
        
        // TODO: إرسال رسالة بريد إلكتروني وواتساب بتأكيد التعديل
        
        return { 
          success: true, 
          newTotalPrice,
          priceDifference,
          newStartDate: input.startDate,
          newEndDate: input.endDate
        };
      }),
    
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
      }))
      .mutation(async ({ input }) => {
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
        }
        
        await db.updateBooking(input.id, { status: input.status });
        
        await db.createNotification({
          userId: booking.userId,
          title: 'تحديث حالة الحجز',
          message: `تم تحديث حالة حجزك إلى: ${input.status}`,
          type: 'booking',
          relatedId: input.id,
        });
        
        return { success: true };
      }),
    
    listAll: adminProcedure.query(async () => {
      const db_instance = await db.getDb();
      if (!db_instance) return [];
      const { bookings } = await import("../drizzle/schema");
      return await db_instance.select().from(bookings).orderBy(bookings.createdAt);
    }),
  }),

  reviews: router({
    getByService: publicProcedure
      .input(z.object({ serviceId: z.number() }))
      .query(async ({ input }) => {
        return await db.getServiceReviews(input.serviceId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        serviceId: z.number(),
        bookingId: z.number().optional(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await db.createReview({
          ...input,
          userId: ctx.user.id,
        });
        
        // Award loyalty points for review
        try {
          const dbLoyalty = await import('./db-loyalty');
          const pointsEarned = 50; // Fixed points for writing a review
          
          await dbLoyalty.addLoyaltyPoints({
            userId: ctx.user.id,
            points: pointsEarned,
            source: 'review',
            referenceId: Number((result as any).insertId || 0),
            description: `نقاط كتابة تقييم`,
          });
          
          // Send notification
          await db.createNotification({
            userId: ctx.user.id,
            title: 'تم إضافة نقاط الولاء',
            message: `تم إضافة ${pointsEarned} نقطة إلى حسابك لكتابة تقييم`,
            type: 'loyalty',
          });
        } catch (error) {
          console.error('[Loyalty] Failed to award points for review:', error);
        }
        
        return result;
      }),
    
    addResponse: adminProcedure
      .input(z.object({
        id: z.number(),
        response: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateReview(input.id, { response: input.response });
        return { success: true };
      }),
  }),

  payments: router({
    myPayments: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPayments(ctx.user.id);
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const payment = await db.getPaymentById(input.id);
        if (!payment) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Payment not found' });
        }
        if (payment.userId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        return payment;
      }),
    
    create: protectedProcedure
      .input(z.object({
        bookingId: z.number(),
        amount: z.string(),
        paymentMethod: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Simulate payment processing
        const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        const result = await db.createPayment({
          bookingId: input.bookingId,
          amount: input.amount,
          method: input.paymentMethod,
          userId: ctx.user.id,
          transactionId,
          status: 'completed', // In real app, this would be 'pending' initially
        });
        
        const paymentId = Number((result as any).insertId || 0);
        
        // Update booking payment status
        await db.updateBooking(input.bookingId, {
          paymentStatus: 'paid',
        });
        
        await db.createNotification({
          userId: ctx.user.id,
          title: 'دفع ناجح',
          message: 'تم استلام دفعتك بنجاح.',
          type: 'payment',
          relatedId: paymentId,
        });
        
        return { success: true, paymentId, transactionId };
      }),
  }),

  notifications: router({
    myNotifications: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserNotifications(ctx.user.id);
    }),
    
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),
    
    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsAsRead(ctx.user.id);
      return { success: true };
    }),
  }),

  admin: router({
    stats: adminProcedure.query(async () => {
      return await db.getAdminStats();
    }),
    
    getAllUsers: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),
    
    updateUserRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(['admin', 'user']),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),
  }),
  
  // Coupons router
  coupons: couponsRouter,
  
  // Reports router
  reports: reportsRouter,
  
  // Customer router
  customer: customerRouter,
  
  // Add-ons router
  addons: addonsRouter,
  
  // HyperPay router
  hyperPay: hyperPayRouter,
  
  // Referrals router
  referrals: referralsRouter,
  
  // Loyalty router
  loyalty: loyaltyRouter,
});

export type AppRouter = typeof appRouter;
