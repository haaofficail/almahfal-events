/**
 * خدمة الصلاحيات المركزية
 * Centralized Permissions Service
 * 
 * هذا الملف يدير جميع صلاحيات المستخدمين والموردين بشكل مركزي
 * يتكامل مع: الباقات، المستخدمين، المنشآت، الخدمات، العروض
 */

import { getDb } from "./db";
import { sql, eq, and, count } from "drizzle-orm";
import { users, subscriptionPlans, userSubscriptions, facilities, services, marketplaceOffers } from "../drizzle/schema";

// ===================== أنواع الصلاحيات =====================

export interface UserLimits {
  maxFacilities: number | null; // null = غير محدود
  maxServices: number | null;
  maxEmployees: number | null;
  maxOffersPerMonth: number | null;
  marketplaceAccess: boolean;
  hasAdvancedReports: boolean;
  hasApiAccess: boolean;
  supportLevel: 'basic' | 'priority' | 'vip' | 'dedicated';
}

export interface UserUsage {
  facilitiesCount: number;
  servicesCount: number;
  employeesCount: number;
  offersThisMonth: number;
}

export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
  currentUsage?: number;
  limit?: number | null;
  canUpgrade?: boolean;
}

// ===================== جلب حدود المستخدم =====================

/**
 * جلب حدود المستخدم الفعلية (مع مراعاة تخصيص الأدمن)
 */
export async function getUserLimits(userId: number): Promise<UserLimits | null> {
  const db = await getDb();
  if (!db) return null;

  // جلب بيانات المستخدم مع اشتراكه النشط
  const result = await db.execute(sql`
    SELECT 
      u.id,
      u.role,
      u.custom_max_facilities,
      u.custom_max_services,
      u.custom_max_employees,
      sp.max_facilities as plan_max_facilities,
      sp.max_services as plan_max_services,
      sp.max_employees as plan_max_employees,
      sp.max_offers_per_month as plan_max_offers,
      sp.marketplace_access as plan_marketplace_access,
      sp.has_advanced_reports as plan_advanced_reports,
      sp.has_api_access as plan_api_access,
      sp.support_level as plan_support_level,
      us.status as subscription_status
    FROM users u
    LEFT JOIN user_subscriptions us ON u.id = us.user_id AND us.status IN ('active', 'trial')
    LEFT JOIN subscription_plans sp ON us.plan_id = sp.id
    WHERE u.id = ${userId}
    LIMIT 1
  `);

  const rows = (result as any)[0];
  if (!rows || rows.length === 0) return null;

  const user = rows[0];

  // إذا كان أدمن، له صلاحيات غير محدودة
  if (user.role === 'admin') {
    return {
      maxFacilities: null,
      maxServices: null,
      maxEmployees: null,
      maxOffersPerMonth: null,
      marketplaceAccess: true,
      hasAdvancedReports: true,
      hasApiAccess: true,
      supportLevel: 'dedicated'
    };
  }

  // إذا لا يوجد اشتراك نشط، استخدم الحدود الافتراضية
  if (!user.subscription_status) {
    return {
      maxFacilities: user.custom_max_facilities ?? 0,
      maxServices: user.custom_max_services ?? 0,
      maxEmployees: user.custom_max_employees ?? 0,
      maxOffersPerMonth: 0,
      marketplaceAccess: false,
      hasAdvancedReports: false,
      hasApiAccess: false,
      supportLevel: 'basic'
    };
  }

  // استخدم تخصيص الأدمن إن وجد، وإلا استخدم حدود الباقة
  return {
    maxFacilities: user.custom_max_facilities ?? user.plan_max_facilities ?? 1,
    maxServices: user.custom_max_services ?? user.plan_max_services ?? 10,
    maxEmployees: user.custom_max_employees ?? user.plan_max_employees ?? 5,
    maxOffersPerMonth: user.plan_max_offers ?? 3,
    marketplaceAccess: Boolean(user.plan_marketplace_access),
    hasAdvancedReports: Boolean(user.plan_advanced_reports),
    hasApiAccess: Boolean(user.plan_api_access),
    supportLevel: user.plan_support_level || 'basic'
  };
}

// ===================== جلب استخدام المستخدم الحالي =====================

/**
 * جلب الاستخدام الحالي للمستخدم
 */
