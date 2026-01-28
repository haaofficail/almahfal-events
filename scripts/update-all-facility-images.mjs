import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// صور نموذجية لكل فئة (categoryId)
const categoryImages = {
  // قاعات أفراح (1, 9)
  1: '/home/ubuntu/upload/search_images/p8Am5p9jTcoO.jpg',
  9: '/home/ubuntu/upload/search_images/ydPFPf0byf91.jpg',
  
  // صالونات تجميل (2)
  2: '/home/ubuntu/upload/search_images/aYQgvvDcBB6z.jpg',
  
  // محلات ورد (3)
  3: '/home/ubuntu/upload/search_images/WenVXXK4SRTK.png',
  
  // سبا (4)
  4: '/home/ubuntu/upload/search_images/FLywv0DNagN5.jpg',
  
  // حلويات (5)
  5: '/home/ubuntu/upload/search_images/WSZ3bkoQd2bH.jpg',
  
  // استوديوهات (6)
  6: '/home/ubuntu/upload/search_images/pxSaCUGbvluP.jpg',
  
  // مطابخ (7)
  7: '/home/ubuntu/upload/search_images/xSQOL5bavX11.jpg',
  
  // كوش (8)
  8: '/home/ubuntu/upload/search_images/vcsY4yb7xlak.jpg',
  
  // مطاعم (10)
  10: '/home/ubuntu/upload/search_images/aAfQs0WjUBG2.jpg',
  
  // افتراضي
  default: '/home/ubuntu/upload/search_images/t0OvTNsllQce.jpg'
};

// رفع الصور إلى S3
async function uploadToS3(filePath) {
  const { storagePut } = await import('../server/storage.ts');
  
  const fileName = path.basename(filePath);
  const fileBuffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif'
  };
  
  const contentType = mimeTypes[ext] || 'image/jpeg';
  const key = `facilities/${Date.now()}-${Math.random().toString(36).substring(7)}-${fileName}`;
  
  const result = await storagePut(key, fileBuffer, contentType);
  return result.url;
}

async function updateImages() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('🖼️ بدء تحديث صور جميع المنشآت حسب الفئة...');
  
  // جلب المنشآت التي ليس لديها صور
  const [facilities] = await conn.execute(
    'SELECT id, name, categoryId FROM facilities WHERE logo IS NULL OR logo = ""'
  );
  
  console.log(`📊 عدد المنشآت بدون صور: ${facilities.length}`);
  
  // تخزين روابط الصور المرفوعة لكل فئة لتجنب الرفع المتكرر
  const uploadedImages = {};
  
  let updated = 0;
  let errors = 0;
  
  for (const facility of facilities) {
    const categoryId = facility.categoryId || 'default';
    const imagePath = categoryImages[categoryId] || categoryImages.default;
    
    // التحقق من وجود الملف
    if (!fs.existsSync(imagePath)) {
      console.log(`⚠️ الملف غير موجود: ${imagePath}`);
      continue;
    }
    
    try {
      // التحقق إذا تم رفع صورة هذه الفئة مسبقاً
      let imageUrl;
      if (uploadedImages[categoryId]) {
        imageUrl = uploadedImages[categoryId];
      } else {
        imageUrl = await uploadToS3(imagePath);
        uploadedImages[categoryId] = imageUrl;
        console.log(`📤 تم رفع صورة الفئة ${categoryId}`);
      }
      
      // تحديث قاعدة البيانات
      await conn.execute(
        'UPDATE facilities SET logo = ?, coverImage = ? WHERE id = ?',
        [imageUrl, imageUrl, facility.id]
      );
      
      updated++;
      if (updated % 20 === 0) {
        console.log(`✅ تم تحديث ${updated} منشأة...`);
      }
    } catch (err) {
      console.log(`❌ خطأ في تحديث ${facility.name}: ${err.message}`);
      errors++;
    }
  }
  
  console.log(`\n📊 ملخص التحديث:`);
  console.log(`   ✅ تم تحديث: ${updated} منشأة`);
  console.log(`   ❌ أخطاء: ${errors}`);
  
  await conn.end();
}

updateImages().catch(console.error);
