import mysql from 'mysql2/promise';

// معاملات الأسعار حسب المستوى
// الاقتصادي = 60% من المتوسط
// الفاخر = 180% من المتوسط

const ECONOMY_MULTIPLIER = 0.6;
const PREMIUM_MULTIPLIER = 1.8;

// أسعار حفل الزفاف المتوسطة (الواقعية)
const weddingPrices = {
  'حجز قاعة الزفاف': { economy: 25000, standard: 50000, premium: 120000 },
  'حجز قاعة الاستقبال (للرجال)': { economy: 12000, standard: 25000, premium: 60000 },
  'اختيار المصور والمصورة': { economy: 8000, standard: 15000, premium: 35000 },
  'حجز فرقة شيلات أو منشد': { economy: 4000, standard: 8000, premium: 20000 },
  'اختيار فستان العروس': { economy: 8000, standard: 20000, premium: 60000 },
  'اختيار ثوب العريس': { economy: 2000, standard: 5000, premium: 15000 },
  'حجز كوافيرة ومكياج': { economy: 3000, standard: 8000, premium: 20000 },
  'تجهيز بطاقات الدعوة': { economy: 1000, standard: 3000, premium: 8000 },
  'حجز الضيافة والبوفيه': { economy: 15000, standard: 35000, premium: 80000 },
  'تجهيز كيكة الزفاف': { economy: 2000, standard: 5000, premium: 15000 },
  'حجز الزهور والكوش': { economy: 5000, standard: 15000, premium: 40000 },
  'تجهيز الشبكة والمهر': { economy: 20000, standard: 50000, premium: 150000 },
  'حجز سيارة الزفاف': { economy: 1000, standard: 3000, premium: 10000 },
  'تجهيز هدايا الضيوف': { economy: 2000, standard: 5000, premium: 15000 },
  'حجز شقة أو جناح ليلة الزفاف': { economy: 1000, standard: 3000, premium: 10000 },
};
// المجموع: اقتصادي ~109,000 | متوسط ~250,000 | فاخر ~658,000

// أسعار حفل المولود
const babyShowerPrices = {
  'اختيار مكان الحفل': { economy: 1000, standard: 3000, premium: 8000 },
  'تحديد ثيم الحفل': { economy: 200, standard: 500, premium: 1500 },
  'تجهيز الديكورات': { economy: 500, standard: 1500, premium: 5000 },
  'حجز الكيكة': { economy: 300, standard: 800, premium: 2500 },
  'تجهيز الحلويات والضيافة': { economy: 500, standard: 1500, premium: 4000 },
  'حجز المصورة': { economy: 800, standard: 2000, premium: 5000 },
  'تجهيز ألعاب الحفل': { economy: 200, standard: 500, premium: 1500 },
  'تجهيز التوزيعات': { economy: 500, standard: 1200, premium: 3000 },
};
// المجموع: اقتصادي ~4,000 | متوسط ~11,000 | فاخر ~30,500

// أسعار حفل التخرج
const graduationPrices = {
  'حجز مكان الحفل': { economy: 2000, standard: 5000, premium: 15000 },
  'تجهيز الديكورات': { economy: 500, standard: 1500, premium: 5000 },
  'حجز الضيافة والبوفيه': { economy: 2000, standard: 5000, premium: 15000 },
  'حجز الكيكة': { economy: 300, standard: 800, premium: 2500 },
  'حجز المصور': { economy: 1000, standard: 2500, premium: 6000 },
  'تجهيز بطاقات الدعوة': { economy: 300, standard: 800, premium: 2000 },
  'تجهيز هدايا الخريج': { economy: 500, standard: 1500, premium: 5000 },
  'تجهيز التوزيعات': { economy: 400, standard: 1000, premium: 3000 },
};

// أسعار عيد الميلاد
const birthdayPrices = {
  'حجز مكان الحفل': { economy: 500, standard: 1500, premium: 5000 },
  'تحديد ثيم الحفل': { economy: 100, standard: 300, premium: 1000 },
  'تجهيز الديكورات': { economy: 300, standard: 800, premium: 2500 },
  'حجز الكيكة': { economy: 200, standard: 500, premium: 1500 },
  'تجهيز الحلويات والضيافة': { economy: 400, standard: 1000, premium: 3000 },
  'حجز المصور': { economy: 500, standard: 1200, premium: 3000 },
  'تجهيز ألعاب الحفل': { economy: 200, standard: 500, premium: 1500 },
  'تجهيز التوزيعات': { economy: 300, standard: 800, premium: 2000 },
  'حجز منسق الحفل': { economy: 300, standard: 800, premium: 2000 },
};

