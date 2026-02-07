/**
 * نظام الوثائق الذكي - منطق العداد التنازلي والإغلاق التلقائي
 * 
 * يدير انتهاء صلاحية الوثائق (السجل التجاري / وثيقة العمل الحر)
 * ويغلق المنشآت تلقائياً عند انتهاء الوثائق
 */

import { getDb } from "./db";
import { facilities } from "../drizzle/schema";
import { eq, and, lte, isNotNull, or } from "drizzle-orm";

/**
 * حساب الأيام المتبقية حتى انتهاء الوثيقة
 */
export function calculateDaysRemaining(expiryDate: Date | string | null): number | null {
  if (!expiryDate) return null;
  
  const expiry = typeof expiryDate === 'string' ? new Date(expiryDate) : expiryDate;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * تحديد حالة الوثيقة بناءً على الأيام المتبقية
 */
export function getDocumentStatus(daysRemaining: number | null): {
  status: 'valid' | 'warning' | 'critical' | 'expired';
  color: string;
  message: string;
} {
  if (daysRemaining === null) {
    return {
      status: 'valid',
      color: 'gray',
      message: 'لم يتم تحديد تاريخ الانتهاء'
    };
  }
  
  if (daysRemaining < 0) {
    return {
      status: 'expired',
      color: 'red',
      message: 'منتهية الصلاحية'
    };
  }
  
  if (daysRemaining <= 7) {
    return {
      status: 'critical',
      color: 'red',
      message: `${daysRemaining} ${daysRemaining === 1 ? 'يوم' : 'أيام'} متبقية - تنبيه حرج!`
    };
  }
  
  if (daysRemaining <= 30) {
    return {
      status: 'warning',
      color: 'orange',
      message: `${daysRemaining} يوم متبقي`
    };
  }
  
  return {
    status: 'valid',
    color: 'green',
    message: `${daysRemaining} يوم متبقي`
  };
}

/**
 * فحص وإغلاق المنشآت ذات الوثائق المنتهية
 * يتم استدعاؤها من Cron Job يومياً
 */
export async function checkAndCloseExpiredFacilities(): Promise<{
  closed: number;
  warned: number;
  critical: number;
}> {
  const db = await getDb();
  if (!db) {
    throw new Error('Database connection failed');
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // البحث عن المنشآت ذات الوثائق المنتهية
  const expiredFacilities = await db
    .select()
    .from(facilities)
    .where(
      and(
        eq(facilities.isTemporarilyClosed, false),
        or(
          lte(facilities.commercialRegisterExpiryDate, today),
          lte(facilities.freelanceDocumentExpiryDate, today)
        )
      )
    );
  
  // إغلاق المنشآت المنتهية
  let closedCount = 0;
  for (const facility of expiredFacilities) {
    await db
      .update(facilities)
      .set({
        isTemporarilyClosed: true,
        closureReason: 'انتهت صلاحية الوثائق القانونية. يرجى تجديد الوثائق لإعادة التفعيل.',
        updatedAt: new Date()
      })
      .where(eq(facilities.id, facility.id));
    
    closedCount++;
  }
  
  // حساب المنشآت التي تحتاج تنبيهات
  const thirtyDaysFromNow = new Date(today);
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  
  const sevenDaysFromNow = new Date(today);
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
  
  const warningFacilities = await db
    .select()
    .from(facilities)
    .where(
      and(
        eq(facilities.isTemporarilyClosed, false),
        or(
          and(
            isNotNull(facilities.commercialRegisterExpiryDate),
            lte(facilities.commercialRegisterExpiryDate, thirtyDaysFromNow)
          ),
          and(
            isNotNull(facilities.freelanceDocumentExpiryDate),
            lte(facilities.freelanceDocumentExpiryDate, thirtyDaysFromNow)
          )
        )
      )
    );
  
  const criticalFacilities = await db
    .select()
    .from(facilities)
    .where(
      and(
        eq(facilities.isTemporarilyClosed, false),
        or(
          and(
            isNotNull(facilities.commercialRegisterExpiryDate),
            lte(facilities.commercialRegisterExpiryDate, sevenDaysFromNow)
          ),
          and(
            isNotNull(facilities.freelanceDocumentExpiryDate),
            lte(facilities.freelanceDocumentExpiryDate, sevenDaysFromNow)
          )
        )
      )
    );
  
  return {
    closed: closedCount,
    warned: warningFacilities.length,
    critical: criticalFacilities.length
  };
}

/**
 * إعادة تفعيل منشأة بعد تجديد الوثائق
 */
export async function reactivateFacility(facilityId: number): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      return false;
    }
    
    await db
      .update(facilities)
      .set({
        isTemporarilyClosed: false,
        closureReason: null,
        legalVerificationStatus: 'pending', // إعادة للمراجعة
        updatedAt: new Date()
      })
      .where(eq(facilities.id, facilityId));
    
    return true;
  } catch (error) {
    console.error('Error reactivating facility:', error);
    return false;
  }
}
