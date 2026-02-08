import { Link } from "wouter";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-l from-[var(--mahfal-primary-dark)] to-[#5A0112] text-white py-16">
        <div className="container">
          <Link href="/" className="text-white/80 hover:text-white mb-4 inline-flex items-center gap-2 transition-colors">
              ← العودة للرئيسية
            </Link>
          <h1 className="text-4xl md:text-5xl font-bold mt-4">سياسة الخصوصية</h1>
          <p className="text-white/90 mt-4 text-lg">
            آخر تحديث: {new Date().toLocaleDateString('ar-SA')}
          </p>
        </div>
      </header>

      {/* Content */}
      <div className="container py-16">
        <div className="max-w-4xl mx-auto prose prose-lg prose-slate">
          
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">مقدمة</h2>
            <p className="text-gray-700 leading-relaxed">
              نحن في منصة المحفل نلتزم بحماية خصوصيتك وبياناتك الشخصية. توضح هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا للمعلومات التي تقدمها لنا عند استخدام منصتنا لحجز الفعاليات والمناسبات.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">المعلومات التي نجمعها</h2>
            
            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">1. المعلومات الشخصية</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              عند التسجيل في المنصة أو إجراء حجز، قد نجمع المعلومات التالية:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>الاسم الكامل</li>
              <li>عنوان البريد الإلكتروني</li>
              <li>رقم الهاتف</li>
              <li>العنوان (إذا لزم الأمر)</li>
              <li>معلومات الدفع (تُعالج بشكل آمن عبر بوابات دفع معتمدة)</li>
            </ul>

            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">2. معلومات الاستخدام</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              نجمع معلومات حول كيفية استخدامك للمنصة، بما في ذلك:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>عنوان IP</li>
              <li>نوع المتصفح والجهاز</li>
              <li>الصفحات التي تزورها</li>
              <li>الوقت المستغرق في كل صفحة</li>
              <li>تفاعلاتك مع المحتوى</li>
            </ul>

            <h3 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">3. ملفات تعريف الارتباط (Cookies)</h3>
            <p className="text-gray-700 leading-relaxed">
              نستخدم ملفات تعريف الارتباط لتحسين تجربتك على المنصة، وتذكر تفضيلاتك، وتحليل استخدام الموقع. يمكنك التحكم في ملفات تعريف الارتباط من خلال إعدادات المتصفح الخاص بك.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">كيفية استخدام معلوماتك</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              نستخدم المعلومات التي نجمعها للأغراض التالية:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>معالجة حجوزاتك ومدفوعاتك</li>
              <li>إرسال تأكيدات الحجز والتذكيرات</li>
              <li>تحسين خدماتنا وتجربة المستخدم</li>
              <li>التواصل معك بشأن طلباتك أو استفساراتك</li>
              <li>إرسال عروض وتحديثات تسويقية (بموافقتك)</li>
              <li>الامتثال للمتطلبات القانونية</li>
              <li>منع الاحتيال وضمان أمان المنصة</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">مشاركة المعلومات</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              نحن لا نبيع أو نؤجر معلوماتك الشخصية لأطراف ثالثة. قد نشارك معلوماتك فقط في الحالات التالية:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li><strong>مقدمو الخدمات:</strong> مع الموردين الذين حجزت خدماتهم لتنفيذ الحجز</li>
              <li><strong>معالجو الدفع:</strong> مع بوابات الدفع المعتمدة لمعالجة المدفوعات بشكل آمن</li>
              <li><strong>مقدمو الخدمات التقنية:</strong> مع شركاء تقنيين يساعدوننا في تشغيل المنصة</li>
              <li><strong>الامتثال القانوني:</strong> عندما يتطلب القانون ذلك أو لحماية حقوقنا</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">حماية معلوماتك</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              نتخذ تدابير أمنية صارمة لحماية معلوماتك الشخصية، بما في ذلك:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li>تشفير البيانات باستخدام بروتوكول SSL/TLS</li>
              <li>تخزين آمن للبيانات في خوادم محمية</li>
              <li>الوصول المحدود للبيانات للموظفين المصرح لهم فقط</li>
              <li>مراقبة مستمرة للأنشطة المشبوهة</li>
              <li>تحديثات أمنية منتظمة</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">حقوقك</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              لديك الحقوق التالية فيما يتعلق بمعلوماتك الشخصية:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mr-6">
              <li><strong>الوصول:</strong> طلب نسخة من معلوماتك الشخصية</li>
              <li><strong>التصحيح:</strong> تحديث أو تصحيح معلوماتك غير الدقيقة</li>
              <li><strong>الحذف:</strong> طلب حذف معلوماتك الشخصية</li>
              <li><strong>الاعتراض:</strong> الاعتراض على معالجة معلوماتك</li>
              <li><strong>إلغاء الاشتراك:</strong> إلغاء الاشتراك في الرسائل التسويقية</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              لممارسة أي من هذه الحقوق، يرجى التواصل معنا عبر البريد الإلكتروني أو من خلال صفحة "اتصل بنا".
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">الاحتفاظ بالبيانات</h2>
            <p className="text-gray-700 leading-relaxed">
              نحتفظ بمعلوماتك الشخصية طالما كان حسابك نشطاً أو حسب الحاجة لتقديم خدماتنا. قد نحتفظ ببعض المعلومات لفترة أطول للامتثال للالتزامات القانونية، أو حل النزاعات، أو إنفاذ اتفاقياتنا.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">خصوصية الأطفال</h2>
            <p className="text-gray-700 leading-relaxed">
              منصتنا غير موجهة للأطفال دون سن 18 عاماً. نحن لا نجمع عن قصد معلومات شخصية من الأطفال. إذا علمنا أننا جمعنا معلومات من طفل، سنتخذ خطوات لحذف تلك المعلومات فوراً.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">التغييرات على سياسة الخصوصية</h2>
            <p className="text-gray-700 leading-relaxed">
              قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سنخطرك بأي تغييرات جوهرية عن طريق نشر السياسة الجديدة على هذه الصفحة وتحديث تاريخ "آخر تحديث" أعلاه. ننصحك بمراجعة هذه السياسة بشكل دوري.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary)] mb-6">اتصل بنا</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              إذا كان لديك أي أسئلة أو استفسارات حول سياسة الخصوصية هذه، يرجى التواصل معنا:
            </p>
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <p className="text-gray-700 mb-2"><strong>البريد الإلكتروني:</strong> privacy@almahfal.sa</p>
              <p className="text-gray-700 mb-2"><strong>الهاتف:</strong> +966 50 123 4567</p>
              <p className="text-gray-700"><strong>العنوان:</strong> الرياض، المملكة العربية السعودية</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
