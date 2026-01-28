import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// الصور المتاحة وتعيينها للمنشآت
const imageAssignments = [
  { image: '/home/ubuntu/upload/search_images/xbi2jLQyVVkT.jpg', facility: 'قاعة الريتز كارلتون' },
  { image: '/home/ubuntu/upload/search_images/QPMAH9W29a0c.jpg', facility: 'قاعة الفيصلية' },
  { image: '/home/ubuntu/upload/search_images/yFycgKZhPvht.jpg', facility: 'قاعة فورسيزونز' },
  { image: '/home/ubuntu/upload/search_images/p8Am5p9jTcoO.jpg', facility: 'قاعة هيلتون جدة' },
  { image: '/home/ubuntu/upload/search_images/pQVtNvleu9QD.jpg', facility: 'قاعة موفنبيك جدة' },
  { image: '/home/ubuntu/upload/search_images/7wlBaqIQBEVs.jpg', facility: 'قاعة الخزامى' },
  { image: '/home/ubuntu/upload/search_images/ydPFPf0byf91.jpg', facility: 'قاعة نارسيس' },
  { image: '/home/ubuntu/upload/search_images/t0OvTNsllQce.jpg', facility: 'قاعة كراون بلازا' },
  { image: '/home/ubuntu/upload/search_images/3nTzmFvrvtbo.jpg', facility: 'قاعة شيراتون الدمام' },
  { image: '/home/ubuntu/upload/search_images/awR4nm6AFxj0.jpg', facility: 'قاعة ماريوت الرياض' },
  { image: '/home/ubuntu/upload/search_images/pxSaCUGbvluP.jpg', facility: 'قاعة الماسة' },
  { image: '/home/ubuntu/upload/search_images/fOG1lSEwnjmn.jpg', facility: 'قصر الأفراح الملكي' },
  { image: '/home/ubuntu/upload/search_images/O5Jk8a5520un.jpg', facility: 'استوديو الذكريات' },
  { image: '/home/ubuntu/upload/search_images/LFulCX7lUB3G.jpg', facility: 'مطابخ الضيافة' },
  { image: '/home/ubuntu/upload/search_images/mEwWoOQmFNGg.jpg', facility: 'كوش الأحلام' },
];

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
  const key = `facilities/${Date.now()}-${fileName}`;
  
  const result = await storagePut(key, fileBuffer, contentType);
  return result.url;
}

async function updateImages() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('🖼️ بدء تحديث صور المنشآت...');
  
  let updated = 0;
  let notFound = 0;
  let uploadErrors = 0;
  
  for (const assignment of imageAssignments) {
    const { image, facility } = assignment;
    
    // التحقق من وجود الملف
    if (!fs.existsSync(image)) {
      console.log(`⚠️ الملف غير موجود: ${image}`);
      continue;
    }
    
    // البحث عن المنشأة
    const [facilities] = await conn.execute(
      'SELECT id, name FROM facilities WHERE name LIKE ?',
      [`%${facility}%`]
    );
    
    if (facilities.length === 0) {
      console.log(`❌ لم يتم العثور على: ${facility}`);
      notFound++;
      continue;
    }
    
    const fac = facilities[0];
    
    try {
      // رفع الصورة إلى S3
      const imageUrl = await uploadToS3(image);
      
      // تحديث قاعدة البيانات
      await conn.execute(
        'UPDATE facilities SET logo = ?, coverImage = ? WHERE id = ?',
        [imageUrl, imageUrl, fac.id]
      );
      
      console.log(`✅ تم تحديث صورة: ${fac.name}`);
      updated++;
    } catch (err) {
      console.log(`❌ خطأ في رفع صورة ${fac.name}: ${err.message}`);
      uploadErrors++;
    }
  }
  
  console.log(`\n📊 ملخص التحديث:`);
  console.log(`   ✅ تم تحديث: ${updated} صورة`);
  console.log(`   ❌ لم يتم العثور على: ${notFound} منشأة`);
  console.log(`   ⚠️ أخطاء رفع: ${uploadErrors}`);
  
  await conn.end();
}

updateImages().catch(console.error);
