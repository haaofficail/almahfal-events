/**
 * Server Actions — خدمات مباشرة لإدارة البيانات
 * يوفر دوال مباشرة لإنشاء الخدمات وإدارتها من الخادم
 */
import { getDb } from "./db";
import { services } from "../drizzle/schema";

/**
 * إنشاء خدمة جديدة في قاعدة البيانات
 * Creates a new service in the database and returns the inserted ID.
 */
export async function createService(data: {
  userId: number;
  facilityId: number;
  categoryId: number;
  title: string;
  description: string;
  supplierName: string;
  supplierPhone: string;
  supplierEmail?: string | null;
  pricePerDay: string;
  pricePerHour?: string | null;
  deposit?: string | null;
  location: string;
  city: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("فشل الاتصال بقاعدة البيانات");

  const result = await db.insert(services).values({
    userId: data.userId,
    facilityId: data.facilityId,
    categoryId: data.categoryId,
    title: data.title,
    description: data.description,
    supplierName: data.supplierName,
    supplierPhone: data.supplierPhone,
    supplierEmail: data.supplierEmail ?? null,
    pricePerDay: data.pricePerDay,
    pricePerHour: data.pricePerHour ?? null,
    deposit: data.deposit ?? null,
    location: data.location,
    city: data.city,
    isAvailable: true,
  }).$returningId();

  if (!result || result.length === 0) {
    throw new Error("فشل في إنشاء الخدمة");
  }

  return { success: true, serviceId: result[0].id };
}
