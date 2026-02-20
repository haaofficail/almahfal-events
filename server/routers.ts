import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure, adminProcedure } from "./_core/trpc";
import * as notificationService from "./notifications";
import * as db from "./db";
import { sendAllBookingConfirmations } from "./bookingMessages";
import { onBookingCreated, onBookingConfirmed, onBookingCancelled, onBookingCompleted } from "./booking-whatsapp-integration";
import { ENV } from "./_core/env";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "./db";
import { marketplaceOffers } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { couponsRouter } from "./routers-coupons";
import { customerRouter } from "./routers-customer";
import { addonsRouter } from "./routers-addons";
import { hyperPayRouter } from "./routers-hyperpay";
import { referralsRouter } from "./routers-referrals";
import { reportsRouter } from "./routers-reports";
import { loyaltyRouter } from "./routers-loyalty";
import { categoriesRouter } from "./routers-categories";
import { notificationsRouter } from "./routers-notifications";
import { facilitiesRouter } from "./routers-facilities";
import { tasksRouter } from "./routers-tasks";
import { reviewsRouter } from "./routers-reviews";
import { locationsRouter, eventShareRouter } from "./routers-locations";
import { suggestionsRouter } from "./routers-suggestions";
import { pricingRouter } from "./routers-pricing";
import { customAuthRouter } from "./routers-auth-custom";
import { vendorRouter } from "./routers-vendor";
import { bulkUploadRouter } from "./routers-bulk-upload";
import { vendorMarketplaceStatusRouter } from "./routers-vendor-marketplace-status";
import { vendorNotificationsRouter } from "./routers-vendor-notifications";
import { mahfalAuthRouter } from "./routers-mahfal-auth";
import { authSimpleRouter } from "./routers-auth-simple";
import { adminRouter } from "./routers-admin";
import { bookingRouter } from "./routers-booking";
import { remindersRouter } from "./routers-reminders";
import { vendorBookingRouter } from "./routers-vendor-booking";
import { aiRouter } from "./routers-ai";
import { invoicePdfRouter } from "./routers-invoice-pdf";
import { projectRouter } from "./routers-project";
import { taskRouter } from "./routers-task";
import { smsRouter } from "./routers-sms";
import { subscriptionsRouter } from "./routers-subscriptions";
import { plansRouter } from "./routers-plans";
import { marketplaceRouter, marketplaceSearchRouter } from "./routers-marketplace";
import { marketplaceStoresRouter } from "./routers-marketplace-stores";
import { vendorFinanceRouter, adminFinanceRouter } from "./routers-vendor-finance";
import { rbacRouter } from "./routers-rbac";
import { organizationsRouter } from "./routers-organizations";
import { serviceWizardRouter } from "./routers-service-wizard";
import { icalRouter } from "./routers-ical";
import { diagnosticsRouter } from "./routers-diagnostics";
import { vendorProfileRouter, customerProfileRouter } from "./routers-profiles";
import { micrositeRouter, externalBookingsRouter, distancePricingRouter, publicBookingRouter } from "./routers-microsite";
import { depositSettingsRouter, installmentsRouter, depositCalculatorRouter } from "./routers-deposit";
import { adminVendorsRouter } from "./routers-admin-vendors";
import { adminSubscriptionsRouter } from "./routers-admin-subscriptions";
import { adminReportsRouter } from "./routers-admin-reports";
import { adminFinanceAdvancedRouter } from "./routers-admin-finance";
import { adminAccountingRouter } from "./routers-admin-accounting";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
// Event features routers - temporarily disabled
import { adminSettingsRouter } from "./routers-admin-settings";
import { adminReviewsRouter } from "./routers-admin-reviews";
import { offersRouter } from "./routers-offers";
import { adminNotificationsRouter } from "./routers-admin-notifications";
import { adminActivityRouter } from "./routers-admin-activity";
import { portalsRouter } from "./routers-portals";
import { catalogRouter } from "./routers-catalog";
import { availabilityRouter } from "./routers-availability";
import { eventsRouter } from "./routers-events";
import { templatesRouter } from "./routers-templates";
import { guidanceRouter } from "./routers-guidance";
import { budgetDraftsRouter } from "./routers-budget-drafts";
import { taskOffersRouter } from "./routers-task-offers";
import { serviceAdvancedRouter } from "./routers-service-advanced";
import { providersRouter } from "./routers-providers";
import { vendorRegistrationRouter } from "./routers-vendor-registration";
import { marketplaceAdminRouter } from "./routers-marketplace-admin";
import { favoritesRouter, calendarRouter } from "./routers-favorites";
import { messagesRouter } from "./routers-messages";
import { customFieldsRouter } from "./routers-custom-fields";
import { magicLinkRouter } from "./routers-magic-link";
import { pushNotificationsRouter } from "./routers-push-notifications";
import { otpRouter } from "./routers-otp";
import { adminPermissionsRouter } from "./routers-admin-permissions";
import { paymentAgreementsRouter } from "./routers-payment-agreements";
import { serviceOffersRouter } from "./routers-service-offers";
import { marketplaceFacilitiesRouter } from "./routers-marketplace-facilities";
import { themeRouter } from "./routers-theme";
import { flowersRouter } from "./routers-flowers";
import { whatsappRouter } from "./routers-whatsapp";
import { nasaqAuthRouter } from "./routers-nasaq-auth";
import { souqAuthRouter } from "./routers-souq-auth";
import { inquiriesRouter } from "./routers-inquiries";
import { uploadRouter } from "./routers-upload";
import { adminDocumentsRouter } from "./routers-admin-documents";
import { serviceTypesRouter } from "./routers-service-types";
import { servicePricingPackagesRouter } from "./routers-service-pricing-packages";
import { serviceAvailabilityRouter } from "./routers-service-availability";
import { cancellationPoliciesRouter } from "./routers-cancellation-policies";
import { finalizeExportRouter } from "./routers-finalize-export";
import { vendorServicesRouter } from "./routers-vendor-services";
import { extractIpFromRequest, logCriticalAudit } from "./security-audit";
// import { financialRouter } from "./routers-financial"; // Temporarily disabled

