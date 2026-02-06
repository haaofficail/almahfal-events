import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq, like, or, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "يجب أن تكون مسؤولاً للوصول إلى هذه الميزة",
    });
  }
  return next({ ctx });
});

export const adminRouter = router({
  // Get all users with pagination and search
  listUsers: adminProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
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
    .input(z.object({ id: z.number() }))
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
        id: z.number(),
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
    .input(z.object({ id: z.number() }))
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
        id: z.number(),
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

    const [totalUsersResult, totalAdminsResult, recentUsersResult] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(users),
      db.select({ count: sql<number>`COUNT(*)` }).from(users).where(eq(users.role, "admin")),
      db.select({ count: sql<number>`COUNT(*)` }).from(users).where(sql`${users.createdAt} >= DATE_SUB(NOW(), INTERVAL 7 DAY)`),
    ]);

    return {
      totalUsers: Number(totalUsersResult[0]?.count || 0),
      totalAdmins: Number(totalAdminsResult[0]?.count || 0),
      recentUsers: Number(recentUsersResult[0]?.count || 0),
      totalRevenue: 0, // TODO: ربطها بجدول المدفوعات
      totalBookings: 0, // TODO: ربطها بجدول الحجوزات
      totalServices: 0, // TODO: ربطها بجدول الخدمات
    };
  }),

  // Get all bookings (for AdminAllBookings page)
  getAllBookings: adminProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(20),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]).optional(),
    }))
    .query(async ({ input }) => {
      // TODO: ربطها بجدول الحجوزات الحقيقي
      return {
        bookings: [],
        pagination: {
          page: input.page,
          limit: input.limit,
          total: 0,
          totalPages: 0,
        },
      };
    }),

  // Update booking status
  updateBookingStatus: adminProcedure
    .input(z.object({
      bookingId: z.number(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
    }))
    .mutation(async ({ input }) => {
      // TODO: ربطها بجدول الحجوزات الحقيقي
      return { success: true };
    }),
});
