import mysql from 'mysql2/promise';

const eventTemplates = [
  // ========== الحفلات الشخصية ==========
  {
    name: "حفل زفاف",
    nameEn: "Wedding",
    description: "تنظيم حفل زفاف متكامل من الألف إلى الياء",
    icon: "Heart",
    color: "#E91E63",
    category: "personal",
    suggestedBudget: { min: 50000, max: 300000 },
    suggestedGuests: { min: 100, max: 500 },
    suggestedDuration: 1, // أيام
  },
  {
    name: "عقد قران",
    nameEn: "Engagement",
    description: "تنظيم حفل عقد قران مميز",
    icon: "Ring",
    color: "#9C27B0",
    category: "personal",
    suggestedBudget: { min: 10000, max: 50000 },
    suggestedGuests: { min: 30, max: 150 },
    suggestedDuration: 1,
  },
  {
    name: "حفل خطوبة",
    nameEn: "Engagement Party",
    description: "تنظيم حفل خطوبة لا يُنسى",
    icon: "Gem",
    color: "#FF4081",
    category: "personal",
    suggestedBudget: { min: 5000, max: 30000 },
    suggestedGuests: { min: 20, max: 100 },
    suggestedDuration: 1,
  },
  {
    name: "حفل تخرج",
    nameEn: "Graduation",
    description: "الاحتفال بالتخرج والإنجاز الأكاديمي",
    icon: "GraduationCap",
    color: "#3F51B5",
    category: "personal",
    suggestedBudget: { min: 3000, max: 20000 },
    suggestedGuests: { min: 20, max: 100 },
    suggestedDuration: 1,
  },
  {
    name: "حفل عيد ميلاد",
    nameEn: "Birthday Party",
    description: "تنظيم حفل عيد ميلاد مميز",
    icon: "Cake",
    color: "#FF9800",
    category: "personal",
    suggestedBudget: { min: 1000, max: 15000 },
    suggestedGuests: { min: 10, max: 50 },
    suggestedDuration: 1,
  },
  {
    name: "حفل مولود",
    nameEn: "Baby Shower",
    description: "الاحتفال بقدوم المولود الجديد",
    icon: "Baby",
    color: "#4CAF50",
    category: "personal",
    suggestedBudget: { min: 2000, max: 15000 },
    suggestedGuests: { min: 15, max: 60 },
    suggestedDuration: 1,
  },
  {
    name: "حفل سبوع",
    nameEn: "Baby Naming",
    description: "حفل تسمية المولود الجديد",
    icon: "Star",
    color: "#8BC34A",
    category: "personal",
    suggestedBudget: { min: 3000, max: 20000 },
    suggestedGuests: { min: 20, max: 80 },
    suggestedDuration: 1,
  },
  {
    name: "حفل تقاعد",
    nameEn: "Retirement Party",
    description: "الاحتفال بالتقاعد وبداية مرحلة جديدة",
    icon: "Award",
    color: "#607D8B",
    category: "personal",
    suggestedBudget: { min: 5000, max: 25000 },
    suggestedGuests: { min: 30, max: 100 },
    suggestedDuration: 1,
  },
  {
    name: "حفل ترقية",
    nameEn: "Promotion Party",
    description: "الاحتفال بالترقية والإنجاز المهني",
    icon: "TrendingUp",
    color: "#00BCD4",
    category: "personal",
    suggestedBudget: { min: 2000, max: 10000 },
    suggestedGuests: { min: 15, max: 50 },
    suggestedDuration: 1,
  },

  // ========== المناسبات العائلية ==========
  {
    name: "عزاء",
    nameEn: "Funeral",
    description: "تنظيم مجلس عزاء",
    icon: "Users",
    color: "#455A64",
    category: "family",
    suggestedBudget: { min: 5000, max: 30000 },
    suggestedGuests: { min: 50, max: 300 },
    suggestedDuration: 3,
  },
  {
    name: "لمة عائلية",
    nameEn: "Family Gathering",
    description: "تجمع عائلي دافئ",
    icon: "Home",
    color: "#795548",
    category: "family",
    suggestedBudget: { min: 1000, max: 10000 },
    suggestedGuests: { min: 15, max: 50 },
    suggestedDuration: 1,
  },
  {
    name: "عشاء عائلي",
    nameEn: "Family Dinner",
    description: "عشاء عائلي خاص",
    icon: "UtensilsCrossed",
    color: "#8D6E63",
    category: "family",
    suggestedBudget: { min: 500, max: 5000 },
    suggestedGuests: { min: 5, max: 20 },
    suggestedDuration: 1,
  },
  {
    name: "رحلة عائلية",
    nameEn: "Family Trip",
    description: "تنظيم رحلة عائلية ممتعة",
    icon: "Plane",
    color: "#03A9F4",
    category: "family",
    suggestedBudget: { min: 5000, max: 50000 },
    suggestedGuests: { min: 5, max: 20 },
    suggestedDuration: 3,
  },
  {
    name: "كشتة",
    nameEn: "Camping Trip",
    description: "رحلة برية وتخييم",
    icon: "Tent",
    color: "#4CAF50",
    category: "family",
    suggestedBudget: { min: 1000, max: 10000 },
    suggestedGuests: { min: 5, max: 30 },
    suggestedDuration: 2,
  },

  // ========== الفعاليات التجارية ==========
  {
    name: "مؤتمر",
    nameEn: "Conference",
    description: "تنظيم مؤتمر احترافي",
    icon: "Presentation",
    color: "#1976D2",
    category: "business",
    suggestedBudget: { min: 50000, max: 500000 },
    suggestedGuests: { min: 100, max: 1000 },
    suggestedDuration: 2,
  },
  {
    name: "ورشة عمل",
    nameEn: "Workshop",
    description: "تنظيم ورشة عمل تفاعلية",
    icon: "Wrench",
    color: "#FF5722",
    category: "business",
    suggestedBudget: { min: 5000, max: 50000 },
    suggestedGuests: { min: 10, max: 50 },
    suggestedDuration: 1,
  },
  {
    name: "إطلاق منتج",
    nameEn: "Product Launch",
    description: "حفل إطلاق منتج جديد",
    icon: "Rocket",
    color: "#673AB7",
    category: "business",
    suggestedBudget: { min: 20000, max: 200000 },
    suggestedGuests: { min: 50, max: 300 },
    suggestedDuration: 1,
  },
  {
    name: "افتتاح فرع",
    nameEn: "Grand Opening",
    description: "حفل افتتاح فرع أو متجر جديد",
    icon: "Store",
    color: "#E91E63",
    category: "business",
    suggestedBudget: { min: 10000, max: 100000 },
    suggestedGuests: { min: 50, max: 200 },
    suggestedDuration: 1,
  },
  {
    name: "اجتماع عمل",
    nameEn: "Business Meeting",
    description: "تنظيم اجتماع عمل رسمي",
    icon: "Briefcase",
    color: "#37474F",
    category: "business",
    suggestedBudget: { min: 1000, max: 10000 },
    suggestedGuests: { min: 5, max: 30 },
    suggestedDuration: 1,
  },
  {
    name: "حفل تكريم موظفين",
    nameEn: "Employee Recognition",
    description: "تكريم الموظفين المتميزين",
    icon: "Medal",
    color: "#FFC107",
    category: "business",
    suggestedBudget: { min: 5000, max: 50000 },
    suggestedGuests: { min: 20, max: 200 },
    suggestedDuration: 1,
  },
  {
    name: "معرض",
    nameEn: "Exhibition",
    description: "تنظيم معرض أو بازار",
    icon: "Layout",
    color: "#009688",
    category: "business",
    suggestedBudget: { min: 30000, max: 300000 },
    suggestedGuests: { min: 100, max: 5000 },
    suggestedDuration: 3,
  },
  {
    name: "ندوة",
    nameEn: "Seminar",
    description: "تنظيم ندوة علمية أو ثقافية",
    icon: "BookOpen",
    color: "#3F51B5",
    category: "business",
    suggestedBudget: { min: 5000, max: 30000 },
    suggestedGuests: { min: 30, max: 200 },
    suggestedDuration: 1,
  },

  // ========== المناسبات الرسمية ==========
  {
    name: "حفل توقيع اتفاقية",
    nameEn: "Agreement Signing",
    description: "حفل توقيع اتفاقية أو شراكة",
    icon: "FileSignature",
    color: "#1565C0",
    category: "official",
    suggestedBudget: { min: 10000, max: 50000 },
    suggestedGuests: { min: 20, max: 100 },
    suggestedDuration: 1,
  },
  {
    name: "حفل تدشين",
    nameEn: "Inauguration",
    description: "حفل تدشين مشروع أو مبادرة",
    icon: "Scissors",
    color: "#D32F2F",
    category: "official",
    suggestedBudget: { min: 20000, max: 150000 },
    suggestedGuests: { min: 50, max: 300 },
    suggestedDuration: 1,
  },
  {
    name: "حفل جوائز",
    nameEn: "Awards Ceremony",
    description: "حفل توزيع جوائز",
    icon: "Trophy",
    color: "#FFD700",
    category: "official",
    suggestedBudget: { min: 30000, max: 200000 },
    suggestedGuests: { min: 100, max: 500 },
    suggestedDuration: 1,
  },

  // ========== المناسبات الاجتماعية ==========
  {
    name: "عزيمة",
    nameEn: "Dinner Party",
    description: "عزيمة غداء أو عشاء",
    icon: "ChefHat",
    color: "#FF7043",
    category: "social",
    suggestedBudget: { min: 1000, max: 15000 },
    suggestedGuests: { min: 10, max: 50 },
    suggestedDuration: 1,
  },
  {
    name: "حفلة شواء",
    nameEn: "BBQ Party",
    description: "حفلة شواء في الهواء الطلق",
    icon: "Flame",
    color: "#FF5722",
    category: "social",
    suggestedBudget: { min: 500, max: 5000 },
    suggestedGuests: { min: 10, max: 40 },
    suggestedDuration: 1,
  },
  {
    name: "حفلة مسبح",
    nameEn: "Pool Party",
    description: "حفلة في المسبح",
    icon: "Waves",
    color: "#00BCD4",
    category: "social",
    suggestedBudget: { min: 2000, max: 15000 },
    suggestedGuests: { min: 10, max: 50 },
    suggestedDuration: 1,
  },
  {
    name: "سهرة",
    nameEn: "Night Out",
    description: "سهرة مع الأصدقاء",
    icon: "Moon",
    color: "#311B92",
    category: "social",
    suggestedBudget: { min: 500, max: 5000 },
    suggestedGuests: { min: 5, max: 20 },
    suggestedDuration: 1,
  },

  // ========== المناسبات الدينية ==========
  {
    name: "إفطار رمضاني",
    nameEn: "Iftar",
    description: "تنظيم إفطار رمضاني",
    icon: "Moon",
    color: "#4CAF50",
    category: "religious",
    suggestedBudget: { min: 3000, max: 30000 },
    suggestedGuests: { min: 20, max: 200 },
    suggestedDuration: 1,
  },
  {
    name: "حفل عيد",
    nameEn: "Eid Celebration",
    description: "الاحتفال بالعيد",
    icon: "Sparkles",
    color: "#8BC34A",
    category: "religious",
    suggestedBudget: { min: 2000, max: 20000 },
    suggestedGuests: { min: 15, max: 100 },
    suggestedDuration: 1,
  },
  {
    name: "حفل ختمة قرآن",
    nameEn: "Quran Completion",
    description: "الاحتفال بختم القرآن الكريم",
    icon: "Book",
    color: "#009688",
    category: "religious",
    suggestedBudget: { min: 2000, max: 15000 },
    suggestedGuests: { min: 20, max: 80 },
    suggestedDuration: 1,
  },

  // ========== المناسبات الرياضية ==========
  {
    name: "بطولة رياضية",
    nameEn: "Sports Tournament",
    description: "تنظيم بطولة رياضية",
    icon: "Trophy",
    color: "#F44336",
    category: "sports",
    suggestedBudget: { min: 10000, max: 100000 },
    suggestedGuests: { min: 50, max: 500 },
    suggestedDuration: 2,
  },
  {
    name: "ماراثون",
    nameEn: "Marathon",
    description: "تنظيم ماراثون أو سباق",
    icon: "Activity",
    color: "#FF9800",
    category: "sports",
    suggestedBudget: { min: 20000, max: 200000 },
    suggestedGuests: { min: 100, max: 2000 },
    suggestedDuration: 1,
  },

  // ========== المناسبات الخيرية ==========
  {
    name: "حفل خيري",
    nameEn: "Charity Event",
    description: "تنظيم حفل خيري لجمع التبرعات",
    icon: "Heart",
    color: "#E91E63",
    category: "charity",
    suggestedBudget: { min: 10000, max: 100000 },
    suggestedGuests: { min: 50, max: 300 },
    suggestedDuration: 1,
  },
  {
    name: "مزاد خيري",
    nameEn: "Charity Auction",
    description: "تنظيم مزاد خيري",
    icon: "Gavel",
    color: "#9C27B0",
    category: "charity",
    suggestedBudget: { min: 5000, max: 50000 },
    suggestedGuests: { min: 30, max: 200 },
    suggestedDuration: 1,
  },
];

