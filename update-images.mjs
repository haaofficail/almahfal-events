import mysql from 'mysql2/promise';

// قائمة الصور الجديدة حسب التصنيف
const imagesByCategory = {
  // قاعات ومناسبات
  'قاعات ومناسبات': [
    '/services/yFSpX4eXminG.jpg', // قاعة أفراح
    '/services/nw2jWxemRxCe.jpg', // قاعة فاخرة
    '/services/M6zTpIzJ6Lzu.jpg', // قاعة الرياض
    '/services/b2H0HyQ9nemt.jpg', // زفاف فاخر
    '/services/sPG1R8FuwD67.jpg', // قاعة سعودية
    '/services/R0JmOBY0vfZ9.jpg', // قاعة ملكية
    '/services/Xkv5rcPHQK9A.jpg', // قاعة ملكية 2
  ],
  // حفلات ومناسبات
  'حفلات ومناسبات': [
    '/services/ZzRORbuyQ4fB.jpg', // حفل فاخر
    '/services/yFSpX4eXminG.jpg', // قاعة
    '/services/nw2jWxemRxCe.jpg', // قاعة فاخرة
    '/services/b2H0HyQ9nemt.jpg', // زفاف
  ],
  // ضيافة وطعام
  'ضيافة وطعام': [
    '/services/895Db5s52MOC.webp', // قهوة عربية
    '/services/JK95pCeQ1vGR.webp', // ضيافة عربية
    '/services/MMUwdeYBeWg0.jpg', // قهوة
    '/services/3POvYex0vIw5.jpeg', // ضيافة
    '/services/6gg9rNwVqrxX.webp', // بوفيه
    '/services/bXBpibLITiWj.webp', // بوفيه عربي
  ],
  // تصوير فوتوغرافي
  'تصوير فوتوغرافي': [
    '/services/lMVDGwij4iio.jpg', // تصوير زفاف
    '/services/2mTtfOrP6TkZ.jpg', // تصوير احترافي
    '/services/L0ECONh8irlv.jpg', // تصوير
    '/services/wUB0jWmatzzm.jpg', // مصور زفاف
    '/services/lBVQBQBgnk5I.jpg', // تصوير
  ],
  // زهور وتنسيقات
  'زهور وتنسيقات': [
    '/services/nKFNXOPWfOhw.jpg', // تنسيق زهور
    '/services/JjiCj7BtbG0b.jpg', // زهور زفاف
    '/services/41DhMPzgSLwM.jpg', // تنسيق
    '/services/lROb8eLdXyPQ.jpeg', // ورود
    '/services/If2tcHLKaZVw.jpeg', // زهور
    '/services/OtXrnsri7tQy.webp', // تنسيقات
    '/services/3nIHeeTmgmH0.jpg', // بوكيه
    '/services/EMmvU2s37CQ9.png', // بوكيه زفاف
  ],
  // ديكور وتجهيزات
  'ديكور وتجهيزات': [
    '/services/e7f23ypczupG.jpg', // ديكور زفاف
    '/services/FyMinFwATJ15.jpg', // ديكور حفلات
    '/services/zkTk8hzmKiRR.jpg', // ديكور
    '/services/y53eLs24Z9cT.jpg', // إضاءة ديكور
    '/services/MLOCHwNfykqY.png', // خيمة
    '/services/13Dg1hRl0Qcx.jpg', // إضاءة
  ],
  // إضاءة وصوتيات
  'إضاءة وصوتيات': [
    '/services/y53eLs24Z9cT.jpg', // إضاءة زفاف
    '/services/MLOCHwNfykqY.png', // إضاءة خيمة
    '/services/13Dg1hRl0Qcx.jpg', // إضاءة
    '/services/pswamyt4mXbj.jpg', // إضاءة حفل
    '/services/mBj22oiSc1Zu.jpg', // إضاءة
  ],
  // نقل وسيارات
  'نقل وسيارات': [
    '/services/X1FtlCKKjcuX.png', // ليموزين
    '/services/CX4v37ws4iEs.png', // ليموزين زفاف
    '/services/pAksfqhJVawd.jpeg', // سيارة زفاف
    '/services/REIHtXIVBc65.jpeg', // ليموزين فاخر
    '/services/J17mqJvXqP7j.jpg', // سيارة
    '/services/uVEy1LvPM5s7.jpg', // ليموزين
    '/services/qCWubrWDMAnu.jpg', // سيارة مزينة
  ],
  // معدات أفراح
  'معدات أفراح': [
    '/services/ssC7ixdRGps5.jpg', // كوشة
    '/services/onZAIvyzXjQf.jpg', // كوشة فاخرة
    '/services/Nk97xsmcuV62.jpg', // كوشة
    '/services/oDUvBdxPtRnJ.jpeg', // كوشة زهور
    '/services/aWz4AgjU5RGq.png', // كوشة
    '/services/WZvM2W7OwOPu.jpg', // كوشة ملكية
    '/services/xxv12ekrTbWC.jpg', // كوشة
  ],
  // أثاث وفرش
  'أثاث وفرش': [
    '/services/oDUvBdxPtRnJ.jpeg', // كوشة مع أثاث
    '/services/aWz4AgjU5RGq.png', // ديكور
    '/services/FyMinFwATJ15.jpg', // أثاث حفلات
    '/services/e7f23ypczupG.jpg', // ديكور
  ],
  // خدمات إضافية
  'خدمات إضافية': [
    '/services/FyMinFwATJ15.jpg', // تنظيم
    '/services/e7f23ypczupG.jpg', // ديكور
    '/services/2mTtfOrP6TkZ.jpg', // تصوير
    '/services/JK95pCeQ1vGR.webp', // ضيافة
  ],
};

async function updateImages() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'gateway01.eu-central-1.prod.aws.tidbcloud.com',
    port: parseInt(process.env.DB_PORT || '4000'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: true }
  });

  try {
    // جلب الخدمات مع تصنيفاتها
    const [services] = await connection.execute(`
      SELECT s.id, s.title, c.nameAr as category 
      FROM services s 
      JOIN categories c ON s.categoryId = c.id
    `);

    console.log(`Found ${services.length} services`);

    // تحديث صور كل خدمة
    for (const service of services) {
      const categoryImages = imagesByCategory[service.category] || imagesByCategory['خدمات إضافية'];
      
      // اختيار صورة عشوائية من التصنيف
      const randomIndex = Math.floor(Math.random() * categoryImages.length);
      const newImage = categoryImages[randomIndex];

      // حذف الصور القديمة
      await connection.execute('DELETE FROM serviceImages WHERE serviceId = ?', [service.id]);

      // إضافة الصورة الجديدة
      await connection.execute(
        'INSERT INTO serviceImages (serviceId, imageUrl, isPrimary, displayOrder) VALUES (?, ?, 1, 0)',
        [service.id, newImage]
      );

      console.log(`Updated service ${service.id}: ${service.title} -> ${newImage}`);
    }

    console.log('Done updating images!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

updateImages();
