import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// قراءة البيانات المجمعة
const dataPath = path.join(__dirname, '..', 'search_facilities_data.json');
const rawData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

// خريطة الأسماء للربط مع قاعدة البيانات
const nameMapping = {
  'قاعة الريتز كارلتون الرياض': 'قاعة الريتز كارلتون',
  'قاعة الفيصلية الرياض': 'قاعة الفيصلية',
  'قاعة فورسيزونز الرياض': 'قاعة فورسيزونز',
  'قاعة هيلتون جدة': 'قاعة هيلتون جدة',
  'قاعة موفنبيك جدة': 'قاعة موفنبيك جدة',
  'قاعة الخزامى الرياض': 'قاعة الخزامى',
  'قاعة نارسيس الرياض': 'قاعة نارسيس',
  'قاعة كراون بلازا الرياض': 'قاعة كراون بلازا',
  'قاعة شيراتون الدمام': 'قاعة شيراتون الدمام',
  'قاعة ماريوت الرياض': 'قاعة ماريوت الرياض',
  'صالون بثينة جدة': 'صالون بثينة',
  'صالون أوريانا الرياض': 'صالون أوريانا',
  'صالون لو صالون الرياض': 'صالون لو صالون',
  'صالون كلينيكا جويل الرياض': 'صالون كلينيكا جويل',
  'صالون سوبر نوفا الرياض': 'صالون سوبر نوفا',
  'فلاورد السعودية': 'فلاورد',
  'تولين فلاورز الرياض': 'تولين فلاورز',
  'غراس للزهور الرياض': 'غراس للزهور',
  'فلاوري السعودية': 'فلاوري',
  'تلال الورد الرياض': 'تلال الورد',
  'سبا قصر الشرق الرياض': 'سبا قصر الشرق',
  'سبا الفيصلية الرياض': 'سبا الفيصلية',
  'سبا موفنبيك جدة': 'سبا موفنبيك جدة',
  'سبا هيلتون جدة': 'سبا هيلتون جدة',
  'سبا كراون بلازا الرياض': 'سبا كراون بلازا',
  'حلويات سعد الدين السعودية': 'حلويات سعد الدين',
  'حلويات الماسة الرياض': 'حلويات الماسة',
  'حلويات لاروز الرياض': 'حلويات لاروز',
  'حلويات فريدة الرياض': 'حلويات فريدة',
  'حلويات بيت الدونات السعودية': 'حلويات بيت الدونات',
  'استوديو الذكريات الرياض': 'استوديو الذكريات',
  'استوديو لحظات الفرح جدة': 'استوديو لحظات الفرح',
  'استوديو فوتو ماجيك الرياض': 'استوديو فوتو ماجيك',
  'استوديو كابتشر الرياض': 'استوديو كابتشر',
  'استوديو ذا شوت الرياض': 'استوديو ذا شوت',
  'مطابخ الضيافة الرياض': 'مطابخ الضيافة',
  'مطابخ السعادة جدة': 'مطابخ السعادة',
  'مطابخ الرومانسية السعودية': 'مطابخ الرومانسية',
  'مطعم بيت الشاورما السعودية': 'مطعم بيت الشاورما',
  'مطعم البيك السعودية': 'مطعم البيك',
  'مطعم هرفي السعودية': 'مطعم هرفي',
  'مطعم كودو السعودية': 'مطعم كودو',
  'كوش الأحلام الرياض': 'كوش الأحلام',
  'كوش الماسة جدة': 'كوش الماسة',
  'ضيافة القهوة العربية الرياض': 'ضيافة القهوة العربية',
  'ضيافة الكرم السعودية': 'ضيافة الكرم',
  'فرش الأفراح الرياض': 'فرش الأفراح',
  'تأجير كراسي وطاولات الرياض': 'تأجير كراسي وطاولات',
  'خدمات الليموزين الرياض': 'خدمات الليموزين',
  'تنسيق حفلات الرياض': 'تنسيق حفلات'
};

async function updateFacilities() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('🔄 بدء تحديث بيانات المنشآت...');
  
  let updated = 0;
  let notFound = 0;
  
  for (const result of rawData.results) {
    if (result.error) continue;
    
    const data = result.output;
    const searchName = result.input;
    const dbName = nameMapping[searchName] || data.facility_name;
    
    // البحث عن المنشأة في قاعدة البيانات
    const [facilities] = await conn.execute(
      'SELECT id, name FROM facilities WHERE name LIKE ?',
      [`%${dbName}%`]
    );
    
    if (facilities.length === 0) {
      // محاولة البحث بالاسم الأصلي
      const [facilities2] = await conn.execute(
        'SELECT id, name FROM facilities WHERE name LIKE ?',
        [`%${data.facility_name.split(' ').slice(0, 2).join(' ')}%`]
      );
      
      if (facilities2.length === 0) {
        console.log(`❌ لم يتم العثور على: ${dbName}`);
        notFound++;
        continue;
      }
      
      facilities.push(...facilities2);
    }
    
    const facility = facilities[0];
    
    // تحديث البيانات
    const phone = data.phone !== 'غير متوفر' ? data.phone : null;
    const website = data.website !== 'غير متوفر' ? data.website : null;
    const instagram = data.instagram !== 'غير متوفر' ? data.instagram : null;
    const description = data.description !== 'غير متوفر' ? data.description : null;
    const city = data.city !== 'غير متوفر' ? data.city : null;
    const district = data.district !== 'غير متوفر' ? data.district : null;
    
    // بناء الاستعلام
    const updates = [];
    const values = [];
    
    if (phone) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (website) {
      updates.push('website = ?');
      values.push(website);
    }
    if (instagram) {
      updates.push('instagram = ?');
      values.push(instagram);
    }
    if (description) {
      updates.push('description = ?');
      values.push(description);
    }
    if (city) {
      updates.push('city = ?');
      values.push(city);
    }
    if (district) {
      updates.push('address = ?');
      values.push(district);
    }
    
    if (updates.length > 0) {
      values.push(facility.id);
      await conn.execute(
        `UPDATE facilities SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
      console.log(`✅ تم تحديث: ${facility.name}`);
      updated++;
    }
  }
  
  console.log(`\n📊 ملخص التحديث:`);
  console.log(`   ✅ تم تحديث: ${updated} منشأة`);
  console.log(`   ❌ لم يتم العثور على: ${notFound} منشأة`);
  
  await conn.end();
}

updateFacilities().catch(console.error);
