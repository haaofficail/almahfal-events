/**
 * سكريبت لإضافة قوالب المناسبات الافتراضية مع المهام
 * يتضمن 6 أنواع من المناسبات مع مهام مفصلة لكل نوع
 */

import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL not found');
  process.exit(1);
}

// قوالب المناسبات الافتراضية
const eventTemplates = [
  {
    name: "حفل زفاف",
    nameEn: "Wedding",
    description: "قالب شامل لتنظيم حفلات الزفاف بجميع تفاصيلها",
    icon: "💒",
    color: "#E91E63",
    sortOrder: 1,
    tasks: [
      // التحضيرات المبكرة (6+ أشهر)
      { name: "حجز قاعة الزفاف", category: "المكان", defaultDaysBeforeEvent: 180, estimatedCost: 50000, isRequired: true },
      { name: "اختيار المصور والمصورة", category: "التصوير", defaultDaysBeforeEvent: 150, estimatedCost: 15000, isRequired: true },
      { name: "حجز فرقة موسيقية أو DJ", category: "الترفيه", defaultDaysBeforeEvent: 120, estimatedCost: 10000, isRequired: false },
      { name: "اختيار مصمم الديكور", category: "الديكور", defaultDaysBeforeEvent: 120, estimatedCost: 25000, isRequired: true },
      
      // التحضيرات المتوسطة (3-6 أشهر)
      { name: "اختيار فستان العروس", category: "الملابس", defaultDaysBeforeEvent: 90, estimatedCost: 20000, isRequired: true },
      { name: "اختيار بدلة العريس", category: "الملابس", defaultDaysBeforeEvent: 90, estimatedCost: 5000, isRequired: true },
      { name: "تصميم وطباعة بطاقات الدعوة", category: "الدعوات", defaultDaysBeforeEvent: 75, estimatedCost: 3000, isRequired: true },
      { name: "حجز خدمة الضيافة والطعام", category: "الطعام", defaultDaysBeforeEvent: 60, estimatedCost: 30000, isRequired: true },
      { name: "اختيار كيكة الزفاف", category: "الطعام", defaultDaysBeforeEvent: 45, estimatedCost: 3000, isRequired: true },
      { name: "حجز خدمة الزهور والباقات", category: "الديكور", defaultDaysBeforeEvent: 45, estimatedCost: 8000, isRequired: true },
      
      // التحضيرات القريبة (شهر أو أقل)
      { name: "جلسة تصوير ما قبل الزفاف", category: "التصوير", defaultDaysBeforeEvent: 30, estimatedCost: 5000, isRequired: false },
      { name: "تجربة المكياج والشعر", category: "التجميل", defaultDaysBeforeEvent: 21, estimatedCost: 1000, isRequired: true },
      { name: "إرسال بطاقات الدعوة", category: "الدعوات", defaultDaysBeforeEvent: 21, estimatedCost: 500, isRequired: true },
      { name: "تأكيد الحجوزات مع جميع الموردين", category: "التنسيق", defaultDaysBeforeEvent: 14, estimatedCost: 0, isRequired: true },
      { name: "تجهيز هدايا الضيوف", category: "الهدايا", defaultDaysBeforeEvent: 7, estimatedCost: 5000, isRequired: false },
      { name: "البروفة النهائية", category: "التنسيق", defaultDaysBeforeEvent: 3, estimatedCost: 0, isRequired: true },
      { name: "تجهيز حقيبة الطوارئ", category: "التنسيق", defaultDaysBeforeEvent: 1, estimatedCost: 500, isRequired: true },
    ]
  },
  {
    name: "عزاء",
    nameEn: "Funeral",
    description: "قالب لتنظيم مراسم العزاء والتعازي",
    icon: "🕊️",
    color: "#607D8B",
    sortOrder: 2,
    tasks: [
      { name: "حجز مكان العزاء", category: "المكان", defaultDaysBeforeEvent: 1, estimatedCost: 5000, isRequired: true },
      { name: "ترتيب خدمة القهوة والتمر", category: "الضيافة", defaultDaysBeforeEvent: 1, estimatedCost: 3000, isRequired: true },
      { name: "تجهيز الكراسي والخيام", category: "التجهيزات", defaultDaysBeforeEvent: 1, estimatedCost: 4000, isRequired: true },
      { name: "إعلان العزاء", category: "الإعلان", defaultDaysBeforeEvent: 1, estimatedCost: 500, isRequired: true },
      { name: "تنسيق استقبال المعزين", category: "التنسيق", defaultDaysBeforeEvent: 0, estimatedCost: 0, isRequired: true },
      { name: "ترتيب وجبات الغداء/العشاء", category: "الطعام", defaultDaysBeforeEvent: 0, estimatedCost: 8000, isRequired: false },
      { name: "توفير مواقف السيارات", category: "الخدمات", defaultDaysBeforeEvent: 0, estimatedCost: 1000, isRequired: false },
    ]
  },
  {
    name: "حفل تخرج",
    nameEn: "Graduation",
    description: "قالب لتنظيم حفلات التخرج والاحتفالات الأكاديمية",
    icon: "🎓",
    color: "#3F51B5",
    sortOrder: 3,
    tasks: [
      { name: "حجز قاعة الحفل", category: "المكان", defaultDaysBeforeEvent: 60, estimatedCost: 15000, isRequired: true },
      { name: "تصميم وطباعة الدعوات", category: "الدعوات", defaultDaysBeforeEvent: 45, estimatedCost: 1500, isRequired: true },
      { name: "حجز المصور", category: "التصوير", defaultDaysBeforeEvent: 30, estimatedCost: 5000, isRequired: true },
      { name: "تجهيز روب التخرج والقبعة", category: "الملابس", defaultDaysBeforeEvent: 21, estimatedCost: 500, isRequired: true },
      { name: "حجز الضيافة والكيك", category: "الطعام", defaultDaysBeforeEvent: 14, estimatedCost: 5000, isRequired: true },
      { name: "تجهيز الديكورات والبالونات", category: "الديكور", defaultDaysBeforeEvent: 7, estimatedCost: 3000, isRequired: false },
      { name: "تحضير الهدايا التذكارية", category: "الهدايا", defaultDaysBeforeEvent: 7, estimatedCost: 2000, isRequired: false },
      { name: "إرسال الدعوات", category: "الدعوات", defaultDaysBeforeEvent: 14, estimatedCost: 300, isRequired: true },
    ]
  },
  {
    name: "عقد قران",
    nameEn: "Marriage Contract",
    description: "قالب لتنظيم حفل عقد القران (الملكة)",
    icon: "💍",
    color: "#9C27B0",
    sortOrder: 4,
    tasks: [
      { name: "حجز مكان الحفل", category: "المكان", defaultDaysBeforeEvent: 30, estimatedCost: 10000, isRequired: true },
      { name: "تنسيق مع المأذون", category: "الإجراءات", defaultDaysBeforeEvent: 14, estimatedCost: 1000, isRequired: true },
      { name: "تجهيز الأوراق الرسمية", category: "الإجراءات", defaultDaysBeforeEvent: 7, estimatedCost: 500, isRequired: true },
      { name: "حجز الضيافة", category: "الطعام", defaultDaysBeforeEvent: 14, estimatedCost: 8000, isRequired: true },
      { name: "تجهيز الديكور والورود", category: "الديكور", defaultDaysBeforeEvent: 7, estimatedCost: 5000, isRequired: false },
      { name: "حجز المصور", category: "التصوير", defaultDaysBeforeEvent: 14, estimatedCost: 3000, isRequired: false },
      { name: "تجهيز الشبكة والهدايا", category: "الهدايا", defaultDaysBeforeEvent: 7, estimatedCost: 15000, isRequired: true },
    ]
  },
  {
    name: "حفل مولود",
    nameEn: "Baby Shower",
    description: "قالب لتنظيم حفلات استقبال المولود الجديد",
    icon: "👶",
    color: "#00BCD4",
    sortOrder: 5,
    tasks: [
      { name: "اختيار ثيم الحفل", category: "التخطيط", defaultDaysBeforeEvent: 30, estimatedCost: 0, isRequired: true },
      { name: "حجز مكان الحفل", category: "المكان", defaultDaysBeforeEvent: 21, estimatedCost: 5000, isRequired: true },
      { name: "تصميم وطباعة الدعوات", category: "الدعوات", defaultDaysBeforeEvent: 14, estimatedCost: 800, isRequired: false },
      { name: "حجز الكيك والحلويات", category: "الطعام", defaultDaysBeforeEvent: 7, estimatedCost: 2000, isRequired: true },
      { name: "تجهيز الديكورات والبالونات", category: "الديكور", defaultDaysBeforeEvent: 3, estimatedCost: 3000, isRequired: true },
      { name: "تجهيز هدايا الضيوف", category: "الهدايا", defaultDaysBeforeEvent: 3, estimatedCost: 2000, isRequired: false },
      { name: "حجز المصور", category: "التصوير", defaultDaysBeforeEvent: 7, estimatedCost: 2000, isRequired: false },
      { name: "تجهيز ألعاب وأنشطة الحفل", category: "الترفيه", defaultDaysBeforeEvent: 3, estimatedCost: 500, isRequired: false },
    ]
  },
  {
    name: "حفل عيد ميلاد",
    nameEn: "Birthday Party",
    description: "قالب لتنظيم حفلات أعياد الميلاد",
    icon: "🎂",
    color: "#FF9800",
    sortOrder: 6,
    tasks: [
      { name: "اختيار ثيم الحفل", category: "التخطيط", defaultDaysBeforeEvent: 21, estimatedCost: 0, isRequired: true },
      { name: "حجز مكان الحفل", category: "المكان", defaultDaysBeforeEvent: 14, estimatedCost: 3000, isRequired: false },
      { name: "إرسال الدعوات", category: "الدعوات", defaultDaysBeforeEvent: 7, estimatedCost: 300, isRequired: true },
      { name: "طلب كيكة عيد الميلاد", category: "الطعام", defaultDaysBeforeEvent: 3, estimatedCost: 500, isRequired: true },
      { name: "تجهيز الديكورات والبالونات", category: "الديكور", defaultDaysBeforeEvent: 1, estimatedCost: 1000, isRequired: true },
      { name: "شراء الهدايا والألعاب", category: "الهدايا", defaultDaysBeforeEvent: 3, estimatedCost: 1000, isRequired: false },
      { name: "تجهيز الطعام والمشروبات", category: "الطعام", defaultDaysBeforeEvent: 1, estimatedCost: 1500, isRequired: true },
      { name: "حجز منسق ألعاب (للأطفال)", category: "الترفيه", defaultDaysBeforeEvent: 7, estimatedCost: 1500, isRequired: false },
    ]
  }
];

