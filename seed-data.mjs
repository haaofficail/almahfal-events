/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Seed Script - بيانات تجريبية واقعية
 * Realistic Demo Data for Mahfal Platform
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./drizzle/schema.ts";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL is not set");
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection, { schema, mode: "default" });

console.log("🚀 بدء إضافة البيانات التجريبية...\n");

// ═══════════════════════════════════════════════════════════════════════════════
// 1. المنشآت (Facilities)
// ═══════════════════════════════════════════════════════════════════════════════

const facilities = [
  {
    name: "قصر الأنوار للمناسبات",
    description: "قاعة فاخرة تتسع لـ 500 ضيف مع تصميم عصري وإضاءة ساحرة",
    category: "wedding_hall",
    location: "الرياض - حي العليا",
    latitude: 24.7136,
    longitude: 46.6753,
    capacity: 500,
    pricePerHour: 1500,
    rating: 4.8,
    reviewCount: 127,
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/nVlNWospcGScSHaO.jpg",
    amenities: JSON.stringify(["مواقف مجانية", "تكييف مركزي", "إضاءة LED", "نظام صوت احترافي"]),
    isActive: true,
  },
  {
    name: "روز جاردن للحفلات",
    description: "قاعة أنيقة بتصميم كلاسيكي تتسع لـ 300 ضيف",
    category: "wedding_hall",
    location: "جدة - حي الزهراء",
    latitude: 21.5433,
    longitude: 39.1728,
    capacity: 300,
    pricePerHour: 1200,
    rating: 4.6,
    reviewCount: 89,
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/UUgUwjACHdnnSwtD.jpg",
    amenities: JSON.stringify(["حديقة خارجية", "مواقف مجانية", "تكييف", "ديكور فاخر"]),
    isActive: true,
  },
  {
    name: "قاعة الماسة الذهبية",
    description: "قاعة فخمة بسقف مرتفع وثريات كريستالية تتسع لـ 400 ضيف",
    category: "wedding_hall",
    location: "الدمام - الكورنيش",
    latitude: 26.4207,
    longitude: 50.0888,
    capacity: 400,
    pricePerHour: 1800,
    rating: 4.9,
    reviewCount: 156,
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/MIXPbOPJIZOUhxeD.jpg",
    amenities: JSON.stringify(["إطلالة بحرية", "مواقف واسعة", "VIP lounge", "نظام إضاءة ذكي"]),
    isActive: true,
  },
  {
    name: "بالاس هول الملكية",
    description: "قاعة ملكية فاخرة تتسع لـ 600 ضيف مع خدمات VIP",
    category: "wedding_hall",
    location: "الرياض - حي المروج",
    latitude: 24.7743,
    longitude: 46.7386,
    capacity: 600,
    pricePerHour: 2500,
    rating: 5.0,
    reviewCount: 203,
    imageUrl: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/JSBKNjjtOmeFOKAM.jpg",
    amenities: JSON.stringify(["خدمة VIP", "مواقف فاليه", "غرف تبديل فاخرة", "مطبخ احترافي"]),
    isActive: true,
  },
];

console.log("📍 إضافة المنشآت...");
const insertedFacilities = [];
for (const facility of facilities) {
  const [result] = await db.insert(schema.facilities).values({
    ...facility,
    ownerId: 1, // افتراضي - يمكن تغييره لاحقاً
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  insertedFacilities.push({ ...facility, id: Number(result.insertId) });
  console.log(`  ✅ ${facility.name}`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. الخدمات (Services)
// ═══════════════════════════════════════════════════════════════════════════════

const servicesData = [
  // قصر الأنوار
  [
    { title: "حفل زفاف كامل", description: "باقة شاملة لحفل زفاف فاخر", basePrice: 25000, category: "wedding", duration: 6 },
    { title: "حفل خطوبة", description: "باقة أنيقة لحفل خطوبة مميز", basePrice: 15000, category: "engagement", duration: 4 },
    { title: "حفل تخرج", description: "احتفال بالتخرج مع عائلتك", basePrice: 8000, category: "graduation", duration: 3 },
  ],
  // روز جاردن
  [
    { title: "حفل زفاف صغير", description: "باقة مناسبة للحفلات الصغيرة", basePrice: 18000, category: "wedding", duration: 5 },
    { title: "حفل ميلاد VIP", description: "احتفال فاخر بعيد الميلاد", basePrice: 10000, category: "birthday", duration: 4 },
  ],
  // قاعة الماسة
  [
    { title: "حفل زفاف ملكي", description: "باقة ملكية فاخرة", basePrice: 35000, category: "wedding", duration: 8 },
    { title: "حفل استقبال", description: "استقبال رسمي أو عائلي", basePrice: 12000, category: "reception", duration: 4 },
  ],
  // بالاس هول
  [
    { title: "حفل زفاف أسطوري", description: "الباقة الأفخم على الإطلاق", basePrice: 50000, category: "wedding", duration: 10 },
    { title: "مؤتمر أو فعالية", description: "تنظيم مؤتمرات ومعارض", basePrice: 20000, category: "conference", duration: 6 },
  ],
];

console.log("\n🎯 إضافة الخدمات...");
const insertedServices = [];
for (let i = 0; i < insertedFacilities.length; i++) {
  const facility = insertedFacilities[i];
  const services = servicesData[i];
  
  for (const service of services) {
    const [result] = await db.insert(schema.services).values({
      ...service,
      facilityId: facility.id,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    insertedServices.push({ ...service, id: Number(result.insertId), facilityId: facility.id });
    console.log(`  ✅ ${facility.name}: ${service.title}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. العروض (Service Offers)
// ═══════════════════════════════════════════════════════════════════════════════

console.log("\n🎁 إضافة العروض...");
const offers = [
  {
    serviceId: insertedServices[0].id,
    facilityId: insertedFacilities[0].id,
    title: "عرض الصيف الذهبي",
    description: "خصم 30% على حفلات الزفاف في شهر يونيو",
    originalPrice: 25000,
    offerPrice: 17500,
    discountPercentage: 30,
    minGuests: 200,
    maxGuests: 500,
    durationHours: 6,
    saleType: "inside_mahfal",
    isActive: true,
  },
  {
    serviceId: insertedServices[3].id,
    facilityId: insertedFacilities[1].id,
    title: "باقة الورد الأبيض",
    description: "عرض خاص لحفلات الخطوبة",
    originalPrice: 18000,
    offerPrice: 14400,
    discountPercentage: 20,
    minGuests: 100,
    maxGuests: 300,
    durationHours: 5,
    saleType: "outside_mahfal",
    isActive: true,
  },
  {
    serviceId: insertedServices[5].id,
    facilityId: insertedFacilities[2].id,
    title: "عرض الماسة الملكية",
    description: "باقة فاخرة مع خدمات VIP مجانية",
    originalPrice: 35000,
    offerPrice: 28000,
    discountPercentage: 20,
    minGuests: 250,
    maxGuests: 400,
    durationHours: 8,
    saleType: "inside_mahfal",
    isActive: true,
  },
];

for (const offer of offers) {
  await db.insert(schema.serviceOffers).values({
    ...offer,
    viewCount: Math.floor(Math.random() * 500) + 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  console.log(`  ✅ ${offer.title}`);
}

console.log("\n✅ تم إضافة جميع البيانات التجريبية بنجاح!");
console.log(`\n📊 الملخص:`);
console.log(`   - ${insertedFacilities.length} منشآت`);
console.log(`   - ${insertedServices.length} خدمات`);
console.log(`   - ${offers.length} عروض`);

await connection.end();
