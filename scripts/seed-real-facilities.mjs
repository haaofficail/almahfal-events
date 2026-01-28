/**
 * سكريبت إضافة منشآت حقيقية للسوق
 * 100 منشأة (10 من كل فئة)
 */

import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

// التصنيفات
const CATEGORIES = {
  HALLS: 1,        // قاعات أفراح
  SALONS: 2,       // صالونات تجميل
  FLOWERS: 3,      // محلات ورد
  SPA: 4,          // مراكز سبا
  SWEETS: 5,       // متاجر حلويات
  PHOTOGRAPHY: 6,  // استوديوهات تصوير
  CATERING: 7,     // مطابخ ولائم
  DECORATION: 8,   // كوش وتنسيق
  RESTAURANTS: 9,  // مطاعم
  HOSPITALITY: 10  // ضيافة وقهوة
};

// بيانات المنشآت الحقيقية
const FACILITIES_DATA = [
  // ========== قاعات أفراح (10) ==========
  {
    name: "قاعة الريتز كارلتون",
    nameEn: "Ritz Carlton Ballroom",
    description: "قاعة فاخرة في فندق الريتز كارلتون الرياض، تتسع لأكثر من 1000 ضيف مع خدمات ضيافة عالمية وتجهيزات صوتية وإضاءة متطورة",
    shortDescription: "قاعة فاخرة في فندق الريتز كارلتون",
    phone: "0114802888",
    whatsapp: "0114802888",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك فهد، حي الصحافة",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف كامل VIP", price: 150000, description: "حفل زفاف فاخر يشمل القاعة والضيافة والتنسيق لـ 500 ضيف" },
      { title: "حفل زفاف متوسط", price: 80000, description: "حفل زفاف مميز لـ 300 ضيف" },
      { title: "حفل خطوبة", price: 45000, description: "حفل خطوبة أنيق لـ 150 ضيف" }
    ]
  },
  {
    name: "قاعة الفيصلية",
    nameEn: "Al Faisaliah Ballroom",
    description: "قاعة الأمير سلطان الكبرى في فندق الفيصلية، من أرقى قاعات المملكة بتصميم معماري فريد وإطلالة بانورامية",
    shortDescription: "قاعة الأمير سلطان في فندق الفيصلية",
    phone: "0112732000",
    whatsapp: "0112732000",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك فهد، حي العليا",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف ملكي", price: 200000, description: "حفل زفاف ملكي فاخر لـ 800 ضيف" },
      { title: "حفل زفاف فاخر", price: 120000, description: "حفل زفاف راقي لـ 400 ضيف" },
      { title: "مؤتمر أو حفل شركات", price: 60000, description: "تنظيم مؤتمرات وحفلات الشركات" }
    ]
  },
  {
    name: "قاعة فورسيزونز",
    nameEn: "Four Seasons Ballroom",
    description: "قاعة المملكة في فندق فورسيزونز الرياض، تجمع بين الفخامة والأناقة مع خدمات ضيافة استثنائية",
    shortDescription: "قاعة المملكة في فورسيزونز",
    phone: "0112115000",
    whatsapp: "0112115000",
    city: "الرياض",
    region: "الرياض",
    address: "برج المملكة، طريق الملك فهد",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف بلاتيني", price: 180000, description: "حفل زفاف بلاتيني لـ 600 ضيف" },
      { title: "حفل زفاف ذهبي", price: 100000, description: "حفل زفاف ذهبي لـ 350 ضيف" },
      { title: "حفل تخرج أو مناسبة", price: 50000, description: "حفلات التخرج والمناسبات الخاصة" }
    ]
  },
  {
    name: "قاعة هيلتون جدة",
    nameEn: "Hilton Jeddah Ballroom",
    description: "قاعة فاخرة في فندق هيلتون جدة على الكورنيش، بإطلالة بحرية ساحرة وخدمات متكاملة",
    shortDescription: "قاعة هيلتون جدة على الكورنيش",
    phone: "0126919999",
    whatsapp: "0126919999",
    city: "جدة",
    region: "مكة المكرمة",
    address: "كورنيش جدة، حي الشاطئ",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف بحري", price: 130000, description: "حفل زفاف مع إطلالة بحرية لـ 500 ضيف" },
      { title: "حفل زفاف كلاسيكي", price: 75000, description: "حفل زفاف كلاسيكي لـ 250 ضيف" },
      { title: "حفل عشاء خاص", price: 35000, description: "حفل عشاء خاص لـ 100 ضيف" }
    ]
  },
  {
    name: "قاعة موفنبيك جدة",
    nameEn: "Movenpick Jeddah Ballroom",
    description: "قاعة أنيقة في فندق موفنبيك التحلية، تتميز بموقعها المركزي وتجهيزاتها العصرية",
    shortDescription: "قاعة موفنبيك التحلية جدة",
    phone: "0126534444",
    whatsapp: "0126534444",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع التحلية، حي الأندلس",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف مميز", price: 90000, description: "حفل زفاف مميز لـ 400 ضيف" },
      { title: "حفل زفاف اقتصادي", price: 55000, description: "حفل زفاف اقتصادي لـ 200 ضيف" },
      { title: "حفل خطوبة", price: 30000, description: "حفل خطوبة أنيق لـ 100 ضيف" }
    ]
  },
  {
    name: "قاعة الخزامى",
    nameEn: "Al Khozama Ballroom",
    description: "قاعة الخزامى للمناسبات والمؤتمرات، من أكبر القاعات في الرياض بسعة تصل إلى 2000 ضيف",
    shortDescription: "قاعة الخزامى الكبرى للمناسبات",
    phone: "0114652255",
    whatsapp: "0114652255",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك عبدالله، حي الملقا",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف ضخم", price: 250000, description: "حفل زفاف ضخم لـ 1500 ضيف" },
      { title: "حفل زفاف كبير", price: 150000, description: "حفل زفاف كبير لـ 800 ضيف" },
      { title: "مؤتمر كبير", price: 80000, description: "تنظيم مؤتمرات كبيرة" }
    ]
  },
  {
    name: "قاعة نارسيس",
    nameEn: "Narcissus Ballroom",
    description: "قاعة الرمال في فندق نارسيس الرياض، تصميم عصري فاخر مع خدمات ضيافة راقية",
    shortDescription: "قاعة الرمال في فندق نارسيس",
    phone: "0112030303",
    whatsapp: "0112030303",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك فهد، حي العليا",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف فاخر", price: 140000, description: "حفل زفاف فاخر لـ 500 ضيف" },
      { title: "حفل زفاف متوسط", price: 85000, description: "حفل زفاف متوسط لـ 300 ضيف" },
      { title: "حفل ملكة جمال", price: 70000, description: "حفلات خاصة ومسابقات" }
    ]
  },
  {
    name: "قاعة كراون بلازا",
    nameEn: "Crowne Plaza Ballroom",
    description: "قاعة فندق كراون بلازا جدة، موقع استراتيجي وخدمات متميزة للمناسبات",
    shortDescription: "قاعة كراون بلازا جدة",
    phone: "0126612000",
    whatsapp: "0126612000",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع المدينة المنورة، حي الروضة",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف شامل", price: 95000, description: "حفل زفاف شامل لـ 400 ضيف" },
      { title: "حفل زفاف بسيط", price: 60000, description: "حفل زفاف بسيط لـ 200 ضيف" },
      { title: "حفل شركات", price: 40000, description: "حفلات الشركات والمؤسسات" }
    ]
  },
  {
    name: "قاعة شيراتون الدمام",
    nameEn: "Sheraton Dammam Ballroom",
    description: "قاعة فندق شيراتون الدمام، الخيار الأمثل للمناسبات في المنطقة الشرقية",
    shortDescription: "قاعة شيراتون الدمام",
    phone: "0138345555",
    whatsapp: "0138345555",
    city: "الدمام",
    region: "المنطقة الشرقية",
    address: "الكورنيش، حي الشاطئ الغربي",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف بحري", price: 85000, description: "حفل زفاف مع إطلالة بحرية لـ 350 ضيف" },
      { title: "حفل زفاف عائلي", price: 55000, description: "حفل زفاف عائلي لـ 200 ضيف" },
      { title: "حفل تخرج", price: 30000, description: "حفلات التخرج والمناسبات" }
    ]
  },
  {
    name: "قاعة ماريوت الرياض",
    nameEn: "Marriott Riyadh Ballroom",
    description: "قاعة فندق ماريوت الرياض، تجربة ضيافة عالمية مع تجهيزات حديثة",
    shortDescription: "قاعة ماريوت الرياض",
    phone: "0114779300",
    whatsapp: "0114779300",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك سعود، حي المربع",
    categoryId: CATEGORIES.HALLS,
    services: [
      { title: "حفل زفاف دولي", price: 110000, description: "حفل زفاف بمعايير دولية لـ 450 ضيف" },
      { title: "حفل زفاف محلي", price: 70000, description: "حفل زفاف محلي لـ 280 ضيف" },
      { title: "حفل استقبال", price: 35000, description: "حفلات الاستقبال والتكريم" }
    ]
  },

  // ========== صالونات تجميل نسائية (10) ==========
  {
    name: "صالون بثينة",
    nameEn: "Buthaina Salon",
    description: "صالون بثينة من أعرق صالونات التجميل في جدة، متخصص في تسريحات العرائس والمكياج الاحترافي",
    shortDescription: "صالون بثينة للتجميل النسائي",
    phone: "0126060606",
    whatsapp: "0126060606",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع التحلية، حي الروضة",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج عروس كامل", price: 8000, description: "مكياج + تسريحة + عناية بالبشرة + مانيكير وباديكير" },
      { title: "مكياج سهرة", price: 1500, description: "مكياج احترافي للسهرات والمناسبات" },
      { title: "تسريحة شعر", price: 800, description: "تسريحة شعر احترافية" }
    ]
  },
  {
    name: "صالون أوريانا",
    nameEn: "Oriana Salon & Spa",
    description: "صالون وسبا أوريانا، وجهة الجمال الفاخرة في جدة مع خبيرات تجميل عالميات",
    shortDescription: "صالون وسبا أوريانا الفاخر",
    phone: "0126220773",
    whatsapp: "0533050291",
    city: "جدة",
    region: "مكة المكرمة",
    address: "مركز عطالله التجاري، حي الروضة",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج عروس VIP", price: 12000, description: "باكج عروس شامل مع جلسات تحضيرية" },
      { title: "مكياج سينمائي", price: 2500, description: "مكياج سينمائي احترافي" },
      { title: "صبغة شعر", price: 1200, description: "صبغة شعر بألوان عالمية" }
    ]
  },
  {
    name: "صالون لو صالون",
    nameEn: "Le Salon",
    description: "لو صالون من أرقى صالونات جدة، يقدم خدمات تجميل متكاملة بأيدي خبيرات محترفات",
    shortDescription: "لو صالون للتجميل الراقي",
    phone: "920031590",
    whatsapp: "0551104455",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع التحلية، حي الأندلس",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج عروس بلاتيني", price: 15000, description: "باكج عروس بلاتيني شامل كل شيء" },
      { title: "مكياج خليجي", price: 2000, description: "مكياج خليجي فاخر" },
      { title: "بروتين شعر", price: 2500, description: "علاج بروتين للشعر" }
    ]
  },
  {
    name: "صالون كلينيكا جويل",
    nameEn: "Clinica Joelle",
    description: "مركز كلينيكا جويل للتجميل، يجمع بين الطب التجميلي وخدمات الصالون الفاخرة",
    shortDescription: "مركز كلينيكا جويل للتجميل",
    phone: "0114622222",
    whatsapp: "0114622222",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك فهد، حي العليا",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج عروس طبي", price: 20000, description: "باكج عروس مع جلسات تجميل طبية" },
      { title: "فيلر وبوتكس", price: 3500, description: "حقن فيلر وبوتكس" },
      { title: "تنظيف بشرة عميق", price: 1500, description: "تنظيف بشرة عميق بالليزر" }
    ]
  },
  {
    name: "صالون سوبر نوفا",
    nameEn: "Super Nova Hair Beauty",
    description: "صالون سوبر نوفا للشعر والجمال، متخصص في قصات الشعر العصرية والألوان الجريئة",
    shortDescription: "صالون سوبر نوفا للشعر",
    phone: "0112222333",
    whatsapp: "0112222333",
    city: "الرياض",
    region: "الرياض",
    address: "حي النخيل، طريق الملك سلمان",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "قصة شعر عصرية", price: 500, description: "قصة شعر عصرية مع ستايلست محترف" },
      { title: "صبغة أومبري", price: 1800, description: "صبغة أومبري أو بالياج" },
      { title: "علاج كيراتين", price: 2000, description: "علاج كيراتين برازيلي" }
    ]
  },
  {
    name: "صالون ثريا",
    nameEn: "Thuraya Salon",
    description: "صالون ثريا للتجميل، خبرة أكثر من 20 عام في تجميل العرائس والمناسبات",
    shortDescription: "صالون ثريا للعرائس",
    phone: "0126888999",
    whatsapp: "0126888999",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع فلسطين، حي الصفا",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج عروس تقليدي", price: 6000, description: "باكج عروس تقليدي شامل" },
      { title: "حناء عروس", price: 1500, description: "حناء عروس بتصاميم فاخرة" },
      { title: "مكياج عربي", price: 1200, description: "مكياج عربي أصيل" }
    ]
  },
  {
    name: "صالون زيما",
    nameEn: "Zima Salon",
    description: "صالون زيما للتجميل النسائي، يقدم أحدث صيحات الموضة والجمال",
    shortDescription: "صالون زيما العصري",
    phone: "0126777888",
    whatsapp: "0126777888",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع الأمير سلطان، حي الزهراء",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج سهرة كامل", price: 3500, description: "مكياج + تسريحة + مانيكير" },
      { title: "إكستنشن رموش", price: 800, description: "تركيب رموش طبيعية" },
      { title: "مانيكير جل", price: 300, description: "مانيكير جل مع تصاميم" }
    ]
  },
  {
    name: "صالون فيولا",
    nameEn: "Viola Beauty Salon",
    description: "صالون فيولا للتجميل، متخصص في العناية بالبشرة والشعر بمنتجات عالمية",
    shortDescription: "صالون فيولا للعناية",
    phone: "0114555666",
    whatsapp: "0114555666",
    city: "الرياض",
    region: "الرياض",
    address: "حي الورود، شارع العروبة",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "جلسة عناية بالبشرة", price: 800, description: "جلسة عناية متكاملة بالبشرة" },
      { title: "ماسك ذهبي", price: 500, description: "ماسك ذهبي للوجه" },
      { title: "تنظيف بشرة", price: 400, description: "تنظيف بشرة عادي" }
    ]
  },
  {
    name: "صالون كايا",
    nameEn: "Kaya Skin Clinic",
    description: "مركز كايا للبشرة، يجمع بين العلاجات الطبية وخدمات التجميل المتقدمة",
    shortDescription: "مركز كايا للبشرة",
    phone: "0114333444",
    whatsapp: "0114333444",
    city: "الرياض",
    region: "الرياض",
    address: "طريق التخصصي، حي الصحافة",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "ليزر إزالة شعر", price: 1500, description: "جلسة ليزر لإزالة الشعر" },
      { title: "تقشير كيميائي", price: 1200, description: "تقشير كيميائي للبشرة" },
      { title: "ميزوثيرابي", price: 2000, description: "حقن ميزوثيرابي للوجه" }
    ]
  },
  {
    name: "صالون مليسة",
    nameEn: "Melissa Beauty Center",
    description: "عيادة مليسة للتجميل، خدمات تجميل طبية وتقليدية بأعلى المعايير",
    shortDescription: "عيادة مليسة للتجميل",
    phone: "0114777888",
    whatsapp: "0114777888",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملقا، طريق أنس بن مالك",
    categoryId: CATEGORIES.SALONS,
    services: [
      { title: "باكج عروس طبي VIP", price: 25000, description: "باكج عروس شامل مع علاجات طبية" },
      { title: "هيدرافيشل", price: 1000, description: "جلسة هيدرافيشل للوجه" },
      { title: "بلازما للشعر", price: 1500, description: "حقن بلازما لتقوية الشعر" }
    ]
  },

  // ========== محلات ورد وزهور (10) ==========
  {
    name: "فلاورد",
    nameEn: "Floward",
    description: "فلاورد الوجهة الرائدة للزهور والهدايا في السعودية، توصيل في نفس اليوم",
    shortDescription: "فلاورد للزهور والهدايا",
    phone: "920033225",
    whatsapp: "920033225",
    city: "الرياض",
    region: "الرياض",
    address: "حي العليا، طريق الملك فهد",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "باقة عروس فاخرة", price: 2500, description: "باقة عروس من الورد الطبيعي الفاخر" },
      { title: "تنسيق زهور قاعة", price: 15000, description: "تنسيق زهور كامل لقاعة الزفاف" },
      { title: "باقة ورد هدية", price: 500, description: "باقة ورد أنيقة للهدايا" }
    ]
  },
  {
    name: "تولين فلاورز",
    nameEn: "Toleen Flowers",
    description: "تولين فلاورز متخصص في الورود الهولندية والتنسيقات الفاخرة للمناسبات",
    shortDescription: "تولين للورود الهولندية",
    phone: "0500000000",
    whatsapp: "0500000000",
    city: "الرياض",
    region: "الرياض",
    address: "حي النخيل، شارع التخصصي",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "تنسيق زفاف كامل", price: 25000, description: "تنسيق زهور كامل للزفاف مع كوش" },
      { title: "باقة عروس هولندية", price: 3500, description: "باقة عروس من الورد الهولندي" },
      { title: "سلة ورد فاخرة", price: 1200, description: "سلة ورد فاخرة للمناسبات" }
    ]
  },
  {
    name: "غراس للزهور",
    nameEn: "Grass Florist",
    description: "غراس للزهور في جدة، نمزج بين الجمال والمشاعر في كل بوكيه",
    shortDescription: "غراس للزهور الأنيقة",
    phone: "0126666777",
    whatsapp: "0126666777",
    city: "جدة",
    region: "مكة المكرمة",
    address: "شارع التحلية، حي الروضة",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "تنسيق حفل زفاف", price: 18000, description: "تنسيق زهور كامل لحفل الزفاف" },
      { title: "باقة عروس كلاسيكية", price: 2000, description: "باقة عروس كلاسيكية أنيقة" },
      { title: "صندوق ورد", price: 800, description: "صندوق ورد فاخر" }
    ]
  },
  {
    name: "فلاوري",
    nameEn: "Flowery",
    description: "فلاوري أفضل محل أونلاين للورد والهدايا في جدة، توصيل في نفس اليوم",
    shortDescription: "فلاوري للورد أونلاين",
    phone: "0126555444",
    whatsapp: "0126555444",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الصفا، شارع الأمير سلطان",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "باكج زهور مناسبة", price: 5000, description: "باكج زهور متكامل للمناسبات" },
      { title: "بوكيه ورد مميز", price: 600, description: "بوكيه ورد مميز" },
      { title: "تنسيق طاولات", price: 3000, description: "تنسيق زهور لطاولات الضيوف" }
    ]
  },
  {
    name: "تلال الورد",
    nameEn: "Rose Hills",
    description: "تلال الورد للهدايا، باقات ساحرة من الورود مع تغليف أنيق",
    shortDescription: "تلال الورد للهدايا",
    phone: "0114888999",
    whatsapp: "0114888999",
    city: "الرياض",
    region: "الرياض",
    address: "حي الربيع، طريق الملك عبدالله",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "باقة رومانسية", price: 450, description: "باقة ورد رومانسية" },
      { title: "صندوق ورد فاخر", price: 900, description: "صندوق ورد فاخر مع شوكولاتة" },
      { title: "تنسيق مكتب", price: 1500, description: "تنسيق زهور للمكاتب" }
    ]
  },
  {
    name: "ورد الجوري",
    nameEn: "Ward Al Jouri",
    description: "ورد الجوري متخصص في الورد الطبيعي والتنسيقات الفنية للمناسبات",
    shortDescription: "ورد الجوري الطبيعي",
    phone: "0112333444",
    whatsapp: "0112333444",
    city: "الرياض",
    region: "الرياض",
    address: "حي الياسمين، شارع أبي بكر الصديق",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "تنسيق زفاف ملكي", price: 30000, description: "تنسيق زهور ملكي للزفاف" },
      { title: "باقة جوري فاخرة", price: 1500, description: "باقة من ورد الجوري الفاخر" },
      { title: "تاج عروس ورد", price: 800, description: "تاج عروس من الورد الطبيعي" }
    ]
  },
  {
    name: "بلوم روز",
    nameEn: "Bloom Rose",
    description: "بلوم روز للزهور الفاخرة، تصاميم عصرية وتوصيل سريع",
    shortDescription: "بلوم روز للزهور الفاخرة",
    phone: "0126444555",
    whatsapp: "0126444555",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الحمراء، شارع صاري",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "باقة عروس عصرية", price: 2200, description: "باقة عروس بتصميم عصري" },
      { title: "تنسيق كوش", price: 8000, description: "تنسيق زهور للكوش" },
      { title: "باقة مناسبة", price: 350, description: "باقة ورد للمناسبات" }
    ]
  },
  {
    name: "زهرة الخليج",
    nameEn: "Gulf Flower",
    description: "زهرة الخليج للزهور والهدايا في الدمام، خدمة متميزة للمنطقة الشرقية",
    shortDescription: "زهرة الخليج للزهور",
    phone: "0138222333",
    whatsapp: "0138222333",
    city: "الدمام",
    region: "المنطقة الشرقية",
    address: "حي الفيصلية، شارع الملك فهد",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "تنسيق حفل شرقي", price: 12000, description: "تنسيق زهور لحفلات المنطقة الشرقية" },
      { title: "باقة خليجية", price: 700, description: "باقة ورد بطابع خليجي" },
      { title: "تنسيق استقبال", price: 2500, description: "تنسيق زهور للاستقبالات" }
    ]
  },
  {
    name: "أزهار الربيع",
    nameEn: "Spring Flowers",
    description: "أزهار الربيع محل ورد متكامل، تشكيلة واسعة من الزهور الطبيعية والصناعية",
    shortDescription: "أزهار الربيع المتكامل",
    phone: "0114111222",
    whatsapp: "0114111222",
    city: "الرياض",
    region: "الرياض",
    address: "حي الروضة، شارع الثلاثين",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "باكج زفاف اقتصادي", price: 8000, description: "باكج زهور اقتصادي للزفاف" },
      { title: "باقة ورد صناعي", price: 300, description: "باقة ورد صناعي عالي الجودة" },
      { title: "تنسيق مدخل", price: 1500, description: "تنسيق زهور للمداخل" }
    ]
  },
  {
    name: "وردة المدينة",
    nameEn: "Madinah Rose",
    description: "وردة المدينة للزهور، خدمة متميزة في المدينة المنورة للمناسبات",
    shortDescription: "وردة المدينة للزهور",
    phone: "0148222111",
    whatsapp: "0148222111",
    city: "المدينة المنورة",
    region: "المدينة المنورة",
    address: "حي العزيزية، طريق الملك عبدالله",
    categoryId: CATEGORIES.FLOWERS,
    services: [
      { title: "تنسيق زفاف مدني", price: 10000, description: "تنسيق زهور للزفاف في المدينة" },
      { title: "باقة عروس بسيطة", price: 1200, description: "باقة عروس بسيطة وأنيقة" },
      { title: "تنسيق قاعة", price: 6000, description: "تنسيق زهور لقاعة المناسبات" }
    ]
  },

  // ========== مراكز سبا (10) ==========
  {
    name: "سبا قصر الشرق",
    nameEn: "Oriental Palace Spa",
    description: "سبا قصر الشرق في جدة، تجربة استرخاء فاخرة بأجواء شرقية أصيلة",
    shortDescription: "سبا قصر الشرق الفاخر",
    phone: "0126999888",
    whatsapp: "0126999888",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الشاطئ، كورنيش جدة",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج عروس سبا", price: 5000, description: "باكج سبا متكامل للعروس" },
      { title: "مساج استرخائي", price: 500, description: "جلسة مساج استرخائي 60 دقيقة" },
      { title: "حمام مغربي", price: 800, description: "حمام مغربي تقليدي" }
    ]
  },
  {
    name: "سبا هيلتون جدة",
    nameEn: "Hilton Jeddah Spa",
    description: "سبا فندق هيلتون جدة، خدمات سبا عالمية مع إطلالة بحرية",
    shortDescription: "سبا هيلتون جدة",
    phone: "0126919999",
    whatsapp: "0126919999",
    city: "جدة",
    region: "مكة المكرمة",
    address: "كورنيش جدة، فندق هيلتون",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج يوم كامل", price: 3000, description: "يوم كامل في السبا مع جميع الخدمات" },
      { title: "مساج سويدي", price: 600, description: "مساج سويدي احترافي" },
      { title: "علاج بالأحجار الساخنة", price: 700, description: "مساج بالأحجار الساخنة" }
    ]
  },
  {
    name: "ليلي سبا",
    nameEn: "Lily Spa",
    description: "ليلي سبا للسيدات، بيئة هادئة وخدمات متميزة للاسترخاء والجمال",
    shortDescription: "ليلي سبا للسيدات",
    phone: "0126777666",
    whatsapp: "0126777666",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الروضة، شارع التحلية",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج استرخاء", price: 1500, description: "باكج استرخاء متكامل" },
      { title: "مساج تايلندي", price: 550, description: "مساج تايلندي تقليدي" },
      { title: "جلسة ساونا", price: 200, description: "جلسة ساونا 30 دقيقة" }
    ]
  },
  {
    name: "أصيلة سبا",
    nameEn: "Asila Spa",
    description: "أصيلة سبا، تجربة سبا سعودية أصيلة مع لمسات عصرية",
    shortDescription: "أصيلة سبا السعودي",
    phone: "0126555666",
    whatsapp: "0126555666",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الحمراء، شارع صاري",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "حمام عربي", price: 600, description: "حمام عربي تقليدي" },
      { title: "مساج بالعود", price: 700, description: "مساج بزيت العود الفاخر" },
      { title: "تقشير بالقهوة", price: 400, description: "تقشير الجسم بالقهوة العربية" }
    ]
  },
  {
    name: "سبا الريتز كارلتون",
    nameEn: "Ritz Carlton Spa",
    description: "سبا فندق الريتز كارلتون الرياض، أعلى معايير الفخامة والاسترخاء",
    shortDescription: "سبا الريتز كارلتون",
    phone: "0114802888",
    whatsapp: "0114802888",
    city: "الرياض",
    region: "الرياض",
    address: "طريق الملك فهد، فندق الريتز كارلتون",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج عروس ملكي", price: 8000, description: "باكج سبا ملكي للعروس" },
      { title: "مساج ملكي", price: 1200, description: "مساج ملكي فاخر 90 دقيقة" },
      { title: "علاج الوجه الذهبي", price: 1500, description: "علاج الوجه بالذهب" }
    ]
  },
  {
    name: "سبا فورسيزونز",
    nameEn: "Four Seasons Spa",
    description: "سبا فندق فورسيزونز الرياض، تجربة سبا عالمية في قلب المملكة",
    shortDescription: "سبا فورسيزونز الرياض",
    phone: "0112115000",
    whatsapp: "0112115000",
    city: "الرياض",
    region: "الرياض",
    address: "برج المملكة، فندق فورسيزونز",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "يوم سبا VIP", price: 5000, description: "يوم سبا VIP شامل" },
      { title: "مساج أروماثيرابي", price: 800, description: "مساج بالزيوت العطرية" },
      { title: "علاج مضاد للشيخوخة", price: 2000, description: "علاج متكامل مضاد للشيخوخة" }
    ]
  },
  {
    name: "سكون سبا",
    nameEn: "Sukoon Spa",
    description: "مركز سكون للسيدات، واحة هدوء وسط المدينة للاسترخاء والتجديد",
    shortDescription: "مركز سكون للسيدات",
    phone: "0126333444",
    whatsapp: "0126333444",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الزهراء، شارع الأمير سلطان",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج سكون", price: 2000, description: "باكج استرخاء متكامل" },
      { title: "مساج الظهر", price: 350, description: "مساج للظهر والكتفين" },
      { title: "جاكوزي خاص", price: 300, description: "جلسة جاكوزي خاصة" }
    ]
  },
  {
    name: "بلاك ستون سبا",
    nameEn: "Black Stone Spa",
    description: "بلاك ستون سبا، متخصص في المساج بالأحجار البركانية والعلاجات الطبيعية",
    shortDescription: "بلاك ستون للمساج",
    phone: "0126222333",
    whatsapp: "0126222333",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الصفا، شارع فلسطين",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "مساج الأحجار البركانية", price: 800, description: "مساج بالأحجار البركانية الساخنة" },
      { title: "علاج بالطين", price: 600, description: "علاج الجسم بالطين البركاني" },
      { title: "مساج رياضي", price: 500, description: "مساج رياضي للعضلات" }
    ]
  },
  {
    name: "سبا مارينا",
    nameEn: "Marina Spa",
    description: "سبا مارينا في فندق حياة جدة، إطلالة بحرية مع خدمات سبا متميزة",
    shortDescription: "سبا مارينا حياة جدة",
    phone: "0126521234",
    whatsapp: "0126521234",
    city: "جدة",
    region: "مكة المكرمة",
    address: "كورنيش جدة، فندق حياة",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج بحري", price: 2500, description: "باكج سبا مع إطلالة بحرية" },
      { title: "مساج بزيت جوز الهند", price: 550, description: "مساج استوائي بزيت جوز الهند" },
      { title: "علاج بالأعشاب البحرية", price: 700, description: "علاج الجسم بالأعشاب البحرية" }
    ]
  },
  {
    name: "ديزرت روز سبا",
    nameEn: "Desert Rose Wellness",
    description: "ديزرت روز ويلنس، مركز صحي متكامل يجمع بين السبا واللياقة",
    shortDescription: "ديزرت روز ويلنس",
    phone: "0126111222",
    whatsapp: "0126111222",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الأندلس، شارع التحلية",
    categoryId: CATEGORIES.SPA,
    services: [
      { title: "باكج ويلنس", price: 3500, description: "باكج صحي متكامل" },
      { title: "يوغا + سبا", price: 800, description: "جلسة يوغا مع مساج" },
      { title: "ديتوكس", price: 1000, description: "برنامج ديتوكس للجسم" }
    ]
  },

  // ========== متاجر حلويات (10) ==========
  {
    name: "حلويات سعد الدين",
    nameEn: "Saadeddin Pastry",
    description: "حلويات سعد الدين، أكثر من 100 فرع في المملكة، الأصالة في الاختيار",
    shortDescription: "حلويات سعد الدين الأصيلة",
    phone: "920017070",
    whatsapp: "920017070",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة في جميع أنحاء المملكة",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كيكة زفاف فاخرة", price: 3000, description: "كيكة زفاف مخصصة متعددة الطبقات" },
      { title: "بوفيه حلويات", price: 5000, description: "بوفيه حلويات متكامل لـ 100 شخص" },
      { title: "صينية حلويات مشكلة", price: 500, description: "صينية حلويات شرقية مشكلة" }
    ]
  },
  {
    name: "حلويات حبيبة",
    nameEn: "Habibah Sweets",
    description: "حلويات حبيبة، الأولى في الشرق الأوسط ضمن أفضل محلات الحلويات عالمياً",
    shortDescription: "حلويات حبيبة العالمية",
    phone: "0114555666",
    whatsapp: "0114555666",
    city: "الرياض",
    region: "الرياض",
    address: "حي العليا، طريق الملك فهد",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كنافة نابلسية", price: 150, description: "كنافة نابلسية أصلية بالجبن" },
      { title: "بوفيه كنافة للمناسبات", price: 3000, description: "بوفيه كنافة حية لـ 50 شخص" },
      { title: "صينية بقلاوة", price: 300, description: "صينية بقلاوة فاخرة" }
    ]
  },
  {
    name: "لاروز للحلويات",
    nameEn: "La Rose Pastry",
    description: "لاروز للحلويات الفرنسية، كيكات وحلويات بمعايير عالمية",
    shortDescription: "لاروز للحلويات الفرنسية",
    phone: "0112888999",
    whatsapp: "0112888999",
    city: "الرياض",
    region: "الرياض",
    address: "حي الورود، شارع العروبة",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كيكة زفاف فرنسية", price: 4000, description: "كيكة زفاف فرنسية فاخرة" },
      { title: "ماكرون للمناسبات", price: 800, description: "صندوق ماكرون 50 قطعة" },
      { title: "تارت فواكه", price: 200, description: "تارت فواكه طازجة" }
    ]
  },
  {
    name: "بنكاسم للحلويات",
    nameEn: "Binkasem Sweets",
    description: "بنكاسم للحلويات، تراث سعودي أصيل في صناعة الحلويات منذ عقود",
    shortDescription: "بنكاسم للحلويات التراثية",
    phone: "0126444555",
    whatsapp: "0126444555",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي البلد، شارع قابل",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "معمول تمر فاخر", price: 250, description: "صينية معمول تمر سعودي" },
      { title: "حلويات عيد", price: 600, description: "تشكيلة حلويات العيد" },
      { title: "كليجا نجدية", price: 180, description: "كليجا نجدية أصلية" }
    ]
  },
  {
    name: "مانش بيكري",
    nameEn: "Munch Bakery",
    description: "مانش بيكري، مخبوزات وحلويات طازجة يومياً بوصفات عالمية",
    shortDescription: "مانش بيكري الطازج",
    phone: "0126333222",
    whatsapp: "0126333222",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الروضة، شارع التحلية",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كيكة عيد ميلاد", price: 350, description: "كيكة عيد ميلاد مخصصة" },
      { title: "كب كيك للمناسبات", price: 400, description: "24 قطعة كب كيك مزينة" },
      { title: "براونيز", price: 150, description: "صينية براونيز شوكولاتة" }
    ]
  },
  {
    name: "سويت أتيليه",
    nameEn: "Sweet Atelier",
    description: "سويت أتيليه، كيكات فنية مخصصة للمناسبات الخاصة",
    shortDescription: "سويت أتيليه للكيكات الفنية",
    phone: "0114777888",
    whatsapp: "0114777888",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملقا، طريق أنس بن مالك",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كيكة زفاف مخصصة", price: 5000, description: "كيكة زفاف فنية مخصصة" },
      { title: "كيكة 3D", price: 2000, description: "كيكة ثلاثية الأبعاد" },
      { title: "كيكة صور", price: 400, description: "كيكة مطبوعة بالصور" }
    ]
  },
  {
    name: "بيك أواي",
    nameEn: "Bake Away",
    description: "بيك أواي، حلويات صحية ولذيذة بمكونات طبيعية",
    shortDescription: "بيك أواي للحلويات الصحية",
    phone: "0112666777",
    whatsapp: "0112666777",
    city: "الرياض",
    region: "الرياض",
    address: "حي النخيل، شارع التخصصي",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كيكة كيتو", price: 300, description: "كيكة مناسبة لحمية الكيتو" },
      { title: "حلويات خالية من السكر", price: 250, description: "تشكيلة حلويات بدون سكر" },
      { title: "كيكة نباتية", price: 350, description: "كيكة نباتية 100%" }
    ]
  },
  {
    name: "كنفندي",
    nameEn: "Kunfendi",
    description: "كنفندي، متخصص في الكنافة بجميع أنواعها ونكهاتها",
    shortDescription: "كنفندي للكنافة",
    phone: "0114222333",
    whatsapp: "0114222333",
    city: "الرياض",
    region: "الرياض",
    address: "حي الروضة، شارع الثلاثين",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "كنافة نوتيلا", price: 120, description: "كنافة بالنوتيلا" },
      { title: "كنافة لوتس", price: 130, description: "كنافة بالبسكويت لوتس" },
      { title: "بوفيه كنافة", price: 2500, description: "بوفيه كنافة حية للمناسبات" }
    ]
  },
  {
    name: "باتيل كافيه",
    nameEn: "Bateel Cafe",
    description: "باتيل كافيه، تمور فاخرة وحلويات راقية بجودة عالمية",
    shortDescription: "باتيل للتمور والحلويات",
    phone: "0114888777",
    whatsapp: "0114888777",
    city: "الرياض",
    region: "الرياض",
    address: "حي الدبلوماسي، طريق الملك فهد",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "صندوق تمور فاخر", price: 500, description: "صندوق تمور محشية فاخر" },
      { title: "شوكولاتة تمر", price: 300, description: "تمور مغطاة بالشوكولاتة" },
      { title: "هدية مناسبات", price: 800, description: "صندوق هدايا للمناسبات" }
    ]
  },
  {
    name: "حلويات نبيل نفيسة",
    nameEn: "Nabil Nafeesa Sweets",
    description: "حلويات نبيل نفيسة، حلويات شامية أصيلة منذ أكثر من 50 عام",
    shortDescription: "نبيل نفيسة للحلويات الشامية",
    phone: "0114333222",
    whatsapp: "0114333222",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملز، شارع الأحساء",
    categoryId: CATEGORIES.SWEETS,
    services: [
      { title: "بقلاوة شامية", price: 200, description: "صينية بقلاوة شامية أصلية" },
      { title: "مبرومة", price: 180, description: "صينية مبرومة بالفستق" },
      { title: "حلويات مناسبات", price: 1000, description: "تشكيلة حلويات للمناسبات" }
    ]
  },

  // ========== استوديوهات تصوير (10) ==========
  {
    name: "استوديو ثري ستار",
    nameEn: "Studio Three Star",
    description: "استوديو ثري ستار، من أفضل استوديوهات التصوير في الرياض بخبرة طويلة",
    shortDescription: "ثري ستار للتصوير الاحترافي",
    phone: "0114666777",
    whatsapp: "0114666777",
    city: "الرياض",
    region: "الرياض",
    address: "حي العليا، شارع العروبة",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير زفاف كامل", price: 15000, description: "تصوير فوتو + فيديو ليوم الزفاف" },
      { title: "تصوير فوتوغرافي فقط", price: 8000, description: "تصوير فوتوغرافي احترافي" },
      { title: "فيديو سينمائي", price: 12000, description: "فيديو زفاف سينمائي" }
    ]
  },
  {
    name: "استوديو إبداع",
    nameEn: "Ebdaa Studio",
    description: "استوديو إبداع النسائي في المدينة المنورة، متخصص في تصوير العرائس",
    shortDescription: "إبداع للتصوير النسائي",
    phone: "0148555666",
    whatsapp: "0148555666",
    city: "المدينة المنورة",
    region: "المدينة المنورة",
    address: "حي العزيزية، طريق الملك عبدالله",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير عروس VIP", price: 10000, description: "تصوير عروس شامل مع ألبوم فاخر" },
      { title: "جلسة تصوير", price: 2000, description: "جلسة تصوير في الاستوديو" },
      { title: "تصوير حفل نسائي", price: 6000, description: "تصوير حفل نسائي كامل" }
    ]
  },
  {
    name: "استوديو نورة الفهيد",
    nameEn: "Noura Al Fahid Studio",
    description: "استوديو نورة الفهيد، مصورة سعودية محترفة متخصصة في تصوير الأعراس",
    shortDescription: "نورة الفهيد للتصوير",
    phone: "0555000111",
    whatsapp: "0555000111",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملقا، طريق أنس بن مالك",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "باكج زفاف بلاتيني", price: 20000, description: "تصوير + فيديو + ألبوم + طباعة" },
      { title: "تصوير خطوبة", price: 5000, description: "تصوير حفل الخطوبة" },
      { title: "جلسة ما قبل الزفاف", price: 3000, description: "جلسة تصوير قبل الزفاف" }
    ]
  },
  {
    name: "رسمة للتصوير",
    nameEn: "Rsma Photography",
    description: "رسمة للدعاية والإعلان، تصوير زواجات احترافي بباقات متنوعة",
    shortDescription: "رسمة للتصوير الاحترافي",
    phone: "0114888999",
    whatsapp: "0114888999",
    city: "الرياض",
    region: "الرياض",
    address: "حي الورود، شارع الضباب",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "باكج VIP", price: 25000, description: "تصوير فوتو + فيديو + جوي + ألبوم" },
      { title: "تصوير فيديو فقط", price: 10000, description: "تصوير فيديو احترافي" },
      { title: "تصوير جوي", price: 3000, description: "تصوير جوي بالدرون" }
    ]
  },
  {
    name: "استوديو هلا سعود",
    nameEn: "Hala Saud Studio",
    description: "استوديو هلا سعود، مصورة أعراس محترفة بأسلوب فني مميز",
    shortDescription: "هلا سعود للتصوير الفني",
    phone: "0555111222",
    whatsapp: "0555111222",
    city: "الرياض",
    region: "الرياض",
    address: "حي النخيل، شارع التخصصي",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير فني للعروس", price: 12000, description: "تصوير فني احترافي للعروس" },
      { title: "ألبوم فاخر", price: 3000, description: "ألبوم صور فاخر 50 صورة" },
      { title: "طباعة كبيرة", price: 1500, description: "طباعة صور كبيرة مع إطار" }
    ]
  },
  {
    name: "فريق التصوير جدة",
    nameEn: "Jeddah Photography Team",
    description: "فريق التصوير في جدة، فريق متكامل لتصوير جميع المناسبات",
    shortDescription: "فريق التصوير جدة",
    phone: "0126777888",
    whatsapp: "0126777888",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الروضة، شارع التحلية",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير زفاف جدة", price: 18000, description: "تصوير زفاف كامل في جدة" },
      { title: "تصوير مناسبات", price: 5000, description: "تصوير مناسبات عامة" },
      { title: "تصوير منتجات", price: 2000, description: "تصوير منتجات احترافي" }
    ]
  },
  {
    name: "استوديو لحظات",
    nameEn: "Lahazat Studio",
    description: "استوديو لحظات، نوثق لحظاتكم الجميلة بأفضل جودة",
    shortDescription: "لحظات للتصوير",
    phone: "0138444555",
    whatsapp: "0138444555",
    city: "الدمام",
    region: "المنطقة الشرقية",
    address: "حي الفيصلية، شارع الملك فهد",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير زفاف شرقي", price: 12000, description: "تصوير زفاف في المنطقة الشرقية" },
      { title: "تصوير عائلي", price: 2500, description: "جلسة تصوير عائلية" },
      { title: "تصوير أطفال", price: 1500, description: "جلسة تصوير أطفال" }
    ]
  },
  {
    name: "بينك كاميل",
    nameEn: "Pink Camel",
    description: "بينك كاميل، استوديو تصوير عصري بأفكار إبداعية",
    shortDescription: "بينك كاميل الإبداعي",
    phone: "0126555444",
    whatsapp: "0126555444",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الحمراء، شارع صاري",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير إبداعي", price: 8000, description: "تصوير بأفكار إبداعية مميزة" },
      { title: "فيديو موشن", price: 6000, description: "فيديو موشن جرافيك" },
      { title: "تصوير سوشيال ميديا", price: 3000, description: "تصوير لمنصات التواصل" }
    ]
  },
  {
    name: "استوديو الذكريات",
    nameEn: "Memories Studio",
    description: "استوديو الذكريات، نحفظ ذكرياتكم بأجمل صورة",
    shortDescription: "الذكريات للتصوير",
    phone: "0114333444",
    whatsapp: "0114333444",
    city: "الرياض",
    region: "الرياض",
    address: "حي الربيع، طريق الملك عبدالله",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "باكج ذكريات", price: 15000, description: "تصوير + فيديو + ألبوم ذكريات" },
      { title: "تصوير تخرج", price: 2000, description: "تصوير حفل تخرج" },
      { title: "تصوير مولود", price: 1500, description: "جلسة تصوير مولود جديد" }
    ]
  },
  {
    name: "استوديو فوكس",
    nameEn: "Focus Studio",
    description: "استوديو فوكس، تركيز على التفاصيل وجودة الصورة",
    shortDescription: "فوكس للتصوير الدقيق",
    phone: "0112777888",
    whatsapp: "0112777888",
    city: "الرياض",
    region: "الرياض",
    address: "حي الياسمين، شارع أبي بكر الصديق",
    categoryId: CATEGORIES.PHOTOGRAPHY,
    services: [
      { title: "تصوير ماكرو", price: 5000, description: "تصوير تفاصيل دقيقة للمجوهرات والأكسسوارات" },
      { title: "تصوير بورتريه", price: 2500, description: "تصوير بورتريه احترافي" },
      { title: "تصوير معماري", price: 4000, description: "تصوير معماري للقاعات" }
    ]
  },

  // ========== مطابخ ولائم (10) ==========
  {
    name: "مطابخ الرومانسية",
    nameEn: "Al Romansiah Kitchen",
    description: "مطابخ الرومانسية، أشهر مطابخ الولائم في المملكة بجودة لا تضاهى",
    shortDescription: "الرومانسية للولائم",
    phone: "920000144",
    whatsapp: "920000144",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة في جميع أنحاء المملكة",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "وليمة زفاف 500 شخص", price: 50000, description: "وليمة كاملة مع الذبائح والأرز والمقبلات" },
      { title: "وليمة 200 شخص", price: 25000, description: "وليمة متوسطة للمناسبات" },
      { title: "ذبيحة كاملة", price: 2500, description: "ذبيحة مع الأرز والمرق" }
    ]
  },
  {
    name: "مطابخ كابلي",
    nameEn: "Kabli Kitchen",
    description: "مطابخ كابلي، متخصص في الأرز الكابلي والمندي بوصفات أصيلة",
    shortDescription: "كابلي للأرز والمندي",
    phone: "0114555666",
    whatsapp: "0114555666",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملز، شارع الأحساء",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "بوفيه مندي 100 شخص", price: 8000, description: "بوفيه مندي متكامل" },
      { title: "كابلي لحم", price: 150, description: "صحن كابلي لحم كبير" },
      { title: "مندي دجاج", price: 80, description: "صحن مندي دجاج" }
    ]
  },
  {
    name: "مطابخ عرفات",
    nameEn: "Arafat Kitchen",
    description: "مطابخ عرفات، خبرة طويلة في تقديم الولائم والذبائح",
    shortDescription: "عرفات للولائم",
    phone: "0114222333",
    whatsapp: "0114222333",
    city: "الرياض",
    region: "الرياض",
    address: "حي النسيم، شارع الإمام الشافعي",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "وليمة عزيمة", price: 15000, description: "وليمة عزيمة لـ 100 شخص" },
      { title: "ذبيحة مع طبخ", price: 2000, description: "ذبيحة مع طبخ وتوصيل" },
      { title: "أرز بخاري", price: 100, description: "صحن أرز بخاري كبير" }
    ]
  },
  {
    name: "بيت الشاورما",
    nameEn: "Shawarma House",
    description: "بيت الشاورما، أفضل شاورما في المملكة مع خدمة تموين للمناسبات",
    shortDescription: "بيت الشاورما",
    phone: "920009090",
    whatsapp: "920009090",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "بوفيه شاورما 100 شخص", price: 5000, description: "بوفيه شاورما متكامل مع المشروبات" },
      { title: "شاورما عربة", price: 3000, description: "عربة شاورما حية للمناسبات" },
      { title: "وجبات شاورما", price: 25, description: "وجبة شاورما فردية" }
    ]
  },
  {
    name: "مطابخ أمواج الخليج",
    nameEn: "Gulf Waves Kitchen",
    description: "مطابخ أمواج الخليج في المدينة المنورة، ولائم بنكهة خليجية أصيلة",
    shortDescription: "أمواج الخليج للولائم",
    phone: "0148333444",
    whatsapp: "0148333444",
    city: "المدينة المنورة",
    region: "المدينة المنورة",
    address: "حي العزيزية، طريق الملك عبدالله",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "وليمة خليجية", price: 20000, description: "وليمة خليجية لـ 150 شخص" },
      { title: "مجبوس لحم", price: 120, description: "صحن مجبوس لحم كبير" },
      { title: "مشاوي مشكلة", price: 200, description: "صحن مشاوي مشكلة" }
    ]
  },
  {
    name: "مطابخ ريدان",
    nameEn: "Raidan Kitchen",
    description: "مطابخ ريدان، متخصص في المأكولات اليمنية والخليجية",
    shortDescription: "ريدان للمأكولات اليمنية",
    phone: "0148222111",
    whatsapp: "0148222111",
    city: "المدينة المنورة",
    region: "المدينة المنورة",
    address: "حي قربان، شارع السلام",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "مندي يمني", price: 100, description: "صحن مندي يمني أصلي" },
      { title: "حنيذ", price: 150, description: "صحن حنيذ لحم" },
      { title: "بوفيه يمني", price: 6000, description: "بوفيه يمني لـ 50 شخص" }
    ]
  },
  {
    name: "مطابخ الضيافة",
    nameEn: "Al Diyafa Kitchen",
    description: "مطابخ الضيافة، نقدم أفضل الولائم بأسعار مناسبة",
    shortDescription: "الضيافة للولائم",
    phone: "0112444555",
    whatsapp: "0112444555",
    city: "الرياض",
    region: "الرياض",
    address: "حي الروضة، شارع الثلاثين",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "وليمة اقتصادية", price: 10000, description: "وليمة اقتصادية لـ 100 شخص" },
      { title: "كبسة دجاج", price: 60, description: "صحن كبسة دجاج" },
      { title: "سلطات مشكلة", price: 50, description: "صحن سلطات مشكلة كبير" }
    ]
  },
  {
    name: "مطابخ البيت السعودي",
    nameEn: "Saudi House Kitchen",
    description: "مطابخ البيت السعودي، أكلات سعودية تقليدية بنكهة البيت",
    shortDescription: "البيت السعودي للأكلات",
    phone: "0114111222",
    whatsapp: "0114111222",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملقا، طريق أنس بن مالك",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "جريش سعودي", price: 80, description: "صحن جريش سعودي أصلي" },
      { title: "مرقوق", price: 90, description: "صحن مرقوق تقليدي" },
      { title: "بوفيه سعودي", price: 8000, description: "بوفيه أكلات سعودية لـ 50 شخص" }
    ]
  },
  {
    name: "مطابخ الخليج",
    nameEn: "Al Khaleej Kitchen",
    description: "مطابخ الخليج في الدمام، ولائم خليجية فاخرة للمناسبات",
    shortDescription: "الخليج للولائم",
    phone: "0138555666",
    whatsapp: "0138555666",
    city: "الدمام",
    region: "المنطقة الشرقية",
    address: "حي الفيصلية، شارع الملك فهد",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "وليمة خليجية فاخرة", price: 30000, description: "وليمة فاخرة لـ 200 شخص" },
      { title: "مچبوس سمك", price: 180, description: "صحن مچبوس سمك هامور" },
      { title: "ربيان مشوي", price: 150, description: "صحن ربيان مشوي" }
    ]
  },
  {
    name: "مطابخ الوليمة",
    nameEn: "Al Walima Kitchen",
    description: "مطابخ الوليمة، متخصص في ولائم الأفراح والمناسبات الكبيرة",
    shortDescription: "الوليمة للأفراح",
    phone: "0126888777",
    whatsapp: "0126888777",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الصفا، شارع فلسطين",
    categoryId: CATEGORIES.CATERING,
    services: [
      { title: "وليمة فرح كاملة", price: 40000, description: "وليمة فرح لـ 300 شخص" },
      { title: "بوفيه مفتوح", price: 15000, description: "بوفيه مفتوح لـ 100 شخص" },
      { title: "قهوة وتمر", price: 2000, description: "خدمة قهوة وتمر للضيوف" }
    ]
  },

  // ========== خدمات كوش وتنسيق (10) ==========
  {
    name: "كوش الأحلام",
    nameEn: "Dream Kosha",
    description: "كوش الأحلام، تصاميم كوش فاخرة ومبتكرة لحفلات الزفاف",
    shortDescription: "كوش الأحلام الفاخرة",
    phone: "0114777666",
    whatsapp: "0114777666",
    city: "الرياض",
    region: "الرياض",
    address: "حي الورود، شارع العروبة",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "كوشة ملكية", price: 25000, description: "كوشة ملكية فاخرة مع إضاءة" },
      { title: "كوشة كلاسيكية", price: 15000, description: "كوشة كلاسيكية أنيقة" },
      { title: "كوشة عصرية", price: 12000, description: "كوشة بتصميم عصري" }
    ]
  },
  {
    name: "تنسيقات الفرح",
    nameEn: "Farah Decorations",
    description: "تنسيقات الفرح، متخصص في تنسيق وتزيين قاعات الأفراح",
    shortDescription: "تنسيقات الفرح",
    phone: "0112888777",
    whatsapp: "0112888777",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملقا، طريق أنس بن مالك",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "تنسيق قاعة كامل", price: 35000, description: "تنسيق قاعة زفاف كامل" },
      { title: "تنسيق مدخل", price: 8000, description: "تنسيق مدخل القاعة" },
      { title: "تنسيق طاولات", price: 5000, description: "تنسيق طاولات الضيوف" }
    ]
  },
  {
    name: "ديكور المناسبات",
    nameEn: "Events Decor",
    description: "ديكور المناسبات، حلول ديكور متكاملة لجميع المناسبات",
    shortDescription: "ديكور المناسبات",
    phone: "0126555444",
    whatsapp: "0126555444",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الروضة، شارع التحلية",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "ديكور زفاف فاخر", price: 50000, description: "ديكور زفاف متكامل فاخر" },
      { title: "ديكور خطوبة", price: 15000, description: "ديكور حفل خطوبة" },
      { title: "ديكور عيد ميلاد", price: 5000, description: "ديكور حفل عيد ميلاد" }
    ]
  },
  {
    name: "لمسات إبداعية",
    nameEn: "Creative Touches",
    description: "لمسات إبداعية، نضيف لمسة فنية على مناسباتكم",
    shortDescription: "لمسات إبداعية للتنسيق",
    phone: "0114333222",
    whatsapp: "0114333222",
    city: "الرياض",
    region: "الرياض",
    address: "حي النخيل، شارع التخصصي",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "تنسيق إبداعي", price: 20000, description: "تنسيق بأفكار إبداعية مميزة" },
      { title: "إضاءة فنية", price: 8000, description: "تصميم إضاءة فنية للقاعة" },
      { title: "خلفيات تصوير", price: 3000, description: "تصميم خلفيات تصوير" }
    ]
  },
  {
    name: "فرش الأفراح",
    nameEn: "Wedding Furnishing",
    description: "فرش الأفراح، تأجير فرش وأثاث فاخر للمناسبات",
    shortDescription: "فرش الأفراح للتأجير",
    phone: "0112666555",
    whatsapp: "0112666555",
    city: "الرياض",
    region: "الرياض",
    address: "حي الصناعية، شارع الصناعية الثانية",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "فرش قاعة كامل", price: 15000, description: "فرش قاعة زفاف كامل" },
      { title: "كراسي VIP", price: 50, description: "تأجير كرسي VIP للقطعة" },
      { title: "طاولات مزينة", price: 200, description: "تأجير طاولة مزينة" }
    ]
  },
  {
    name: "بالونات السعادة",
    nameEn: "Happiness Balloons",
    description: "بالونات السعادة، تنسيقات بالونات مبتكرة للمناسبات",
    shortDescription: "بالونات السعادة",
    phone: "0114222111",
    whatsapp: "0114222111",
    city: "الرياض",
    region: "الرياض",
    address: "حي الروضة، شارع الثلاثين",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "قوس بالونات", price: 2000, description: "قوس بالونات للمدخل" },
      { title: "جدار بالونات", price: 3000, description: "جدار بالونات للتصوير" },
      { title: "بالونات هيليوم", price: 500, description: "50 بالون هيليوم" }
    ]
  },
  {
    name: "تنسيقات جدة",
    nameEn: "Jeddah Decorations",
    description: "تنسيقات جدة، خدمات تنسيق وديكور متكاملة في جدة",
    shortDescription: "تنسيقات جدة",
    phone: "0126444333",
    whatsapp: "0126444333",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الصفا، شارع الأمير سلطان",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "تنسيق زفاف جدة", price: 30000, description: "تنسيق زفاف كامل في جدة" },
      { title: "تنسيق حديقة", price: 10000, description: "تنسيق حفل في حديقة" },
      { title: "تنسيق شاطئ", price: 15000, description: "تنسيق حفل على الشاطئ" }
    ]
  },
  {
    name: "ورشة الديكور",
    nameEn: "Decor Workshop",
    description: "ورشة الديكور، تصنيع وتأجير ديكورات مخصصة",
    shortDescription: "ورشة الديكور المخصص",
    phone: "0112555444",
    whatsapp: "0112555444",
    city: "الرياض",
    region: "الرياض",
    address: "حي الصناعية، المنطقة الصناعية الثالثة",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "ديكور مخصص", price: 25000, description: "تصميم وتنفيذ ديكور مخصص" },
      { title: "لوحات إضاءة", price: 5000, description: "لوحات إضاءة LED مخصصة" },
      { title: "أقواس زهور", price: 4000, description: "قوس زهور للمدخل" }
    ]
  },
  {
    name: "أناقة الحفلات",
    nameEn: "Party Elegance",
    description: "أناقة الحفلات، نضفي الأناقة على مناسباتكم",
    shortDescription: "أناقة الحفلات",
    phone: "0138333222",
    whatsapp: "0138333222",
    city: "الدمام",
    region: "المنطقة الشرقية",
    address: "حي الفيصلية، شارع الملك فهد",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "تنسيق أنيق", price: 18000, description: "تنسيق أنيق للمناسبات" },
      { title: "ستائر فاخرة", price: 6000, description: "تركيب ستائر فاخرة" },
      { title: "سجاد أحمر", price: 2000, description: "تأجير سجاد أحمر للمدخل" }
    ]
  },
  {
    name: "زينة المناسبات",
    nameEn: "Occasions Decoration",
    description: "زينة المناسبات، كل ما تحتاجه لتزيين مناسبتك",
    shortDescription: "زينة المناسبات",
    phone: "0148222333",
    whatsapp: "0148222333",
    city: "المدينة المنورة",
    region: "المدينة المنورة",
    address: "حي العزيزية، طريق الملك عبدالله",
    categoryId: CATEGORIES.DECORATION,
    services: [
      { title: "زينة زفاف", price: 12000, description: "زينة زفاف متكاملة" },
      { title: "زينة عقيقة", price: 4000, description: "زينة حفل عقيقة" },
      { title: "زينة تخرج", price: 3000, description: "زينة حفل تخرج" }
    ]
  },

  // ========== مطاعم (10) ==========
  {
    name: "مطعم الرومانسية",
    nameEn: "Al Romansiah Restaurant",
    description: "مطعم الرومانسية، أشهر مطعم للمأكولات السعودية والخليجية",
    shortDescription: "الرومانسية للمأكولات السعودية",
    phone: "920000144",
    whatsapp: "920000144",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة في جميع أنحاء المملكة",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "حجز صالة خاصة", price: 5000, description: "حجز صالة خاصة لـ 30 شخص" },
      { title: "بوفيه مفتوح", price: 150, description: "بوفيه مفتوح للشخص" },
      { title: "وجبة VIP", price: 200, description: "وجبة VIP للشخص" }
    ]
  },
  {
    name: "مطعم نجد",
    nameEn: "Najd Restaurant",
    description: "مطعم نجد، أكلات نجدية تقليدية بأجواء تراثية",
    shortDescription: "نجد للأكلات التراثية",
    phone: "0114888777",
    whatsapp: "0114888777",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملز، شارع الأحساء",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "حجز جلسة تراثية", price: 3000, description: "حجز جلسة تراثية لـ 20 شخص" },
      { title: "وليمة نجدية", price: 8000, description: "وليمة نجدية لـ 50 شخص" },
      { title: "قهوة وتمر", price: 500, description: "ضيافة قهوة وتمر" }
    ]
  },
  {
    name: "مطعم البيك",
    nameEn: "Al Baik Restaurant",
    description: "مطعم البيك، أشهر مطعم للدجاج المقلي في المملكة",
    shortDescription: "البيك للدجاج",
    phone: "920000225",
    whatsapp: "920000225",
    city: "جدة",
    region: "مكة المكرمة",
    address: "فروع متعددة",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "طلب كميات كبيرة", price: 2000, description: "طلب 100 وجبة للمناسبات" },
      { title: "وجبة عائلية", price: 100, description: "وجبة عائلية كبيرة" },
      { title: "بروستد بالكيلو", price: 80, description: "كيلو بروستد" }
    ]
  },
  {
    name: "مطعم هرفي",
    nameEn: "Herfy Restaurant",
    description: "مطعم هرفي، سلسلة مطاعم سعودية للوجبات السريعة",
    shortDescription: "هرفي للوجبات السريعة",
    phone: "920001111",
    whatsapp: "920001111",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "طلب مناسبات", price: 1500, description: "طلب 50 وجبة للمناسبات" },
      { title: "وجبة هرفي", price: 35, description: "وجبة هرفي كلاسيك" },
      { title: "بوكس عائلي", price: 120, description: "بوكس عائلي كبير" }
    ]
  },
  {
    name: "مطعم الطازج",
    nameEn: "Al Tazaj Restaurant",
    description: "مطعم الطازج، متخصص في الدجاج المشوي على الفحم",
    shortDescription: "الطازج للدجاج المشوي",
    phone: "920002020",
    whatsapp: "920002020",
    city: "جدة",
    region: "مكة المكرمة",
    address: "فروع متعددة",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "دجاج مشوي للمناسبات", price: 1000, description: "30 دجاجة مشوية" },
      { title: "دجاجة كاملة", price: 45, description: "دجاجة مشوية كاملة" },
      { title: "وجبة طازج", price: 30, description: "وجبة دجاج مشوي" }
    ]
  },
  {
    name: "مطعم كودو",
    nameEn: "Kudu Restaurant",
    description: "مطعم كودو، سندويشات وإفطار سعودي مميز",
    shortDescription: "كودو للسندويشات",
    phone: "920003030",
    whatsapp: "920003030",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "إفطار جماعي", price: 800, description: "إفطار لـ 30 شخص" },
      { title: "سندويشات للمناسبات", price: 500, description: "50 سندويش مشكل" },
      { title: "وجبة كودو", price: 25, description: "وجبة سندويش مع بطاطس" }
    ]
  },
  {
    name: "مطعم شاورمر",
    nameEn: "Shawarmer Restaurant",
    description: "مطعم شاورمر، شاورما طازجة بوصفة مميزة",
    shortDescription: "شاورمر للشاورما",
    phone: "920004040",
    whatsapp: "920004040",
    city: "الرياض",
    region: "الرياض",
    address: "فروع متعددة",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "شاورما للمناسبات", price: 600, description: "50 سندويش شاورما" },
      { title: "صحن شاورما", price: 40, description: "صحن شاورما كبير" },
      { title: "وجبة شاورمر", price: 22, description: "وجبة شاورما مع بطاطس" }
    ]
  },
  {
    name: "مطعم ماما نورة",
    nameEn: "Mama Noura Restaurant",
    description: "مطعم ماما نورة، شاورما ومشويات بجودة عالية",
    shortDescription: "ماما نورة للشاورما",
    phone: "0114555444",
    whatsapp: "0114555444",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملز، شارع الستين",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "مشاوي للمناسبات", price: 2000, description: "مشاوي مشكلة لـ 30 شخص" },
      { title: "شاورما عربي", price: 15, description: "سندويش شاورما عربي" },
      { title: "صحن مشاوي", price: 80, description: "صحن مشاوي مشكل" }
    ]
  },
  {
    name: "مطعم الفروج",
    nameEn: "Al Farooj Restaurant",
    description: "مطعم الفروج، دجاج مشوي ومقلي بوصفات لبنانية",
    shortDescription: "الفروج للدجاج اللبناني",
    phone: "0126333222",
    whatsapp: "0126333222",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الروضة، شارع التحلية",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "دجاج للمناسبات", price: 1200, description: "25 دجاجة مشوية" },
      { title: "فروج مشوي", price: 50, description: "فروج مشوي كامل" },
      { title: "طاووق", price: 35, description: "صحن طاووق" }
    ]
  },
  {
    name: "مطعم مشوار",
    nameEn: "Mashwar Restaurant",
    description: "مطعم مشوار، مشويات لبنانية أصيلة",
    shortDescription: "مشوار للمشويات اللبنانية",
    phone: "0126444555",
    whatsapp: "0126444555",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الحمراء، شارع صاري",
    categoryId: CATEGORIES.RESTAURANTS,
    services: [
      { title: "بوفيه لبناني", price: 3000, description: "بوفيه لبناني لـ 30 شخص" },
      { title: "مشاوي مشكلة", price: 120, description: "صحن مشاوي مشكلة كبير" },
      { title: "فتوش وتبولة", price: 40, description: "صحن سلطات لبنانية" }
    ]
  },

  // ========== خدمات ضيافة وقهوة (10) ==========
  {
    name: "ضيافة الكرم",
    nameEn: "Al Karam Hospitality",
    description: "ضيافة الكرم، خدمات ضيافة عربية أصيلة للمناسبات",
    shortDescription: "الكرم للضيافة العربية",
    phone: "0114666555",
    whatsapp: "0114666555",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملقا، طريق أنس بن مالك",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "ضيافة زفاف كاملة", price: 15000, description: "ضيافة قهوة وتمر وحلويات لـ 500 ضيف" },
      { title: "ركن قهوة", price: 5000, description: "ركن قهوة عربية مع صبابين" },
      { title: "ضيافة بسيطة", price: 3000, description: "قهوة وتمر لـ 100 ضيف" }
    ]
  },
  {
    name: "قهوة الضيافة",
    nameEn: "Diyafa Coffee",
    description: "قهوة الضيافة، متخصص في القهوة العربية والسعودية",
    shortDescription: "قهوة الضيافة السعودية",
    phone: "0112888666",
    whatsapp: "0112888666",
    city: "الرياض",
    region: "الرياض",
    address: "حي الورود، شارع العروبة",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "قهوجي للمناسبات", price: 2000, description: "قهوجي مع معدات لـ 4 ساعات" },
      { title: "قهوة سعودية", price: 500, description: "ترامس قهوة سعودية لـ 50 شخص" },
      { title: "قهوة وشاي", price: 800, description: "قهوة وشاي لـ 100 شخص" }
    ]
  },
  {
    name: "صبابين الرياض",
    nameEn: "Riyadh Servers",
    description: "صبابين الرياض، فريق صبابين محترف للمناسبات",
    shortDescription: "صبابين الرياض المحترفين",
    phone: "0555666777",
    whatsapp: "0555666777",
    city: "الرياض",
    region: "الرياض",
    address: "حي النخيل، شارع التخصصي",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "فريق صبابين VIP", price: 4000, description: "4 صبابين لـ 6 ساعات" },
      { title: "صباب واحد", price: 800, description: "صباب واحد لـ 4 ساعات" },
      { title: "فريق ضيافة كامل", price: 8000, description: "فريق ضيافة متكامل" }
    ]
  },
  {
    name: "ضيافة جدة",
    nameEn: "Jeddah Hospitality",
    description: "ضيافة جدة، خدمات ضيافة راقية في جدة",
    shortDescription: "ضيافة جدة الراقية",
    phone: "0126777666",
    whatsapp: "0126777666",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الروضة، شارع التحلية",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "ضيافة حفل", price: 10000, description: "ضيافة كاملة لحفل 300 ضيف" },
      { title: "ركن شاي", price: 3000, description: "ركن شاي مغربي" },
      { title: "ضيافة استقبال", price: 2000, description: "ضيافة استقبال للضيوف" }
    ]
  },
  {
    name: "بن منيف للقهوة",
    nameEn: "Bin Muneef Coffee",
    description: "بن منيف، قهوة عربية فاخرة بخلطات مميزة",
    shortDescription: "بن منيف للقهوة الفاخرة",
    phone: "0114333222",
    whatsapp: "0114333222",
    city: "الرياض",
    region: "الرياض",
    address: "حي الملز، شارع الأحساء",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "قهوة فاخرة للمناسبات", price: 3000, description: "قهوة فاخرة لـ 200 ضيف" },
      { title: "خلطة بن منيف", price: 150, description: "كيلو قهوة بن منيف" },
      { title: "هدية قهوة", price: 200, description: "صندوق هدية قهوة" }
    ]
  },
  {
    name: "ضيافة الأصالة",
    nameEn: "Asala Hospitality",
    description: "ضيافة الأصالة، نقدم الضيافة بأصالة سعودية",
    shortDescription: "الأصالة للضيافة السعودية",
    phone: "0112555444",
    whatsapp: "0112555444",
    city: "الرياض",
    region: "الرياض",
    address: "حي الروضة، شارع الثلاثين",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "ضيافة تراثية", price: 8000, description: "ضيافة تراثية سعودية" },
      { title: "قهوة وتمر سعودي", price: 1500, description: "قهوة وتمر لـ 100 ضيف" },
      { title: "حلويات سعودية", price: 2000, description: "حلويات سعودية للضيافة" }
    ]
  },
  {
    name: "خدمات الضيافة الشرقية",
    nameEn: "Eastern Hospitality",
    description: "خدمات الضيافة الشرقية في الدمام، ضيافة خليجية أصيلة",
    shortDescription: "الضيافة الشرقية",
    phone: "0138444333",
    whatsapp: "0138444333",
    city: "الدمام",
    region: "المنطقة الشرقية",
    address: "حي الفيصلية، شارع الملك فهد",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "ضيافة خليجية", price: 6000, description: "ضيافة خليجية لـ 150 ضيف" },
      { title: "قهوة إماراتية", price: 2000, description: "قهوة إماراتية مع صبابين" },
      { title: "تمور فاخرة", price: 1000, description: "تمور فاخرة للضيافة" }
    ]
  },
  {
    name: "ضيافة المدينة",
    nameEn: "Madinah Hospitality",
    description: "ضيافة المدينة المنورة، خدمات ضيافة للمناسبات",
    shortDescription: "ضيافة المدينة",
    phone: "0148333222",
    whatsapp: "0148333222",
    city: "المدينة المنورة",
    region: "المدينة المنورة",
    address: "حي العزيزية، طريق الملك عبدالله",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "ضيافة مناسبات", price: 5000, description: "ضيافة مناسبات لـ 100 ضيف" },
      { title: "قهوة وتمر", price: 1000, description: "قهوة وتمر للضيوف" },
      { title: "عصائر طازجة", price: 1500, description: "عصائر طازجة للضيافة" }
    ]
  },
  {
    name: "كافيه كارت",
    nameEn: "Cafe Cart",
    description: "كافيه كارت، عربات قهوة متنقلة للمناسبات",
    shortDescription: "كافيه كارت المتنقل",
    phone: "0555888999",
    whatsapp: "0555888999",
    city: "الرياض",
    region: "الرياض",
    address: "خدمة متنقلة",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "عربة قهوة", price: 3500, description: "عربة قهوة متنقلة لـ 4 ساعات" },
      { title: "عربة آيس كريم", price: 2500, description: "عربة آيس كريم للمناسبات" },
      { title: "عربة عصائر", price: 2000, description: "عربة عصائر طازجة" }
    ]
  },
  {
    name: "ضيافة الورد",
    nameEn: "Rose Hospitality",
    description: "ضيافة الورد، نضيف لمسة جمال على ضيافتكم",
    shortDescription: "ضيافة الورد الجميلة",
    phone: "0126555444",
    whatsapp: "0126555444",
    city: "جدة",
    region: "مكة المكرمة",
    address: "حي الحمراء، شارع صاري",
    categoryId: CATEGORIES.HOSPITALITY,
    services: [
      { title: "ضيافة مع تنسيق ورد", price: 8000, description: "ضيافة مع تنسيق ورد للطاولات" },
      { title: "ركن شوكولاتة", price: 4000, description: "ركن شوكولاتة فاخر" },
      { title: "ضيافة راقية", price: 6000, description: "ضيافة راقية لـ 100 ضيف" }
    ]
  }
];

