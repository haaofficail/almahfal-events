import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { facilities, users } from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

// بيانات seed احترافية
const facilitiesData = [
  {
    name: "قاعة الأمير للاحتفالات",
    nameEn: "Al-Amir Hall",
    description: "قاعة فاخرة مجهزة بأحدث التقنيات لاستضافة حفلات الزفاف والمناسبات الكبرى. تتميز بتصميم عصري أنيق وإضاءة LED متطورة وأنظمة صوت احترافية.",
    shortDescription: "قاعة فاخرة تتسع لـ 500 شخص مع خدمات VIP",
    city: "الرياض",
    region: "الملقا",
    phone: "+966501234567",
    whatsapp: "+966501234567",
    email: "info@alamir-hall.com",
    website: "https://alamir-hall.com",
    address: "طريق الملك فهد، حي الملقا",
    isActive: true,
    legalVerificationStatus: "verified",
    marketplaceEnabled: true,
    isVerified: true,
    rating: "4.8",
    totalReviews: 120,
    totalBookings: 350,
  },
  {
    name: "منتجع الواحة",
    nameEn: "Oasis Resort",
    description: "منتجع سياحي متكامل مع قاعات متعددة وخدمات فندقية 5 نجوم. يوفر إقامة فاخرة للضيوف مع مسابح وحدائق واسعة.",
    shortDescription: "منتجع 5 نجوم مع 3 قاعات وخدمات فندقية",
    city: "جدة",
    region: "الكورنيش",
    phone: "+966502345678",
    whatsapp: "+966502345678",
    email: "reservations@oasis-resort.com",
    website: "https://oasis-resort.com",
    address: "كورنيش جدة، حي الشاطئ",
    isActive: true,
    legalVerificationStatus: "verified",
    marketplaceEnabled: true,
    isVerified: true,
    isFeatured: true,
    rating: "4.9",
    totalReviews: 85,
    totalBookings: 220,
  },
  {
    name: "قصر الأحلام",
    nameEn: "Dreams Palace",
    description: "قصر أفراح فخم بتصميم عصري وحدائق واسعة. يتميز بمساحات خضراء شاسعة وديكورات راقية تناسب جميع المناسبات.",
    shortDescription: "قصر أفراح يتسع لـ 800 شخص مع حدائق",
    city: "الدمام",
    region: "الشاطئ",
    phone: "+966503456789",
    whatsapp: "+966503456789",
    email: "info@dreams-palace.com",
    address: "طريق الملك عبدالله، حي الشاطئ",
    isActive: true,
    legalVerificationStatus: "pending",
    marketplaceEnabled: false,
    isVerified: false,
    rating: "0.00",
    totalReviews: 0,
    totalBookings: 0,
  },
  {
    name: "مركز المؤتمرات الدولي",
    nameEn: "International Conference Center",
    description: "مركز مؤتمرات حديث مجهز بأحدث تقنيات الصوت والصورة. يستضيف المؤتمرات الدولية والمعارض والفعاليات الكبرى.",
    shortDescription: "مركز مؤتمرات بـ 10 قاعات وتقنيات متطورة",
    city: "الرياض",
    region: "العليا",
    phone: "+966504567890",
    whatsapp: "+966504567890",
    email: "booking@icc-riyadh.com",
    website: "https://icc-riyadh.com",
    address: "شارع التحلية، حي العليا",
    isActive: true,
    legalVerificationStatus: "verified",
    marketplaceEnabled: true,
    isVerified: true,
    isFeatured: true,
    rating: "4.7",
    totalReviews: 200,
    totalBookings: 450,
  },
  {
    name: "فندق النخيل",
    nameEn: "Palm Hotel",
    description: "فندق 4 نجوم مع قاعتين للمناسبات. يوفر خدمات فندقية متكاملة مع قاعات متعددة الاستخدام.",
    shortDescription: "فندق 4 نجوم مع قاعات متعددة الاستخدام",
    city: "مكة المكرمة",
    region: "العزيزية",
    phone: "+966505678901",
    whatsapp: "+966505678901",
    email: "events@palm-hotel.com",
    address: "طريق المدينة، حي العزيزية",
    isActive: false,
    legalVerificationStatus: "rejected",
    rejectionReason: "الوثائق القانونية غير مكتملة",
    marketplaceEnabled: false,
    isVerified: false,
    rating: "0.00",
    totalReviews: 0,
    totalBookings: 0,
  },
  {
    name: "استراحة البستان",
    nameEn: "Al-Bustan Resort",
    description: "استراحة عائلية فاخرة مع مساحات خضراء واسعة. مثالية للمناسبات العائلية والتجمعات الصغيرة.",
    shortDescription: "استراحة عائلية تتسع لـ 200 شخص",
    city: "الرياض",
    region: "الدرعية",
    phone: "+966506789012",
    whatsapp: "+966506789012",
    email: "info@albustan.com",
    address: "طريق الدرعية، حي الدرعية التاريخية",
    isActive: true,
    legalVerificationStatus: "verified",
    marketplaceEnabled: true,
    isVerified: true,
    rating: "4.6",
    totalReviews: 45,
    totalBookings: 80,
  },
  {
    name: "قاعة الفخامة",
    nameEn: "Luxury Hall",
    description: "قاعة أفراح فاخرة بتصميم كلاسيكي راقي. تتميز بالثريات الكريستالية والديكورات الذهبية الفخمة.",
    shortDescription: "قاعة أفراح فاخرة بتصميم كلاسيكي",
    city: "جدة",
    region: "النعيم",
    phone: "+966507890123",
    whatsapp: "+966507890123",
    email: "booking@luxury-hall.com",
    website: "https://luxury-hall.com",
    address: "شارع الأمير سلطان، حي النعيم",
    isActive: true,
    legalVerificationStatus: "verified",
    marketplaceEnabled: true,
    isVerified: true,
    rating: "4.5",
    totalReviews: 60,
    totalBookings: 95,
  },
  {
    name: "مجمع القاعات الملكية",
    nameEn: "Royal Halls Complex",
    description: "مجمع متكامل يضم 5 قاعات بأحجام مختلفة. يوفر مرونة كبيرة لاستضافة مناسبات متعددة في نفس الوقت.",
    shortDescription: "مجمع 5 قاعات متنوعة الأحجام",
    city: "الخبر",
    region: "العقربية",
    phone: "+966508901234",
    whatsapp: "+966508901234",
    email: "info@royal-halls.com",
    address: "طريق الملك فيصل، حي العقربية",
    isActive: true,
    legalVerificationStatus: "pending",
    marketplaceEnabled: false,
    isVerified: false,
    rating: "0.00",
    totalReviews: 0,
    totalBookings: 0,
  },
];