// adminProcedure صار RBAC-first وموجود في _core/trpc

export const appRouter = router({
  system: systemRouter,
  diagnostics: diagnosticsRouter,
  rbac: rbacRouter,
  organizations: organizationsRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  
  // نظام المصادقة المخصص (SMS OTP)
  customAuth: customAuthRouter,
  
  // نظام المصادقة البسيط (Email/Password بدون OTP)
  authSimple: authSimpleRouter,
  
  // نظام المصادقة لنسق (Nasaq Auth)
  nasaq: router({
    auth: nasaqAuthRouter,
  }),
  
  // نظام المصادقة للسوق (Souq Auth)
  souq: router({
    auth: souqAuthRouter,
  }),
  
  // نظام المصادقة لمحفل (Mahfal Auth - بسيط بدون OTP)
  mahfal: router({
    auth: router({
      register: mahfalAuthRouter._def.procedures.register,
      login: mahfalAuthRouter._def.procedures.loginWithPassword,
    }),
  }),
  
  // إدارة الباقات (Plans CRUD)
  plans: plansRouter,

  // البوابات المختلفة (Client/Business/Vendor/Admin)
  portals: portalsRouter,
  
  // نظام الكتالوج الموحد
  catalog: catalogRouter,
  
  // نظام أنواع الخدمات والباقات (Service Types & Packages)
  serviceWizard: serviceWizardRouter,
  serviceTypes: serviceTypesRouter,
  servicePricingPackages: servicePricingPackagesRouter,
  serviceAvailability: serviceAvailabilityRouter,
  cancellationPolicies: cancellationPoliciesRouter,
  
  // نظام التوفر ومنع التعارض
  availability: availabilityRouter,
  
  // نظام مقدمي الخدمة
  providers: providersRouter,
  
  // نظام تسجيل الموردين
  vendorRegistration: vendorRegistrationRouter,
  
  // نظام الأحداث المتكامل
  events: eventsRouter,
  
  // محرك القوالب
  templates: templatesRouter,
  
  // الشروحات الذكية
  guidance: guidanceRouter,
  
  // مسودات الميزانية
  budgetDrafts: budgetDraftsRouter,
  
  // بوابة دخول محفل الخاصة
  mahfalAuth: mahfalAuthRouter,
  
  // نظام Magic Link للتسجيل الموحد
  magicLink: magicLinkRouter,

  // نظام OTP الفعلي مع Taqnyat
  otp: otpRouter,

  // نظام الحجز الكامل مع منع تضارب التواريخ
  booking: bookingRouter,

  // نظام التذكيرات والإشعارات التلقائية
  reminders: remindersRouter,

  // إدارة حجوزات المورد
  vendorBooking: vendorBookingRouter,

  // الذكاء الاصطناعي والتنبيهات الذكية
  ai: aiRouter,

  // تصدير الفواتير PDF
  invoicePdf: invoicePdfRouter,
  project: projectRouter,
  task: taskRouter,
  sms: smsRouter,

  // نظام الاشتراكات والخطط
  subscriptions: subscriptionsRouter,

  // سوق العروض
  marketplace: router({
    ...marketplaceRouter._def.procedures,
    ...marketplaceSearchRouter._def.procedures,
    ...marketplaceStoresRouter._def.procedures,
  }),

  // ربط العروض بالمهام
  taskOffers: taskOffersRouter,

  // الإعدادات المتقدمة للخدمات (أسئلة، خصومات، عربون، إضافات)
  serviceAdvanced: serviceAdvancedRouter,

  // الأسئلة المخصصة
  customFields: customFieldsRouter,

  // إشعارات التطبيق (Push Notifications)
  pushNotifications: pushNotificationsRouter,

  // النظام المالي للمورد
  vendorFinance: vendorFinanceRouter,

  // إدارة المالية للأدمن
  adminFinance: adminFinanceRouter,

  // تكامل iCal (Airbnb, Gathern)
  ical: icalRouter,

  // بروفايلات احترافية
  vendorProfile: vendorProfileRouter,
  customerProfile: customerProfileRouter,
  upload: uploadRouter,

  // الصفحة الخارجية والحجوزات الخارجية
  microsite: micrositeRouter,
  externalBookings: externalBookingsRouter,
  distancePricing: distancePricingRouter,
  publicBooking: publicBookingRouter,

  services: router({
    list: publicProcedure
      .input(z.object({
        categoryId: zLocalizedNumber().optional(),
        facilityId: zLocalizedNumber().optional(),
        city: z.string().optional(),
        minPrice: zLocalizedNumber().optional(),
        maxPrice: zLocalizedNumber().optional(),
        minRating: zLocalizedNumber().optional(),
        search: z.string().optional(),
        sortBy: z.enum(['newest', 'rating', 'price_asc', 'price_desc']).optional(),
        limit: zLocalizedNumber().optional(),
        offset: zLocalizedNumber().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllServices(input);
      }),
    
    getAll: publicProcedure
      .input(z.object({
        search: z.string().optional(),
        facilityId: zLocalizedNumber().optional(),
        limit: zLocalizedNumber().optional(),
        offset: zLocalizedNumber().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllServices(input);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: zLocalizedNumber() }))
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
        categoryId: zLocalizedNumber(),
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
        capacity: zLocalizedNumber().optional(),
        features: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createService(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: zLocalizedNumber(),
        categoryId: zLocalizedNumber().optional(),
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
        capacity: zLocalizedNumber().optional(),
        features: z.string().optional(),
        isAvailable: z.boolean().optional(),
        confirmUpdate: z.boolean().optional(), // تأكيد التحديث رغم وجود حجوزات
      }))
      .mutation(async ({ input }) => {
        const { id, confirmUpdate, ...data } = input;
        
        // التحقق من وجود حجوزات مستقبلية
        const futureBookings = await db.getServiceFutureBookings(id);
        
        if (futureBookings.length > 0 && !confirmUpdate) {
          return { 
            success: false, 
            requiresConfirmation: true,
            futureBookingsCount: futureBookings.length,
            message: `توجد ${futureBookings.length} حجوزات مستقبلية لهذه الخدمة. هل تريد المتابعة؟`
          };
        }
        
        await db.updateService(id, data);
        return { success: true, futureBookingsCount: futureBookings.length };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
      .mutation(async ({ input }) => {
        await db.deleteService(input.id);
        return { success: true };
      }),
    
    addImage: adminProcedure
      .input(z.object({
        serviceId: zLocalizedNumber(),
        imageUrl: z.string(),
        isPrimary: z.boolean().optional(),
        displayOrder: zLocalizedNumber().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createServiceImage(input);
      }),
    
    deleteImage: adminProcedure
      .input(z.object({ id: zLocalizedNumber() }))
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
      .input(z.object({ id: zLocalizedNumber() }))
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
        serviceId: zLocalizedNumber(),
        startDate: zLocalizedNumber(),
        endDate: zLocalizedNumber(),
      }))
      .query(async ({ input }) => {
        const available = await db.checkAvailability(input.serviceId, input.startDate, input.endDate);
        return { available };
      }),
    
    // حجز عرض من السوق
    createOfferBooking: protectedProcedure
      .input(z.object({
        offerId: zLocalizedNumber(),
        vendorId: zLocalizedNumber(),
        eventDate: zLocalizedNumber(),
        guestCount: zLocalizedNumber(),
        duration: zLocalizedNumber(),
        notes: z.string().optional(),
        totalPrice: zLocalizedNumber(),
        status: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // جلب معلومات العرض من marketplaceOffers
        const dbInstance = await getDb();
        if (!dbInstance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
        
        const [offer] = await dbInstance
          .select({ id: marketplaceOffers.id, title: marketplaceOffers.title, userId: marketplaceOffers.userId })
          .from(marketplaceOffers)
          .where(eq(marketplaceOffers.id, input.offerId))
          .limit(1);
          
        if (!offer) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'العرض غير موجود' });
        }
        
        // إنشاء الحجز
        const booking = await db.createOfferBooking({
          userId: ctx.user.id,
          offerId: input.offerId,
          vendorId: input.vendorId,
          eventDate: input.eventDate,
          guestCount: input.guestCount,
          duration: input.duration,
          notes: input.notes || '',
          totalPrice: input.totalPrice.toString(),
          status: input.status,
        });
        
        const bookingId = Number((booking as any)[0]?.insertId || (booking as any).insertId || 0);
        
        // إشعار للعميل
        await db.createNotification({
          userId: ctx.user.id,
          title: 'تم تأكيد الحجز',
          message: `تم حجز "${offer.title}" بنجاح. رقم الحجز: #${bookingId}`,
          type: 'booking_confirmed',
          relatedId: bookingId,
        });
        
        // إشعار للمورد
        await db.createNotification({
          userId: input.vendorId,
          title: 'حجز جديد',
          message: `لديك حجز جديد على "${offer.title}" من ${ctx.user.name || 'عميل'}`,
          type: 'booking_created',
          relatedId: bookingId,
        });
        
        // إرسال إشعار واتساب تلقائي
        try {
          await onBookingCreated({
            bookingId,
            userId: ctx.user.id,
            serviceId: 0, // offer booking
            totalPrice: input.totalPrice.toString(),
            startDate: input.eventDate,
            endDate: input.eventDate,
          });
        } catch (e) { console.error('[WhatsApp] offer booking notification failed:', e); }
        
        return { success: true, bookingId };
      }),
    
    create: protectedProcedure
      .input(z.object({
        serviceId: zLocalizedNumber(),
        startDate: zLocalizedNumber(),
        endDate: zLocalizedNumber(),
        totalPrice: z.string(),
        deposit: z.string().optional(),
        notes: z.string().optional(),
        couponId: zLocalizedNumber().optional(),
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
          type: 'booking_confirmed',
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
        
        // إرسال إشعار واتساب تلقائي (نظام الإشعارات المتقدم)
        try {
          await onBookingCreated({
            bookingId,
            userId: ctx.user.id,
            serviceId: input.serviceId,
            totalPrice: input.totalPrice,
            startDate: input.startDate,
            endDate: input.endDate,
          });
        } catch (e) { console.error('[WhatsApp] booking notification failed:', e); }
        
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
              type: 'system',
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
        id: zLocalizedNumber(),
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
          type: 'booking_confirmed',
          relatedId: input.id,
        });
        
        // إرسال إشعار واتساب بتأكيد الإلغاء
        try {
          await onBookingCancelled({
            bookingId: input.id,
            userId: booking.userId,
            serviceId: booking.serviceId,
            reason: input.reason,
            refundAmount,
            refundPercentage: refundCalculation.refundPercentage,
          });
        } catch (e) { console.error('[WhatsApp] cancellation notification failed:', e); }
        
        return { 
          success: true, 
          refundAmount,
          refundPercentage: refundCalculation.refundPercentage,
          policy: refundCalculation.policy
        };
      }),
    
    modify: protectedProcedure
      .input(z.object({
        id: zLocalizedNumber(),
        startDate: zLocalizedNumber(),
        endDate: zLocalizedNumber(),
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
          type: 'booking_confirmed',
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
        id: zLocalizedNumber(),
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
          type: 'booking_confirmed',
          relatedId: input.id,
        });
        
        // إرسال إشعار واتساب حسب الحالة الجديدة
        try {
          if (input.status === 'confirmed') {
            await onBookingConfirmed({
              bookingId: input.id,
              userId: booking.userId,
              serviceId: booking.serviceId,
              totalPrice: booking.totalPrice?.toString() || '0',
              startDate: Number(booking.startDate),
              endDate: Number(booking.endDate),
            });
          } else if (input.status === 'cancelled') {
            await onBookingCancelled({
              bookingId: input.id,
              userId: booking.userId,
              serviceId: booking.serviceId,
            });
          } else if (input.status === 'completed') {
            await onBookingCompleted({
              bookingId: input.id,
              userId: booking.userId,
              serviceId: booking.serviceId,
            });
          }
        } catch (e) { console.error('[WhatsApp] status update notification failed:', e); }
        
        return { success: true };
      }),
    
    listAll: adminProcedure.query(async () => {
      const db_instance = await db.getDb();
      if (!db_instance) return [];
      const { bookings } = await import("../drizzle/schema");
      return await db_instance.select().from(bookings).orderBy(bookings.createdAt);
    }),
    
    // جلب الحجوزات المكتملة للتقييم
    getCompletedForReview: protectedProcedure
      .input(z.object({ serviceId: zLocalizedNumber() }))
      .query(async ({ ctx, input }) => {
        const db_instance = await db.getDb();
        if (!db_instance) return [];
        const { bookings, reviews } = await import("../drizzle/schema");
        const { eq, and, sql } = await import("drizzle-orm");
        
        // جلب الحجوزات المكتملة للمستخدم لهذه الخدمة
        const completedBookings = await db_instance
          .select({
            id: bookings.id,
            startDate: bookings.startDate,
            endDate: bookings.endDate,
            status: bookings.status,
          })
          .from(bookings)
          .where(
            and(
              eq(bookings.userId, ctx.user.id),
              eq(bookings.serviceId, input.serviceId),
              eq(bookings.status, 'completed')
            )
          );
        
        // التحقق من الحجوزات التي تم تقييمها
        const bookingsWithReviewStatus = await Promise.all(
          completedBookings.map(async (booking) => {
            const existingReview = await db_instance
              .select({ id: reviews.id })
              .from(reviews)
              .where(
                and(
                  eq(reviews.bookingId, booking.id),
                  eq(reviews.userId, ctx.user.id)
                )
              )
              .limit(1);
            
            return {
              ...booking,
              hasReview: existingReview.length > 0,
            };
          })
        );
        
        return bookingsWithReviewStatus;
      }),
  }),

  payments: router({
    myPayments: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPayments(ctx.user.id);
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: zLocalizedNumber() }))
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
        bookingId: zLocalizedNumber(),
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
          type: 'payment_success',
          relatedId: paymentId,
        });

        await logCriticalAudit({
          actorId: ctx.user.id,
          action: "payment_success",
          entityType: "payment",
          entityId: paymentId,
          ipAddress: extractIpFromRequest(ctx.req),
        });
        
        return { success: true, paymentId, transactionId };
      }),
  }),

  adminOld: router({
    getAllUsers: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),
    
    updateUserRole: adminProcedure
      .input(z.object({
        userId: zLocalizedNumber(),
        role: z.enum(['admin', 'user']),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserRole(input.userId, input.role);
        await logCriticalAudit({
          actorId: ctx.user.id,
          action: "role_changed",
          entityType: "user",
          entityId: input.userId,
          ipAddress: extractIpFromRequest(ctx.req),
        });
        return { success: true };
      }),
    
    getStats: adminProcedure.query(async () => {
      return await db.getAdminStats();
    }),
    
    updateUserStatus: adminProcedure
      .input(z.object({
        userId: zLocalizedNumber(),
        status: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserStatus(input.userId, input.status);
        return { success: true };
      }),
    
    createUser: adminProcedure
      .input(z.object({
        name: z.string().min(2),
        phone: z.string().min(10),
        email: z.string().email().optional(),
        role: z.enum(["user", "provider", "admin"]).default("user"),
        isActive: z.boolean().default(true),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createUser(input);
        return result;
      }),
    
    updateBookingStatus: adminProcedure
      .input(z.object({
        bookingId: zLocalizedNumber(),
        status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateBookingStatus(input.bookingId, input.status);
        return { success: true };
      }),
    
    getAllBookings: adminProcedure.query(async () => {
      return await db.getAllBookings();
    }),
    
    // تفعيل تجربة مجانية لمستخدم
    activateTrial: adminProcedure
      .input(z.object({
        userId: zLocalizedNumber(),
        durationDays: zLocalizedNumber().min(1).max(365),
        planId: zLocalizedNumber().optional(), // اختياري - يمكن تحديد باقة معينة
      }))
      .mutation(async ({ input }) => {
        const result = await db.activateUserTrial(input.userId, input.durationDays, input.planId);
        return result;
      }),
    
    // الحصول على حالة اشتراك مستخدم
    getUserSubscription: adminProcedure
      .input(z.object({
        userId: zLocalizedNumber(),
      }))
      .query(async ({ input }) => {
        return await db.getUserSubscription(input.userId);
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
  
  // Categories router
  categories: categoriesRouter,
  
  // Notifications router
  notifications: notificationsRouter,
  facilities: facilitiesRouter,
  tasks: tasksRouter,

  // Reviews router
  reviews: reviewsRouter,

  // Offers router - نظام العروض الخاصة
  offers: offersRouter,

  // Locations router (مناطق ومدن السعودية)
  locations: locationsRouter,

  // Event Share router (مشاركة المناسبات)
  eventShare: eventShareRouter,

  // Suggestions router (الاقتراحات الذكية)
  suggestions: suggestionsRouter,

  // Pricing router (الأسعار المرنة)
  pricing: pricingRouter,

  // Vendor router (لوحة المورد)
  vendor: vendorRouter,
  vendorServices: vendorServicesRouter,
  vendorNotifications: vendorNotificationsRouter,
  vendorMarketplaceStatus: vendorMarketplaceStatusRouter,
  bulkUpload: bulkUploadRouter,
  
  // Inquiries router (الاستفسارات - للعملاء)
  inquiries: inquiriesRouter,
  // financial: financialRouter, // Temporarily disabled

  // Deposit router (نظام العربون)
  depositSettings: depositSettingsRouter,
  installments: installmentsRouter,
  depositCalculator: depositCalculatorRouter,

  // ============ لوحة تحكم الأدمن المتقدمة ============
  // إدارة المستخدمين (RBAC)
  admin: adminRouter,
  // إدارة الموردين والمنشآت
  adminVendors: adminVendorsRouter,
  // إدارة الاشتراكات المتقدمة
  adminSubscriptions: adminSubscriptionsRouter,
  // التقارير والإحصائيات المتقدمة
  adminReports: adminReportsRouter,
  // الإدارة المالية المتقدمة
  adminFinanceAdvanced: adminFinanceAdvancedRouter,
  // المحاسبة (دفتر الأستاذ)
  adminAccounting: adminAccountingRouter,
  // إعدادات النظام
  adminSettings: adminSettingsRouter,
  // التقييمات والشكاوى والنزاعات
  adminReviews: adminReviewsRouter,
  // الإشعارات والتواصل الجماعي
  adminNotifications: adminNotificationsRouter,
  // سجل النشاط والأمان
  adminActivity: adminActivityRouter,
  adminDocuments: adminDocumentsRouter,
  // إدارة الباقات والصلاحيات
  adminPermissions: adminPermissionsRouter,
  // إدارة عرض المنشآت في السوق
  marketplaceAdmin: marketplaceAdminRouter,
  
  // نظام المفضلة للعملاء
  favorites: favoritesRouter,
  
  // نظام التقويم الشخصي
  calendar: calendarRouter,
  
  // نظام المحادثات
  messages: messagesRouter,
  
  // نظام الدفع المرن خارج المنصة
  paymentAgreements: paymentAgreementsRouter,
  
  // نظام عروض الخدمات المحايد
  serviceOffers: serviceOffersRouter,
  
  // نظام المنشآت في السوق
  marketplaceFacilities: marketplaceFacilitiesRouter,
  
  // الخصائص الستة للمناسبات (Six Event Features) - temporarily disabled

  // نظام الثيم المركزي
  theme: themeRouter,

  // نظام محلات الورد (Template-Driven)
  flowers: flowersRouter,

  // نظام واتساب المؤسسي
  whatsapp: whatsappRouter,

  // نظام إكمال الحجز + تصدير الخدمة (Add-on)
  finalizeExport: finalizeExportRouter,
});

export type AppRouter = typeof appRouter;