async function seedEventTemplates() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection);

  console.log('🌱 بدء إضافة قوالب المناسبات...');

  try {
    for (const template of eventTemplates) {
      // التحقق من وجود القالب
      const [existing] = await connection.execute(
        'SELECT id FROM event_templates WHERE name = ?',
        [template.name]
      );

      let templateId;

      if (Array.isArray(existing) && existing.length > 0) {
        templateId = existing[0].id;
        console.log(`✓ القالب "${template.name}" موجود بالفعل (ID: ${templateId})`);
      } else {
        // إضافة القالب
        const [result] = await connection.execute(
          `INSERT INTO event_templates (name, name_en, description, icon, color, sort_order, is_active) 
           VALUES (?, ?, ?, ?, ?, ?, true)`,
          [template.name, template.nameEn, template.description, template.icon, template.color, template.sortOrder]
        );
        templateId = result.insertId;
        console.log(`✓ تم إضافة القالب "${template.name}" (ID: ${templateId})`);
      }

      // إضافة المهام
      for (const task of template.tasks) {
        const [existingTask] = await connection.execute(
          'SELECT id FROM template_tasks WHERE template_id = ? AND name = ?',
          [templateId, task.name]
        );

        if (Array.isArray(existingTask) && existingTask.length > 0) {
          continue; // المهمة موجودة
        }

        await connection.execute(
          `INSERT INTO template_tasks (template_id, name, category, default_days_before_event, estimated_cost, is_required, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            templateId,
            task.name,
            task.category,
            task.defaultDaysBeforeEvent,
            task.estimatedCost,
            task.isRequired,
            template.tasks.indexOf(task)
          ]
        );
      }
      console.log(`  → تم إضافة ${template.tasks.length} مهمة للقالب`);
    }

    console.log('\\n✅ تم إضافة جميع قوالب المناسبات بنجاح!');
  } catch (error) {
    console.error('❌ خطأ:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedEventTemplates().catch(console.error);
