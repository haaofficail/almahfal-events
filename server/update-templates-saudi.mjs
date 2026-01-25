// سكريبت تحديث قوالب المناسبات بمهام مناسبة للسعودية
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function updateTemplates() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  try {
    // حذف المهام القديمة
    await connection.execute('DELETE FROM template_tasks');
    console.log('✓ تم حذف المهام القديمة');
    
    // حذف القوالب القديمة
    await connection.execute('DELETE FROM event_templates');
    console.log('✓ تم حذف القوالب القديمة');
    
    // إضافة القوالب الجديدة
    const templates = [
      { name: 'حفل زفاف', nameEn: 'Wedding', icon: 'Heart', color: '#E91E63', sortOrder: 1 },
      { name: 'عزاء', nameEn: 'Condolence', icon: 'Users', color: '#607D8B', sortOrder: 2 },
      { name: 'حفل تخرج', nameEn: 'Graduation', icon: 'GraduationCap', color: '#3F51B5', sortOrder: 3 },
      { name: 'عقد قران', nameEn: 'Engagement', icon: 'Gem', color: '#9C27B0', sortOrder: 4 },
      { name: 'حفل مولود', nameEn: 'Baby Shower', icon: 'Baby', color: '#00BCD4', sortOrder: 5 },
      { name: 'حفل عيد ميلاد', nameEn: 'Birthday', icon: 'Cake', color: '#FF9800', sortOrder: 6 },
    ];
    
    for (const template of templates) {
      await connection.execute(
        'INSERT INTO event_templates (name, name_en, icon, color, sort_order, is_active) VALUES (?, ?, ?, ?, ?, true)',
        [template.name, template.nameEn, template.icon, template.color, template.sortOrder]
      );
    }
    console.log('✓ تم إضافة القوالب الجديدة');
    
    // الحصول على IDs القوالب
    const [templateRows] = await connection.execute('SELECT id, name FROM event_templates');
    const templateIds = {};
    templateRows.forEach(row => { templateIds[row.name] = row.id; });
    
    // مهام حفل الزفاف (مناسبة للسعودية)
    const weddingTasks = [
      // التحضيرات الأساسية
      { name: 'حجز قاعة الزفاف', category: 'المكان', days: 90, cost: 15000, required: true, description: 'اختيار وحجز قاعة مناسبة للحفل مع التأكد من السعة والموقع' },
      { name: 'حجز قاعة الاستقبال (للرجال)', category: 'المكان', days: 90, cost: 8000, required: true, description: 'قاعة منفصلة لاستقبال الرجال' },
      { name: 'اختيار المصور والمصورة', category: 'التصوير', days: 60, cost: 5000, required: true, description: 'حجز مصور للرجال ومصورة للنساء' },
      { name: 'حجز فرقة شيلات أو منشد', category: 'الترفيه', days: 45, cost: 3000, required: false, description: 'فرقة شيلات أو منشد للحفل' },
      { name: 'اختيار فستان العروس', category: 'الملابس', days: 60, cost: 8000, required: true, description: 'شراء أو تفصيل فستان الزفاف' },
      { name: 'اختيار ثوب العريس', category: 'الملابس', days: 30, cost: 2000, required: true, description: 'ثوب وبشت للعريس' },
      { name: 'حجز كوافيرة ومكياج', category: 'التجميل', days: 30, cost: 3000, required: true, description: 'حجز كوافيرة ومتخصصة مكياج للعروس' },
      { name: 'تجهيز بطاقات الدعوة', category: 'الدعوات', days: 45, cost: 1500, required: true, description: 'تصميم وطباعة بطاقات الدعوة' },
      { name: 'حجز الضيافة والبوفيه', category: 'الطعام', days: 30, cost: 12000, required: true, description: 'تجهيز بوفيه للرجال والنساء' },
      { name: 'تجهيز كيكة الزفاف', category: 'الطعام', days: 7, cost: 2000, required: true, description: 'طلب كيكة الزفاف من محل متخصص' },
      { name: 'حجز الزهور والكوش', category: 'الديكور', days: 14, cost: 5000, required: true, description: 'تنسيق الزهور وتجهيز الكوشة' },
      { name: 'تجهيز الشبكة والمهر', category: 'المتطلبات', days: 30, cost: 20000, required: true, description: 'تجهيز الذهب والمهر حسب الاتفاق' },
      { name: 'حجز سيارة الزفاف', category: 'النقل', days: 14, cost: 1500, required: false, description: 'سيارة فاخرة لنقل العروسين' },
      { name: 'تجهيز هدايا الضيوف', category: 'الهدايا', days: 14, cost: 2000, required: false, description: 'توزيعات وهدايا للضيوف' },
      { name: 'حجز شقة أو جناح ليلة الزفاف', category: 'الإقامة', days: 14, cost: 1500, required: false, description: 'حجز مكان للعروسين ليلة الزفاف' },
    ];
    
    // مهام العزاء (مناسبة للسعودية)
    const condolenceTasks = [
      { name: 'تجهيز مكان العزاء', category: 'المكان', days: 0, cost: 0, required: true, description: 'تجهيز بيت العزاء أو استئجار خيمة' },
      { name: 'إبلاغ الأقارب والمعارف', category: 'التواصل', days: 0, cost: 0, required: true, description: 'التواصل مع الأقارب والأصدقاء' },
      { name: 'تجهيز القهوة والتمر', category: 'الضيافة', days: 0, cost: 500, required: true, description: 'تجهيز القهوة العربية والتمر للضيوف' },
      { name: 'ترتيب وجبات الغداء/العشاء', category: 'الطعام', days: 0, cost: 3000, required: true, description: 'تجهيز وجبات للمعزين' },
      { name: 'تنسيق مع المسجد للصلاة', category: 'الإجراءات', days: 0, cost: 0, required: true, description: 'التنسيق مع المسجد لصلاة الجنازة' },
      { name: 'ترتيب النقل للمقبرة', category: 'النقل', days: 0, cost: 500, required: true, description: 'تجهيز سيارات لنقل المعزين' },
      { name: 'إعداد بطاقات الشكر', category: 'التواصل', days: 3, cost: 200, required: false, description: 'بطاقات شكر للمعزين' },
    ];
    
    // مهام حفل التخرج
    const graduationTasks = [
      { name: 'حجز قاعة الحفل', category: 'المكان', days: 30, cost: 5000, required: true, description: 'قاعة مناسبة لحفل التخرج' },
      { name: 'تصميم بطاقات الدعوة', category: 'الدعوات', days: 21, cost: 500, required: true, description: 'تصميم وطباعة بطاقات الدعوة' },
      { name: 'حجز المصور', category: 'التصوير', days: 14, cost: 2000, required: true, description: 'مصور لتوثيق الحفل' },
      { name: 'تجهيز روب التخرج', category: 'الملابس', days: 14, cost: 300, required: true, description: 'شراء أو استئجار روب التخرج' },
      { name: 'حجز البوفيه والضيافة', category: 'الطعام', days: 7, cost: 3000, required: true, description: 'تجهيز بوفيه للضيوف' },
      { name: 'تجهيز كيكة التخرج', category: 'الطعام', days: 3, cost: 500, required: true, description: 'كيكة بتصميم التخرج' },
      { name: 'تجهيز الديكورات', category: 'الديكور', days: 7, cost: 1000, required: false, description: 'بالونات وديكورات الحفل' },
      { name: 'تجهيز هدايا الضيوف', category: 'الهدايا', days: 7, cost: 500, required: false, description: 'توزيعات للضيوف' },
    ];
    
    // مهام عقد القران
    const engagementTasks = [
      { name: 'حجز قاعة أو استراحة', category: 'المكان', days: 30, cost: 3000, required: true, description: 'مكان مناسب لعقد القران' },
      { name: 'تنسيق مع المأذون', category: 'الإجراءات', days: 14, cost: 500, required: true, description: 'حجز موعد مع المأذون الشرعي' },
      { name: 'تجهيز الشبكة', category: 'المتطلبات', days: 14, cost: 10000, required: true, description: 'تجهيز الذهب والشبكة' },
      { name: 'حجز الضيافة', category: 'الطعام', days: 7, cost: 2000, required: true, description: 'بوفيه خفيف للضيوف' },
      { name: 'تجهيز الزهور', category: 'الديكور', days: 3, cost: 1000, required: false, description: 'تنسيق زهور بسيط' },
      { name: 'حجز المصور', category: 'التصوير', days: 7, cost: 1500, required: false, description: 'توثيق المناسبة' },
      { name: 'تجهيز هدايا الضيوف', category: 'الهدايا', days: 7, cost: 500, required: false, description: 'توزيعات بسيطة' },
    ];
    
    // مهام حفل المولود
    const babyShowerTasks = [
      { name: 'اختيار مكان الحفل', category: 'المكان', days: 14, cost: 2000, required: true, description: 'قاعة صغيرة أو المنزل' },
      { name: 'تحديد ثيم الحفل', category: 'التخطيط', days: 14, cost: 0, required: true, description: 'اختيار لون وثيم الحفل (أزرق/وردي)' },
      { name: 'تجهيز الديكورات', category: 'الديكور', days: 7, cost: 1000, required: true, description: 'بالونات وديكورات بلون الثيم' },
      { name: 'حجز الكيكة', category: 'الطعام', days: 3, cost: 500, required: true, description: 'كيكة بتصميم المولود' },
      { name: 'تجهيز الضيافة', category: 'الطعام', days: 3, cost: 1500, required: true, description: 'حلويات ومشروبات' },
      { name: 'تجهيز التوزيعات', category: 'الهدايا', days: 7, cost: 800, required: true, description: 'توزيعات للضيوف' },
      { name: 'حجز المصورة', category: 'التصوير', days: 7, cost: 1000, required: false, description: 'توثيق الحفل' },
      { name: 'تجهيز ألعاب الحفل', category: 'الترفيه', days: 3, cost: 200, required: false, description: 'ألعاب ومسابقات للضيوف' },
    ];
    
    // مهام حفل عيد الميلاد
    const birthdayTasks = [
      { name: 'اختيار مكان الحفل', category: 'المكان', days: 14, cost: 1500, required: true, description: 'قاعة أو مطعم أو المنزل' },
      { name: 'تحديد ثيم الحفل', category: 'التخطيط', days: 14, cost: 0, required: true, description: 'اختيار ثيم الحفل' },
      { name: 'تجهيز الديكورات', category: 'الديكور', days: 3, cost: 500, required: true, description: 'بالونات وديكورات' },
      { name: 'حجز الكيكة', category: 'الطعام', days: 3, cost: 400, required: true, description: 'كيكة عيد الميلاد' },
      { name: 'تجهيز الضيافة', category: 'الطعام', days: 3, cost: 1000, required: true, description: 'طعام وحلويات' },
      { name: 'تجهيز الهدايا', category: 'الهدايا', days: 7, cost: 500, required: false, description: 'هدايا للمحتفى به' },
      { name: 'حجز الترفيه', category: 'الترفيه', days: 7, cost: 800, required: false, description: 'ألعاب أو مهرج للأطفال' },
      { name: 'إرسال الدعوات', category: 'الدعوات', days: 7, cost: 100, required: true, description: 'دعوة الأصدقاء والعائلة' },
    ];
    
    // إضافة المهام لكل قالب
    const allTasks = [
      { templateName: 'حفل زفاف', tasks: weddingTasks },
      { templateName: 'عزاء', tasks: condolenceTasks },
      { templateName: 'حفل تخرج', tasks: graduationTasks },
      { templateName: 'عقد قران', tasks: engagementTasks },
      { templateName: 'حفل مولود', tasks: babyShowerTasks },
      { templateName: 'حفل عيد ميلاد', tasks: birthdayTasks },
    ];
    
    for (const { templateName, tasks } of allTasks) {
      const templateId = templateIds[templateName];
      let sortOrder = 0;
      
      for (const task of tasks) {
        await connection.execute(
          `INSERT INTO template_tasks 
           (template_id, name, description, category, default_days_before_event, estimated_cost, sort_order, is_required) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [templateId, task.name, task.description, task.category, task.days, task.cost, sortOrder++, task.required]
        );
      }
      console.log(`✓ تم إضافة ${tasks.length} مهمة لقالب "${templateName}"`);
    }
    
    console.log('\n✅ تم تحديث جميع القوالب بنجاح!');
    
  } catch (error) {
    console.error('❌ خطأ:', error);
  } finally {
    await connection.end();
  }
}

updateTemplates();
