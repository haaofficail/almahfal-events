import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);

// صور الخدمات
const images = {
  halls: [
    '/demo-images/0mABMn53LEKZ.jpg',
    '/demo-images/CtgUjfRTl7iB.jpg',
    '/demo-images/JafQY75Gdfvc.jpg',
    '/demo-images/shdz9EwZHvmp.jpg',
    '/demo-images/ucn6KZLRpn3C.jpg',
  ],
  catering: [
    '/demo-images/mQuRftVyfzc6.jpg',
    '/demo-images/MYjZb6noD2Mz.jpg',
  ],
  photography: [
    '/demo-images/LccJhCwSm3uB.jpg',
    '/demo-images/CC2B8viuGmAz.jpg',
    '/demo-images/KTLJHaApPAHa.jpg',
  ],
  flowers: [
    '/demo-images/J5Xf9JgqXXaD.jpeg',
    '/demo-images/pdcoqU3iQ8IU.jpg',
    '/demo-images/M25m64kmhB3Y.jpg',
  ],
  lighting: [
    '/demo-images/Ch7dZQeywNPE.jpg',
    '/demo-images/nV4PhHbDCzQB.jpg',
  ],
};

// التصنيفات
const categories = [
  { name: 'Halls', nameAr: 'قاعات ومناسبات', slug: 'halls', icon: 'Building2', displayOrder: 1 },
  { name: 'Photography', nameAr: 'تصوير فوتوغرافي', slug: 'photography', icon: 'Camera', displayOrder: 2 },
  { name: 'Catering', nameAr: 'ضيافة وطعام', slug: 'catering', icon: 'Utensils', displayOrder: 3 },
  { name: 'Flowers', nameAr: 'زهور وتنسيقات', slug: 'flowers', icon: 'Flower2', displayOrder: 4 },
  { name: 'Decoration', nameAr: 'ديكور وتجهيزات', slug: 'decoration', icon: 'Sparkles', displayOrder: 5 },
  { name: 'Lighting', nameAr: 'إضاءة وصوتيات', slug: 'lighting', icon: 'Lightbulb', displayOrder: 6 },
  { name: 'Music', nameAr: 'فرق موسيقية', slug: 'music', icon: 'Music', displayOrder: 7 },
  { name: 'Transport', nameAr: 'نقل وسيارات', slug: 'transport', icon: 'Car', displayOrder: 8 },
];

// المدن السعودية
const cities = ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'الطائف', 'تبوك', 'أبها', 'نجران'];

// أسماء عربية للعملاء
const arabicNames = [
  'محمد العتيبي', 'أحمد الشمري', 'عبدالله القحطاني', 'فهد الدوسري', 'سعود المطيري',
  'خالد الحربي', 'عبدالرحمن السبيعي', 'ناصر الغامدي', 'سلطان الزهراني', 'تركي العنزي',
  'نورة الشهري', 'سارة الرشيدي', 'منى البقمي', 'هند الجهني', 'ريم الحارثي',
  'لمى الثقفي', 'دانة المالكي', 'غادة السلمي', 'أمل البلوي', 'وفاء الشهراني'
];

