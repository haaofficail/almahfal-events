import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { vendorOrgProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { facilities, facilityRoles, permissions, rolePermissions, facilityEmployees, facilityServices, services, facilityAvailability, categories, serviceImages, reviews, users } from "../drizzle/schema";
import { eq, and, desc, like, or, sql, inArray, isNotNull } from "drizzle-orm";
import { getAllPermissions, PERMISSION_CATEGORIES } from "./permissions";

export const facilitiesRouter = router({
  // ============================================
  // إدارة المنشآت
  // ============================================
  
  // إنشاء منشأة جديدة (محدث - شامل)
  create: vendorOrgProcedure
    .input(z.object({
      name: z.string().min(2),
      nameEn: z.string().optional(),
      description: z.string().optional(),
      shortDescription: z.string().optional(),
      categoryId: zLocalizedNumber().optional(),
      phone: z.string().optional(),
      whatsapp: z.string().optional(),
      email: z.string().email().optional(),
      website: z.string().optional(),
      instagram: z.string().optional(),
      twitter: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      region: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      logo: z.string().optional(),
      coverImage: z.string().optional(),
      gallery: z.string().optional(), // JSON string
      commercialRegister: z.string().optional(),
      taxNumber: z.string().optional(),
      workingHours: z.string().optional(), // JSON string
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      // التحقق من صلاحية إنشاء منشأة جديدة (نظام الصلاحيات المركزي)
      const { canCreateFacility } = await import("./permissions-service");
      const permissionCheck = await canCreateFacility(ctx.user.id);
      if (!permissionCheck.allowed) {
        throw new Error(permissionCheck.reason || 'لا يمكنك إنشاء منشأة جديدة');
      }
      
      const [result] = await db.insert(facilities).values({
        orgId: ctx.orgId,
        ownerId: ctx.user.id,
        name: input.name,
        nameEn: input.nameEn,
        description: input.description,
        shortDescription: input.shortDescription,
        categoryId: input.categoryId,
        phone: input.phone,
        whatsapp: input.whatsapp,
        email: input.email,
        website: input.website,
        instagram: input.instagram,
        twitter: input.twitter,
        address: input.address,
        city: input.city,
        region: input.region,
        latitude: input.latitude,
        longitude: input.longitude,
        logo: input.logo,
        coverImage: input.coverImage,
        gallery: input.gallery,
        commercialRegister: input.commercialRegister,
        taxNumber: input.taxNumber,
        workingHours: input.workingHours,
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
        .where(eq(facilities.orgId, ctx.orgId))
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
    .input(z.object({ facilityId: zLocalizedNumber() }))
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
      facilityId: zLocalizedNumber(),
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
      facilityId: zLocalizedNumber(),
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
    .input(z.object({ facilityId: zLocalizedNumber() }))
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
      roleId: zLocalizedNumber(),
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
    .input(z.object({ roleId: zLocalizedNumber() }))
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
      facilityId: zLocalizedNumber(),
      userId: zLocalizedNumber(),
      roleId: zLocalizedNumber().optional(),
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
    .input(z.object({ facilityId: zLocalizedNumber() }))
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
      employeeId: zLocalizedNumber(),
      roleId: zLocalizedNumber().optional(),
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
    .input(z.object({ employeeId: zLocalizedNumber() }))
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
  
  // ============================================
  // إدارة الخدمات
  // ============================================
  
  getServices: protectedProcedure
    .input(z.object({ facilityId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const facilityServicesData = await db.select({
        facilityService: facilityServices,
        service: services,
      })
        .from(facilityServices)
        .leftJoin(services, eq(facilityServices.serviceId, services.id))
        .where(eq(facilityServices.facilityId, input.facilityId));
      
      return facilityServicesData.map(fs => ({
        ...fs.facilityService,
        service: fs.service,
      }));
    }),
  
  addService: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber(),
      serviceId: zLocalizedNumber(),
      customPrice: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      // التحقق من الاشتراك النشط
      const { canAddService } = await import("./subscription-middleware");
      const subscriptionCheck = await canAddService(ctx.user.id);
      if (!subscriptionCheck.allowed) {
        throw new Error(subscriptionCheck.message);
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, input.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية إضافة خدمات لهذه المنشأة");
      }
      
      const [existing] = await db.select()
        .from(facilityServices)
        .where(and(
          eq(facilityServices.facilityId, input.facilityId),
          eq(facilityServices.serviceId, input.serviceId)
        ));
      
      if (existing) {
        throw new Error("هذه الخدمة مضافة بالفعل");
      }
      
      const [result] = await db.insert(facilityServices).values({
        facilityId: input.facilityId,
        serviceId: input.serviceId,
        customPrice: input.customPrice,
      });
      
      return { id: result.insertId, message: "تم إضافة الخدمة بنجاح" };
    }),
  
  removeService: protectedProcedure
    .input(z.object({ facilityServiceId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [fs] = await db.select()
        .from(facilityServices)
        .where(eq(facilityServices.id, input.facilityServiceId));
      
      if (!fs) {
        throw new Error("الخدمة غير موجودة");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, fs.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية إزالة هذه الخدمة");
      }
      
      await db.delete(facilityServices)
        .where(eq(facilityServices.id, input.facilityServiceId));
      
      return { message: "تم إزالة الخدمة بنجاح" };
    }),
  
  updateServiceStatus: protectedProcedure
    .input(z.object({
      facilityServiceId: zLocalizedNumber(),
      isActive: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [fs] = await db.select()
        .from(facilityServices)
        .where(eq(facilityServices.id, input.facilityServiceId));
      
      if (!fs) {
        throw new Error("الخدمة غير موجودة");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, fs.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية تعديل هذه الخدمة");
      }
      
      await db.update(facilityServices)
        .set({ isActive: input.isActive })
        .where(eq(facilityServices.id, input.facilityServiceId));
      
      return { message: "تم تحديث حالة الخدمة" };
    }),
  
  // ============================================
  // إدارة التوفر
  // ============================================
  
  getAvailability: protectedProcedure
    .input(z.object({ facilityId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const availability = await db.select()
        .from(facilityAvailability)
        .where(eq(facilityAvailability.facilityId, input.facilityId));
      
      return availability;
    }),
  
  setAvailability: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber(),
      dayOfWeek: zLocalizedNumber().min(0).max(6).optional(),
      specificDate: z.date().optional(),
      startTime: z.string(),
      endTime: z.string(),
      isAvailable: z.boolean().default(true),
      maxBookings: zLocalizedNumber().default(1),
      serviceId: zLocalizedNumber().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, input.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية تعديل التوفر");
      }
      
      const [result] = await db.insert(facilityAvailability).values({
        facilityId: input.facilityId,
        dayOfWeek: input.dayOfWeek,
        specificDate: input.specificDate,
        startTime: input.startTime,
        endTime: input.endTime,
        isAvailable: input.isAvailable,
        maxBookings: input.maxBookings,
        serviceId: input.serviceId,
        notes: input.notes,
      });
      
      return { id: result.insertId, message: "تم إضافة التوفر بنجاح" };
    }),
  
  deleteAvailability: protectedProcedure
    .input(z.object({ availabilityId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const [avail] = await db.select()
        .from(facilityAvailability)
        .where(eq(facilityAvailability.id, input.availabilityId));
      
      if (!avail) {
        throw new Error("التوفر غير موجود");
      }
      
      const [facility] = await db.select()
        .from(facilities)
        .where(eq(facilities.id, avail.facilityId));
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new Error("ليس لديك صلاحية حذف هذا التوفر");
      }
      
      await db.delete(facilityAvailability)
        .where(eq(facilityAvailability.id, input.availabilityId));
      
      return { message: "تم حذف التوفر بنجاح" };
    }),

  // ============================================
  // السوق العام - Public Marketplace
  // ============================================
  
  // عرض جميع المنشآت النشطة (عام)
  getAll: publicProcedure
    .input(z.object({
      categoryId: zLocalizedNumber().optional(),
      city: z.string().optional(),
      search: z.string().optional(),
      featured: z.boolean().optional(),
      verified: z.boolean().optional(),
      limit: zLocalizedNumber().default(20),
      offset: zLocalizedNumber().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const { categoryId, city, search, featured, verified, limit, offset } = input;
      
      // بناء شروط الفلترة
      // عرض المنشآت المفعلة في السوق فقط (marketplaceEnabled = true)
      const conditions = [
        eq(facilities.isActive, true),
        eq(facilities.marketplaceEnabled, true)
      ];
      
      if (categoryId) {
        conditions.push(eq(facilities.categoryId, categoryId));
      }
      
      if (city) {
        conditions.push(eq(facilities.city, city));
      }
      
      if (featured) {
        conditions.push(eq(facilities.isFeatured, true));
      }
      
      if (verified) {
        conditions.push(eq(facilities.isVerified, true));
      }
      
      if (search) {
        conditions.push(
          or(
            like(facilities.name, `%${search}%`),
            like(facilities.description, `%${search}%`)
          )!
        );
      }
      
      // جلب المنشآت
      const facilitiesList = await db.select()
        .from(facilities)
        .where(and(...conditions))
        .orderBy(desc(facilities.rating))
        .limit(limit)
        .offset(offset);
      
      // جلب عدد الخدمات لكل منشأة
      const facilitiesWithServices = await Promise.all(
        facilitiesList.map(async (facility) => {
          const servicesCount = await db.select({ count: sql<number>`count(*)` })
            .from(services)
            .where(eq(services.facilityId, facility.id));
          
          return {
            ...facility,
            servicesCount: Number(servicesCount[0]?.count || 0),
          };
        })
      );
      
      // جلب العدد الإجمالي
      const [totalResult] = await db.select({ count: sql<number>`count(*)` })
        .from(facilities)
        .where(and(...conditions));
      
      return {
        facilities: facilitiesWithServices,
        total: Number(totalResult?.count || 0),
        hasMore: (offset + limit) < Number(totalResult?.count || 0),
      };
    }),
  
  // عرض تفاصيل منشأة معينة (عام)
  getPublicProfile: publicProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      slug: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      if (!input.facilityId && !input.slug) {
        throw new Error("يجب تحديد معرف المنشأة أو الرابط المختصر");
      }
      
      const condition = input.facilityId 
        ? eq(facilities.id, input.facilityId)
        : eq(facilities.slug, input.slug!);
      
      const [facility] = await db.select()
        .from(facilities)
        .where(and(condition, eq(facilities.isActive, true)));
      
      if (!facility) {
        throw new Error("المنشأة غير موجودة");
      }
      
      // جلب التصنيف
      let category = null;
      if (facility.categoryId) {
        const [cat] = await db.select()
          .from(categories)
          .where(eq(categories.id, facility.categoryId));
        category = cat;
      }
      
      // جلب خدمات المنشأة
      const facilityServicesList = await db.select({
        service: services,
      })
        .from(services)
        .where(and(
          eq(services.facilityId, facility.id),
          eq(services.isAvailable, true)
        ))
        .orderBy(desc(services.rating));
      
      // جلب صور الخدمات
      const servicesWithImages = await Promise.all(
        facilityServicesList.map(async (item) => {
          const images = await db.select()
            .from(serviceImages)
            .where(eq(serviceImages.serviceId, item.service.id))
            .orderBy(desc(serviceImages.isPrimary), serviceImages.displayOrder);
          
          return {
            ...item.service,
            images,
          };
        })
      );
      
      // جلب آخر التقييمات
      const facilityReviews = await db.select({
        review: reviews,
        user: {
          id: users.id,
          name: users.name,
          avatar: users.avatar,
        },
        service: {
          id: services.id,
          title: services.title,
        },
      })
        .from(reviews)
        .innerJoin(users, eq(reviews.userId, users.id))
        .innerJoin(services, eq(reviews.serviceId, services.id))
        .where(eq(services.facilityId, facility.id))
        .orderBy(desc(reviews.createdAt))
        .limit(10);
      
      // جلب صاحب المنشأة
      const [owner] = await db.select({
        id: users.id,
        name: users.name,
        avatar: users.avatar,
      })
        .from(users)
        .where(eq(users.id, facility.ownerId));
      
      return {
        ...facility,
        category,
        owner,
        services: servicesWithImages,
        reviews: facilityReviews.map(r => ({
          ...r.review,
          user: r.user,
          service: r.service,
        })),
        gallery: facility.gallery ? JSON.parse(facility.gallery) : [],
      };
    }),
  
  // جلب المدن المتاحة
  getCities: publicProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const citiesList = await db.selectDistinct({ city: facilities.city })
        .from(facilities)
        .where(and(
          eq(facilities.isActive, true),
          isNotNull(facilities.city)
        ));
      
      return citiesList
        .filter(c => c.city)
        .map(c => c.city!);
    }),
  
  // جلب المنشآت المميزة
  getFeatured: publicProcedure
    .input(z.object({ limit: zLocalizedNumber().default(6) }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      
      const limit = input?.limit || 6;
      
      const featuredFacilities = await db.select({
        id: facilities.id,
        name: facilities.name,
        slug: facilities.slug,
        shortDescription: facilities.shortDescription,
        description: facilities.description,
        logo: facilities.logo,
        coverImage: facilities.coverImage,
        city: facilities.city,
        rating: facilities.rating,
        totalReviews: facilities.totalReviews,
        isVerified: facilities.isVerified,
      })
        .from(facilities)
        .where(and(
          eq(facilities.isActive, true),
          eq(facilities.isFeatured, true),
          eq(facilities.marketplaceEnabled, true) // عرض المنشآت المفعلة في السوق فقط
        ))
        .orderBy(desc(facilities.rating))
        .limit(limit);
      
      return featuredFacilities;
    }),

  // ============================================
  // الحصول على حدود وصلاحيات المستخدم
  // ============================================
  
  // الحصول على حدود المستخدم واستخدامه الحالي
  getMyLimits: protectedProcedure
    .query(async ({ ctx }) => {
      const { getUserLimits, getUserUsage, canCreateFacility, canCreateService, canAddEmployee, canCreateOffer } = await import("./permissions-service");
      
      const limits = await getUserLimits(ctx.user.id);
      const usage = await getUserUsage(ctx.user.id);
      const canAddFacility = await canCreateFacility(ctx.user.id);
      const canAddServiceCheck = await canCreateService(ctx.user.id);
      const canAddEmployeeCheck = await canAddEmployee(ctx.user.id);
      const canAddOfferCheck = await canCreateOffer(ctx.user.id);
      
      return {
        limits,
        usage,
        permissions: {
          canCreateFacility: canAddFacility,
          canCreateService: canAddServiceCheck,
          canAddEmployee: canAddEmployeeCheck,
          canCreateOffer: canAddOfferCheck,
        }
      };
    }),
});