import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// الصور المتاحة وتعيينها للمنشآت
const imageAssignments = [
  // مطابخ ولائم
  { image: '/home/ubuntu/upload/search_images/xSQOL5bavX11.jpg', facility: 'مطابخ الضيافة' },
  { image: '/home/ubuntu/upload/search_images/FM1MaAIBFgfE.jpg', facility: 'مطابخ الرومانسية' },
  { image: '/home/ubuntu/upload/search_images/xkmMRvM9f932.jpeg', facility: 'بيت الشاورما' },
  
  // كوش
  { image: '/home/ubuntu/upload/search_images/vcsY4yb7xlak.jpg', facility: 'كوش الأحلام' },
  { image: '/home/ubuntu/upload/search_images/4AfxpH42FcX9.jpg', facility: 'ديكور الأفراح' },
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
  const key = `facilities/${Date.now()}-${Math.random().toString(36).substring(7)}-${fileName}`;
  
  const result = await storagePut(key, fileBuffer, contentType);
  return result.url;
}

async function updateImages() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('🖼️ بدء تحديث صور المنشآت المتبقية...');
  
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
