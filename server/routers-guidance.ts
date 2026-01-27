import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { TRPCError } from "@trpc/server";

// الشروحات الذكية للحقول - بيانات ثابتة
const fieldGuidanceData: Record<string, {
  title: string;
  description: string;
  tips: string[];
  examples?: string[];
  videoUrl?: string;
  relatedFields?: string[];
}> = {
  // حقول المنشأة
  "facility.name": {
    title: "اسم المنشأة",
    description: "اسم المنشأة التجاري الذي سيظهر للعملاء في السوق وصفحتك الخاصة.",
    tips: [
      "اختر اسماً مميزاً وسهل التذكر",
      "تجنب الأسماء الطويلة جداً",
      "يُفضل أن يعكس الاسم طبيعة نشاطك",
    ],
    examples: ["قاعة الماسة للأفراح", "مطابخ السعادة", "استوديو الذكريات"],
  },
  "facility.description": {
    title: "وصف المنشأة",
    description: "وصف تفصيلي لمنشأتك وخدماتها. هذا الوصف يساعد العملاء على فهم ما تقدمه.",
    tips: [
      "اكتب وصفاً شاملاً لخدماتك",
      "اذكر ما يميزك عن المنافسين",
      "استخدم لغة واضحة ومهنية",
      "يُفضل أن يكون الوصف بين 100-300 كلمة",
    ],
  },
  "facility.city": {
    title: "المدينة",
    description: "المدينة التي تقع فيها منشأتك. سيستخدم العملاء هذا للبحث عن خدمات قريبة منهم.",
    tips: [
      "اختر المدينة الرئيسية لنشاطك",
      "إذا كنت تخدم عدة مدن، اختر الأكثر نشاطاً",
    ],
  },
  "facility.phone": {
    title: "رقم الهاتف",
    description: "رقم التواصل الرئيسي مع منشأتك. سيستخدمه العملاء للاستفسارات والحجوزات.",
    tips: [
      "استخدم رقماً يتم الرد عليه دائماً",
      "يُفضل رقم واتساب للتواصل السريع",
      "تأكد من صحة الرقم قبل الحفظ",
    ],
  },

  // حقول الخدمة
  "service.title": {
    title: "اسم الخدمة",
    description: "اسم الخدمة الذي سيظهر للعملاء عند البحث والتصفح.",
    tips: [
      "اجعل الاسم واضحاً ومحدداً",
      "تجنب الأسماء العامة جداً",
      "اذكر ما يميز هذه الخدمة",
    ],
    examples: ["بوفيه مفتوح - 50 شخص", "تصوير فوتوغرافي احترافي", "تنسيق زهور وديكور"],
  },
  "service.price": {
    title: "السعر",
    description: "سعر الخدمة بالريال السعودي. يمكنك تحديد سعر ثابت أو نطاق سعري.",
    tips: [
      "ادرس أسعار المنافسين قبل التسعير",
      "ضع سعراً يعكس جودة خدمتك",
      "يمكنك تقديم عروض وخصومات لاحقاً",
      "السعر يشمل الضريبة أم لا؟ وضّح ذلك في الوصف",
    ],
  },
  "service.duration": {
    title: "مدة الخدمة",
    description: "المدة الزمنية اللازمة لتقديم الخدمة (بالساعات أو الأيام).",
    tips: [
      "كن واقعياً في تقدير المدة",
      "احسب وقت التحضير والتنظيف",
      "وضّح إذا كانت المدة قابلة للتمديد",
    ],
  },
  "service.capacity": {
    title: "السعة",
    description: "الحد الأقصى لعدد الأشخاص أو الكمية التي يمكن خدمتها.",
    tips: [
      "حدد السعة بدقة لتجنب المشاكل",
      "يمكنك تقديم خيارات مختلفة للسعات المختلفة",
    ],
  },

  // حقول الحجز
  "booking.date": {
    title: "تاريخ الحجز",
    description: "التاريخ المطلوب للحجز. تأكد من التوفر قبل التأكيد.",
    tips: [
      "احجز مبكراً للمناسبات الكبيرة",
      "تحقق من التقويم للتأكد من التوفر",
      "بعض المواسم تكون أكثر ازدحاماً",
    ],
  },
  "booking.time": {
    title: "وقت الحجز",
    description: "الوقت المحدد لبدء الخدمة.",
    tips: [
      "اختر وقتاً مناسباً لضيوفك",
      "احسب وقت التحضير المسبق",
      "تأكد من توفر الخدمة في هذا الوقت",
    ],
  },
  "booking.guestCount": {
    title: "عدد الضيوف",
    description: "العدد المتوقع للضيوف في المناسبة.",
    tips: [
      "قدّر العدد بدقة لتجنب النقص أو الزيادة",
      "أضف 10-15% احتياطي للضيوف غير المتوقعين",
      "العدد يؤثر على التكلفة والتحضيرات",
    ],
  },

  // حقول الحدث/المناسبة
  "event.name": {
    title: "اسم المناسبة",
    description: "اسم مميز لمناسبتك يساعدك على تنظيمها وتتبعها.",
    tips: [
      "اختر اسماً يعكس نوع المناسبة",
      "يمكنك إضافة التاريخ أو اسم صاحب المناسبة",
    ],
    examples: ["زفاف أحمد وسارة", "حفل تخرج 2024", "عيد ميلاد محمد الـ 30"],
  },
  "event.budget": {
    title: "الميزانية",
    description: "الميزانية الإجمالية المخصصة للمناسبة.",
    tips: [
      "حدد ميزانية واقعية من البداية",
      "قسّم الميزانية على البنود المختلفة",
      "احتفظ بـ 10-20% للطوارئ",
      "راجع الميزانية دورياً",
    ],
  },
  "event.date": {
    title: "تاريخ المناسبة",
    description: "التاريخ المحدد لإقامة المناسبة.",
    tips: [
      "اختر تاريخاً يناسب أغلب المدعوين",
      "تجنب التواريخ المزدحمة إن أمكن",
      "ابدأ التخطيط قبل 3-6 أشهر للمناسبات الكبيرة",
    ],
  },
  "event.location": {
    title: "موقع المناسبة",
    description: "المكان الذي ستقام فيه المناسبة.",
    tips: [
      "اختر موقعاً مناسباً لعدد الضيوف",
      "تأكد من سهولة الوصول والمواقف",
      "زر الموقع قبل الحجز النهائي",
    ],
  },

  // حقول العرض
  "offer.title": {
    title: "عنوان العرض",
    description: "عنوان جذاب للعرض يلفت انتباه العملاء.",
    tips: [
      "اجعل العنوان واضحاً ومختصراً",
      "اذكر نسبة الخصم أو الميزة الرئيسية",
      "استخدم كلمات تحفيزية",
    ],
    examples: ["خصم 30% على بوفيهات الأفراح", "باقة التصوير الكاملة بسعر مخفض"],
  },
  "offer.discount": {
    title: "نسبة الخصم",
    description: "نسبة الخصم المقدمة في هذا العرض.",
    tips: [
      "حدد خصماً جذاباً ومربحاً في نفس الوقت",
      "الخصومات بين 10-30% هي الأكثر شيوعاً",
      "تأكد من قدرتك على الالتزام بالسعر المخفض",
    ],
  },
  "offer.validUntil": {
    title: "تاريخ انتهاء العرض",
    description: "آخر تاريخ لصلاحية هذا العرض.",
    tips: [
      "حدد فترة معقولة للعرض",
      "العروض المحدودة تخلق إلحاحاً للشراء",
      "يمكنك تمديد العرض لاحقاً إذا لزم الأمر",
    ],
  },

  // حقول التقييم
  "review.rating": {
    title: "التقييم",
    description: "تقييمك للخدمة من 1 إلى 5 نجوم.",
    tips: [
      "كن عادلاً وموضوعياً في تقييمك",
      "5 نجوم = ممتاز، 4 = جيد جداً، 3 = جيد، 2 = مقبول، 1 = ضعيف",
    ],
  },
  "review.comment": {
    title: "التعليق",
    description: "رأيك التفصيلي في الخدمة المقدمة.",
    tips: [
      "اذكر الإيجابيات والسلبيات",
      "كن محدداً في ملاحظاتك",
      "تجنب اللغة الجارحة أو غير اللائقة",
    ],
  },
};

