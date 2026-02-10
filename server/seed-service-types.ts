/**
 * Seed Service Types & Packages
 * 
 * إضافة 8 أنواع خدمات مع باقاتها (24 باقة إجمالاً)
 * 
 * Usage: npx tsx server/seed-service-types.ts
 */

import { getDb } from "./db";
import { serviceTypes, servicePricingPackages } from "../drizzle/schema";

const SERVICE_TYPES_DATA = [
  {
    nameAr: "قاعات ومنشآت",
    nameEn: "Halls & Venues",
    slug: "halls-venues",
    description: "قاعات أفراح ومنشآت للمناسبات والاحتفالات",
    icon: "Building2",
    color: "#6366F1",
    displayOrder: 1,
    dynamicFields: [
      {
        name: "capacity",
        label: "السعة (عدد الأشخاص)",
        labelEn: "Capacity (Number of People)",
        type: "number",
        required: true,
        validation: { min: 50, max: 5000 },
        displayOrder: 1,
      },
      {
        name: "area",
        label: "المساحة (متر مربع)",
        labelEn: "Area (Square Meters)",
        type: "number",
        required: false,
        validation: { min: 100 },
        displayOrder: 2,
      },
      {
        name: "facilities",
        label: "المرافق المتاحة",
        labelEn: "Available Facilities",
        type: "select",
        required: false,
        options: ["مواقف سيارات", "مصلى", "غرف تبديل", "كافتيريا", "مسرح"],
        displayOrder: 3,
      },
    ],
  },
  {
    nameAr: "تصوير فوتوغرافي",
    nameEn: "Photography",
    slug: "photography",
    description: "تصوير احترافي للمناسبات والأفراح",
    icon: "Camera",
    color: "#EC4899",
    displayOrder: 2,
    dynamicFields: [
      {
        name: "photographyType",
        label: "نوع التصوير",
        labelEn: "Photography Type",
        type: "select",
        required: true,
        options: ["فوتوغرافي فقط", "فيديو فقط", "فوتوغرافي + فيديو"],
        displayOrder: 1,
      },
      {
        name: "hours",
        label: "عدد الساعات",
        labelEn: "Number of Hours",
        type: "number",
        required: true,
        validation: { min: 1, max: 24 },
        displayOrder: 2,
      },
      {
        name: "photosCount",
        label: "عدد الصور المعدلة",
        labelEn: "Number of Edited Photos",
        type: "number",
        required: false,
        validation: { min: 50 },
        displayOrder: 3,
      },
    ],
  },
  {
    nameAr: "ضيافة وطعام",
    nameEn: "Catering & Food",
    slug: "catering-food",
    description: "خدمات الضيافة والبوفيهات المفتوحة",
    icon: "UtensilsCrossed",
    color: "#F59E0B",
    displayOrder: 3,
    dynamicFields: [
      {
        name: "buffetType",
        label: "نوع البوفيه",
        labelEn: "Buffet Type",
        type: "select",
        required: true,
        options: ["بوفيه مفتوح", "وجبات فردية", "كوكتيل"],
        displayOrder: 1,
      },
      {
        name: "guestsCount",
        label: "عدد الضيوف",
        labelEn: "Number of Guests",
        type: "number",
        required: true,
        validation: { min: 50 },
        displayOrder: 2,
      },
      {
        name: "menuType",
        label: "نوع القائمة",
        labelEn: "Menu Type",
        type: "select",
        required: false,
        options: ["عربي", "عالمي", "مشكل"],
        displayOrder: 3,
      },
    ],
  },
  {
    nameAr: "تنسيق وتخطيط",
    nameEn: "Event Planning",
    slug: "event-planning",
    description: "تنسيق وتخطيط المناسبات والأفراح",
    icon: "ClipboardList",
    color: "#8B5CF6",
    displayOrder: 4,
    dynamicFields: [
      {
        name: "planningScope",
        label: "نطاق التنسيق",
        labelEn: "Planning Scope",
        type: "select",
        required: true,
        options: ["تنسيق كامل", "استشارات فقط", "تنسيق يوم الحدث"],
        displayOrder: 1,
      },
      {
        name: "meetingsCount",
        label: "عدد الاجتماعات",
        labelEn: "Number of Meetings",
        type: "number",
        required: false,
        validation: { min: 1, max: 20 },
        displayOrder: 2,
      },
    ],
  },
  {
    nameAr: "كوشات وديكور",
    nameEn: "Decoration & Kosha",
    slug: "decoration-kosha",
    description: "كوشات وديكورات للمناسبات",
    icon: "Sparkles",
    color: "#10B981",
    displayOrder: 5,
    dynamicFields: [
      {
        name: "koshaType",
        label: "نوع الكوشة",
        labelEn: "Kosha Type",
        type: "select",
        required: true,
        options: ["كوشة عادية", "كوشة فاخرة", "كوشة VIP"],
        displayOrder: 1,
      },
      {
        name: "decorations",
        label: "الديكورات الإضافية",
        labelEn: "Additional Decorations",
        type: "select",
        required: false,
        options: ["إضاءة", "زهور", "بالونات", "ستائر"],
        displayOrder: 2,
      },
    ],
  },
  {
    nameAr: "موسيقى وترفيه",
    nameEn: "Music & Entertainment",
    slug: "music-entertainment",
    description: "فرق موسيقية وترفيه للمناسبات",
    icon: "Music",
    color: "#EF4444",
    displayOrder: 6,
    dynamicFields: [
      {
        name: "bandType",
        label: "نوع الفرقة",
        labelEn: "Band Type",
        type: "select",
        required: true,
        options: ["فرقة موسيقية", "DJ", "مطرب", "فرقة + DJ"],
        displayOrder: 1,
      },
      {
        name: "hours",
        label: "عدد الساعات",
        labelEn: "Number of Hours",
        type: "number",
        required: true,
        validation: { min: 1, max: 12 },
        displayOrder: 2,
      },
    ],
  },
  {
    nameAr: "سيارات زفاف",
    nameEn: "Wedding Cars",
    slug: "wedding-cars",
    description: "سيارات فاخرة لحفلات الزفاف",
    icon: "Car",
    color: "#3B82F6",
    displayOrder: 7,
    dynamicFields: [
      {
        name: "carType",
        label: "نوع السيارة",
        labelEn: "Car Type",
        type: "select",
        required: true,
        options: ["رولز رويس", "مرسيدس", "بي ام دبليو", "لكزس"],
        displayOrder: 1,
      },
      {
        name: "rentalDuration",
        label: "مدة الإيجار (ساعات)",
        labelEn: "Rental Duration (Hours)",
        type: "number",
        required: true,
        validation: { min: 1, max: 24 },
        displayOrder: 2,
      },
      {
        name: "withDriver",
        label: "مع سائق",
        labelEn: "With Driver",
        type: "checkbox",
        required: false,
        defaultValue: true,
        displayOrder: 3,
      },
    ],
  },
  {
    nameAr: "مكياج وتجميل",
    nameEn: "Makeup & Beauty",
    slug: "makeup-beauty",
    description: "خدمات المكياج والتجميل للعروس",
    icon: "Sparkle",
    color: "#F472B6",
    displayOrder: 8,
    dynamicFields: [
      {
        name: "serviceType",
        label: "نوع الخدمة",
        labelEn: "Service Type",
        type: "select",
        required: true,
        options: ["مكياج فقط", "تسريحة فقط", "مكياج + تسريحة"],
        displayOrder: 1,
      },
      {
        name: "personsCount",
        label: "عدد الأشخاص",
        labelEn: "Number of Persons",
        type: "number",
        required: true,
        validation: { min: 1, max: 20 },
        displayOrder: 2,
      },
      {
        name: "location",
        label: "المكان",
        labelEn: "Location",
        type: "select",
        required: false,
        options: ["في الصالون", "في منزل العميل"],
        displayOrder: 3,
      },
    ],
  },
];