// أسعار عقد القران
const engagementPrices = {
  'حجز مكان العقد': { economy: 3000, standard: 8000, premium: 25000 },
  'تجهيز الديكورات': { economy: 1000, standard: 3000, premium: 10000 },
  'حجز الضيافة': { economy: 2000, standard: 5000, premium: 15000 },
  'حجز الكيكة': { economy: 500, standard: 1500, premium: 4000 },
  'حجز المصور': { economy: 1500, standard: 4000, premium: 10000 },
  'تجهيز بطاقات الدعوة': { economy: 500, standard: 1500, premium: 4000 },
  'تجهيز الورود والزينة': { economy: 800, standard: 2000, premium: 6000 },
};

// أسعار العزاء
const funeralPrices = {
  'حجز مكان العزاء': { economy: 2000, standard: 5000, premium: 15000 },
  'تجهيز الضيافة': { economy: 3000, standard: 8000, premium: 20000 },
  'تجهيز القهوة والتمر': { economy: 1000, standard: 2500, premium: 6000 },
  'تنسيق الجلسات': { economy: 500, standard: 1500, premium: 4000 },
  'إعداد بطاقات الشكر': { economy: 300, standard: 800, premium: 2000 },
};

async function updatePrices() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('بدء تحديث الأسعار حسب المستويات...\n');
  
  // جلب جميع المهام
  const [tasks] = await conn.execute('SELECT id, template_id, name, estimated_cost FROM template_tasks');
  
  // جلب القوالب لمعرفة نوع كل قالب
  const [templates] = await conn.execute('SELECT id, name FROM event_templates');
  const templateMap = {};
  templates.forEach(t => templateMap[t.id] = t.name);
  
  let updatedCount = 0;
  
  for (const task of tasks) {
    const templateName = templateMap[task.template_id] || '';
    let prices = null;
    
    // تحديد الأسعار حسب نوع القالب
    if (templateName.includes('زفاف') || templateName.includes('زواج')) {
      prices = weddingPrices[task.name];
    } else if (templateName.includes('مولود')) {
      prices = babyShowerPrices[task.name];
    } else if (templateName.includes('تخرج')) {
      prices = graduationPrices[task.name];
    } else if (templateName.includes('ميلاد')) {
      prices = birthdayPrices[task.name];
    } else if (templateName.includes('قران') || templateName.includes('خطوبة')) {
      prices = engagementPrices[task.name];
    } else if (templateName.includes('عزاء')) {
      prices = funeralPrices[task.name];
    }
    
    if (prices) {
      // استخدام الأسعار المحددة
      await conn.execute(
        'UPDATE template_tasks SET estimated_cost = ?, cost_economy = ?, cost_premium = ? WHERE id = ?',
        [prices.standard, prices.economy, prices.premium, task.id]
      );
      console.log(`✅ ${task.name}: ${prices.economy.toLocaleString()} | ${prices.standard.toLocaleString()} | ${prices.premium.toLocaleString()}`);
      updatedCount++;
    } else {
      // حساب الأسعار بناءً على السعر الحالي
      const currentPrice = parseFloat(task.estimated_cost) || 1000;
      const economy = Math.round(currentPrice * ECONOMY_MULTIPLIER);
      const premium = Math.round(currentPrice * PREMIUM_MULTIPLIER);
      
      await conn.execute(
        'UPDATE template_tasks SET cost_economy = ?, cost_premium = ? WHERE id = ?',
        [economy, premium, task.id]
      );
      console.log(`📊 ${task.name}: ${economy.toLocaleString()} | ${currentPrice.toLocaleString()} | ${premium.toLocaleString()}`);
      updatedCount++;
    }
  }
  
  console.log(`\n✅ تم تحديث ${updatedCount} مهمة`);
  
  // عرض ملخص لحفل الزفاف
  const [weddingTasks] = await conn.execute(
    'SELECT SUM(cost_economy) as eco, SUM(estimated_cost) as std, SUM(cost_premium) as prem FROM template_tasks WHERE template_id = 30007'
  );
  
  if (weddingTasks[0]) {
    console.log('\n📊 ملخص حفل الزفاف:');
    console.log(`   اقتصادي: ${parseFloat(weddingTasks[0].eco).toLocaleString()} ر.س`);
    console.log(`   متوسط: ${parseFloat(weddingTasks[0].std).toLocaleString()} ر.س`);
    console.log(`   فاخر: ${parseFloat(weddingTasks[0].prem).toLocaleString()} ر.س`);
  }
  
  await conn.end();
}

updatePrices().catch(console.error);
