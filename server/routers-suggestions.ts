import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { services, categories, facilities, facilityServices, taskCategoryMappings } from "../drizzle/schema";
import { eq, and, like, desc, sql } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// ربط تصنيفات المهام بتصنيفات الخدمات
const taskToServiceCategoryMap: Record<string, string[]> = {
  "المكان": ["قاعات", "فنادق", "استراحات", "منتجعات"],
  "الطعام": ["مطاعم", "كيترينج", "حلويات", "مشروبات"],
  "الضيافة": ["ضيافة", "قهوة", "شاي", "عصائر"],
  "التصوير": ["تصوير", "فيديو", "مصورين"],
  "الديكور": ["ديكور", "زهور", "إضاءة", "بالونات"],
  "الملابس": ["أزياء", "فساتين", "بدل", "عبايات"],
  "التجميل": ["تجميل", "مكياج", "شعر", "عناية"],
  "النقل": ["نقل", "سيارات", "ليموزين", "باصات"],
  "الهدايا": ["هدايا", "توزيعات", "بطاقات"],
  "الدعوات": ["دعوات", "طباعة", "تصميم"],
  "الترفيه": ["ترفيه", "موسيقى", "دي جي", "فرق"],
  "أخرى": [],
};

export const suggestionsRouter = router({
  // اقتراح موردين حسب نوع المهمة
  getSuggestionsByTaskCategory: publicProcedure
    .input(z.object({
      taskCategory: z.string(),
      city: z.string().optional(),
      limit: zLocalizedNumber().optional().default(5),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      // الحصول على الكلمات المفتاحية المرتبطة بالتصنيف
      const keywords = taskToServiceCategoryMap[input.taskCategory] || [];
      
      if (keywords.length === 0) {
        // إذا لم يكن هناك ربط، نرجع خدمات عشوائية
        let query = db
          .select({
            id: services.id,
            title: services.title,
            description: services.description,
            supplierName: services.supplierName,
            pricePerDay: services.pricePerDay,
            city: services.city,
            rating: services.rating,
            totalReviews: services.totalReviews,
          })
          .from(services)
          .where(eq(services.isAvailable, true))
          .orderBy(desc(services.rating))
          .limit(input.limit);

        if (input.city) {
          query = db
            .select({
              id: services.id,
              title: services.title,
              description: services.description,
              supplierName: services.supplierName,
              pricePerDay: services.pricePerDay,
              city: services.city,
              rating: services.rating,
              totalReviews: services.totalReviews,
            })
            .from(services)
            .where(and(
              eq(services.isAvailable, true),
              eq(services.city, input.city)
            ))
            .orderBy(desc(services.rating))
            .limit(input.limit);
        }

        return await query;
      }

      // البحث في الخدمات بالكلمات المفتاحية
      const results = await db
        .select({
          id: services.id,
          title: services.title,
          description: services.description,
          supplierName: services.supplierName,
          pricePerDay: services.pricePerDay,
          city: services.city,
          rating: services.rating,
          totalReviews: services.totalReviews,
        })
        .from(services)
        .where(
          and(
            eq(services.isAvailable, true),
            input.city ? eq(services.city, input.city) : undefined,
            sql`(${services.title} LIKE ${`%${keywords[0]}%`} OR ${services.description} LIKE ${`%${keywords[0]}%`})`
          )
        )
        .orderBy(desc(services.rating))
        .limit(input.limit);

      return results;
    }),

  // اقتراح موردين قريبين من موقع معين
  getNearbySuppliers: publicProcedure
    .input(z.object({
      latitude: zLocalizedNumber(),
      longitude: zLocalizedNumber(),
      radiusKm: zLocalizedNumber().optional().default(50),
      category: z.string().optional(),
      limit: zLocalizedNumber().optional().default(10),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      // حساب المسافة باستخدام صيغة Haversine (تقريبية)
      // نستخدم SQL مباشرة لحساب المسافة
      const results = await db
        .select({
          id: services.id,
          title: services.title,
          description: services.description,
          supplierName: services.supplierName,
          pricePerDay: services.pricePerDay,
          city: services.city,
          rating: services.rating,
          latitude: services.latitude,
          longitude: services.longitude,
        })
        .from(services)
        .where(
          and(
            eq(services.isAvailable, true),
            sql`${services.latitude} IS NOT NULL`,
            sql`${services.longitude} IS NOT NULL`
          )
        )
        .orderBy(desc(services.rating))
        .limit(input.limit * 2); // نجلب أكثر ثم نفلتر

      // فلترة حسب المسافة (Haversine formula)
      const filtered = results.filter(service => {
        if (!service.latitude || !service.longitude) return false;
        
        const lat1 = input.latitude;
        const lon1 = input.longitude;
        const lat2 = Number(service.latitude);
        const lon2 = Number(service.longitude);
        
        const R = 6371; // نصف قطر الأرض بالكيلومتر
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return distance <= input.radiusKm;
      }).slice(0, input.limit);

      return filtered.map(s => ({
        ...s,
        latitude: Number(s.latitude),
        longitude: Number(s.longitude),
      }));
    }),

  // الحصول على تصنيفات الخدمات المرتبطة بتصنيف مهمة
  getRelatedCategories: publicProcedure
    .input(z.object({ taskCategory: z.string() }))
    .query(async ({ input }) => {
      const keywords = taskToServiceCategoryMap[input.taskCategory] || [];
      return keywords;
    }),

  // البحث الذكي في الموردين
  smartSearch: publicProcedure
    .input(z.object({
      query: z.string(),
      city: z.string().optional(),
      minRating: zLocalizedNumber().optional(),
      maxPrice: zLocalizedNumber().optional(),
      limit: zLocalizedNumber().optional().default(10),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [
        eq(services.isAvailable, true),
        sql`(${services.title} LIKE ${`%${input.query}%`} OR ${services.description} LIKE ${`%${input.query}%`} OR ${services.supplierName} LIKE ${`%${input.query}%`})`,
      ];

      if (input.city) {
        conditions.push(eq(services.city, input.city));
      }

      if (input.minRating) {
        conditions.push(sql`CAST(${services.rating} AS DECIMAL) >= ${input.minRating}`);
      }

      if (input.maxPrice) {
        conditions.push(sql`CAST(${services.pricePerDay} AS DECIMAL) <= ${input.maxPrice}`);
      }

      const results = await db
        .select({
          id: services.id,
          title: services.title,
          description: services.description,
          supplierName: services.supplierName,
          pricePerDay: services.pricePerDay,
          city: services.city,
          rating: services.rating,
          totalReviews: services.totalReviews,
        })
        .from(services)
        .where(and(...conditions))
        .orderBy(desc(services.rating))
        .limit(input.limit);

      return results;
    }),
});