async function seedServiceTypes() {
  console.log("🌱 Starting seed: Service Types & Packages...\n");
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  if (!db) throw new Error('Database not available');

  try {
    // Insert service types
    for (const serviceTypeData of SERVICE_TYPES_DATA) {
      console.log(`📦 Creating service type: ${serviceTypeData.nameAr}...`);
      
      const [insertedType] = await db
        .insert(serviceTypes)
        .values({
          ...serviceTypeData,
          dynamicFields: JSON.stringify(serviceTypeData.dynamicFields),
        })
        .$returningId();

      console.log(`   ✅ Created with ID: ${insertedType.id}`);

      // Create 3 packages for each service type
      const packages = [
        {
          name: "باقة أساسية",
          description: "باقة اقتصادية تناسب الميزانيات المحدودة",
          price: "1000",
          originalPrice: "1500",
          features: ["الخدمة الأساسية", "دعم فني", "ضمان محدود"],
          displayOrder: 1,
        },
        {
          name: "باقة متوسطة",
          description: "باقة متوازنة بين السعر والجودة",
          price: "2000",
          originalPrice: "3000",
          features: ["جميع مميزات الباقة الأساسية", "خدمات إضافية", "دعم فني ممتد", "ضمان شامل"],
          isPopular: true,
          displayOrder: 2,
        },
        {
          name: "باقة VIP",
          description: "باقة فاخرة مع جميع المميزات",
          price: "4000",
          originalPrice: "6000",
          features: [
            "جميع مميزات الباقة المتوسطة",
            "خدمات حصرية",
            "دعم فني 24/7",
            "ضمان ممتد",
            "هدايا مجانية",
          ],
          displayOrder: 3,
        },
      ];

      for (const pkg of packages) {
        await db.insert(servicePricingPackages).values({
          serviceId: insertedType.id,
          ...pkg,
          features: JSON.stringify(pkg.features),
        });
      }

      console.log(`   ✅ Created 3 packages\n`);
    }

    console.log("✅ Seed completed successfully!");
    console.log(`   - ${SERVICE_TYPES_DATA.length} service types created`);
    console.log(`   - ${SERVICE_TYPES_DATA.length * 3} packages created`);
    
  } catch (error) {
    console.error("❌ Seed failed:", error);
    throw error;
  }
}

// Run seed
seedServiceTypes()
  .then(() => {
    console.log("\n🎉 Done!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Error:", error);
    process.exit(1);
  });
