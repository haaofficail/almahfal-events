/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Seed Script - البيانات التجريبية الكاملة
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * يضيف بيانات حقيقية إلى قاعدة البيانات:
 * - 5 موردين (providers)
 * - 15 منشأة (facilities)
 * - 22 خدمة (services)
 * 
 * الاستخدام:
 * pnpm exec tsx scripts/seed-complete.mjs
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { users, facilities, services, categories } from '../drizzle/schema.ts';
import bcrypt from 'bcrypt';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection, { mode: 'default' });
let hasSeedError = false;

console.log('🌱 بدء إضافة البيانات التجريبية...\n');

try {
  // 1. إضافة موردين (providers)
  console.log('📦 إضافة الموردين...');
  const providersData = [
    {
      name: 'أحمد العتيبي',
      email: 'ahmed@mahfal.test',
      phone: '0501234567',
      password: await bcrypt.hash('123456', 10),
      role: 'provider',
      isActive: true,
      isVerified: true,
      loginMethod: 'phone',
    },
    {
      name: 'سارة المطيري',
      email: 'sara@mahfal.test',
      phone: '0502345678',
      password: await bcrypt.hash('123456', 10),
      role: 'provider',
      isActive: true,
      isVerified: true,
      loginMethod: 'phone',
    },
    {
      name: 'محمد الشمري',
      email: 'mohammed@mahfal.test',
      phone: '0503456789',
      password: await bcrypt.hash('123456', 10),
      role: 'provider',
      isActive: true,
      isVerified: true,
      loginMethod: 'phone',
    },
    {
      name: 'فاطمة القحطاني',
      email: 'fatima@mahfal.test',
      phone: '0504567890',
      password: await bcrypt.hash('123456', 10),
      role: 'provider',
      isActive: true,
      isVerified: true,
      loginMethod: 'phone',
    },
    {
      name: 'خالد الدوسري',
      email: 'khaled@mahfal.test',
      phone: '0505678901',
      password: await bcrypt.hash('123456', 10),
      role: 'provider',
      isActive: true,
      isVerified: true,
      loginMethod: 'phone',
    },
  ];

  const insertedProviders = [];
  for (const provider of providersData) {
    const [result] = await db.insert(users).values(provider);
    insertedProviders.push({ id: result.insertId, ...provider });
    console.log(`  ✅ ${provider.name}`);
  }

  // 2. إضافة منشآت (facilities)
  console.log('\n🏢 إضافة المنشآت...');
  const facilitiesData = [
    {
      ownerId: insertedProviders[0].id,
      name: 'قاعة الماسة للأفراح',
      slug: 'almasah-hall',
      description: 'قاعة فاخرة لحفلات الزفاف والمناسبات الكبرى، تتسع لـ 500 ضيف',
      shortDescription: 'قاعة فاخرة لحفلات الزفاف - سعة 500 ضيف',
      phone: '0501234567',
      whatsapp: '0501234567',
      email: 'info@almasah.sa',
      address: 'طريق الملك فهد، حي العليا',
      city: 'الرياض',
      region: 'الرياض',
      latitude: '24.7136',
      longitude: '46.6753',
      categoryId: 1,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[1].id,
      name: 'استوديو النور للتصوير',
      slug: 'alnoor-studio',
      description: 'استوديو تصوير احترافي متخصص في تصوير حفلات الزفاف والمناسبات',
      shortDescription: 'تصوير احترافي للمناسبات',
      phone: '0502345678',
      whatsapp: '0502345678',
      email: 'info@alnoor.sa',
      address: 'شارع التحلية، حي السليمانية',
      city: 'الرياض',
      region: 'الرياض',
      latitude: '24.7243',
      longitude: '46.6789',
      categoryId: 2,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[2].id,
      name: 'مطعم الذواقة للضيافة',
      slug: 'aldhawaqah-catering',
      description: 'خدمات ضيافة وتموين شاملة للمناسبات والحفلات',
      shortDescription: 'ضيافة فاخرة للمناسبات',
      phone: '0503456789',
      whatsapp: '0503456789',
      email: 'info@aldhawaqah.sa',
      address: 'طريق الخرج، حي النخيل',
      city: 'الرياض',
      region: 'الرياض',
      latitude: '24.6478',
      longitude: '46.7152',
      categoryId: 3,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[3].id,
      name: 'ورود الجنة للديكور',
      slug: 'worood-aljannah',
      description: 'تنسيق زهور وديكورات فاخرة للمناسبات',
      shortDescription: 'ديكورات وزهور فاخرة',
      phone: '0504567890',
      whatsapp: '0504567890',
      email: 'info@woroodaljannah.sa',
      address: 'شارع العروبة، حي الملز',
      city: 'الرياض',
      region: 'الرياض',
      latitude: '24.6889',
      longitude: '46.7219',
      categoryId: 4,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[4].id,
      name: 'فرقة النغم الأصيل',
      slug: 'alnagham-alaseel',
      description: 'فرقة موسيقية احترافية للمناسبات والحفلات',
      shortDescription: 'موسيقى حية للمناسبات',
      phone: '0505678901',
      whatsapp: '0505678901',
      email: 'info@alnagham.sa',
      address: 'طريق الملك عبدالله، حي الياسمين',
      city: 'الرياض',
      region: 'الرياض',
      latitude: '24.7742',
      longitude: '46.6398',
      categoryId: 5,
      isVerified: true,
      isActive: true,
    },
    // المزيد من المنشآت...
    {
      ownerId: insertedProviders[0].id,
      name: 'قاعة الفخامة',
      slug: 'alfakhamah-hall',
      description: 'قاعة أفراح فاخرة بتصميم عصري',
      shortDescription: 'قاعة أفراح عصرية',
      phone: '0501111111',
      whatsapp: '0501111111',
      email: 'info@alfakhamah.sa',
      address: 'طريق الملك فهد',
      city: 'جدة',
      region: 'مكة المكرمة',
      latitude: '21.5433',
      longitude: '39.1728',
      categoryId: 1,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[1].id,
      name: 'استوديو اللحظات',
      slug: 'moments-studio',
      description: 'تصوير احترافي للحظات الخاصة',
      shortDescription: 'تصوير احترافي',
      phone: '0502222222',
      whatsapp: '0502222222',
      email: 'info@moments.sa',
      address: 'شارع الأمير سلطان',
      city: 'جدة',
      region: 'مكة المكرمة',
      latitude: '21.5169',
      longitude: '39.2192',
      categoryId: 2,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[2].id,
      name: 'مطعم النخبة',
      slug: 'alnukhbah-catering',
      description: 'خدمات ضيافة راقية',
      shortDescription: 'ضيافة راقية',
      phone: '0503333333',
      whatsapp: '0503333333',
      email: 'info@alnukhbah.sa',
      address: 'طريق المدينة',
      city: 'جدة',
      region: 'مكة المكرمة',
      latitude: '21.5890',
      longitude: '39.1569',
      categoryId: 3,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[3].id,
      name: 'زهور الربيع',
      slug: 'spring-flowers',
      description: 'تنسيق زهور طبيعية',
      shortDescription: 'زهور طبيعية',
      phone: '0504444444',
      whatsapp: '0504444444',
      email: 'info@springflowers.sa',
      address: 'حي الروضة',
      city: 'جدة',
      region: 'مكة المكرمة',
      latitude: '21.5433',
      longitude: '39.2192',
      categoryId: 4,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[4].id,
      name: 'فرقة الأنغام',
      slug: 'alanghaam-band',
      description: 'موسيقى حية للمناسبات',
      shortDescription: 'موسيقى حية',
      phone: '0505555555',
      whatsapp: '0505555555',
      email: 'info@alanghaam.sa',
      address: 'حي الزهراء',
      city: 'جدة',
      region: 'مكة المكرمة',
      latitude: '21.5890',
      longitude: '39.1728',
      categoryId: 5,
      isVerified: true,
      isActive: true,
    },
    // المزيد من المنشآت في مدن أخرى
    {
      ownerId: insertedProviders[0].id,
      name: 'قصر الأحلام',
      slug: 'dreams-palace',
      description: 'قصر أفراح فخم',
      shortDescription: 'قصر أفراح',
      phone: '0506666666',
      whatsapp: '0506666666',
      email: 'info@dreamspalace.sa',
      address: 'طريق الملك فهد',
      city: 'الدمام',
      region: 'الشرقية',
      latitude: '26.4207',
      longitude: '50.0888',
      categoryId: 1,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[1].id,
      name: 'عدسة الإبداع',
      slug: 'creativity-lens',
      description: 'تصوير فوتوغرافي وفيديو',
      shortDescription: 'تصوير فوتوغرافي',
      phone: '0507777777',
      whatsapp: '0507777777',
      email: 'info@creativitylens.sa',
      address: 'شارع الخليج',
      city: 'الدمام',
      region: 'الشرقية',
      latitude: '26.4367',
      longitude: '50.1039',
      categoryId: 2,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[2].id,
      name: 'بوفيه السلطان',
      slug: 'sultan-buffet',
      description: 'بوفيه مفتوح للمناسبات',
      shortDescription: 'بوفيه مفتوح',
      phone: '0508888888',
      whatsapp: '0508888888',
      email: 'info@sultanbuffet.sa',
      address: 'حي الفيصلية',
      city: 'الدمام',
      region: 'الشرقية',
      latitude: '26.4524',
      longitude: '50.0980',
      categoryId: 3,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[3].id,
      name: 'حديقة الورود',
      slug: 'roses-garden',
      description: 'ديكورات طبيعية',
      shortDescription: 'ديكورات طبيعية',
      phone: '0509999999',
      whatsapp: '0509999999',
      email: 'info@rosesgarden.sa',
      address: 'حي الشاطئ',
      city: 'الدمام',
      region: 'الشرقية',
      latitude: '26.4367',
      longitude: '50.1190',
      categoryId: 4,
      isVerified: true,
      isActive: true,
    },
    {
      ownerId: insertedProviders[4].id,
      name: 'فرقة السعادة',
      slug: 'happiness-band',
      description: 'ترفيه وموسيقى',
      shortDescription: 'ترفيه وموسيقى',
      phone: '0500000000',
      whatsapp: '0500000000',
      email: 'info@happinessband.sa',
      address: 'حي الفردوس',
      city: 'الدمام',
      region: 'الشرقية',
      latitude: '26.4524',
      longitude: '50.1190',
      categoryId: 5,
      isVerified: true,
      isActive: true,
    },
  ];

  const insertedFacilities = [];
  for (const facility of facilitiesData) {
    const [result] = await db.insert(facilities).values(facility);
    insertedFacilities.push({ id: result.insertId, ...facility });
    console.log(`  ✅ ${facility.name}`);
  }

  const facilityById = new Map(insertedFacilities.map((facility) => [facility.id, facility]));
  const providerById = new Map(insertedProviders.map((provider) => [provider.id, provider]));

  // 3. إضافة خدمات (services)
  console.log('\n🎯 إضافة الخدمات...');
  const servicesData = [
    {
      facilityId: insertedFacilities[0].id,
      categoryId: 1,
      title: 'حجز قاعة الماسة - باقة VIP',
      description: 'باقة VIP شاملة مع ديكور فاخر وإضاءة احترافية',
      price: 15000,
      duration: 480,
      capacity: 500,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[1].id,
      categoryId: 2,
      title: 'تصوير حفل زفاف كامل',
      description: 'تصوير فوتوغرافي وفيديو احترافي للحفل',
      price: 5000,
      duration: 480,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[2].id,
      categoryId: 3,
      title: 'بوفيه مفتوح - 200 شخص',
      description: 'بوفيه مفتوح متنوع لـ 200 شخص',
      price: 8000,
      duration: 240,
      capacity: 200,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[3].id,
      categoryId: 4,
      title: 'ديكور وزهور كامل للقاعة',
      description: 'تنسيق زهور وديكور شامل للقاعة',
      price: 3000,
      duration: 180,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[4].id,
      categoryId: 5,
      title: 'فرقة موسيقية - 4 ساعات',
      description: 'فرقة موسيقية احترافية لمدة 4 ساعات',
      price: 4000,
      duration: 240,
      isActive: true,
    },
    // المزيد من الخدمات للمنشآت الأخرى
    {
      facilityId: insertedFacilities[5].id,
      categoryId: 1,
      title: 'حجز قاعة الفخامة - باقة ذهبية',
      description: 'باقة ذهبية مع خدمات متكاملة',
      price: 12000,
      duration: 360,
      capacity: 400,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[6].id,
      categoryId: 2,
      title: 'جلسة تصوير ما قبل الزفاف',
      description: 'جلسة تصوير احترافية للعروسين',
      price: 2000,
      duration: 120,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[7].id,
      categoryId: 3,
      title: 'ضيافة VIP - 100 شخص',
      description: 'ضيافة فاخرة لـ 100 شخص',
      price: 5000,
      duration: 180,
      capacity: 100,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[8].id,
      categoryId: 4,
      title: 'باقة زهور للعروس',
      description: 'باقة زهور طبيعية فاخرة',
      price: 500,
      duration: 60,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[9].id,
      categoryId: 5,
      title: 'DJ محترف - 3 ساعات',
      description: 'DJ محترف مع معدات صوتية',
      price: 3000,
      duration: 180,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[10].id,
      categoryId: 1,
      title: 'حجز قصر الأحلام - باقة ملكية',
      description: 'باقة ملكية فاخرة',
      price: 20000,
      duration: 480,
      capacity: 600,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[11].id,
      categoryId: 2,
      title: 'تصوير سينمائي للحفل',
      description: 'فيديو سينمائي احترافي',
      price: 7000,
      duration: 480,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[12].id,
      categoryId: 3,
      title: 'عشاء فاخر - 150 شخص',
      description: 'عشاء فاخر مع خدمة راقية',
      price: 10000,
      duration: 240,
      capacity: 150,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[13].id,
      categoryId: 4,
      title: 'ديكور مدخل القاعة',
      description: 'تنسيق مدخل القاعة بالزهور',
      price: 1500,
      duration: 120,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[14].id,
      categoryId: 5,
      title: 'فرقة إنشاد - 2 ساعة',
      description: 'فرقة إنشاد احترافية',
      price: 2500,
      duration: 120,
      isActive: true,
    },
    // خدمات إضافية
    {
      facilityId: insertedFacilities[0].id,
      categoryId: 1,
      title: 'حجز قاعة الماسة - باقة فضية',
      description: 'باقة فضية بخدمات أساسية',
      price: 10000,
      duration: 360,
      capacity: 300,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[1].id,
      categoryId: 2,
      title: 'ألبوم صور رقمي',
      description: 'ألبوم صور رقمي احترافي',
      price: 1500,
      duration: 60,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[2].id,
      categoryId: 3,
      title: 'كوفي بريك - 50 شخص',
      description: 'استراحة قهوة مع حلويات',
      price: 2000,
      duration: 60,
      capacity: 50,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[3].id,
      categoryId: 4,
      title: 'تنسيق طاولات الضيوف',
      description: 'تنسيق زهور لطاولات الضيوف',
      price: 2000,
      duration: 120,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[4].id,
      categoryId: 5,
      title: 'مغني منفرد - ساعة واحدة',
      description: 'مغني منفرد احترافي',
      price: 1500,
      duration: 60,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[5].id,
      categoryId: 1,
      title: 'حجز قاعة الفخامة - باقة برونزية',
      description: 'باقة برونزية اقتصادية',
      price: 8000,
      duration: 300,
      capacity: 250,
      isActive: true,
    },
    {
      facilityId: insertedFacilities[6].id,
      categoryId: 2,
      title: 'تصوير فيديو قصير',
      description: 'فيديو قصير للحفل',
      price: 3000,
      duration: 240,
      isActive: true,
    },
  ];

  for (const service of servicesData) {
    const relatedFacility = facilityById.get(service.facilityId);
    if (!relatedFacility) {
      throw new Error(`Facility not found for service: ${service.title}`);
    }

    const relatedProvider = providerById.get(relatedFacility.ownerId);
    if (!relatedProvider) {
      throw new Error(`Provider not found for service: ${service.title}`);
    }

    await db.insert(services).values({
      facilityId: service.facilityId,
      userId: relatedProvider.id,
      categoryId: service.categoryId,
      title: service.title,
      description: service.description,
      supplierName: relatedProvider.name,
      supplierPhone: relatedProvider.phone,
      supplierEmail: relatedProvider.email,
      pricePerDay: service.price,
      location: relatedFacility.address,
      city: relatedFacility.city,
      capacity: service.capacity ?? null,
      isAvailable: service.isActive ?? true,
    });
    console.log(`  ✅ ${service.title}`);
  }

  console.log('\n✅ تم إضافة جميع البيانات بنجاح!');
  console.log(`\n📊 الإحصائيات:`);
  console.log(`  - الموردين: ${insertedProviders.length}`);
  console.log(`  - المنشآت: ${insertedFacilities.length}`);
  console.log(`  - الخدمات: ${servicesData.length}`);

} catch (error) {
  console.error('\n❌ خطأ:', error);
  hasSeedError = true;
} finally {
  await connection.end();
}

if (hasSeedError) {
  process.exit(1);
}
