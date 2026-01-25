import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);

console.log('🔗 ربط الخدمات بالتصنيفات...\n');

/**
 * معرفات التصنيفات الفعلية:
 * 1 = حفلات ومناسبات (parties)
 * 2 = رحلات وتخييم (trips)
 * 3 = أثاث وفرش (furniture)
 * 4 = معدات أفراح (events)
 * 5 = خدمات إضافية (services)
 * 30001 = فئة تجريبية (test-category)
 */

// خريطة ربط الخدمات بالتصنيفات بناءً على محتواها
const serviceToCategories = {
  // قاعات الأفراح والمناسبات -> حفلات ومناسبات (1)
  1: [1], // قاعة الفخامة الملكية
  3: [1], // قاعة النخبة للمناسبات
  16: [1], // قاعة الياقوت للمناسبات - جدة
  
  // كوش وديكورات -> حفلات ومناسبات (1) + معدات أفراح (4)
  2: [1, 4], // كوشة الأحلام الذهبية
  12: [1, 4], // ديكورات زفاف فاخرة
  
  // كراسي وطاولات -> أثاث وفرش (3)
  7: [3], // طقم كراسي نابليون ذهبية (100 كرسي)
  8: [3], // طاولات بوفيه فاخرة (10 طاولات)
  19: [3], // أثاث حدائق للمناسبات الخارجية
  
  // سجاد وفرش -> أثاث وفرش (3)
  9: [3], // سجاد فارسي فاخر للمناسبات
  
  // إضاءة وصوت -> معدات أفراح (4)
  10: [4], // نظام إضاءة LED احترافي
  11: [4], // نظام صوت احترافي للأفراح
  18: [4], // إضاءة وصوتيات للفعاليات - الدمام
  
  // خدمات إضافية -> خدمات إضافية (5)
  13: [5], // خدمة تصوير احترافية للمناسبات
  14: [5], // خدمة تنظيم وتنسيق المناسبات
  15: [5], // خدمة ضيافة فاخرة
  20: [5], // فرقة موسيقية للمناسبات
  
  // رحلات وتخييم -> رحلات وتخييم (2)
  4: [2], // خيمة عائلية فاخرة 8 أشخاص
  5: [2], // طقم تخييم كامل للعائلة
  6: [2], // خيمة VIP للرحلات الفاخرة
  17: [2], // معدات تخييم صحراوية - الطائف
};

try {
  // حذف الروابط القديمة إن وجدت
  await connection.execute('DELETE FROM serviceTags');
  console.log('✓ تم حذف الروابط القديمة\n');
  
  let totalLinks = 0;
  
  // إضافة الروابط الجديدة
  for (const [serviceId, categoryIds] of Object.entries(serviceToCategories)) {
    for (const categoryId of categoryIds) {
      await connection.execute(
        'INSERT INTO serviceTags (serviceId, categoryId) VALUES (?, ?)',
        [parseInt(serviceId), categoryId]
      );
      totalLinks++;
      
      // جلب أسماء الخدمة والتصنيف للعرض
      const [serviceRows] = await connection.execute(
        'SELECT title FROM services WHERE id = ?',
        [parseInt(serviceId)]
      );
      const [categoryRows] = await connection.execute(
        'SELECT nameAr FROM categories WHERE id = ?',
        [categoryId]
      );
      
      if (serviceRows.length > 0 && categoryRows.length > 0) {
        console.log(`✓ ربط: ${serviceRows[0].title} ← ${categoryRows[0].nameAr}`);
      }
    }
  }
  
  console.log(`\n✅ تم ربط ${totalLinks} رابط بنجاح!`);
  
  // عرض إحصائيات
  const [stats] = await connection.execute(`
    SELECT 
      c.nameAr as category,
      COUNT(st.id) as serviceCount
    FROM categories c
    LEFT JOIN serviceTags st ON c.id = st.categoryId
    WHERE c.id < 30000
    GROUP BY c.id, c.nameAr
    ORDER BY c.id
  `);
  
  console.log('\n📊 إحصائيات التصنيفات:');
  console.log('─'.repeat(50));
  for (const row of stats) {
    console.log(`${row.category}: ${row.serviceCount} خدمة`);
  }
  
} catch (error) {
  console.error('❌ خطأ:', error);
  process.exit(1);
} finally {
  await connection.end();
  console.log('\n✓ تم إغلاق الاتصال بقاعدة البيانات');
}
