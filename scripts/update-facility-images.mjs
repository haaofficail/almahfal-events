import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// قراءة بيانات الصور
const imagesData = JSON.parse(fs.readFileSync('/home/ubuntu/search_facility_images.json', 'utf-8'));

// خريطة الأسماء للربط
const nameMapping = {
  'قاعة الريتز كارلتون الرياض زفاف': 'قاعة الريتز كارلتون',
  'قاعة الفيصلية الرياض حفلات': 'قاعة الفيصلية',
  'قاعة فورسيزونز الرياض': 'قاعة فورسيزونز',
  'صالون بثينة جدة': 'صالون بثينة',
  'صالون أوريانا الرياض': 'صالون أوريانا',
  'فلاورد ورد': 'فلاورد',
  'حلويات سعد الدين': 'حلويات سعد الدين',
  'مطعم البيك السعودية': 'مطعم البيك',
  'مطعم هرفي السعودية': 'مطعم هرفي',
  'مطعم كودو السعودية': 'مطعم كودو',
  'مطابخ الرومانسية السعودية': 'مطابخ الرومانسية',
  'بيت الشاورما السعودية': 'بيت الشاورما',
  'قاعة هيلتون جدة زفاف': 'قاعة هيلتون جدة',
  'قاعة موفنبيك جدة': 'قاعة موفنبيك جدة',
  'قاعة الخزامى الرياض': 'قاعة الخزامى',
  'قاعة نارسيس الرياض': 'قاعة نارسيس',
  'قاعة كراون بلازا الرياض': 'قاعة كراون بلازا',
  'قاعة شيراتون الدمام': 'قاعة شيراتون الدمام',
  'قاعة ماريوت الرياض': 'قاعة ماريوت الرياض',
  'استوديو تصوير زفاف السعودية': 'استوديو الذكريات'
};

// رفع الصور إلى S3
async function uploadToS3(filePath) {
  const { storagePut } = await import('../server/storage.js');
  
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
  
  for (const result of imagesData.results) {
    if (result.error || !result.output.image_path) continue;
    
    const searchName = result.input;
    const dbName = nameMapping[searchName];
    
    if (!dbName) {
      console.log(`⚠️ لا يوجد تعيين للاسم: ${searchName}`);
      continue;
    }
    
    // البحث عن المنشأة
    const [facilities] = await conn.execute(
      'SELECT id, name FROM facilities WHERE name LIKE ?',
      [`%${dbName}%`]
    );
    
    if (facilities.length === 0) {
      console.log(`❌ لم يتم العثور على: ${dbName}`);
      notFound++;
      continue;
    }
    
    const facility = facilities[0];
    const imagePath = result.output.image_path;
    
    // التحقق من وجود الملف
    if (!fs.existsSync(imagePath)) {
      console.log(`⚠️ الملف غير موجود: ${imagePath}`);
      continue;
    }
    
    try {
      // رفع الصورة إلى S3
      const imageUrl = await uploadToS3(imagePath);
      
      // تحديث قاعدة البيانات
      await conn.execute(
        'UPDATE facilities SET logo = ?, coverImage = ? WHERE id = ?',
        [imageUrl, imageUrl, facility.id]
      );
      
      console.log(`✅ تم تحديث صورة: ${facility.name}`);
      updated++;
    } catch (err) {
      console.log(`❌ خطأ في رفع صورة ${facility.name}: ${err.message}`);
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
