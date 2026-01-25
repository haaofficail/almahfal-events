import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { 
  facilities, facilityRoles, permissions, rolePermissions, 
  facilityEmployees
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { getAllPermissions, PERMISSION_CATEGORIES } from "./permissions";

export const facilitiesRouter = router({
  // ============================================
  // إدارة المنشآت
  // ============================================
  
  // إنشاء منشأة جديدة
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(2),
      nameEn: z.string().optional(),
      description: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email().optional(),
      website: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      commercialRegister: z.string().optional(),
      taxNumber: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [result] = await db.insert(facilities).values({
        ownerId: ctx.user.id,
        name: input.name,
        nameEn: input.nameEn,
        description: input.description,
        phone: input.phone,
        email: input.email,
        website: input.website,
        address: input.address,
        city: input.city,
        commercialRegister: input.commercialRegister,
        taxNumber: input.taxNumber,
      });
      
      const facilityId = result.insertId;
      
      // إنشاء دور "مالك" افتراضي
      await db.insert(facilityRoles).values({
        facilityId,
        name: "مالك المنشأة",
        description: "صاحب المنشأة مع جميع الصلاحيات",
        isDefault: false,
      });
      
      return { id: facilityId, message: "تم إنشاء المنشأة بنجاح" };
    }),
  
  // الحصول على منشآت المستخدم
  getMyFacilities: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const ownedFacilities = await db.select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .orderBy(desc(facilities.createdAt));
      
      const employeeFacilities = await db.select({
        facility: facilities,
        role: facilityRoles,
      })
        .from(facilityEmployees)
        .innerJoin(facilities, eq(facilityEmployees.facilityId, facilities.id))
        .leftJoin(facilityRoles, eq(facilityEmployees.roleId, facilityRoles.id))
        .where(and(
          eq(facilityEmployees.userId, ctx.user.id),
          eq(facilityEmployees.isActive, true)
        ));
      
      return {
        owned: ownedFacilities,
        employed: employeeFacilities.map(e => ({
          ...e.facility,
          role: e.role,
        })),
      };
    }),
  
  // الحصول على تفاصيل منشأة
  getById: protectedProcedure
    .input(z.object({ facilityId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, input.facilityId));
      
      if (!facility) {
        throw new Error("المنشأة غير موجودة");
      }
      
      const isOwner = facility.ownerId === ctx.user.id;
      
      if (!isOwner) {
        const [employee] = await db.select()
          .from(facilityEmployees)
          .where(and(
            eq(facilityEmployees.facilityId, input.facilityId),
            eq(facilityEmployees.userId, ctx.user.id),
            eq(facilityEmployees.isActive, true)
          ));
        
        if (!employee) {
          throw new Error("ليس لديك صلاحية الوصول لهذه المنشأة");
        }
      }
      
      return facility;
    }),
  
  // تحديث منشأة
  update: protectedProcedure
    .input(z.object({
      facilityId: z.number(),
      name: z.string().min(2).optional(),
      nameEn: z.string().optional(),
      description: z.string().optional(),
      logo: z.string().optional(),
      coverImage: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email().optional(),
      website: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      commercialRegister: z.string().optional(),
      taxNumber: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, input.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية تعديل هذه المنشأة");
      }
      
      const { facilityId, ...updateData } = input;
      
      await db.update(facilities)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(facilities.id, facilityId));
      
      return { message: "تم تحديث المنشأة بنجاح" };
    }),
  
  // ============================================
  // إدارة الأدوار والصلاحيات
  // ============================================
  
  getAllPermissions: protectedProcedure
    .query(async () => {
      return {
        permissions: getAllPermissions(),
        categories: PERMISSION_CATEGORIES,
      };
    }),
  
  createRole: protectedProcedure
    .input(z.object({
      facilityId: z.number(),
      name: z.string().min(2),
      description: z.string().optional(),
      permissionCodes: z.array(z.string()),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, input.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية إدارة أدوار هذه المنشأة");
      }
      
      const [roleResult] = await db.insert(facilityRoles).values({
        facilityId: input.facilityId,
        name: input.name,
        description: input.description,
      });
      
      const roleId = roleResult.insertId;
      
      if (input.permissionCodes.length > 0) {
        const allPerms = await db.select().from(permissions);
        const permMap = new Map(allPerms.map(p => [p.code, p.id]));
        
        const rolePermsToInsert = input.permissionCodes
          .filter(code => permMap.has(code))
          .map(code => ({
            roleId,
            permissionId: permMap.get(code)!,
          }));
        
        if (rolePermsToInsert.length > 0) {
          await db.insert(rolePermissions).values(rolePermsToInsert);
        }
      }
      
      return { id: roleId, message: "تم إنشاء الدور بنجاح" };
    }),
  
  getRoles: protectedProcedure
    .input(z.object({ facilityId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const roles = await db.select()
        .from(facilityRoles)
        .where(eq(facilityRoles.facilityId, input.facilityId))
        .orderBy(facilityRoles.name);
      
      const rolesWithPermissions = await Promise.all(
        roles.map(async (role) => {
          const perms = await db.select({
            permission: permissions,
          })
            .from(rolePermissions)
            .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
            .where(eq(rolePermissions.roleId, role.id));
          
          return {
            ...role,
            permissions: perms.map(p => p.permission),
          };
        })
      );
      
      return rolesWithPermissions;
    }),
  
  updateRole: protectedProcedure
    .input(z.object({
      roleId: z.number(),
      name: z.string().min(2).optional(),
      description: z.string().optional(),
      permissionCodes: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [role] = await db.select()
        .from(facilityRoles)
        .where(eq(facilityRoles.id, input.roleId));
      
      if (!role) {
        throw new Error("الدور غير موجود");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, role.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية تعديل هذا الدور");
      }
      
      if (input.name || input.description) {
        await db.update(facilityRoles)
          .set({
            name: input.name || role.name,
            description: input.description,
            updatedAt: new Date(),
          })
          .where(eq(facilityRoles.id, input.roleId));
      }
      
      if (input.permissionCodes) {
        await db.delete(rolePermissions)
          .where(eq(rolePermissions.roleId, input.roleId));
        
        if (input.permissionCodes.length > 0) {
          const allPerms = await db.select().from(permissions);
          const permMap = new Map(allPerms.map(p => [p.code, p.id]));
          
          const rolePermsToInsert = input.permissionCodes
            .filter(code => permMap.has(code))
            .map(code => ({
              roleId: input.roleId,
              permissionId: permMap.get(code)!,
            }));
          
          if (rolePermsToInsert.length > 0) {
            await db.insert(rolePermissions).values(rolePermsToInsert);
          }
        }
      }
      
      return { message: "تم تحديث الدور بنجاح" };
    }),
  
  deleteRole: protectedProcedure
    .input(z.object({ roleId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [role] = await db.select()
        .from(facilityRoles)
        .where(eq(facilityRoles.id, input.roleId));
      
      if (!role) {
        throw new Error("الدور غير موجود");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, role.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية حذف هذا الدور");
      }
      
      await db.delete(rolePermissions)
        .where(eq(rolePermissions.roleId, input.roleId));
      
      await db.delete(facilityRoles)
        .where(eq(facilityRoles.id, input.roleId));
      
      return { message: "تم حذف الدور بنجاح" };
    }),
  
  // ============================================
  // إدارة الموظفين
  // ============================================
  
  addEmployee: protectedProcedure
    .input(z.object({
      facilityId: z.number(),
      userId: z.number(),
      roleId: z.number().optional(),
      jobTitle: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, input.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية إضافة موظفين لهذه المنشأة");
      }
      
      const [existing] = await db.select()
        .from(facilityEmployees)
        .where(and(
          eq(facilityEmployees.facilityId, input.facilityId),
          eq(facilityEmployees.userId, input.userId)
        ));
      
      if (existing) {
        throw new Error("هذا المستخدم موظف بالفعل في هذه المنشأة");
      }
      
      const [result] = await db.insert(facilityEmployees).values({
        facilityId: input.facilityId,
        userId: input.userId,
        roleId: input.roleId,
        jobTitle: input.jobTitle,
      });
      
      return { id: result.insertId, message: "تم إضافة الموظف بنجاح" };
    }),
  
  getEmployees: protectedProcedure
    .input(z.object({ facilityId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const employees = await db.select({
        employee: facilityEmployees,
        role: facilityRoles,
      })
        .from(facilityEmployees)
        .leftJoin(facilityRoles, eq(facilityEmployees.roleId, facilityRoles.id))
        .where(eq(facilityEmployees.facilityId, input.facilityId))
        .orderBy(desc(facilityEmployees.joinedAt));
      
      return employees.map(e => ({
        ...e.employee,
        role: e.role,
      }));
    }),
  
  updateEmployee: protectedProcedure
    .input(z.object({
      employeeId: z.number(),
      roleId: z.number().optional(),
      jobTitle: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [employee] = await db.select()
        .from(facilityEmployees)
        .where(eq(facilityEmployees.id, input.employeeId));
      
      if (!employee) {
        throw new Error("الموظف غير موجود");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, employee.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية تعديل هذا الموظف");
      }
      
      await db.update(facilityEmployees)
        .set({
          roleId: input.roleId,
          jobTitle: input.jobTitle,
          isActive: input.isActive,
          updatedAt: new Date(),
        })
        .where(eq(facilityEmployees.id, input.employeeId));
      
      return { message: "تم تحديث الموظف بنجاح" };
    }),
  
  removeEmployee: protectedProcedure
    .input(z.object({ employeeId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [employee] = await db.select()
        .from(facilityEmployees)
        .where(eq(facilityEmployees.id, input.employeeId));
      
      if (!employee) {
        throw new Error("الموظف غير موجود");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, employee.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية حذف هذا الموظف");
      }
      
      await db.delete(facilityEmployees)
        .where(eq(facilityEmployees.id, input.employeeId));
      
      return { message: "تم حذف الموظف بنجاح" };
    }),
});