// الخدمات الافتراضية
const servicesData = [
  // قاعات
  { categorySlug: 'halls', title: 'قاعة الماسة الملكية', description: 'قاعة فاخرة تتسع لـ 800 شخص مع ديكورات ملكية وإضاءة كريستال. تشمل الخدمة: كوشة العروس، طاولات VIP، نظام صوت متكامل.', price: 25000, capacity: 800, city: 'الرياض', image: 0 },
  { categorySlug: 'halls', title: 'قاعة النخيل الذهبية', description: 'قاعة عصرية بتصميم أنيق تتسع لـ 500 شخص. موقع مميز في قلب جدة مع مواقف سيارات واسعة.', price: 18000, capacity: 500, city: 'جدة', image: 1 },
  { categorySlug: 'halls', title: 'قاعة الفردوس', description: 'قاعة راقية للمناسبات الخاصة تتسع لـ 300 شخص. تتميز بالخصوصية التامة والخدمة المميزة.', price: 15000, capacity: 300, city: 'مكة المكرمة', image: 2 },
  { categorySlug: 'halls', title: 'قاعة الأمراء', description: 'قاعة ملكية فاخرة مع حديقة خارجية تتسع لـ 600 شخص. مثالية لحفلات الزفاف الكبيرة.', price: 22000, capacity: 600, city: 'الدمام', image: 3 },
  { categorySlug: 'halls', title: 'قاعة السلام', description: 'قاعة متوسطة الحجم مناسبة للمناسبات العائلية تتسع لـ 200 شخص بأسعار مناسبة.', price: 8000, capacity: 200, city: 'الطائف', image: 4 },
  
  // تصوير
  { categorySlug: 'photography', title: 'استوديو لحظات الفرح', description: 'فريق تصوير احترافي متخصص في تصوير الأعراس والمناسبات. نقدم تصوير فوتوغرافي وفيديو بجودة 4K مع ألبوم فاخر.', price: 8000, city: 'الرياض', image: 0 },
  { categorySlug: 'photography', title: 'عدسة الذكريات', description: 'مصور محترف بخبرة 15 عام في تصوير المناسبات. نوفر طاقم كامل من المصورين والمصورات.', price: 6000, city: 'جدة', image: 1 },
  { categorySlug: 'photography', title: 'فوتو ماجيك', description: 'استوديو متكامل لتصوير المناسبات مع معدات حديثة وفريق إبداعي متميز.', price: 5000, city: 'الدمام', image: 2 },
  { categorySlug: 'photography', title: 'لقطة العمر', description: 'تصوير احترافي للأعراس مع خدمة الدرون والتصوير الجوي. باقات متنوعة تناسب جميع الميزانيات.', price: 7000, city: 'مكة المكرمة', image: 0 },
  
  // ضيافة
  { categorySlug: 'catering', title: 'ضيافة الكرم العربي', description: 'خدمة ضيافة متكاملة تشمل المأكولات العربية والعالمية. بوفيه مفتوح أو خدمة طاولات حسب الطلب.', price: 150, city: 'الرياض', image: 0 },
  { categorySlug: 'catering', title: 'مطابخ الشيف أحمد', description: 'أشهى المأكولات الشرقية والغربية مع طاقم خدمة محترف. متخصصون في حفلات الزفاف الكبيرة.', price: 180, city: 'جدة', image: 1 },
  { categorySlug: 'catering', title: 'بيت الضيافة', description: 'ضيافة فاخرة مع قهوة عربية وحلويات شرقية وغربية. خدمة متميزة لجميع المناسبات.', price: 120, city: 'الدمام', image: 0 },
  { categorySlug: 'catering', title: 'مذاق الأصالة', description: 'متخصصون في المأكولات السعودية التقليدية: كبسة، مندي، مظبي. خدمة توصيل وتجهيز كاملة.', price: 100, city: 'الطائف', image: 1 },
  
  // زهور
  { categorySlug: 'flowers', title: 'ورود الحب', description: 'تنسيقات زهور طبيعية فاخرة للأعراس والمناسبات. نوفر كوشات العروس وتنسيقات الطاولات والممرات.', price: 5000, city: 'الرياض', image: 0 },
  { categorySlug: 'flowers', title: 'بوكيه الفرح', description: 'أجمل الورود الطبيعية والصناعية بتصاميم عصرية. متخصصون في بوكيهات العروس والتوزيعات.', price: 3500, city: 'جدة', image: 1 },
  { categorySlug: 'flowers', title: 'زهور السعادة', description: 'تنسيقات زهور راقية مع خدمة التوصيل والتركيب. نعمل على تحويل مناسبتك لحديقة من الورود.', price: 4000, city: 'الدمام', image: 2 },
  
  // ديكور
  { categorySlug: 'decoration', title: 'ديكور الأحلام', description: 'تصميم وتنفيذ ديكورات المناسبات بأحدث الأساليب. كوشات، ممرات، إضاءة، وتجهيزات كاملة.', price: 12000, city: 'الرياض', image: 0 },
  { categorySlug: 'decoration', title: 'لمسات إبداعية', description: 'فريق متخصص في ديكورات الأعراس والمناسبات. نحول أفكارك إلى واقع ساحر.', price: 10000, city: 'جدة', image: 0 },
  { categorySlug: 'decoration', title: 'فن الديكور', description: 'ديكورات عصرية وكلاسيكية للمناسبات. نوفر باقات متنوعة تناسب جميع الأذواق والميزانيات.', price: 8000, city: 'الدمام', image: 0 },
  
  // إضاءة
  { categorySlug: 'lighting', title: 'أضواء الفرح', description: 'أنظمة إضاءة احترافية للمناسبات مع تأثيرات LED وليزر. نظام صوت متكامل مع DJ محترف.', price: 6000, city: 'الرياض', image: 0 },
  { categorySlug: 'lighting', title: 'نور المناسبات', description: 'إضاءة وصوتيات للحفلات والمؤتمرات. شاشات LED عملاقة ونظام صوت قوي.', price: 5000, city: 'جدة', image: 1 },
  
  // موسيقى
  { categorySlug: 'music', title: 'فرقة طرب الأصيل', description: 'فرقة موسيقية متكاملة متخصصة في الأغاني العربية والخليجية. عود، كمان، إيقاع، ومطرب.', price: 8000, city: 'الرياض', image: 0 },
  { categorySlug: 'music', title: 'فرقة الأنغام', description: 'فرقة موسيقية حديثة تجمع بين الأصالة والمعاصرة. مناسبة لجميع أنواع الحفلات.', price: 7000, city: 'جدة', image: 0 },
  
  // نقل
  { categorySlug: 'transport', title: 'ليموزين VIP', description: 'سيارات فاخرة لنقل العروسين والضيوف. مرسيدس، BMW، رولز رويس مع سائقين محترفين.', price: 3000, city: 'الرياض', image: 0 },
  { categorySlug: 'transport', title: 'أسطول الفخامة', description: 'تأجير سيارات فاخرة للمناسبات مع زينة كاملة. باقات متنوعة للعروسين والضيوف.', price: 2500, city: 'جدة', image: 0 },
];

