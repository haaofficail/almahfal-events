import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات المشاريع - منصة محفل
 * كل حجز = Project مستقل
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { services, facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  getProjectById,
  getClientProjects,
  getVendorProjects,
  getProjectTimeline,
  getProjectTasks,
  calculateProjectStats,
} from "./project-logic";

export const projectRouter = router({
  /**
   * جلب مشروع بالمعرف (للعميل)
   */
  getById: protectedProcedure
    .input(z.object({ bookingId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const project = await getProjectById(input.bookingId);
      
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      // التحقق من أن المستخدم هو صاحب المشروع أو أدمن
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بعرض هذا المشروع" });
      }

      const stats = calculateProjectStats(project);

      return { project, stats };
    }),

  /**
   * جلب جميع مشاريع العميل
   */
  getMyProjects: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "confirmed", "completed", "cancelled"]).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const projects = await getClientProjects(ctx.user.id);

      // فلترة حسب الحالة
      let filteredProjects = projects;
      if (input?.status && input.status !== "all") {
        filteredProjects = projects.filter(p => p.status === input.status);
      }

      // إضافة الإحصائيات لكل مشروع
      const projectsWithStats = filteredProjects.map(project => ({
        project,
        stats: calculateProjectStats(project),
      }));

      // تقسيم المشاريع حسب الحالة الزمنية
      const upcoming = projectsWithStats.filter(p => p.stats.isUpcoming);
      const ongoing = projectsWithStats.filter(p => p.stats.isOngoing);
      const past = projectsWithStats.filter(p => p.stats.isPast);

      return {
        all: projectsWithStats,
        upcoming,
        ongoing,
        past,
        summary: {
          total: projectsWithStats.length,
          upcoming: upcoming.length,
          ongoing: ongoing.length,
          past: past.length,
        },
      };
    }),

  /**
   * جلب Timeline مشروع
   */
  getTimeline: protectedProcedure
    .input(z.object({ bookingId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const project = await getProjectById(input.bookingId);
      
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      // التحقق من الصلاحية
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك" });
      }

      return project.timeline;
    }),

  /**
   * جلب مهام مشروع
   */
  getTasks: protectedProcedure
    .input(z.object({ bookingId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const project = await getProjectById(input.bookingId);
      
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      // التحقق من الصلاحية
      if (project.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك" });
      }

      return project.tasks;
    }),

  /**
   * جلب مشاريع المورد
   */
  getVendorProjects: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "confirmed", "completed", "cancelled"]).optional(),
    }).optional())
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من أن المستخدم مورد
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "هذه الميزة لمقدمي الخدمات فقط" });
      }

      // جلب منشأة المورد
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        return { all: [], upcoming: [], ongoing: [], past: [], summary: { total: 0, upcoming: 0, ongoing: 0, past: 0 } };
      }

      // جلب خدمات المنشأة
      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return { all: [], upcoming: [], ongoing: [], past: [], summary: { total: 0, upcoming: 0, ongoing: 0, past: 0 } };
      }

      const projects = await getVendorProjects(ctx.user.id, serviceIds);

      // إضافة الإحصائيات لكل مشروع
      const projectsWithStats = projects.map(project => ({
        project,
        stats: calculateProjectStats(project),
      }));

      // تقسيم المشاريع
      const upcoming = projectsWithStats.filter(p => p.stats.isUpcoming);
      const ongoing = projectsWithStats.filter(p => p.stats.isOngoing);
      const past = projectsWithStats.filter(p => p.stats.isPast);

      return {
        all: projectsWithStats,
        upcoming,
        ongoing,
        past,
        summary: {
          total: projectsWithStats.length,
          upcoming: upcoming.length,
          ongoing: ongoing.length,
          past: past.length,
        },
      };
    }),

  /**
   * جلب مشروع للمورد بالمعرف
   */
  getVendorProjectById: protectedProcedure
    .input(z.object({ bookingId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من أن المستخدم مورد
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "هذه الميزة لمقدمي الخدمات فقط" });
      }

      const project = await getProjectById(input.bookingId);
      
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      // التحقق من أن المشروع تابع لخدمات المورد
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك عرض هذا المشروع" });
      }

      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (!serviceIds.includes(project.serviceId)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "هذا المشروع ليس تابعاً لخدماتك" });
      }

      const stats = calculateProjectStats(project);

      return { project, stats };
    }),

  // ==================== Vendor Project Management APIs ====================
  // Note: Projects = Bookings in this system
  
  // Get projects stats for vendor
  getProjectsStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const { bookings } = await import("../drizzle/schema");

    // Get vendor's facility and services
    const [facility] = await db
      .select()
      .from(facilities)
      .where(eq(facilities.ownerId, ctx.user.id))
      .limit(1);

    if (!facility) {
      return { total: 0, active: 0, pending: 0, completed: 0, cancelled: 0 };
    }

    const facilityServices = await db
      .select({ id: services.id })
      .from(services)
      .where(eq(services.facilityId, facility.id));

    const serviceIds = facilityServices.map(s => s.id);

    if (serviceIds.length === 0) {
      return { total: 0, active: 0, pending: 0, completed: 0, cancelled: 0 };
    }

    // Get stats from bookings
    const projects = await getVendorProjects(ctx.user.id, serviceIds);
    
    const total = projects.length;
    const active = projects.filter(p => p.status === 'confirmed').length;
    const pending = projects.filter(p => p.status === 'pending').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const cancelled = projects.filter(p => p.status === 'cancelled').length;
    
    return { total, active, pending, completed, cancelled };
  }),

  // Create project (booking)
  createProject: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      eventDate: z.string(),
      eventType: z.string(),
      guestCount: zLocalizedNumber().min(1),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { bookings, services: servicesTable } = await import("../drizzle/schema");

      // Verify service exists
      const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, input.serviceId));
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }

      // Create booking (project)
      const [booking] = await db.insert(bookings).values({
        userId: ctx.user.id,
        serviceId: input.serviceId,
        startDate: new Date(input.eventDate).getTime(),
        endDate: new Date(input.eventDate).getTime() + 86400000, // +1 day
        totalPrice: service.pricePerDay || "0",
        status: "pending",
        notes: input.notes,
      }).$returningId();

      return { success: true, projectId: booking.id };
    }),

  // Update project (booking)
  updateProject: protectedProcedure
    .input(z.object({
      projectId: zLocalizedNumber(),
      eventDate: z.string().optional(),
      eventType: z.string().optional(),
      guestCount: zLocalizedNumber().min(1).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { bookings } = await import("../drizzle/schema");

      // Verify booking exists and belongs to user
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.projectId));
      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      if (booking.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بتعديل هذا المشروع" });
      }

      // Update booking
      const updates: any = { updatedAt: new Date() };
      if (input.eventDate) updates.eventDate = new Date(input.eventDate);
      if (input.eventType) updates.eventType = input.eventType;
      if (input.guestCount) updates.guestCount = input.guestCount;
      if (input.notes !== undefined) updates.notes = input.notes;

      await db.update(bookings).set(updates).where(eq(bookings.id, input.projectId));

      return { success: true };
    }),

  // Delete project (booking)
  deleteProject: protectedProcedure
    .input(z.object({ projectId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { bookings } = await import("../drizzle/schema");

      // Verify booking exists and belongs to user
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.projectId));
      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      if (booking.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بحذف هذا المشروع" });
      }

      // Soft delete by setting status to cancelled
      await db.update(bookings).set({ status: "cancelled", updatedAt: new Date() }).where(eq(bookings.id, input.projectId));

      return { success: true };
    }),

  // Update project status
  updateProjectStatus: protectedProcedure
    .input(z.object({
      projectId: zLocalizedNumber(),
      status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { bookings } = await import("../drizzle/schema");

      // Verify booking exists
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.projectId));
      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المشروع غير موجود" });
      }

      // Only vendor or admin can update status
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بتغيير حالة المشروع" });
      }

      // Update status
      await db.update(bookings).set({ status: input.status, updatedAt: new Date() }).where(eq(bookings.id, input.projectId));

      return { success: true };
    }),
});