// المهام الافتراضية لكل تصنيف
const defaultTasksByCategory = {
  personal: [
    { name: "اختيار المكان", category: "المكان", defaultCost: 5000, daysBeforeEvent: 60 },
    { name: "حجز المكان", category: "المكان", defaultCost: 0, daysBeforeEvent: 45 },
    { name: "اختيار الكيترينج", category: "الطعام", defaultCost: 0, daysBeforeEvent: 30 },
    { name: "حجز الكيترينج", category: "الطعام", defaultCost: 5000, daysBeforeEvent: 21 },
    { name: "اختيار المصور", category: "التصوير", defaultCost: 0, daysBeforeEvent: 30 },
    { name: "حجز المصور", category: "التصوير", defaultCost: 2000, daysBeforeEvent: 21 },
    { name: "تصميم الدعوات", category: "الدعوات", defaultCost: 500, daysBeforeEvent: 21 },
    { name: "إرسال الدعوات", category: "الدعوات", defaultCost: 0, daysBeforeEvent: 14 },
    { name: "تجهيز الديكور", category: "الديكور", defaultCost: 2000, daysBeforeEvent: 7 },
    { name: "التأكد من الحضور", category: "التنسيق", defaultCost: 0, daysBeforeEvent: 3 },
  ],
  family: [
    { name: "تحديد المكان", category: "المكان", defaultCost: 1000, daysBeforeEvent: 14 },
    { name: "تجهيز الطعام", category: "الطعام", defaultCost: 2000, daysBeforeEvent: 3 },
    { name: "دعوة الأقارب", category: "الدعوات", defaultCost: 0, daysBeforeEvent: 7 },
    { name: "تجهيز المكان", category: "التجهيزات", defaultCost: 500, daysBeforeEvent: 1 },
  ],
  business: [
    { name: "تحديد الأهداف", category: "التخطيط", defaultCost: 0, daysBeforeEvent: 60 },
    { name: "اختيار المكان", category: "المكان", defaultCost: 10000, daysBeforeEvent: 45 },
    { name: "حجز المكان", category: "المكان", defaultCost: 0, daysBeforeEvent: 30 },
    { name: "تجهيز المحتوى", category: "المحتوى", defaultCost: 5000, daysBeforeEvent: 21 },
    { name: "دعوة المتحدثين", category: "المتحدثين", defaultCost: 0, daysBeforeEvent: 30 },
    { name: "تصميم المواد التسويقية", category: "التسويق", defaultCost: 3000, daysBeforeEvent: 21 },
    { name: "حجز الكيترينج", category: "الطعام", defaultCost: 5000, daysBeforeEvent: 14 },
    { name: "تجهيز التقنيات", category: "التقنية", defaultCost: 3000, daysBeforeEvent: 7 },
    { name: "إرسال الدعوات", category: "الدعوات", defaultCost: 1000, daysBeforeEvent: 14 },
    { name: "التنسيق النهائي", category: "التنسيق", defaultCost: 0, daysBeforeEvent: 1 },
  ],
  official: [
    { name: "التنسيق مع الجهات", category: "التنسيق", defaultCost: 0, daysBeforeEvent: 30 },
    { name: "تحديد قائمة الضيوف", category: "الضيوف", defaultCost: 0, daysBeforeEvent: 21 },
    { name: "حجز المكان", category: "المكان", defaultCost: 15000, daysBeforeEvent: 21 },
    { name: "تجهيز البروتوكول", category: "البروتوكول", defaultCost: 2000, daysBeforeEvent: 14 },
    { name: "إرسال الدعوات الرسمية", category: "الدعوات", defaultCost: 1000, daysBeforeEvent: 14 },
    { name: "تجهيز الإعلام", category: "الإعلام", defaultCost: 5000, daysBeforeEvent: 7 },
    { name: "التأكد من الترتيبات", category: "التنسيق", defaultCost: 0, daysBeforeEvent: 1 },
  ],
  social: [
    { name: "تحديد المكان", category: "المكان", defaultCost: 500, daysBeforeEvent: 7 },
    { name: "تجهيز الطعام", category: "الطعام", defaultCost: 1000, daysBeforeEvent: 2 },
    { name: "دعوة الأصدقاء", category: "الدعوات", defaultCost: 0, daysBeforeEvent: 5 },
    { name: "تجهيز الأجواء", category: "التجهيزات", defaultCost: 300, daysBeforeEvent: 1 },
  ],
  religious: [
    { name: "تحديد المكان", category: "المكان", defaultCost: 2000, daysBeforeEvent: 14 },
    { name: "تجهيز الطعام", category: "الطعام", defaultCost: 3000, daysBeforeEvent: 3 },
    { name: "دعوة الضيوف", category: "الدعوات", defaultCost: 0, daysBeforeEvent: 7 },
    { name: "تجهيز المكان", category: "التجهيزات", defaultCost: 500, daysBeforeEvent: 1 },
  ],
  sports: [
    { name: "تحديد المكان", category: "المكان", defaultCost: 5000, daysBeforeEvent: 30 },
    { name: "تسجيل المشاركين", category: "المشاركين", defaultCost: 0, daysBeforeEvent: 21 },
    { name: "تجهيز الجوائز", category: "الجوائز", defaultCost: 3000, daysBeforeEvent: 7 },
    { name: "تجهيز المعدات", category: "المعدات", defaultCost: 2000, daysBeforeEvent: 3 },
    { name: "التنسيق مع الحكام", category: "التنسيق", defaultCost: 1000, daysBeforeEvent: 7 },
  ],
  charity: [
    { name: "تحديد الهدف الخيري", category: "التخطيط", defaultCost: 0, daysBeforeEvent: 45 },
    { name: "التنسيق مع الجهة المستفيدة", category: "التنسيق", defaultCost: 0, daysBeforeEvent: 30 },
    { name: "حجز المكان", category: "المكان", defaultCost: 5000, daysBeforeEvent: 21 },
    { name: "تجهيز المواد الترويجية", category: "التسويق", defaultCost: 2000, daysBeforeEvent: 14 },
    { name: "دعوة الرعاة", category: "الرعاة", defaultCost: 0, daysBeforeEvent: 21 },
    { name: "تجهيز الفعالية", category: "التجهيزات", defaultCost: 3000, daysBeforeEvent: 3 },
  ],
};