export const guidanceRouter = router({
  // جلب شرح حقل معين
  getFieldGuidance: publicProcedure
    .input(z.object({ fieldKey: z.string() }))
    .query(async ({ input }) => {
      const guidance = fieldGuidanceData[input.fieldKey];
      
      if (!guidance) {
        return null;
      }

      return {
        fieldKey: input.fieldKey,
        ...guidance,
      };
    }),

  // جلب شروحات متعددة
  getMultipleGuidance: publicProcedure
    .input(z.object({ fieldKeys: z.array(z.string()) }))
    .query(async ({ input }) => {
      const results: Record<string, typeof fieldGuidanceData[string] | null> = {};
      
      for (const key of input.fieldKeys) {
        results[key] = fieldGuidanceData[key] || null;
      }

      return results;
    }),

  // جلب جميع الشروحات لفئة معينة
  getByCategory: publicProcedure
    .input(z.object({ category: z.enum(["facility", "service", "booking", "event", "offer", "review"]) }))
    .query(async ({ input }) => {
      const prefix = input.category + ".";
      const results: Record<string, typeof fieldGuidanceData[string]> = {};
      
      for (const [key, value] of Object.entries(fieldGuidanceData)) {
        if (key.startsWith(prefix)) {
          results[key] = value;
        }
      }

      return results;
    }),

  // جلب جميع الشروحات المتاحة
  getAll: publicProcedure
    .query(async () => {
      return fieldGuidanceData;
    }),

  // البحث في الشروحات
  search: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      const query = input.query.toLowerCase();
      const results: Record<string, typeof fieldGuidanceData[string]> = {};
      
      for (const [key, value] of Object.entries(fieldGuidanceData)) {
        if (
          value.title.toLowerCase().includes(query) ||
          value.description.toLowerCase().includes(query) ||
          value.tips.some(tip => tip.toLowerCase().includes(query))
        ) {
          results[key] = value;
        }
      }

      return results;
    }),
});