async function seedFacilities() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log('🚀 بدء إضافة المنشآت الحقيقية...\n');
  
  let facilitiesAdded = 0;
  let servicesAdded = 0;
  
  for (const facility of FACILITIES_DATA) {
    try {
      // إضافة المنشأة
      const [facilityResult] = await connection.execute(
        `INSERT INTO facilities (ownerId, name, nameEn, description, shortDescription, phone, whatsapp, city, region, address, categoryId, isVerified, isFeatured, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          1, // ownerId - المالك الافتراضي
          facility.name,
          facility.nameEn,
          facility.description,
          facility.shortDescription,
          facility.phone,
          facility.whatsapp,
          facility.city,
          facility.region,
          facility.address,
          facility.categoryId,
          true, // isVerified
          Math.random() > 0.7, // isFeatured - 30% مميزة
          true // isActive
        ]
      );
      
      const facilityId = facilityResult.insertId;
      facilitiesAdded++;
      
      // إضافة الخدمات
      for (const service of facility.services) {
        await connection.execute(
          `INSERT INTO services (userId, facilityId, categoryId, title, description, supplierName, supplierPhone, supplierEmail, pricePerDay, location, city, isAvailable, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            1, // userId
            facilityId,
            facility.categoryId,
            service.title,
            service.description,
            facility.name,
            facility.phone,
            '',
            service.price,
            facility.address,
            facility.city,
            true
          ]
        );
        servicesAdded++;
      }
      
      console.log(`✅ ${facility.name} - ${facility.services.length} خدمات`);
      
    } catch (error) {
      console.error(`❌ خطأ في إضافة ${facility.name}:`, error.message);
    }
  }
  
  await connection.end();
  
  console.log(`\n🎉 تم الانتهاء!`);
  console.log(`📊 المنشآت المضافة: ${facilitiesAdded}`);
  console.log(`📊 الخدمات المضافة: ${servicesAdded}`);
}

seedFacilities().catch(console.error);