async function seedTemplates() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    console.log("بدء إضافة قوالب المناسبات...");
    
    for (const template of eventTemplates) {
      // التحقق من عدم وجود القالب مسبقاً
      const [existing] = await conn.execute(
        'SELECT id FROM event_templates WHERE name = ?',
        [template.name]
      );
      
      if (existing.length > 0) {
        console.log(`القالب "${template.name}" موجود مسبقاً، تخطي...`);
        continue;
      }
      
      // إضافة القالب
      const [result] = await conn.execute(
        `INSERT INTO event_templates (name, name_en, description, icon, color, is_active, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, true, 0, NOW(), NOW())`,
        [template.name, template.nameEn, template.description, template.icon, template.color]
      );
      
      const templateId = result.insertId;
      console.log(`تم إضافة القالب "${template.name}" (ID: ${templateId})`);
      
      // إضافة المهام الافتراضية
      const tasks = defaultTasksByCategory[template.category] || defaultTasksByCategory.personal;
      
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        await conn.execute(
          `INSERT INTO template_tasks (template_id, name, description, category, estimated_cost, default_days_before_event, sort_order, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
          [templateId, task.name, '', task.category, task.defaultCost.toString(), task.daysBeforeEvent, i]
        );
      }
      
      console.log(`  - تم إضافة ${tasks.length} مهمة للقالب`);
    }
    
    console.log("\n✅ تم إضافة جميع القوالب بنجاح!");
    
  } catch (error) {
    console.error("❌ خطأ:", error.message);
  } finally {
    await conn.end();
  }
}

seedTemplates();
