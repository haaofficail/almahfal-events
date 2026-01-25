import { Link } from "wouter";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-l from-[#7F011A] to-[#5A0112] text-white py-16">
        <div className="container">
          <Link href="/">
            <a className="text-white/80 hover:text-white mb-4 inline-flex items-center gap-2 transition-colors">
              ← العودة للرئيسية
            </a>
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold mt-4">شروط الاستخدام</h1>
          <p className="text-white/90 mt-4 text-lg">
            آخر تحديث: {new Date().toLocaleDateString('ar-SA')}
          </p>
        </div>
      </header>

      {/* Content */}
      <div className="container py-16">
        <div className="max-w-4xl mx-auto prose prose-lg prose-slate">
          
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">مقدمة</h2>
            <p className="text-gray-700 leading-relaxed">
              مرحباً بك في منصة المحفل. باستخدامك لهذه المنصة، فإنك توافق على الالتزام بشروط الاستخدام هذه. يرجى قراءة هذه الشروط بعناية قبل استخدام خدماتنا. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">1. التعريفات</h2>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li><strong>"المنصة":</strong> تشير إلى موقع المحفل الإلكتروني وجميع خدماته</li>
              <li><strong>"المستخدم":</strong> أي شخص يستخدم المنصة، سواء كان عميلاً أو مورداً</li>
              <li><strong>"الخدمة":</strong> أي فعالية أو مناسبة أو خدمة متاحة للحجز عبر المنصة</li>
              <li><strong>"الحجز":</strong> عملية حجز خدمة من خلال المنصة</li>
              <li><strong>"المورّد":</strong> مقدم الخدمة أو الفعالية</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">2. الأهلية</h2>
            <p className="text-gray-700 leading-relaxed">
              يجب أن يكون عمرك 18 عاماً على الأقل لاستخدام هذه المنصة. باستخدامك للمنصة، فإنك تقر وتضمن أنك تستوفي هذا المتطلب وأن جميع المعلومات التي تقدمها صحيحة ودقيقة وكاملة.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">3. التسجيل والحساب</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              لاستخدام بعض ميزات المنصة، قد تحتاج إلى إنشاء حساب. أنت مسؤول عن:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>الحفاظ على سرية معلومات حسابك وكلمة المرور</li>
              <li>جميع الأنشطة التي تحدث تحت حسابك</li>
              <li>إخطارنا فوراً بأي استخدام غير مصرح به لحسابك</li>
              <li>تحديث معلوماتك الشخصية للحفاظ على دقتها</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">4. الحجوزات والمدفوعات</h2>
            
            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">4.1 عملية الحجز</h3>
            <p className="text-gray-700 leading-relaxed">
              عند إجراء حجز عبر المنصة، فإنك تدخل في عقد ملزم مع المورّد. المنصة تعمل كوسيط فقط ولا تتحمل مسؤولية تنفيذ الخدمة.
            </p>

            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">4.2 الأسعار</h3>
            <p className="text-gray-700 leading-relaxed">
              جميع الأسعار المعروضة بالريال السعودي وتشمل ضريبة القيمة المضافة ما لم يُذكر خلاف ذلك. نحتفظ بالحق في تغيير الأسعار في أي وقت دون إشعار مسبق.
            </p>

            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">4.3 الدفع</h3>
            <p className="text-gray-700 leading-relaxed">
              يجب إتمام الدفع في وقت الحجز أو حسب شروط الدفع المحددة. نقبل طرق الدفع المختلفة بما في ذلك البطاقات الائتمانية والتحويل البنكي.
            </p>

            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">4.4 الإلغاء والاسترداد</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              تخضع سياسات الإلغاء والاسترداد لشروط كل مورّد. بشكل عام:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>الإلغاء قبل 7 أيام: استرداد كامل</li>
              <li>الإلغاء قبل 3-6 أيام: استرداد 50%</li>
              <li>الإلغاء قبل أقل من 3 أيام: لا يوجد استرداد</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              قد تختلف هذه السياسة حسب الخدمة. يرجى مراجعة شروط الإلغاء الخاصة بكل حجز.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">5. استخدام المنصة</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              أنت توافق على استخدام المنصة فقط للأغراض القانونية والمشروعة. يُحظر عليك:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>انتهاك أي قوانين محلية أو وطنية أو دولية</li>
              <li>نشر محتوى مسيء أو تشهيري أو غير قانوني</li>
              <li>محاولة الوصول غير المصرح به إلى المنصة أو أنظمتها</li>
              <li>التدخل في عمل المنصة أو تعطيلها</li>
              <li>استخدام المنصة لأي أغراض احتيالية</li>
              <li>انتحال شخصية أي شخص أو كيان آخر</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">6. المحتوى والملكية الفكرية</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              جميع المحتويات على المنصة، بما في ذلك النصوص والصور والشعارات والرسومات، محمية بموجب حقوق الملكية الفكرية. أنت توافق على:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>عدم نسخ أو توزيع أو تعديل أي محتوى دون إذن مسبق</li>
              <li>عدم استخدام المحتوى لأغراض تجارية</li>
              <li>احترام حقوق الملكية الفكرية لجميع الأطراف</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">7. التقييمات والمراجعات</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              يمكنك نشر تقييمات ومراجعات للخدمات التي استخدمتها. بنشرك لمحتوى، فإنك:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>تمنحنا ترخيصاً غير حصري لاستخدام ونشر المحتوى</li>
              <li>تضمن أن المحتوى صحيح ولا ينتهك حقوق الآخرين</li>
              <li>توافق على أننا قد نحذف أي محتوى غير مناسب</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">8. إخلاء المسؤولية</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              المنصة مقدمة "كما هي" و"حسب التوفر". نحن لا نقدم أي ضمانات، صريحة أو ضمنية، بما في ذلك:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>دقة أو اكتمال المعلومات على المنصة</li>
              <li>جودة الخدمات المقدمة من الموردين</li>
              <li>عدم انقطاع أو خلو المنصة من الأخطاء</li>
              <li>أمان المعلومات المرسلة عبر الإنترنت</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">9. حدود المسؤولية</h2>
            <p className="text-gray-700 leading-relaxed">
              لن نكون مسؤولين عن أي أضرار مباشرة أو غير مباشرة أو عرضية أو تبعية أو خاصة ناتجة عن استخدامك للمنصة أو عدم قدرتك على استخدامها، بما في ذلك على سبيل المثال لا الحصر، فقدان البيانات أو الأرباح أو الأضرار الأخرى.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">10. التعويض</h2>
            <p className="text-gray-700 leading-relaxed">
              أنت توافق على تعويضنا والدفاع عنا وحمايتنا من أي مطالبات أو خسائر أو أضرار أو التزامات أو نفقات ناشئة عن استخدامك للمنصة أو انتهاكك لهذه الشروط أو انتهاكك لأي حقوق لطرف ثالث.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">11. التغييرات على الشروط</h2>
            <p className="text-gray-700 leading-relaxed">
              نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سنخطرك بأي تغييرات جوهرية عن طريق نشر الشروط الجديدة على هذه الصفحة. استمرارك في استخدام المنصة بعد نشر التغييرات يعني موافقتك على الشروط المعدلة.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">12. إنهاء الحساب</h2>
            <p className="text-gray-700 leading-relaxed">
              نحتفظ بالحق في تعليق أو إنهاء حسابك في أي وقت، دون إشعار مسبق، إذا اعتقدنا أنك انتهكت هذه الشروط أو إذا كان ذلك ضرورياً لحماية المنصة أو مستخدميها.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">13. القانون الحاكم</h2>
            <p className="text-gray-700 leading-relaxed">
              تخضع هذه الشروط وتُفسر وفقاً لقوانين المملكة العربية السعودية. أي نزاع ينشأ عن هذه الشروط يخضع للاختصاص الحصري للمحاكم السعودية.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#7F011A] mb-6">14. اتصل بنا</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              إذا كان لديك أي أسئلة حول شروط الاستخدام هذه، يرجى التواصل معنا:
            </p>
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <p className="text-gray-700 mb-2"><strong>البريد الإلكتروني:</strong> support@almahfal.sa</p>
              <p className="text-gray-700 mb-2"><strong>الهاتف:</strong> +966 50 123 4567</p>
              <p className="text-gray-700"><strong>العنوان:</strong> الرياض، المملكة العربية السعودية</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
