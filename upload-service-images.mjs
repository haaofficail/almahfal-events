import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';

const DATABASE_URL = process.env.DATABASE_URL;
const FORGE_API_URL = process.env.BUILT_IN_FORGE_API_URL;
const FORGE_API_KEY = process.env.BUILT_IN_FORGE_API_KEY;

if (!DATABASE_URL || !FORGE_API_URL || !FORGE_API_KEY) {
  console.error('Missing environment variables');
  process.exit(1);
}

// دالة رفع الصورة إلى S3
async function uploadToS3(relKey, imageBuffer, contentType) {
  const baseUrl = FORGE_API_URL.replace(/\/+$/, '');
  const normalizedKey = relKey.replace(/^\/+/, '');
  
  const uploadUrl = new URL('v1/storage/upload', baseUrl + '/');
  uploadUrl.searchParams.set('path', normalizedKey);
  
  const blob = new Blob([imageBuffer], { type: contentType });
  const formData = new FormData();
  formData.append('file', blob, normalizedKey.split('/').pop() || 'file');
  
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${FORGE_API_KEY}`
    },
    body: formData
  });
  
  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
  }
  
  const result = await response.json();
  return { key: normalizedKey, url: result.url };
}

const connection = await mysql.createConnection(DATABASE_URL);

console.log('📸 رفع صور الخدمات إلى S3...\n');

// خريطة ربط الخدمات بالصور
const serviceImages = {
  // قاعات الأفراح (1, 3, 16)
  1: ['i67WaHfDiXnd.jpg', 'QjeI7T9hv4WQ.jpg'], // قاعة الفخامة الملكية
  3: ['PHgS2Y5ldmRS.jpg', 'vAEYJngFOLhg.jpg'], // قاعة النخبة
  16: ['mDaqdYhCil3E.jpg', 'OFXOorWfia69.jpg'], // قاعة الياقوت
  
  // كوش وديكورات (2, 12)
  2: ['7hAnt6lKV6Em.jpg', 'reBaVKfo1mYG.jpg'], // كوشة الأحلام
  12: ['kqEjKrJuaRFR.jpg', 'wOYw6HNCqrNY.jpg'], // ديكورات زفاف
  
  // خيام فاخرة (4, 5, 6, 17)
  4: ['i4pw4QzZpcnP.jpg', 'NE4E1Do6cvlp.png'], // خيمة عائلية
  5: ['XB4SmzdFaw45.png', 'MdC9mCdXc7jA.jpg'], // طقم تخييم
  6: ['fxK2iN5n0dVT.jpg', 'ByhhRZrIsJnE.jpg'], // خيمة VIP
  17: ['77nh4uv2myuE.jpg', 'mvn1QJD2RmBM.jpg'], // معدات تخييم صحراوية
  
  // كراسي وطاولات (7, 8, 19)
  7: ['gJF4mmtSOyMG.jpg', 'FVXEEroZwmI3.webp'], // كراسي نابليون
  8: ['qbMNHvO6fP1n.jpg', 'gEV02kqmN45R.jpg'], // طاولات بوفيه
  19: ['gEV02kqmN45R.jpg'], // أثاث حدائق
  
  // سجاد (9)
  9: ['p9qOK59UWevC.jpg'], // سجاد فارسي
  
  // إضاءة وصوت (10, 11, 18)
  10: ['vF6rHqOjSLDK.jpg', 'HpSKPi3RkaQs.jpg'], // نظام LED
  11: ['Fs4N1D1FobXQ.jpg', 'XCLALx9H7wX8.jpeg'], // نظام صوت
  18: ['sw8OBFSdzIEA.jpg'], // إضاءة وصوتيات
  
  // خدمات إضافية (13, 14, 15, 20)
  13: ['IebaClSsHBai.jpeg'], // خدمة تصوير
  14: ['vAEYJngFOLhg.jpg'], // خدمة تنظيم
  15: ['qbMNHvO6fP1n.jpg'], // خدمة ضيافة
  20: ['XCLALx9H7wX8.jpeg'], // فرقة موسيقية
};

const imagesDir = '/home/ubuntu/almahfal-events/service-images';

try {
  // حذف الصور القديمة
  await connection.execute('DELETE FROM serviceImages');
  console.log('✓ تم حذف الصور القديمة\n');
  
  let totalUploaded = 0;
  
  for (const [serviceId, imageFiles] of Object.entries(serviceImages)) {
    console.log(`\n📤 رفع صور الخدمة #${serviceId}:`);
    
    for (let i = 0; i < imageFiles.length; i++) {
      const imageFile = imageFiles[i];
      const imagePath = path.join(imagesDir, imageFile);
      
      try {
        // قراءة الصورة
        const imageBuffer = await fs.readFile(imagePath);
        
        // تحديد نوع الملف
        const ext = path.extname(imageFile).toLowerCase();
        const mimeTypes = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.webp': 'image/webp'
        };
        const contentType = mimeTypes[ext] || 'image/jpeg';
        
        // رفع إلى S3
        const s3Key = `services/${serviceId}/${Date.now()}-${i}${ext}`;
        const { url } = await uploadToS3(s3Key, imageBuffer, contentType);
        
        // إضافة إلى قاعدة البيانات
        await connection.execute(
          'INSERT INTO serviceImages (serviceId, imageUrl, isPrimary, displayOrder) VALUES (?, ?, ?, ?)',
          [parseInt(serviceId), url, i === 0 ? 1 : 0, i]
        );
        
        console.log(`  ✓ ${imageFile}`);
        totalUploaded++;
        
      } catch (err) {
        console.log(`  ⚠ تخطي ${imageFile}: ${err.message}`);
      }
    }
  }
  
  console.log(`\n✅ تم رفع ${totalUploaded} صورة بنجاح!`);
  
  // عرض إحصائيات
  const [stats] = await connection.execute(`
    SELECT 
      s.id,
      s.title,
      COUNT(si.id) as imageCount
    FROM services s
    LEFT JOIN serviceImages si ON s.id = si.serviceId
    GROUP BY s.id, s.title
    ORDER BY s.id
    LIMIT 20
  `);
  
  console.log('\n📊 إحصائيات الصور:');
  console.log('─'.repeat(70));
  for (const row of stats) {
    console.log(`${row.id}. ${row.title}: ${row.imageCount} صورة`);
  }
  
} catch (error) {
  console.error('❌ خطأ:', error);
  process.exit(1);
} finally {
  await connection.end();
  console.log('\n✓ تم إغلاق الاتصال بقاعدة البيانات');
}
