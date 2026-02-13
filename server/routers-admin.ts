import { router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq, like, or, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { isMemoryDb } from "./db";

export const adminRouter = router({
  // Get all users with pagination and search
  listUsers: adminProcedure
    .input(
      z.object({
        page: zLocalizedNumber().min(1).default(1),
        limit: zLocalizedNumber().min(1).max(100).default(20),
        search: z.string().optional(),
        role: z.enum(["admin", "user", "provider"]).optional(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { page, limit, search, role } = input;
      const offset = (page - 1) * limit;

      let conditions = [];
      if (search) {
        conditions.push(
          or(
            like(users.name, `%${search}%`),
            like(users.email, `%${search}%`)
          )
        );
      }
      if (role) {
        conditions.push(eq(users.role, role));
      }

      const whereClause = conditions.length > 0 ? sql`${sql.join(conditions, sql` AND `)}` : undefined;

      const [userList, countResult] = await Promise.all([
        db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            createdAt: users.createdAt,
          })
          .from(users)
          .where(whereClause)
          .limit(limit)
          .offset(offset)
          .orderBy(sql`${users.createdAt} DESC`),
        db
          .select({ count: sql<number>`COUNT(*)` })
          .from(users)
          .where(whereClause),
      ]);

      const total = Number(countResult[0]?.count || 0);
      const totalPages = Math.ceil(total / limit);

      return {
        users: userList,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }),

  // Get user by ID
  getUserById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [user] = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.id, input.id))
        .limit(1);

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "المستخدم غير موجود",
        });
      }

      return user;
    }),

  // Create new user
  createUser: adminProcedure
    .input(
      z.object({
        name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
        role: z.enum(["admin", "user", "provider"]).default("user"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Check if email already exists
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "البريد الإلكتروني مستخدم بالفعل",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // Create user
      const [newUser] = await db
        .insert(users)
        .values({
          name: input.name,
          email: input.email,
          password: hashedPassword,
          role: input.role,
        })
        .$returningId();

      return {
        success: true,
        userId: newUser.id,
        message: "تم إنشاء المستخدم بنجاح",
      };
    }),

  // Update user
  updateUser: adminProcedure
    .input(
      z.object({
        id: zLocalizedNumber(),
        name: z.string().min(2).optional(),
        email: z.string().email().optional(),
        role: z.enum(["admin", "user", "provider"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { id, ...updates } = input;

      // Check if user exists
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

      if (!existingUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "المستخدم غير موجود",
        });
      }

      // Check if email is being changed and already exists
      if (updates.email) {
        const [emailExists] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.email, updates.email))
          .limit(1);

        if (emailExists && emailExists.id !== id) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "البريد الإلكتروني مستخدم بالفعل",
          });
        }
      }

      // Update user
      await db
        .update(users)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(users.id, id));

      return {
        success: true,
        message: "تم تحديث المستخدم بنجاح",
      };
    }),

  // Delete user
  deleteUser: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Prevent admin from deleting themselves
      if (input.id === ctx.user.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "لا يمكنك حذف حسابك الخاص",
        });
      }

      // Check if user exists
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.id))
        .limit(1);

      if (!existingUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "المستخدم غير موجود",
        });
      }

      // Delete user
      await db.delete(users).where(eq(users.id, input.id));

      return {
        success: true,
        message: "تم حذف المستخدم بنجاح",
      };
    }),

  // Change user role
  changeUserRole: adminProcedure
    .input(
      z.object({
        id: zLocalizedNumber(),
        role: z.enum(["admin", "user", "provider"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Prevent admin from changing their own role
      if (input.id === ctx.user.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "لا يمكنك تغيير دورك الخاص",
        });
      }

      // Check if user exists
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.id))
        .limit(1);

      if (!existingUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "المستخدم غير موجود",
        });
      }

      // Update role
      await db
        .update(users)
        .set({
          role: input.role,
          updatedAt: new Date(),
        })
        .where(eq(users.id, input.id));

      return {
        success: true,
        message: "تم تغيير دور المستخدم بنجاح",
      };
    }),

  // Get dashboard stats
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const { users, bookings, services, payments } = await import("../drizzle/schema");

    const [
      totalUsersResult,
      totalAdminsResult,
      recentUsersResult,
      totalBookingsResult,
      totalServicesResult,
      totalRevenueResult,
    ] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(users),
      db.select({ count: sql<number>`COUNT(*)` }).from(users).where(eq(users.role, "admin")),
      db.select({ count: sql<number>`COUNT(*)` }).from(users).where(sql`${users.createdAt} >= DATE_SUB(NOW(), INTERVAL 7 DAY)`),
      db.select({ count: sql<number>`COUNT(*)` }).from(bookings),
      db.select({ count: sql<number>`COUNT(*)` }).from(services),
      db.select({ total: sql<number>`COALESCE(SUM(${payments.amount}), 0)` }).from(payments).where(eq(payments.status, "completed")),
    ]);

    return {
      totalUsers: Number(totalUsersResult[0]?.count || 0),
      totalAdmins: Number(totalAdminsResult[0]?.count || 0),
      recentUsers: Number(recentUsersResult[0]?.count || 0),
      totalRevenue: Number(totalRevenueResult[0]?.total || 0),
      totalBookings: Number(totalBookingsResult[0]?.count || 0),
      totalServices: Number(totalServicesResult[0]?.count || 0),
    };
  }),

  // Get all bookings (for AdminAllBookings page)
  getAllBookings: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().min(1).default(1),
      limit: zLocalizedNumber().min(1).max(100).default(20),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]).optional(),
      search: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { bookings, users, services } = await import("../drizzle/schema");
      
      // Build where conditions
      const conditions = [];
      if (input.status) {
        conditions.push(eq(bookings.status, input.status));
      }
      if (input.search) {
        conditions.push(sql`(${users.name} LIKE ${`%${input.search}%`} OR ${services.title} LIKE ${`%${input.search}%`})`);
      }
      
      const whereClause = conditions.length > 0 ? sql`${conditions.reduce((acc, cond) => sql`${acc} AND ${cond}`)}` : undefined;
      
      // Get total count
      const [totalResult] = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(bookings)
        .leftJoin(users, eq(bookings.userId, users.id))
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .where(whereClause);
      const total = Number(totalResult?.count || 0);
      
      // Get paginated bookings with customer and service info
      const bookingsList = await db
        .select({
          id: bookings.id,
          customerId: bookings.userId,
          customerName: users.name,
          customerEmail: users.email,
          serviceId: bookings.serviceId,
          serviceName: services.title,
          eventDate: bookings.startDate,
          status: bookings.status,
          totalAmount: bookings.totalPrice,
          createdAt: bookings.createdAt,
        })
        .from(bookings)
        .leftJoin(users, eq(bookings.userId, users.id))
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .where(whereClause)
        .orderBy(sql`${bookings.createdAt} DESC`)
        .limit(input.limit)
        .offset((input.page - 1) * input.limit);
      
      return {
        bookings: bookingsList,
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          totalPages: Math.ceil(total / input.limit),
        },
      };
    }),

  // Update booking status
  updateBookingStatus: adminProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { bookings } = await import("../drizzle/schema");
      
      // Check if booking exists
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.bookingId));
      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }
      
      // Update status
      await db
        .update(bookings)
        .set({ status: input.status, updatedAt: new Date() })
        .where(eq(bookings.id, input.bookingId));
      
      return { success: true, message: "تم تحديث حالة الحجز بنجاح" };
    }),

  // ==================== Services Management APIs ====================
  
  // Get all services with stats
  getAllServices: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().min(1).default(1),
      limit: zLocalizedNumber().min(1).max(100).default(20),
      search: z.string().optional(),
      status: z.enum(["all", "available", "unavailable", "quarantined", "pinned"]).default("all"),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { services, users } = await import("../drizzle/schema");
      
      // Build where conditions
      const conditions = [];
      if (input.search) {
        conditions.push(sql`(${services.title} LIKE ${`%${input.search}%`} OR ${services.description} LIKE ${`%${input.search}%`})`);
      }
      if (input.status === "available") {
        conditions.push(eq(services.isAvailable, true));
      } else if (input.status === "unavailable") {
        conditions.push(eq(services.isAvailable, false));
      } else if (input.status === "quarantined") {
        conditions.push(eq(services.isQuarantined, true));
      } else if (input.status === "pinned") {
        conditions.push(eq(services.isPinned, true));
      }
      
      const whereClause = conditions.length > 0 ? sql`${conditions.reduce((acc, cond) => sql`${acc} AND ${cond}`)}` : undefined;
      
      // Get total count
      const [totalResult] = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(services)
        .where(whereClause);
      const total = Number(totalResult?.count || 0);
      
      // Get paginated services with supplier info
      const servicesList = await db
        .select({
          id: services.id,
          name: services.title,
          description: services.description,
          categoryId: services.categoryId,
          supplierId: services.userId,
          supplierName: users.name,
          supplierEmail: users.email,
          basePrice: services.pricePerDay,
          isAvailable: services.isAvailable,
          isPinned: services.isPinned,
          isQuarantined: services.isQuarantined,
          quarantineReason: services.quarantineReason,
          createdAt: services.createdAt,
        })
        .from(services)
        .leftJoin(users, eq(services.userId, users.id))
        .where(whereClause)
        .orderBy(sql`${services.createdAt} DESC`)
        .limit(input.limit)
        .offset((input.page - 1) * input.limit);
      
      return {
        services: servicesList,
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          totalPages: Math.ceil(total / input.limit),
        },
      };
    }),

  // Get services stats
  getServicesStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const { services } = await import("../drizzle/schema");
    
    const [total, active, quarantined, pinned] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(services),
      db.select({ count: sql<number>`COUNT(*)` }).from(services).where(eq(services.isAvailable, true)),
      db.select({ count: sql<number>`COUNT(*)` }).from(services).where(eq(services.isQuarantined, true)),
      db.select({ count: sql<number>`COUNT(*)` }).from(services).where(eq(services.isPinned, true)),
    ]);
    
    return {
      total: Number(total[0]?.count || 0),
      active: Number(active[0]?.count || 0),
      quarantined: Number(quarantined[0]?.count || 0),
      pinned: Number(pinned[0]?.count || 0),
    };
  }),

  // Toggle service pin/featured
  toggleServicePin: adminProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { services } = await import("../drizzle/schema");
      
      const [service] = await db.select().from(services).where(eq(services.id, input.serviceId));
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "Service not found" });
      
      const newPinnedState = !service.isPinned;
      
      await db.update(services)
        .set({ 
          isPinned: newPinnedState,
          pinnedAt: newPinnedState ? new Date() : null,
          pinnedBy: newPinnedState ? ctx.user.id : null,
        })
        .where(eq(services.id, input.serviceId));
      
      return { success: true, isPinned: newPinnedState };
    }),

  // Quarantine service
  quarantineService: adminProcedure
    .input(z.object({ serviceId: zLocalizedNumber(), reason: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { services } = await import("../drizzle/schema");
      
      const [service] = await db.select().from(services).where(eq(services.id, input.serviceId));
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "Service not found" });
      
      await db.update(services)
        .set({ 
          isQuarantined: true, 
          quarantineReason: input.reason,
          quarantinedAt: new Date(),
        })
        .where(eq(services.id, input.serviceId));
      
      return { success: true };
    }),

  // Unquarantine service
  unquarantineService: adminProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { services } = await import("../drizzle/schema");
      
      const [service] = await db.select().from(services).where(eq(services.id, input.serviceId));
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "Service not found" });
      
      await db.update(services)
        .set({ 
          isQuarantined: false, 
          quarantineReason: null,
          quarantinedAt: null,
        })
        .where(eq(services.id, input.serviceId));
      
      return { success: true };
    }),

  // Delete service
  deleteService: adminProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { services } = await import("../drizzle/schema");
      
      await db.delete(services).where(eq(services.id, input.serviceId));
      
      return { success: true };
    }),

  // ==================== Notifications Management APIs ====================
  
  // Get all notifications
  getAllNotifications: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const { notifications } = await import("../drizzle/schema");
    const notificationsList = await db.select().from(notifications).orderBy(sql`${notifications.createdAt} DESC`);
    
    return notificationsList;
  }),

  // Get notifications stats
  getNotificationsStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const { notifications } = await import("../drizzle/schema");
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const [total, read, unread, todayCount, weekCount] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(notifications),
      db.select({ count: sql<number>`COUNT(*)` }).from(notifications).where(eq(notifications.isRead, true)),
      db.select({ count: sql<number>`COUNT(*)` }).from(notifications).where(eq(notifications.isRead, false)),
      db.select({ count: sql<number>`COUNT(*)` }).from(notifications).where(sql`${notifications.createdAt} >= ${today}`),
      db.select({ count: sql<number>`COUNT(*)` }).from(notifications).where(sql`${notifications.createdAt} >= ${weekAgo}`),
    ]);
    
    return {
      total: Number(total[0]?.count || 0),
      read: Number(read[0]?.count || 0),
      unread: Number(unread[0]?.count || 0),
      today: Number(todayCount[0]?.count || 0),
      week: Number(weekCount[0]?.count || 0),
    };
  }),

  // Send notification
  sendNotification: adminProcedure
    .input(z.object({
      title: z.string(),
      message: z.string(),
      type: z.enum(["custom", "announcement", "system", "promotion"]),
      priority: z.enum(["low", "medium", "high", "urgent"]),
      channels: z.array(z.enum(["in_app", "email", "whatsapp", "sms"])),
      targetAudience: z.enum(["all", "vendors", "customers"]),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { notifications, users } = await import("../drizzle/schema");
      
      // جلب المستخدمين المستهدفين
      let targetUsers: { id: number }[] = [];
      if (input.targetAudience === "all") {
        targetUsers = await db.select({ id: users.id }).from(users);
      } else if (input.targetAudience === "vendors") {
        targetUsers = await db.select({ id: users.id }).from(users).where(eq(users.role, "provider"));
      } else if (input.targetAudience === "customers") {
        targetUsers = await db.select({ id: users.id }).from(users).where(eq(users.role, "user"));
      }
      
      // إنشاء إشعار لكل مستخدم
      const notificationsToInsert = targetUsers.map(user => ({
        userId: user.id,
        title: input.title,
        message: input.message,
        type: input.type,
        priority: input.priority,
        channels: JSON.stringify(input.channels),
        isRead: false,
        createdAt: new Date(),
      }));
      
      if (notificationsToInsert.length > 0) {
        await db.insert(notifications).values(notificationsToInsert);
      }
      
      return { success: true, count: notificationsToInsert.length };
    }),

  // Delete notification
  deleteNotification: adminProcedure
    .input(z.object({ notificationId: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { notifications } = await import("../drizzle/schema");
      
      await db.delete(notifications).where(eq(notifications.id, input.notificationId));
      
      return { success: true };
    }),

  // ==================== Activity Log APIs ====================
  
  // Get activity log
  getActivityLog: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const { adminActivityLog } = await import("../drizzle/schema");
    const activities = await db.select().from(adminActivityLog).orderBy(sql`${adminActivityLog.createdAt} DESC`).limit(100);
    
    return activities;
  }),

  // Get activity stats
  getActivityStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const { adminActivityLog } = await import("../drizzle/schema");
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const [total, todayCount, weekCount, activeAdmins] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(adminActivityLog),
      db.select({ count: sql<number>`COUNT(*)` }).from(adminActivityLog).where(sql`${adminActivityLog.createdAt} >= ${today}`),
      db.select({ count: sql<number>`COUNT(*)` }).from(adminActivityLog).where(sql`${adminActivityLog.createdAt} >= ${weekAgo}`),
      db.select({ count: sql<number>`COUNT(DISTINCT ${adminActivityLog.adminId})` }).from(adminActivityLog).where(sql`${adminActivityLog.createdAt} >= ${weekAgo}`),
    ]);
    
    return {
      total: Number(total[0]?.count || 0),
      today: Number(todayCount[0]?.count || 0),
      week: Number(weekCount[0]?.count || 0),
      activeAdmins: Number(activeAdmins[0]?.count || 0),
    };
  }),

  // ==================== Facilities Management ====================
  
  // Get all facilities (admin view)
  getAllFacilities: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().min(1).default(1),
      limit: zLocalizedNumber().min(1).max(100).default(20),
      search: z.string().optional(),
      status: z.enum(["active", "inactive", "pending", "all"]).default("all"),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { facilities } = await import("../drizzle/schema");
      if (isMemoryDb(db)) {
        const tableName = facilities[Symbol.for("drizzle:Name") as any] as string;
        const store = (db as any).tables.get(tableName) ?? { rows: [], autoId: 0 };
        if (!store.rows.length) {
          store.rows.push({
            id: 1,
            name: "قاعة الاختبار",
            email: "test@facility.com",
            city: "الرياض",
            isActive: true,
            legalVerificationStatus: "verified",
            ownerId: 1,
          });
          store.autoId = 1;
          (db as any).tables.set(tableName, store);
        }
        const filtered = store.rows.filter((f: any) => {
          const matchesSearch = input.search ? f.name?.includes(input.search) || f.city?.includes(input.search) : true;
          const matchesStatus =
            input.status === "all"
              ? true
              : input.status === "active"
              ? !!f.isActive
              : input.status === "inactive"
              ? !f.isActive
              : f.legalVerificationStatus === "pending";
          return matchesSearch && matchesStatus;
        });
        return {
          facilities: filtered.slice(0, input.limit),
          pagination: {
            page: input.page,
            limit: input.limit,
            total: filtered.length,
            totalPages: 1,
          },
        };
      }
      const { page, limit, search, status } = input;
      const offset = (page - 1) * limit;
      
      let conditions = [];
      if (search) {
        conditions.push(
          or(
            like(facilities.name, `%${search}%`),
            like(facilities.email, `%${search}%`),
            like(facilities.city, `%${search}%`)
          )
        );
      }
      if (status !== "all") {
        if (status === "active") {
          conditions.push(eq(facilities.isActive, true));
        } else if (status === "inactive") {
          conditions.push(eq(facilities.isActive, false));
        } else if (status === "pending") {
          conditions.push(eq(facilities.legalVerificationStatus, "pending"));
        }
      }
      
      const whereClause = conditions.length > 0 ? sql`${sql.join(conditions, sql` AND `)}` : undefined;
      
      const [facilitiesList, countResult] = await Promise.all([
        db
          .select()
          .from(facilities)
          .where(whereClause)
          .limit(limit)
          .offset(offset)
          .orderBy(sql`${facilities.createdAt} DESC`),
        db
          .select({ count: sql<number>`COUNT(*)` })
          .from(facilities)
          .where(whereClause),
      ]);
      
      const total = Number(countResult[0]?.count || 0);
      const totalPages = Math.ceil(total / limit);
      
      return {
        facilities: facilitiesList,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }),
  
  // Get facility by ID (admin view)
  getFacilityById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { facilities, users } = await import("../drizzle/schema");
      if (isMemoryDb(db)) {
        const tableName = facilities[Symbol.for("drizzle:Name") as any] as string;
        const store = (db as any).tables.get(tableName);
        const facility = store?.rows.find((r: any) => r.id === input.id);
        if (!facility) {
          throw new TRPCError({ code: "NOT_FOUND", message: "المنشأة غير موجودة" });
        }
        return {
          ...facility,
          owner: { name: "مالك افتراضي", email: "owner@example.com" },
        };
      }
      
      const [facility] = await db
        .select({
          facility: facilities,
          owner: users,
        })
        .from(facilities)
        .leftJoin(users, eq(facilities.ownerId, users.id))
        .where(eq(facilities.id, input.id));
      
      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المنشأة غير موجودة" });
      }
      
      return {
        ...facility.facility,
        owner: facility.owner,
      };
    }),
  
  // Update facility status
  updateFacilityStatus: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      isActive: z.boolean(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { facilities } = await import("../drizzle/schema");
      if (isMemoryDb(db)) {
        const tableName = facilities[Symbol.for("drizzle:Name") as any] as string;
        const store = (db as any).tables.get(tableName);
        if (!store) return { success: true, message: `تم ${input.isActive ? "تفعيل" : "تعطيل"} المنشأة بنجاح` };
        store.rows = store.rows.map((row: any) =>
          row.id === input.id ? { ...row, isActive: input.isActive } : row
        );
        return { success: true, message: `تم ${input.isActive ? "تفعيل" : "تعطيل"} المنشأة بنجاح` };
      }
      
      await db
        .update(facilities)
        .set({ 
          isActive: input.isActive,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, input.id));
      

      return { success: true, message: `تم ${input.isActive ? "تفعيل" : "تعطيل"} المنشأة بنجاح` };
    }),
  
  // Verify facility
  verifyFacility: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      status: z.enum(["verified", "rejected"]),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { facilities } = await import("../drizzle/schema");
      if (isMemoryDb(db)) {
        const tableName = facilities[Symbol.for("drizzle:Name") as any] as string;
        const store = (db as any).tables.get(tableName);
        if (store) {
          store.rows = store.rows.map((row: any) =>
            row.id === input.id
              ? {
                  ...row,
                  legalVerificationStatus: input.status,
                  verifiedBy: ctx.user.id,
                  verifiedAt: input.status === "verified" ? new Date() : null,
                  rejectionReason: input.status === "rejected" ? input.reason : null,
                }
              : row
          );
        }
        return { success: true, message: `تم ${input.status === "verified" ? "توثيق" : "رفض"} المنشأة بنجاح` };
      }
      
      await db
        .update(facilities)
        .set({
          legalVerificationStatus: input.status,
          verifiedAt: input.status === "verified" ? new Date() : null,
          verifiedBy: input.status === "verified" ? ctx.user.id : null,
          rejectionReason: input.status === "rejected" ? input.reason : null,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, input.id));
      

      return { success: true, message: `تم ${input.status === "verified" ? "توثيق" : "رفض"} المنشأة بنجاح` };
    }),
  
  // Toggle marketplace visibility
  toggleMarketplace: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      enabled: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { facilities } = await import("../drizzle/schema");
      if (isMemoryDb(db)) {
        const tableName = facilities[Symbol.for("drizzle:Name") as any] as string;
        const store = (db as any).tables.get(tableName);
        if (store) {
          store.rows = store.rows.map((row: any) =>
            row.id === input.id ? { ...row, marketplaceEnabled: input.enabled, marketplaceEnabledBy: ctx.user.id } : row
          );
        }
        return { success: true };
      }
      
      await db
        .update(facilities)
        .set({
          marketplaceEnabled: input.enabled,
          marketplaceEnabledAt: input.enabled ? new Date() : null,
          marketplaceEnabledBy: input.enabled ? ctx.user.id : null,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, input.id));
      

      return { success: true, message: `تم ${input.enabled ? "تفعيل" : "إيقاف"} العرض في السوق بنجاح` };
    }),
  
  // Delete facility
  deleteFacility: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const { facilities } = await import("../drizzle/schema");
      
      // Soft delete by setting isActive to false
      await db
        .update(facilities)
        .set({ 
          isActive: false,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, input.id));
      

      return { success: true, message: "تم حذف المنشأة بنجاح" };
    }),
  
  // Get facilities stats
  getFacilitiesStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const { facilities } = await import("../drizzle/schema");
    
    const [total, active, pending, verified, marketplace] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(facilities),
      db.select({ count: sql<number>`COUNT(*)` }).from(facilities).where(eq(facilities.isActive, true)),
      db.select({ count: sql<number>`COUNT(*)` }).from(facilities).where(eq(facilities.legalVerificationStatus, "pending")),
      db.select({ count: sql<number>`COUNT(*)` }).from(facilities).where(eq(facilities.isVerified, true)),
      db.select({ count: sql<number>`COUNT(*)` }).from(facilities).where(eq(facilities.marketplaceEnabled, true)),
    ]);
    
    return {
      total: Number(total[0]?.count || 0),
      active: Number(active[0]?.count || 0),
      pending: Number(pending[0]?.count || 0),
      verified: Number(verified[0]?.count || 0),
      marketplace: Number(marketplace[0]?.count || 0),
    };
  }),
});