export async function getUserUsage(userId: number): Promise<UserUsage> {
  const db = await getDb();
  if (!db) {
    return { facilitiesCount: 0, servicesCount: 0, employeesCount: 0, offersThisMonth: 0 };
  }

  // عدد المنشآت
  const facilitiesResult = await db.execute(sql`
    SELECT COUNT(*) as count FROM facilities WHERE ownerId = ${userId}
  `);
  const facilitiesCount = (facilitiesResult as any)[0]?.[0]?.count || 0;

  // عدد الخدمات (لجميع منشآت المستخدم)
  const servicesResult = await db.execute(sql`
    SELECT COUNT(*) as count FROM services s
    JOIN facilities f ON s.facilityId = f.id
    WHERE f.ownerId = ${userId}
  `);
  const servicesCount = (servicesResult as any)[0]?.[0]?.count || 0;

  // عدد الموظفين
  const employeesResult = await db.execute(sql`
    SELECT COUNT(*) as count FROM facilityEmployees fe
    JOIN facilities f ON fe.facilityId = f.id
    WHERE f.ownerId = ${userId}
  `);
  const employeesCount = (employeesResult as any)[0]?.[0]?.count || 0;

  // عدد العروض هذا الشهر
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const offersResult = await db.execute(sql`
    SELECT COUNT(*) as count FROM marketplace_offers mo
    JOIN facilities f ON mo.facility_id = f.id
    WHERE f.ownerId = ${userId} AND mo.created_at >= ${startOfMonth}
  `);
  const offersThisMonth = (offersResult as any)[0]?.[0]?.count || 0;

  return {
    facilitiesCount: Number(facilitiesCount),
    servicesCount: Number(servicesCount),
    employeesCount: Number(employeesCount),
    offersThisMonth: Number(offersThisMonth)
  };
}

// ===================== التحقق من الصلاحيات =====================

/**
 * التحقق من إمكانية إنشاء منشأة جديدة
 */
export async function canCreateFacility(userId: number): Promise<PermissionCheckResult> {
  const limits = await getUserLimits(userId);
  if (!limits) {
    return { allowed: false, reason: 'المستخدم غير موجود' };
  }

  const usage = await getUserUsage(userId);

  // إذا الحد null = غير محدود
  if (limits.maxFacilities === null) {
    return { allowed: true };
  }

  if (usage.facilitiesCount >= limits.maxFacilities) {
    return {
      allowed: false,
      reason: `وصلت للحد الأقصى من المنشآت (${limits.maxFacilities})`,
      currentUsage: usage.facilitiesCount,
      limit: limits.maxFacilities,
      canUpgrade: true
    };
  }

  return {
    allowed: true,
    currentUsage: usage.facilitiesCount,
    limit: limits.maxFacilities
  };
}

/**
 * التحقق من إمكانية إنشاء خدمة جديدة
 */
export async function canCreateService(userId: number, facilityId?: number): Promise<PermissionCheckResult> {
  const limits = await getUserLimits(userId);
  if (!limits) {
    return { allowed: false, reason: 'المستخدم غير موجود' };
  }

  const usage = await getUserUsage(userId);

  if (limits.maxServices === null) {
    return { allowed: true };
  }

  if (usage.servicesCount >= limits.maxServices) {
    return {
      allowed: false,
      reason: `وصلت للحد الأقصى من الخدمات (${limits.maxServices})`,
      currentUsage: usage.servicesCount,
      limit: limits.maxServices,
      canUpgrade: true
    };
  }

  return {
    allowed: true,
    currentUsage: usage.servicesCount,
    limit: limits.maxServices
  };
}

/**
 * التحقق من إمكانية إضافة موظف جديد
 */
export async function canAddEmployee(userId: number): Promise<PermissionCheckResult> {
  const limits = await getUserLimits(userId);
  if (!limits) {
    return { allowed: false, reason: 'المستخدم غير موجود' };
  }

  const usage = await getUserUsage(userId);

  if (limits.maxEmployees === null) {
    return { allowed: true };
  }

  if (usage.employeesCount >= limits.maxEmployees) {
    return {
      allowed: false,
      reason: `وصلت للحد الأقصى من الموظفين (${limits.maxEmployees})`,
      currentUsage: usage.employeesCount,
      limit: limits.maxEmployees,
      canUpgrade: true
    };
  }

  return {
    allowed: true,
    currentUsage: usage.employeesCount,
    limit: limits.maxEmployees
  };
}

/**
 * التحقق من إمكانية إنشاء عرض جديد
 */
export async function canCreateOffer(userId: number): Promise<PermissionCheckResult> {
  const limits = await getUserLimits(userId);
  if (!limits) {
    return { allowed: false, reason: 'المستخدم غير موجود' };
  }

  // التحقق من صلاحية الوصول للسوق
  if (!limits.marketplaceAccess) {
    return {
      allowed: false,
      reason: 'باقتك الحالية لا تتضمن الوصول لسوق العروض',
      canUpgrade: true
    };
  }

  const usage = await getUserUsage(userId);

  if (limits.maxOffersPerMonth === null) {
    return { allowed: true };
  }

  if (usage.offersThisMonth >= limits.maxOffersPerMonth) {
    return {
      allowed: false,
      reason: `وصلت للحد الأقصى من العروض هذا الشهر (${limits.maxOffersPerMonth})`,
      currentUsage: usage.offersThisMonth,
      limit: limits.maxOffersPerMonth,
      canUpgrade: true
    };
  }

  return {
    allowed: true,
    currentUsage: usage.offersThisMonth,
    limit: limits.maxOffersPerMonth
  };
}

