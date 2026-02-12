import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { eventTemplates, templateTasks, clientEvents, clientTasks, taskInvoices, taskReminders, taskCategories, eventMembers, taskAssignments, taskAttachments } from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";

export const tasksRouter = router({
  // ============================================
  // قوالب المناسبات
  // ============================================
  
  // الحصول على جميع القوالب مع عدد المهام (متاح للجميع بدون تسجيل)
  getTemplates: publicProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const templates = await db.select()
        .from(eventTemplates)
        .where(eq(eventTemplates.isActive, true))
        .orderBy(eventTemplates.sortOrder);
      
      // إضافة عدد المهام لكل قالب
      const templatesWithTaskCount = await Promise.all(
        templates.map(async (template) => {
          const [countResult] = await db.select({ count: sql<number>`count(*)` })
            .from(templateTasks)
            .where(eq(templateTasks.templateId, template.id));
          return {
            ...template,
            taskCount: Number(countResult?.count || 0)
          };
        })
      );
      
      return templatesWithTaskCount;
    }),
  
  // الحصول على مهام قالب معين (متاح للجميع بدون تسجيل)
  getTemplateTasks: publicProcedure
    .input(z.object({ templateId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const tasks = await db.select({
        id: templateTasks.id,
        templateId: templateTasks.templateId,
        name: templateTasks.name,
        description: templateTasks.description,
        category: templateTasks.category,
        defaultDaysBeforeEvent: templateTasks.defaultDaysBeforeEvent,
        estimatedCost: templateTasks.estimatedCost,
        costEconomy: templateTasks.costEconomy,
        costPremium: templateTasks.costPremium,
        sortOrder: templateTasks.sortOrder,
        isRequired: templateTasks.isRequired,
      })
        .from(templateTasks)
        .where(eq(templateTasks.templateId, input.templateId))
        .orderBy(templateTasks.sortOrder);
      
      return tasks;
    }),

  // إنشاء مناسبة من قالب
  createEvent: protectedProcedure
    .input(z.object({
      templateId: zLocalizedNumber().optional(),
      name: z.string().min(2),
      description: z.string().optional(),
      eventDate: z.string().optional(),
      location: z.string().optional(),
      budget: zLocalizedNumber().optional(),
      // المهام المختارة من القالب المحلي
      selectedTasks: z.array(z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        daysBeforeEvent: zLocalizedNumber(),
        estimatedCost: zLocalizedNumber().optional(),
        notes: z.string().optional(),
      })).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [result] = await db.insert(clientEvents).values({
        userId: ctx.user.id,
        templateId: input.templateId,
        name: input.name,
        description: input.description,
        eventDate: input.eventDate ? new Date(input.eventDate) : undefined,
        location: input.location,
        budget: input.budget?.toString(),
      });
      
      const eventId = result.insertId;
      
      // إنشاء المهام من القالب المحلي إذا تم تمريرها
      if (input.selectedTasks && input.selectedTasks.length > 0) {
        let sortOrder = 0;
        for (const task of input.selectedTasks) {
          let dueDate: Date | undefined;
          if (input.eventDate && task.daysBeforeEvent) {
            dueDate = new Date(input.eventDate);
            dueDate.setDate(dueDate.getDate() - task.daysBeforeEvent);
          }
          
          await db.insert(clientTasks).values({
            eventId,
            userId: ctx.user.id,
            name: task.name,
            description: task.notes || undefined,
            category: task.category,
            estimatedCost: task.estimatedCost?.toString(),
            dueDate,
            sortOrder: sortOrder++,
          });
        }
      }
      // إذا تم اختيار قالب من قاعدة البيانات، إنشاء المهام الافتراضية
      else if (input.templateId) {
        const defaultTasks = await db.select()
          .from(templateTasks)
          .where(eq(templateTasks.templateId, input.templateId));
        
        for (const task of defaultTasks) {
          let dueDate: Date | undefined;
          if (input.eventDate && task.defaultDaysBeforeEvent) {
            dueDate = new Date(input.eventDate);
            dueDate.setDate(dueDate.getDate() - task.defaultDaysBeforeEvent);
          }
          
          await db.insert(clientTasks).values({
            eventId,
            userId: ctx.user.id,
            templateTaskId: task.id,
            name: task.name,
            description: task.description,
            category: task.category,
            estimatedCost: task.estimatedCost,
            dueDate,
            sortOrder: task.sortOrder,
          });
        }
      }
      
      return { id: eventId, message: "تم إنشاء المناسبة بنجاح" };
    }),
  
  // ============================================
  // مناسبات العميل
  // ============================================
  
  // إنشاء مناسبة جديدة
  createTask: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      name: z.string().min(2),
      description: z.string().optional(),
      category: z.string().optional(),
      executionType: z.enum(["mahfal", "external", "manual"]).optional(),
      estimatedCost: zLocalizedNumber().optional(),
      dueDate: z.string().optional(),
      priority: z.enum(["low", "medium", "high"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      // التحقق من ملكية المناسبة
      const [event] = await db.select()
        .from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.eventId),
          eq(clientEvents.userId, ctx.user.id)
        ));
      
      if (!event) {
        throw new Error("المناسبة غير موجودة");
      }
      
      const [result] = await db.insert(clientTasks).values({
        eventId: input.eventId,
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        category: input.category,
        executionType: input.executionType || "manual",
        estimatedCost: input.estimatedCost?.toString(),
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        priority: input.priority || "medium",
      });
      
      return { id: result.insertId, message: "تم إضافة المهمة بنجاح" };
    }),
  
  // تحديث مهمة
  updateTask: protectedProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      name: z.string().min(2).optional(),
      description: z.string().optional(),
      category: z.string().optional(),
      executionType: z.enum(["mahfal", "external", "manual"]).optional(),
      
      // بيانات الجهة الخارجية
      externalVendorName: z.string().optional(),
      externalVendorPhone: z.string().optional(),
      externalVendorEmail: z.string().optional(),
      externalInvoiceNumber: z.string().optional(),
      externalInvoiceImageUrl: z.string().optional(),
      
      // التكلفة والدفع
      estimatedCost: zLocalizedNumber().optional(),
      actualCost: zLocalizedNumber().optional(),
      paidAmount: zLocalizedNumber().optional(),
      paymentStatus: z.enum(["unpaid", "partial", "paid"]).optional(),
      
      // المواعيد والحالة
      dueDate: z.string().optional(),
      deliveryDate: z.string().optional(), // تاريخ استلام الطلب
      status: z.enum(["pending", "in_progress", "completed", "cancelled"]).optional(),
      priority: z.enum(["low", "medium", "high"]).optional(),
      
      // التذكيرات
      reminderEnabled: z.boolean().optional(),
      reminderDaysBefore: zLocalizedNumber().optional(),
      
      notes: z.string().nullable().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [task] = await db.select()
        .from(clientTasks)
        .where(and(
          eq(clientTasks.id, input.taskId),
          eq(clientTasks.userId, ctx.user.id)
        ));
      
      if (!task) {
        throw new Error("المهمة غير موجودة");
      }
      
      const { taskId, ...updateData } = input;
      // إزالة القيم null من التحديث
      const cleanedData = Object.fromEntries(
        Object.entries(updateData).filter(([_, v]) => v !== null && v !== undefined)
      );
      
      await db.update(clientTasks)
        .set({
          ...cleanedData,
          estimatedCost: cleanedData.estimatedCost?.toString(),
          actualCost: cleanedData.actualCost?.toString(),
          paidAmount: cleanedData.paidAmount?.toString(),
          dueDate: cleanedData.dueDate ? new Date(cleanedData.dueDate as string) : undefined,
          deliveryDate: cleanedData.deliveryDate ? new Date(cleanedData.deliveryDate as string) : undefined,
          completedAt: cleanedData.status === "completed" ? new Date() : undefined,
          updatedAt: new Date(),
        })
        .where(eq(clientTasks.id, taskId));
      
      return { message: "تم تحديث المهمة بنجاح" };
    }),
  
  // تعليم مهمة كمكتملة
  completeTask: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [task] = await db.select()
        .from(clientTasks)
        .where(and(
          eq(clientTasks.id, input.taskId),
          eq(clientTasks.userId, ctx.user.id)
        ));
      
      if (!task) {
        throw new Error("المهمة غير موجودة");
      }
      
      await db.update(clientTasks)
        .set({
          status: "completed",
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(clientTasks.id, input.taskId));
      
      return { message: "تم تعليم المهمة كمكتملة" };
    }),
  
  // حذف مهمة
  deleteTask: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [task] = await db.select()
        .from(clientTasks)
        .where(and(
          eq(clientTasks.id, input.taskId),
          eq(clientTasks.userId, ctx.user.id)
        ));
      
      if (!task) {
        throw new Error("المهمة غير موجودة");
      }
      
      // حذف الفواتير المرتبطة
      await db.delete(taskInvoices)
        .where(eq(taskInvoices.taskId, input.taskId));
      
      // حذف التذكيرات المرتبطة
      await db.delete(taskReminders)
        .where(eq(taskReminders.taskId, input.taskId));
      
      // حذف المهمة
      await db.delete(clientTasks)
        .where(eq(clientTasks.id, input.taskId));
      
      return { message: "تم حذف المهمة بنجاح" };
    }),
  
  // ============================================
  // لوحة العميل الموحدة
  // ============================================
  
  // الحصول على ملخص لوحة العميل
  getDashboard: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      // الحصول على جميع المناسبات
      const events = await db.select()
        .from(clientEvents)
        .where(eq(clientEvents.userId, ctx.user.id));
      
      // الحصول على جميع المهام
      const tasks = await db.select()
        .from(clientTasks)
        .where(eq(clientTasks.userId, ctx.user.id));
      
      // حساب الإحصائيات
      const totalEvents = events.length;
      const activeEvents = events.filter(e => e.status === "planning" || e.status === "in_progress").length;
      
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === "completed").length;
      const pendingTasks = tasks.filter(t => t.status === "pending" || t.status === "in_progress").length;
      
      const totalCost = tasks.reduce((sum, t) => sum + parseFloat(t.actualCost || t.estimatedCost || "0"), 0);
      const paidAmount = tasks.reduce((sum, t) => sum + parseFloat(t.paidAmount || "0"), 0);
      
      // المهام القادمة (خلال 7 أيام)
      const now = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      const upcomingTasks = tasks.filter(t => {
        if (!t.dueDate || t.status === "completed") return false;
        const dueDate = new Date(t.dueDate);
        return dueDate >= now && dueDate <= nextWeek;
      });
      
      // المهام المتأخرة
      const overdueTasks = tasks.filter(t => {
        if (!t.dueDate || t.status === "completed") return false;
        return new Date(t.dueDate) < now;
      });
      
      return {
        events: {
          total: totalEvents,
          active: activeEvents,
        },
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          progressPercent: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
        finance: {
          totalCost,
          paidAmount,
          remainingAmount: totalCost - paidAmount,
        },
        upcoming: upcomingTasks.slice(0, 5),
        overdue: overdueTasks.slice(0, 5),
      };
    }),
  
  // ============================================
  // تصنيفات المهام
  // ============================================
  
  getCategories: protectedProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const categories = await db.select()
        .from(taskCategories)
        .orderBy(taskCategories.sortOrder);
      
      return categories;
    }),

  // ============================================
  // نظام أعضاء المناسبة
  // ============================================
  
  // دعوة عضو جديد
  inviteMember: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      name: z.string().min(2),
      role: z.enum(["admin", "member", "viewer"]).default("member"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      // التحقق من ملكية المناسبة
      const [event] = await db.select()
        .from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.eventId),
          eq(clientEvents.userId, ctx.user.id)
        ));
      
      if (!event) {
        throw new Error("المناسبة غير موجودة");
      }
      
      const [result] = await db.insert(eventMembers).values({
        eventId: input.eventId,
        invitedEmail: input.email,
        invitedPhone: input.phone,
        invitedName: input.name,
        role: input.role,
        invitedBy: ctx.user.id,
      });
      
      return { id: result.insertId, message: "تم إرسال الدعوة بنجاح" };
    }),
  
  // الحصول على أعضاء المناسبة
  getEventMembers: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const members = await db.select()
        .from(eventMembers)
        .where(eq(eventMembers.eventId, input.eventId));
      
      return members;
    }),
  
  // تحديث صلاحيات عضو
  updateMemberRole: protectedProcedure
    .input(z.object({
      memberId: zLocalizedNumber(),
      role: z.enum(["admin", "member", "viewer"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      await db.update(eventMembers)
        .set({ role: input.role })
        .where(eq(eventMembers.id, input.memberId));
      
      return { message: "تم تحديث الصلاحيات بنجاح" };
    }),
  
  // حذف عضو
  removeMember: protectedProcedure
    .input(z.object({ memberId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      await db.delete(eventMembers)
        .where(eq(eventMembers.id, input.memberId));
      
      return { message: "تم إزالة العضو بنجاح" };
    }),
  
  // ============================================
  // إسناد المهام
  // ============================================
  
  // إسناد مهمة لعضو
  assignTask: protectedProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      eventId: zLocalizedNumber(),
      memberId: zLocalizedNumber().optional(),
      assignedToUserId: zLocalizedNumber(),
      isPartial: z.boolean().optional(),
      partialDescription: z.string().optional(),
      partialPercentage: zLocalizedNumber().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [result] = await db.insert(taskAssignments).values({
        taskId: input.taskId,
        eventId: input.eventId,
        assignedToUserId: input.assignedToUserId,
        memberId: input.memberId,
        assignedBy: ctx.user.id,
        isPartial: input.isPartial || false,
        partialDescription: input.partialDescription,
        partialPercentage: input.partialPercentage,
        notes: input.notes,
        status: "pending",
      });
      
      return { id: result.insertId, message: "تم إسناد المهمة بنجاح" };
    }),
  
  // إلغاء إسناد مهمة
  unassignTask: protectedProcedure
    .input(z.object({ assignmentId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      await db.delete(taskAssignments)
        .where(eq(taskAssignments.id, input.assignmentId));
      
      return { message: "تم إلغاء الإسناد بنجاح" };
    }),
  
  // الحصول على إسنادات مهمة
  getTaskAssignments: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const assignments = await db.select({
        assignment: taskAssignments,
        member: eventMembers,
      })
        .from(taskAssignments)
        .leftJoin(eventMembers, eq(taskAssignments.memberId, eventMembers.id))
        .where(eq(taskAssignments.taskId, input.taskId));
      
      return assignments;
    }),
  
  // ============================================
  // مرفقات المهام
  // ============================================
  
  // إضافة مرفق
  addTaskAttachment: protectedProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      fileName: z.string(),
      fileUrl: z.string(),
      fileType: z.string().optional(),
      fileSize: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [result] = await db.insert(taskAttachments).values({
        taskId: input.taskId,
        fileName: input.fileName,
        fileUrl: input.fileUrl,
        fileType: input.fileType,
        fileSize: input.fileSize,
        uploadedBy: ctx.user.id,
      });
      
      return { id: result.insertId, message: "تم إضافة المرفق بنجاح" };
    }),
  
  // حذف مرفق
  removeTaskAttachment: protectedProcedure
    .input(z.object({ attachmentId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      await db.delete(taskAttachments)
        .where(eq(taskAttachments.id, input.attachmentId));
      
      return { message: "تم حذف المرفق بنجاح" };
    }),
  
  // الحصول على مرفقات مهمة
  getTaskAttachments: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const attachments = await db.select()
        .from(taskAttachments)
        .where(eq(taskAttachments.taskId, input.taskId));
      
      return attachments;
    }),
  
  // ============================================
  // إعادة ترتيب المهام
  // ============================================
  
  reorderTasks: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      taskIds: z.array(zLocalizedNumber()),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      // تحديث ترتيب كل مهمة
      for (let i = 0; i < input.taskIds.length; i++) {
        await db.update(clientTasks)
          .set({ sortOrder: i })
          .where(and(
            eq(clientTasks.id, input.taskIds[i]),
            eq(clientTasks.eventId, input.eventId)
          ));
      }
      
      return { message: "تم إعادة الترتيب بنجاح" };
    }),
  
  // الحصول على مهمة بالمعرف مع المناسبة
  getTaskById: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [task] = await db.select()
        .from(clientTasks)
        .where(and(
          eq(clientTasks.id, input.taskId),
          eq(clientTasks.userId, ctx.user.id)
        ));
      
      if (!task) {
        throw new Error("المهمة غير موجودة");
      }
      
      // الحصول على المناسبة
      let event = null;
      if (task.eventId) {
        const [eventData] = await db.select()
          .from(clientEvents)
          .where(eq(clientEvents.id, task.eventId));
        event = eventData;
      }
      
      return { task, event };
    }),
  
  // الحصول على تفاصيل مهمة كاملة
  getTaskDetails: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [task] = await db.select()
        .from(clientTasks)
        .where(eq(clientTasks.id, input.taskId));
      
      if (!task) {
        throw new Error("المهمة غير موجودة");
      }
      
      // الحصول على المرفقات
      const attachments = await db.select()
        .from(taskAttachments)
        .where(eq(taskAttachments.taskId, input.taskId));
      
      // الحصول على الإسنادات
      const assignments = await db.select({
        assignment: taskAssignments,
        member: eventMembers,
      })
        .from(taskAssignments)
        .leftJoin(eventMembers, eq(taskAssignments.memberId, eventMembers.id))
        .where(eq(taskAssignments.taskId, input.taskId));
      
      return {
        ...task,
        attachments,
        assignments: assignments.map(a => ({
          ...a.assignment,
          member: a.member,
        })),
      };
    }),
});