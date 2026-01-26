import mysql from 'mysql2/promise';

// الأسعار الواقعية حسب السوق السعودي 2024-2026
const realisticPrices = {
  // حفل زفاف (template_id: 30007)
  30054: 50000,   // حجز قاعة الزفاف (30,000 - 100,000)
  30055: 25000,   // حجز قاعة الاستقبال للرجال
  30056: 15000,   // اختيار المصور والمصورة (10,000 - 25,000)
  30057: 8000,    // حجز فرقة شيلات أو منشد
  30058: 20000,   // فستان العروس (15,000 - 50,000)
  30059: 5000,    // ثوب العريس
  30060: 8000,    // حجز كوافيرة ومكياج (5,000 - 15,000)
  30061: 3000,    // تجهيز بطاقات الدعوة
  30062: 35000,   // حجز الضيافة والبوفيه (500 ريال × 70 ضيف تقريباً)
  30063: 5000,    // تجهيز كيكة الزفاف
  30064: 15000,   // حجز الزهور والكوش (10,000 - 30,000)
  30065: 50000,   // تجهيز الشبكة والمهر (30,000 - 100,000)
  30066: 3000,    // حجز سيارة الزفاف
  30067: 5000,    // تجهيز هدايا الضيوف
  30068: 3000,    // حجز شقة أو جناح ليلة الزفاف
};

// المجموع الجديد: 250,000 ريال (واقعي لحفل زفاف متوسط)

async function updatePrices() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('بدء تحديث الأسعار...\n');
  
  for (const [taskId, newPrice] of Object.entries(realisticPrices)) {
    try {
      // جلب السعر القديم
      const [oldRows] = await conn.execute(
        'SELECT name, estimated_cost FROM template_tasks WHERE id = ?',
        [taskId]
      );
      
      if (oldRows.length > 0) {
        const oldPrice = parseFloat(oldRows[0].estimated_cost);
        const taskName = oldRows[0].name;
        
        // تحديث السعر
        await conn.execute(
          'UPDATE template_tasks SET estimated_cost = ? WHERE id = ?',
          [newPrice.toString(), taskId]
        );
        
        console.log(`✅ ${taskName}: ${oldPrice.toLocaleString()} → ${newPrice.toLocaleString()} ر.س`);
      }
    } catch (error) {
      console.error(`❌ خطأ في تحديث المهمة ${taskId}:`, error.message);
    }
  }
  
  // حساب المجموع الجديد
  const [totalRows] = await conn.execute(
    'SELECT SUM(CAST(estimated_cost AS DECIMAL(10,2))) as total FROM template_tasks WHERE template_id = 30007'
  );
  
  console.log(`\n📊 المجموع الجديد لحفل الزفاف: ${parseFloat(totalRows[0].total).toLocaleString()} ر.س`);
  
  await conn.end();
  console.log('\n✅ تم تحديث الأسعار بنجاح!');
}

updatePrices().catch(console.error);
