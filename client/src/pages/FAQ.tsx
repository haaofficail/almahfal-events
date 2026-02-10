import { Link } from "wouter";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // الحجوزات
  {
    category: "الحجوزات",
    question: "كيف يمكنني حجز خدمة؟",
    answer: "يمكنك حجز خدمة بسهولة من خلال تصفح الخدمات المتاحة، اختيار الخدمة المناسبة، تحديد التاريخ والوقت، ثم إتمام عملية الدفع. ستتلقى تأكيداً فورياً عبر البريد الإلكتروني والواتساب."
  },
  {
    category: "الحجوزات",
    question: "هل يمكنني تعديل حجزي بعد تأكيده؟",
    answer: "نعم، يمكنك تعديل تاريخ الحجز من خلال لوحة التحكم الخاصة بك. قد تطبق رسوم إضافية أو فرق سعر حسب التوفر والسياسة الخاصة بكل خدمة."
  },
  {
    category: "الحجوزات",
    question: "ماذا يحدث إذا لم تكن الخدمة متاحة في التاريخ المطلوب؟",
    answer: "سيعرض لك النظام فقط التواريخ المتاحة. إذا لم تجد التاريخ المناسب، يمكنك تفعيل التنبيهات لتلقي إشعار عند توفر مواعيد جديدة."
  },
  
  // الدفع والفواتير
  {
    category: "الدفع والفواتير",
    question: "ما هي طرق الدفع المتاحة؟",
    answer: "نقبل الدفع عبر البطاقات الائتمانية (Visa, Mastercard, Mada)، Apple Pay، وGoogle Pay. جميع المعاملات آمنة ومشفرة."
  },
  {
    category: "الدفع والفواتير",
    question: "هل الأسعار تشمل ضريبة القيمة المضافة؟",
    answer: "نعم، جميع الأسعار المعروضة تشمل ضريبة القيمة المضافة (15%). ستحصل على فاتورة تفصيلية بعد إتمام الدفع."
  },
  {
    category: "الدفع والفواتير",
    question: "متى سأحصل على فاتورتي؟",
    answer: "ستتلقى الفاتورة فوراً بعد إتمام عملية الدفع عبر البريد الإلكتروني. يمكنك أيضاً تحميلها من لوحة التحكم في أي وقت."
  },
  {
    category: "الدفع والفواتير",
    question: "هل يمكنني استخدام كوبون خصم؟",
    answer: "نعم، يمكنك إدخال كود الكوبون في صفحة الدفع قبل إتمام الحجز. سيتم تطبيق الخصم تلقائياً على المبلغ الإجمالي."
  },
  
  // الإلغاء والاسترداد
  {
    category: "الإلغاء والاسترداد",
    question: "ما هي سياسة الإلغاء؟",
    answer: "تختلف سياسة الإلغاء حسب كل خدمة. بشكل عام: الإلغاء قبل 7 أيام يمنحك استرداد كامل، قبل 3-6 أيام استرداد 50%، وأقل من 3 أيام لا يوجد استرداد."
  },
  {
    category: "الإلغاء والاسترداد",
    question: "كيف يمكنني إلغاء حجزي؟",
    answer: "يمكنك إلغاء الحجز من خلال لوحة التحكم الخاصة بك. اذهب إلى 'حجوزاتي'، اختر الحجز، ثم اضغط على 'إلغاء الحجز'. ستتلقى تأكيداً بالإلغاء فوراً."
  },
  {
    category: "الإلغاء والاسترداد",
    question: "متى سأستلم المبلغ المسترد؟",
    answer: "عادةً ما يستغرق استرداد المبلغ من 5 إلى 10 أيام عمل حسب البنك الخاص بك. ستتم معالجة الاسترداد فوراً من جانبنا."
  },
  
  // الحساب والأمان
  {
    category: "الحساب والأمان",
    question: "كيف أقوم بإنشاء حساب؟",
    answer: "يمكنك إنشاء حساب بالنقر على 'تسجيل الدخول' في أعلى الصفحة، ثم اختيار 'إنشاء حساب جديد'. ستحتاج فقط إلى بريدك الإلكتروني ورقم هاتفك."
  },
  {
    category: "الحساب والأمان",
    question: "هل معلوماتي الشخصية آمنة؟",
    answer: "نعم، نحن نستخدم أحدث تقنيات التشفير لحماية معلوماتك. جميع البيانات محمية وفقاً لأعلى معايير الأمان. راجع سياسة الخصوصية للمزيد من التفاصيل."
  },
  {
    category: "الحساب والأمان",
    question: "نسيت كلمة المرور، ماذا أفعل؟",
    answer: "اضغط على 'نسيت كلمة المرور' في صفحة تسجيل الدخول. سنرسل لك رابطاً لإعادة تعيين كلمة المرور عبر بريدك الإلكتروني."
  },
  
  // الخدمات والموردين
  {
    category: "الخدمات والموردين",
    question: "كيف يتم اختيار الموردين؟",
    answer: "نختار الموردين بعناية بناءً على معايير صارمة تشمل الجودة، الاحترافية، والتقييمات. جميع الموردين معتمدون ومرخصون."
  },
  {
    category: "الخدمات والموردين",
    question: "هل يمكنني التواصل مع المورّد مباشرة؟",
    answer: "نعم، بعد تأكيد الحجز، يمكنك التواصل مع المورّد من خلال نظام الرسائل الداخلي في المنصة لتنسيق التفاصيل."
  },
  {
    category: "الخدمات والموردين",
    question: "كيف يمكنني تقييم الخدمة؟",
    answer: "بعد انتهاء الفعالية، ستتلقى دعوة لتقييم الخدمة. يمكنك كتابة مراجعة وإضافة صور وتقييم الخدمة بالنجوم من 1 إلى 5."
  },
  
  // برنامج الولاء والعروض
  {
    category: "برنامج الولاء والعروض",
    question: "ما هو برنامج الولاء؟",
    answer: "برنامج الولاء يمنحك نقاطاً مع كل حجز. يمكنك استبدال هذه النقاط بخصومات على حجوزاتك القادمة. كلما حجزت أكثر، كلما حصلت على مزايا أكبر."
  },
  {
    category: "برنامج الولاء والعروض",
    question: "كيف أحصل على العروض الخاصة؟",
    answer: "اشترك في نشرتنا البريدية وفعّل الإشعارات لتكون أول من يعلم بالعروض الخاصة والخصومات الموسمية."
  },
  
  // الدعم الفني
  {
    category: "الدعم الفني",
    question: "كيف يمكنني التواصل مع الدعم الفني؟",
    answer: "يمكنك التواصل معنا عبر البريد الإلكتروني support@almahfal.sa، أو الواتساب على +966 50 123 4567، أو من خلال نموذج 'اتصل بنا' في الموقع."
  },
  {
    category: "الدعم الفني",
    question: "ما هي ساعات عمل الدعم الفني؟",
    answer: "فريق الدعم الفني متاح من السبت إلى الخميس من 9 صباحاً حتى 9 مساءً. في حالات الطوارئ، يمكنك ترك رسالة وسنرد عليك في أقرب وقت ممكن."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");

  const categories = ["الكل", ...Array.from(new Set(faqData.map(item => item.category)))];
  
  const filteredFAQs = selectedCategory === "الكل" 
    ? faqData 
    : faqData.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-l from-[var(--mahfal-primary-dark)] to-[#5A0112] text-white py-16">
        <div className="container">
          <Link href="/" className="text-white/80 hover:text-white mb-4 inline-flex items-center gap-2 transition-colors">
              ← العودة للرئيسية
            </Link>
          <h1 className="text-4xl md:text-5xl font-bold mt-4">الأسئلة الشائعة</h1>
          <p className="text-white/90 mt-4 text-lg">
            إجابات على الأسئلة الأكثر شيوعاً حول منصة المحفل
          </p>
        </div>
      </header>

      {/* Content */}
      <div className="container py-16">
        <div className="max-w-4xl mx-auto">
          
          {/* Category Filter */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">التصنيفات</h2>
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-3 rounded-full font-medium transition-all ${
                    selectedCategory === category
                      ? "bg-[var(--mahfal-primary)] text-white shadow-lg"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {filteredFAQs.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-right bg-white hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <span className="text-sm text-[var(--mahfal-primary)] font-medium mb-1 block">
                      {item.category}
                    </span>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {item.question}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`w-6 h-6 text-gray-400 transition-transform flex-shrink-0 mr-4 ${
                      openIndex === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                
                {openIndex === index && (
                  <div className="px-6 py-5 bg-gray-50 border-t border-gray-200">
                    <p className="text-gray-700 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Contact Section */}
          <div className="mt-16 bg-gradient-to-l from-[var(--mahfal-primary-dark)]/10 to-[#5A0112]/10 rounded-lg p-8 border border-[var(--mahfal-primary)]/20">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              لم تجد إجابة لسؤالك؟
            </h2>
            <p className="text-gray-700 mb-6">
              فريق الدعم الفني لدينا جاهز لمساعدتك. لا تتردد في التواصل معنا!
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="mailto:support@almahfal.sa"
                className="px-6 py-3 bg-[var(--mahfal-primary)] text-white rounded-lg hover:bg-[var(--color-primary)] transition-colors font-medium"
              >
                راسلنا عبر البريد
              </a>
              <a
                href="https://wa.me/966501234567"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                تواصل عبر الواتساب
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