// التقييمات الافتراضية
const reviewComments = [
  'خدمة ممتازة وفريق عمل محترف. أنصح بهم بشدة!',
  'تجربة رائعة، كل شيء كان مثالي في حفل زفافنا.',
  'جودة عالية وأسعار مناسبة. شكراً لكم على الخدمة المميزة.',
  'فريق متعاون جداً وملتزم بالمواعيد. سعيدة جداً بالنتيجة.',
  'أفضل خدمة حصلت عليها. سأتعامل معهم مرة أخرى بالتأكيد.',
  'احترافية عالية في التعامل والتنفيذ. شكراً جزيلاً.',
  'خدمة ممتازة من البداية للنهاية. أنصح الجميع بالتعامل معهم.',
  'تجاوزوا توقعاتي! كل التفاصيل كانت مدروسة بعناية.',
  'فريق مبدع ومتميز. حفلنا كان الأجمل بفضلهم.',
  'سعر مناسب مقابل جودة عالية جداً. شكراً لكم.',
];

async function seedData() {
  try {
    console.log('🌱 بدء إضافة البيانات الافتراضية...\n');

    // 1. إضافة التصنيفات
    console.log('📁 إضافة التصنيفات...');
    for (const cat of categories) {
      await connection.execute(
        `INSERT INTO categories (name, nameAr, slug, icon, displayOrder, isActive) 
         VALUES (?, ?, ?, ?, ?, true)
         ON DUPLICATE KEY UPDATE nameAr = VALUES(nameAr), icon = VALUES(icon)`,
        [cat.name, cat.nameAr, cat.slug, cat.icon, cat.displayOrder]
      );
    }
    console.log(`✅ تم إضافة ${categories.length} تصنيف\n`);

    // الحصول على IDs التصنيفات
    const [catRows] = await connection.execute('SELECT id, slug FROM categories');
    const categoryMap = {};
    catRows.forEach(row => { categoryMap[row.slug] = row.id; });

    // 2. إضافة الخدمات
    console.log('🏪 إضافة الخدمات...');
    let servicesAdded = 0;
    for (const service of servicesData) {
      const categoryId = categoryMap[service.categorySlug];
      if (!categoryId) continue;

      const phone = `05${Math.floor(10000000 + Math.random() * 90000000)}`;
      const email = `info@${service.categorySlug}${servicesAdded + 1}.com`;
      
      const [result] = await connection.execute(
        `INSERT INTO services (categoryId, title, description, supplierName, supplierPhone, supplierEmail, pricePerDay, location, city, capacity, isAvailable, rating, totalReviews)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, true, ?, ?)`,
        [
          categoryId,
          service.title,
          service.description,
          service.title,
          phone,
          email,
          service.price,
          service.city,
          service.city,
          service.capacity || null,
          (3.5 + Math.random() * 1.5).toFixed(2),
          Math.floor(5 + Math.random() * 50)
        ]
      );

      // إضافة صورة للخدمة
      const serviceId = result.insertId;
      const imageCategory = service.categorySlug === 'halls' ? 'halls' : 
                           service.categorySlug === 'photography' ? 'photography' :
                           service.categorySlug === 'catering' ? 'catering' :
                           service.categorySlug === 'flowers' ? 'flowers' :
                           service.categorySlug === 'lighting' ? 'lighting' : 'halls';
      
      const imageIndex = service.image !== undefined ? service.image : 0;
      const imageUrl = images[imageCategory]?.[imageIndex] || images.halls[0];
      
      await connection.execute(
        `INSERT INTO serviceImages (serviceId, imageUrl, isPrimary, displayOrder) VALUES (?, ?, true, 0)`,
        [serviceId, imageUrl]
      );

      servicesAdded++;
    }
    console.log(`✅ تم إضافة ${servicesAdded} خدمة مع صورها\n`);

    // 3. إضافة عملاء افتراضيين
    console.log('👥 إضافة العملاء...');
    const userIds = [];
    for (let i = 0; i < arabicNames.length; i++) {
      const name = arabicNames[i];
      const openId = `demo_user_${Date.now()}_${i}`;
      const email = `user${i + 1}@demo.com`;
      const phone = `05${Math.floor(10000000 + Math.random() * 90000000)}`;
      
      const [result] = await connection.execute(
        `INSERT INTO users (openId, name, email, phone, role) VALUES (?, ?, ?, ?, 'user')`,
        [openId, name, email, phone]
      );
      userIds.push(result.insertId);
    }
    console.log(`✅ تم إضافة ${arabicNames.length} عميل\n`);

    // 4. الحصول على الخدمات المضافة
    const [serviceRows] = await connection.execute('SELECT id, title FROM services ORDER BY id DESC LIMIT 30');
    const serviceIds = serviceRows.map(s => s.id);

    // 5. إضافة حجوزات افتراضية
    console.log('📅 إضافة الحجوزات...');
    let bookingsAdded = 0;
    const statuses = ['pending', 'confirmed', 'completed', 'completed', 'completed'];
    
    for (let i = 0; i < 50; i++) {
      const userId = userIds[Math.floor(Math.random() * userIds.length)];
      const serviceId = serviceIds[Math.floor(Math.random() * serviceIds.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      // تاريخ عشوائي خلال الـ 6 أشهر الماضية أو القادمة
      const daysOffset = Math.floor(Math.random() * 180) - 90;
      const startDate = Date.now() + (daysOffset * 24 * 60 * 60 * 1000);
      const endDate = startDate + (24 * 60 * 60 * 1000); // يوم واحد
      const totalPrice = 1000 + Math.floor(Math.random() * 20000);
      
      await connection.execute(
        `INSERT INTO bookings (serviceId, userId, startDate, endDate, totalPrice, status, paymentStatus)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [serviceId, userId, startDate, endDate, totalPrice, status, status === 'completed' ? 'paid' : 'pending']
      );
      bookingsAdded++;
    }
    console.log(`✅ تم إضافة ${bookingsAdded} حجز\n`);

    // 6. إضافة تقييمات
    console.log('⭐ إضافة التقييمات...');
    let reviewsAdded = 0;
    
    for (let i = 0; i < 100; i++) {
      const userId = userIds[Math.floor(Math.random() * userIds.length)];
      const serviceId = serviceIds[Math.floor(Math.random() * serviceIds.length)];
      const rating = 3 + Math.floor(Math.random() * 3); // 3-5
      const comment = reviewComments[Math.floor(Math.random() * reviewComments.length)];
      
      try {
        await connection.execute(
          `INSERT INTO reviews (serviceId, userId, rating, comment) VALUES (?, ?, ?, ?)`,
          [serviceId, userId, rating, comment]
        );
        reviewsAdded++;
      } catch (e) {
        // تجاهل الأخطاء المكررة
      }
    }
    console.log(`✅ تم إضافة ${reviewsAdded} تقييم\n`);

    // 7. إضافة إشعارات
    console.log('🔔 إضافة الإشعارات...');
    const notificationTypes = ['booking_created', 'booking_confirmed', 'payment_success', 'review_request'];
    const notificationTitles = {
      'booking_created': 'تم إنشاء حجز جديد',
      'booking_confirmed': 'تم تأكيد حجزك',
      'payment_success': 'تم استلام الدفعة بنجاح',
      'review_request': 'شاركنا رأيك في الخدمة'
    };
    const notificationMessages = {
      'booking_created': 'تم إنشاء حجزك بنجاح. سيتم مراجعته وتأكيده قريباً.',
      'booking_confirmed': 'تهانينا! تم تأكيد حجزك. نتطلع لخدمتك.',
      'payment_success': 'شكراً لك! تم استلام الدفعة بنجاح.',
      'review_request': 'نأمل أن تكون قد استمتعت بالخدمة. شاركنا تقييمك!'
    };

    for (let i = 0; i < 30; i++) {
      const userId = userIds[Math.floor(Math.random() * userIds.length)];
      const type = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
      
      await connection.execute(
        `INSERT INTO notifications (userId, title, message, type, priority, isRead)
         VALUES (?, ?, ?, ?, 'medium', ?)`,
        [userId, notificationTitles[type], notificationMessages[type], type, Math.random() > 0.5]
      );
    }
    console.log(`✅ تم إضافة 30 إشعار\n`);

    // 8. إضافة كوبونات
    console.log('🎟️ إضافة الكوبونات...');
    const coupons = [
      { code: 'WELCOME10', discount: 10, type: 'percentage', description: 'خصم ترحيبي 10%' },
      { code: 'SUMMER25', discount: 25, type: 'percentage', description: 'خصم الصيف 25%' },
      { code: 'SAVE100', discount: 100, type: 'fixed', description: 'خصم 100 ريال' },
      { code: 'VIP50', discount: 50, type: 'percentage', description: 'خصم VIP 50%' },
      { code: 'FIRST500', discount: 500, type: 'fixed', description: 'خصم 500 ريال للحجز الأول' },
    ];

    for (const coupon of coupons) {
      await connection.execute(
        `INSERT INTO coupons (code, discountType, discountValue, description, usageLimit, usageCount, minOrderAmount, isActive, validFrom, validUntil)
         VALUES (?, ?, ?, ?, 100, 0, 500, true, NOW(), DATE_ADD(NOW(), INTERVAL 6 MONTH))
         ON DUPLICATE KEY UPDATE description = VALUES(description)`,
        [coupon.code, coupon.type, coupon.discount, coupon.description]
      );
    }
    console.log(`✅ تم إضافة ${coupons.length} كوبون\n`);

    console.log('🎉 تم إضافة جميع البيانات الافتراضية بنجاح!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📁 التصنيفات: ${categories.length}`);
    console.log(`🏪 الخدمات: ${servicesAdded}`);
    console.log(`👥 العملاء: ${arabicNames.length}`);
    console.log(`📅 الحجوزات: ${bookingsAdded}`);
    console.log(`⭐ التقييمات: ${reviewsAdded}`);
    console.log(`🔔 الإشعارات: 30`);
    console.log(`🎟️ الكوبونات: ${coupons.length}`);

  } catch (error) {
    console.error('❌ خطأ:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

seedData();