console.log("🌱 بدء seed للمنشآت...\n");

try {
  // الحصول على أول مستخدم provider
  const [provider] = await db.select().from(users).where(eq(users.role, 'provider')).limit(1);
  
  if (!provider) {
    console.error("❌ لا يوجد مستخدم provider في النظام");
    console.log("💡 قم بإنشاء مستخدم provider أولاً");
    process.exit(1);
  }

  console.log(`✅ تم العثور على مستخدم provider: ${provider.name} (ID: ${provider.id})\n`);

  // إضافة المنشآت
  let successCount = 0;
  for (const facilityData of facilitiesData) {
    try {
      await db.insert(facilities).values({
        ...facilityData,
        ownerId: provider.id,
      });
      console.log(`✅ تم إضافة: ${facilityData.name} (${facilityData.city})`);
      successCount++;
    } catch (error) {
      console.error(`❌ فشل إضافة ${facilityData.name}:`, error.message);
    }
  }

  console.log(`\n✅ تم إضافة ${successCount} من ${facilitiesData.length} منشأة بنجاح!`);
  console.log(`\n📊 الإحصائيات:`);
  console.log(`   - موثقة: ${facilitiesData.filter(f => f.legalVerificationStatus === 'verified').length}`);
  console.log(`   - قيد المراجعة: ${facilitiesData.filter(f => f.legalVerificationStatus === 'pending').length}`);
  console.log(`   - مرفوضة: ${facilitiesData.filter(f => f.legalVerificationStatus === 'rejected').length}`);
  console.log(`   - في السوق: ${facilitiesData.filter(f => f.marketplaceEnabled).length}`);

} catch (error) {
  console.error("❌ خطأ في seed:", error);
  process.exit(1);
} finally {
  await connection.end();
}