/**
 * التحقق من صلاحية الوصول للتقارير المتقدمة
 */
export async function canAccessAdvancedReports(userId: number): Promise<PermissionCheckResult> {
  const limits = await getUserLimits(userId);
  if (!limits) {
    return { allowed: false, reason: 'المستخدم غير موجود' };
  }

  if (!limits.hasAdvancedReports) {
    return {
      allowed: false,
      reason: 'باقتك الحالية لا تتضمن التقارير المتقدمة',
      canUpgrade: true
    };
  }

  return { allowed: true };
}

/**
 * التحقق من صلاحية الوصول للـ API
 */
export async function canAccessApi(userId: number): Promise<PermissionCheckResult> {
  const limits = await getUserLimits(userId);
  if (!limits) {
    return { allowed: false, reason: 'المستخدم غير موجود' };
  }

  if (!limits.hasApiAccess) {
    return {
      allowed: false,
      reason: 'باقتك الحالية لا تتضمن الوصول للـ API',
      canUpgrade: true
    };
  }

  return { allowed: true };
}

// ===================== تخصيص الأدمن =====================

/**
 * تعديل حدود مستخدم معين (للأدمن فقط)
 */
export async function setUserCustomLimits(
  userId: number,
  customLimits: {
    maxFacilities?: number | null;
    maxServices?: number | null;
    maxEmployees?: number | null;
  },
  adminNotes?: string
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.execute(sql`
      UPDATE users SET
        custom_max_facilities = ${customLimits.maxFacilities ?? null},
        custom_max_services = ${customLimits.maxServices ?? null},
        custom_max_employees = ${customLimits.maxEmployees ?? null},
        admin_notes = ${adminNotes ?? null},
        updatedAt = NOW()
      WHERE id = ${userId}
    `);
    return true;
  } catch (error) {
    console.error('[Permissions] Error setting custom limits:', error);
    return false;
  }
}

/**
 * إزالة التخصيص والعودة لحدود الباقة
 */
export async function removeUserCustomLimits(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.execute(sql`
      UPDATE users SET
        custom_max_facilities = NULL,
        custom_max_services = NULL,
        custom_max_employees = NULL,
        updatedAt = NOW()
      WHERE id = ${userId}
    `);
    return true;
  } catch (error) {
    console.error('[Permissions] Error removing custom limits:', error);
    return false;
  }
}

// ===================== ملخص الصلاحيات =====================

/**
 * جلب ملخص كامل لصلاحيات واستخدام المستخدم
 */
export async function getUserPermissionsSummary(userId: number) {
  const limits = await getUserLimits(userId);
  const usage = await getUserUsage(userId);

  if (!limits) {
    return null;
  }

  return {
    limits,
    usage,
    permissions: {
      canCreateFacility: limits.maxFacilities === null || usage.facilitiesCount < limits.maxFacilities,
      canCreateService: limits.maxServices === null || usage.servicesCount < limits.maxServices,
      canAddEmployee: limits.maxEmployees === null || usage.employeesCount < limits.maxEmployees,
      canCreateOffer: limits.marketplaceAccess && (limits.maxOffersPerMonth === null || usage.offersThisMonth < limits.maxOffersPerMonth),
      canAccessAdvancedReports: limits.hasAdvancedReports,
      canAccessApi: limits.hasApiAccess,
      marketplaceAccess: limits.marketplaceAccess
    },
    remaining: {
      facilities: limits.maxFacilities === null ? 'غير محدود' : Math.max(0, limits.maxFacilities - usage.facilitiesCount),
      services: limits.maxServices === null ? 'غير محدود' : Math.max(0, limits.maxServices - usage.servicesCount),
      employees: limits.maxEmployees === null ? 'غير محدود' : Math.max(0, limits.maxEmployees - usage.employeesCount),
      offersThisMonth: limits.maxOffersPerMonth === null ? 'غير محدود' : Math.max(0, limits.maxOffersPerMonth - usage.offersThisMonth)
    }
  };
}

// ===================== التصدير =====================

export const PermissionsService = {
  getUserLimits,
  getUserUsage,
  canCreateFacility,
  canCreateService,
  canAddEmployee,
  canCreateOffer,
  canAccessAdvancedReports,
  canAccessApi,
  setUserCustomLimits,
  removeUserCustomLimits,
  getUserPermissionsSummary
};

export default PermissionsService;
