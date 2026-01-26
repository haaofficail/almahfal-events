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
    .input(z.object({ bookingId: z.number() }))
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
    .input(z.object({ bookingId: z.number() }))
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
    .input(z.object({ bookingId: z.number() }))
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
    .input(z.object({ bookingId: z.number() }))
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
});
