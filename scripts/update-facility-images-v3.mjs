import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// الصور المتاحة وتعيينها للمنشآت
const imageAssignments = [
  // صالونات
  { image: '/home/ubuntu/upload/search_images/aYQgvvDcBB6z.jpg', facility: 'صالون بثينة' },
  { image: '/home/ubuntu/upload/search_images/qFBIhARZ6UPf.jpg', facility: 'صالون أوريانا' },
  { image: '/home/ubuntu/upload/search_images/FLywv0DNagN5.jpg', facility: 'صالون لو صالون' },
  { image: '/home/ubuntu/upload/search_images/aYQgvvDcBB6z.jpg', facility: 'صالون كلينيكا جويل' },
  { image: '/home/ubuntu/upload/search_images/qFBIhARZ6UPf.jpg', facility: 'صالون سوبر نوفا' },
  { image: '/home/ubuntu/upload/search_images/FLywv0DNagN5.jpg', facility: 'صالون ثريا' },
  { image: '/home/ubuntu/upload/search_images/aYQgvvDcBB6z.jpg', facility: 'صالون زيما' },
  { image: '/home/ubuntu/upload/search_images/qFBIhARZ6UPf.jpg', facility: 'صالون فيولا' },
  { image: '/home/ubuntu/upload/search_images/FLywv0DNagN5.jpg', facility: 'صالون كايا' },
  { image: '/home/ubuntu/upload/search_images/aYQgvvDcBB6z.jpg', facility: 'صالون مليسة' },
  
  // محلات ورد
  { image: '/home/ubuntu/upload/search_images/WenVXXK4SRTK.png', facility: 'فلاورد' },
  { image: '/home/ubuntu/upload/search_images/71sFhKmVa13D.jpg', facility: 'تولين فلاورز' },
  { image: '/home/ubuntu/upload/search_images/Ctgme2fOdwvg.jpg', facility: 'غراس للزهور' },
  { image: '/home/ubuntu/upload/search_images/WenVXXK4SRTK.png', facility: 'فلاوري' },
  { image: '/home/ubuntu/upload/search_images/71sFhKmVa13D.jpg', facility: 'تلال الورد' },
  { image: '/home/ubuntu/upload/search_images/Ctgme2fOdwvg.jpg', facility: 'ورد الجوري' },
  { image: '/home/ubuntu/upload/search_images/WenVXXK4SRTK.png', facility: 'بلوم روز' },
  { image: '/home/ubuntu/upload/search_images/71sFhKmVa13D.jpg', facility: 'زهرة الخليج' },
  { image: '/home/ubuntu/upload/search_images/Ctgme2fOdwvg.jpg', facility: 'أزهار الربيع' },
  { image: '/home/ubuntu/upload/search_images/WenVXXK4SRTK.png', facility: 'وردة المدينة' },
  
  // حلويات
  { image: '/home/ubuntu/upload/search_images/WSZ3bkoQd2bH.jpg', facility: 'حلويات سعد الدين' },
  
  // مطاعم
  { image: '/home/ubuntu/upload/search_images/aAfQs0WjUBG2.jpg', facility: 'مطعم البيك' },
  { image: '/home/ubuntu/upload/search_images/MTwSdngwJ4rU.jpg', facility: 'مطعم هرفي' },
  { image: '/home/ubuntu/upload/search_images/MJ0JWYrBjlS5.jpg', facility: 'مطعم كودو' },
  { image: '/home/ubuntu/upload/search_images/aAfQs0WjUBG2.jpg', facility: 'مطابخ الرومانسية' },
  { image: '/home/ubuntu/upload/search_images/MTwSdngwJ4rU.jpg', facility: 'بيت الشاورما' },
  
  // سبا
  { image: '/home/ubuntu/upload/search_images/aYQgvvDcBB6z.jpg', facility: 'سبا قصر الشرق' },
  { image: '/home/ubuntu/upload/search_images/qFBIhARZ6UPf.jpg', facility: 'سبا هيلتون جدة' },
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
  
  console.log('🖼️ بدء تحديث صور المنشآت الإضافية...');
  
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
      'SELECT id, name, logo FROM facilities WHERE name LIKE ?',
      [`%${facility}%`]
    );
    
    if (facilities.length === 0) {
      console.log(`❌ لم يتم العثور على: ${facility}`);
      notFound++;
      continue;
    }
    
    const fac = facilities[0];
    
    // تخطي إذا كانت الصورة موجودة بالفعل
    if (fac.logo && fac.logo.includes('s3')) {
      console.log(`⏭️ تم تخطي (صورة موجودة): ${fac.name}`);
      continue;
    }
    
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
