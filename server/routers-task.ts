import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات المهام - منصة محفل
 * كل مهمة = Mini-Project مستقل
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { clientTasks, bookings, services, facilities } from "../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  updateTaskStatus,
  updateTaskNotes,
  updateTaskDueDate,
  updateTaskPriority,
  getTaskHistory,
  calculateTaskTimeRemaining,
  getStatusLabel,
  getPriorityLabel,
} from "./task-logic";

// التحقق من أن المستخدم مورد
const vendorProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'provider' && ctx.user.role !== 'admin') {
    throw new TRPCError({ 
      code: 'FORBIDDEN', 
      message: 'هذه الميزة متاحة لمقدمي الخدمات فقط' 
    });
  }
  return next({ ctx });
});

export const taskRouter = router({
  /**
   * جلب مهمة بالمعرف
   */
  getById: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [task] = await db
        .select()
        .from(clientTasks)
        .where(eq(clientTasks.id, input.taskId))
        .limit(1);

      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المهمة غير موجودة" });
      }

      // التحقق من الصلاحية
      if (task.mahfalBookingId) {
        const [booking] = await db
          .select()
          .from(bookings)
          .where(eq(bookings.id, task.mahfalBookingId))
          .limit(1);

        if (booking && booking.userId !== ctx.user.id && ctx.user.role !== "admin" && ctx.user.role !== "provider") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك" });
        }
      }

      const history = await getTaskHistory(task.id);
      const timeRemaining = calculateTaskTimeRemaining(task.dueDate);

      return {
        task: {
          ...task,
          statusLabel: getStatusLabel(task.status as any || "pending"),
          priorityLabel: getPriorityLabel(task.priority || "medium"),
        },
        history,
        timeRemaining,
      };
    }),

  /**
   * تحديث حالة المهمة (للمورد)
   */
  updateStatus: vendorProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      status: z.enum(["pending", "in_progress", "completed", "blocked", "cancelled"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من ملكية المهمة
      const [task] = await db
        .select()
        .from(clientTasks)
        .where(eq(clientTasks.id, input.taskId))
        .limit(1);

      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المهمة غير موجودة" });
      }

      // التحقق من أن المهمة تابعة لخدمات المورد
      if (task.mahfalBookingId) {
        const [booking] = await db
          .select()
          .from(bookings)
          .where(eq(bookings.id, task.mahfalBookingId))
          .limit(1);

        if (booking) {
          const [facility] = await db
            .select()
            .from(facilities)
            .where(eq(facilities.ownerId, ctx.user.id))
            .limit(1);

          if (facility) {
            const facilityServices = await db
              .select({ id: services.id })
              .from(services)
              .where(eq(services.facilityId, facility.id));

            const serviceIds = facilityServices.map(s => s.id);

            if (!serviceIds.includes(booking.serviceId)) {
              throw new TRPCError({ code: "FORBIDDEN", message: "هذه المهمة ليست تابعة لخدماتك" });
            }
          }
        }
      }

      const result = await updateTaskStatus({
        taskId: input.taskId,
        newStatus: input.status,
        performedBy: ctx.user.id,
        performedByRole: ctx.user.role as "user" | "provider" | "admin",
        notes: input.notes,
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.message });
      }

      return result;
    }),

  /**
   * تحديث ملاحظات المهمة (للمورد)
   */
  updateNotes: vendorProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      notes: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await updateTaskNotes({
        taskId: input.taskId,
        notes: input.notes,
        performedBy: ctx.user.id,
        performedByRole: ctx.user.role as "user" | "provider" | "admin",
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.message });
      }

      return result;
    }),

  /**
   * تحديث تاريخ استحقاق المهمة (للمورد)
   */
  updateDueDate: vendorProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      dueDate: z.string().nullable(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await updateTaskDueDate({
        taskId: input.taskId,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        performedBy: ctx.user.id,
        performedByRole: ctx.user.role as "user" | "provider" | "admin",
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.message });
      }

      return result;
    }),

  /**
   * تحديث أولوية المهمة (للمورد)
   */
  updatePriority: vendorProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      priority: z.enum(["low", "medium", "high", "urgent"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await updateTaskPriority({
        taskId: input.taskId,
        priority: input.priority,
        performedBy: ctx.user.id,
        performedByRole: ctx.user.role as "user" | "provider" | "admin",
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.message });
      }

      return result;
    }),

  /**
   * جلب سجل المهمة
   */
  getHistory: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const history = await getTaskHistory(input.taskId);
      return history;
    }),
});
