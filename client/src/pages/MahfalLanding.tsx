import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle, Heart, Sparkles, Star, Users, Zap } from "lucide-react";
import { Link } from "wouter";

export default function MahfalLanding() {
  return (
    <div className="min-h-screen bg-white" dir="rtl">
      
      {/* ═══════════════════════════════════════════════════════════════════════
          Hero Section - القسم الرئيسي
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden bg-gradient-to-br from-[#8B1538]/5 via-white to-[#F59E0B]/5">
        {/* خلفية ديناميكية */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,21,56,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(245,158,11,0.08),transparent_50%)]"></div>
        
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-[#8B1538]/10 backdrop-blur-sm text-[#8B1538] text-sm px-4 py-2 rounded-full mb-6 border border-[#8B1538]/20">
              <Sparkles className="w-4 h-4" />
              منصة تنظيم المناسبات الفاخرة
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              نظّم مناسبتك بـ<span className="bg-gradient-to-l from-[#8B1538] to-[#F59E0B] bg-clip-text text-transparent">احترافية</span>
            </h1>
            <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
              من التخطيط إلى التنفيذ، محفل يساعدك في تنظيم مناسباتك وحفلاتك بكل سهولة واحترافية.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/create-event">
                <Button size="lg" className="bg-gradient-to-l from-[#8B1538] to-[#A01D48] hover:shadow-xl transition-all duration-300 text-lg px-8 py-6 rounded-xl">
                  <Calendar className="w-5 h-5 ml-2" />
                  ابدأ التخطيط الآن
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button size="lg" variant="outline" className="border-2 border-[#8B1538] text-[#8B1538] hover:bg-[#8B1538]/5 text-lg px-8 py-6 rounded-xl">
                  <Zap className="w-5 h-5 ml-2" />
                  تصفح السوق
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          المميزات الرئيسية
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              لماذا محفل؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              نوفر لك كل ما تحتاجه لتنظيم مناسبة لا تُنسى
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* ميزة 1 */}
            <div className="group p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:border-[#8B1538]/30 hover:shadow-xl transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8B1538] to-[#A01D48] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">تخطيط ذكي</h3>
              <p className="text-gray-600 leading-relaxed">
                خطط لمناسبتك بسهولة مع أدوات ذكية لإدارة المهام والميزانية والضيوف
              </p>
            </div>

            {/* ميزة 2 */}
            <div className="group p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:border-[#F59E0B]/30 hover:shadow-xl transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">إدارة الضيوف</h3>
              <p className="text-gray-600 leading-relaxed">
                أرسل الدعوات وتتبع الحضور وإدارة RSVP بكل سهولة واحترافية
              </p>
            </div>

            {/* ميزة 3 */}
            <div className="group p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:border-[#8B1538]/30 hover:shadow-xl transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8B1538] to-[#A01D48] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Star className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">سوق متكامل</h3>
              <p className="text-gray-600 leading-relaxed">
                اكتشف أفضل الموردين والخدمات واحجز مباشرة من خلال المنصة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          كيف يعمل محفل؟
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              كيف يعمل محفل؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              ثلاث خطوات بسيطة لمناسبة مثالية
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* خطوة 1 */}
            <div className="relative p-8 rounded-2xl bg-white border-2 border-[#8B1538]/20 hover:shadow-xl transition-all duration-300">
              <div className="absolute -top-5 -right-5 w-12 h-12 rounded-full bg-gradient-to-br from-[#8B1538] to-[#A01D48] flex items-center justify-center text-white font-bold text-xl shadow-lg">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-4">أنشئ مناسبتك</h3>
              <p className="text-gray-600 leading-relaxed">
                حدد نوع المناسبة، التاريخ، عدد الضيوف، والميزانية
              </p>
            </div>

            {/* خطوة 2 */}
            <div className="relative p-8 rounded-2xl bg-white border-2 border-[#F59E0B]/20 hover:shadow-xl transition-all duration-300">
              <div className="absolute -top-5 -right-5 w-12 h-12 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center text-white font-bold text-xl shadow-lg">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-4">خطط وتصفح</h3>
              <p className="text-gray-600 leading-relaxed">
                استخدم أدوات التخطيط الذكية وتصفح السوق لاختيار الموردين
              </p>
            </div>

            {/* خطوة 3 */}
            <div className="relative p-8 rounded-2xl bg-white border-2 border-[#8B1538]/20 hover:shadow-xl transition-all duration-300">
              <div className="absolute -top-5 -right-5 w-12 h-12 rounded-full bg-gradient-to-br from-[#8B1538] to-[#A01D48] flex items-center justify-center text-white font-bold text-xl shadow-lg">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-4">نفّذ واستمتع</h3>
              <p className="text-gray-600 leading-relaxed">
                تابع التنفيذ وتأكد من سير كل شيء حسب الخطة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          الشهادات
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ماذا يقول عملاؤنا؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              آلاف العملاء نظموا مناسباتهم بنجاح مع محفل
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* شهادة 1 */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-[#F59E0B] text-[#F59E0B]" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "محفل سهّل علي تنظيم حفل زفافي بشكل كامل. كل شيء في مكان واحد!"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B1538] to-[#A01D48] flex items-center justify-center text-white font-bold">
                  س
                </div>
                <div>
                  <p className="font-bold text-gray-900">سارة أحمد</p>
                  <p className="text-sm text-gray-600">حفل زفاف</p>
                </div>
              </div>
            </div>

            {/* شهادة 2 */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-[#F59E0B] text-[#F59E0B]" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "التخطيط الذكي والسوق المتكامل وفّرا علي الكثير من الوقت والجهد"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center text-white font-bold">
                  م
                </div>
                <div>
                  <p className="font-bold text-gray-900">محمد الشمري</p>
                  <p className="text-sm text-gray-600">حفل تخرج</p>
                </div>
              </div>
            </div>

            {/* شهادة 3 */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-[#F59E0B] text-[#F59E0B]" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "منصة احترافية ومنظمة، أنصح بها كل من يريد تنظيم مناسبة مميزة"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B1538] to-[#A01D48] flex items-center justify-center text-white font-bold">
                  ن
                </div>
                <div>
                  <p className="font-bold text-gray-900">نورة العتيبي</p>
                  <p className="text-sm text-gray-600">حفل عيد ميلاد</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          CTA النهائي
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#8B1538] to-[#A01D48] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <Heart className="w-16 h-16 mx-auto mb-6 text-[#F59E0B]" />
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            جاهز لتنظيم مناسبتك القادمة؟
          </h2>
          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            انضم لآلاف العملاء الذين نظموا مناسباتهم بنجاح مع محفل
          </p>
          <Link href="/create-event">
            <Button size="lg" className="bg-white text-[#8B1538] hover:bg-gray-100 text-lg px-8 py-6 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300">
              <Sparkles className="w-5 h-5 ml-2" />
              ابدأ الآن مجاناً
            </Button>
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Footer
          ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* العمود 1 */}
            <div>
              <h3 className="text-xl font-bold mb-4 text-[#F59E0B]">محفل</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                منصة تنظيم المناسبات والحفلات الفاخرة
              </p>
            </div>

            {/* العمود 2 */}
            <div>
              <h4 className="font-bold mb-4">التنقل</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/"><a className="text-gray-400 hover:text-white transition-colors">الرئيسية</a></Link></li>
                <li><Link href="/create-event"><a className="text-gray-400 hover:text-white transition-colors">إنشاء مناسبة</a></Link></li>
                <li><Link href="/marketplace"><a className="text-gray-400 hover:text-white transition-colors">السوق</a></Link></li>
              </ul>
            </div>

            {/* العمود 3 */}
            <div>
              <h4 className="font-bold mb-4">روابط مهمة</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about"><a className="text-gray-400 hover:text-white transition-colors">من نحن</a></Link></li>
                <li><Link href="/terms"><a className="text-gray-400 hover:text-white transition-colors">الشروط والأحكام</a></Link></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">سياسة الخصوصية</a></li>
              </ul>
            </div>

            {/* العمود 4 */}
            <div>
              <h4 className="font-bold mb-4">الأنظمة</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/mahfal"><a className="text-gray-400 hover:text-white transition-colors">محفل — للعملاء</a></Link></li>
                <li><Link href="/marketplace"><a className="text-gray-400 hover:text-white transition-colors">السوق — للتصفح والحجز</a></Link></li>
                <li><Link href="/nasaq"><a className="text-gray-400 hover:text-white transition-colors">نسق — للموردين</a></Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">© 2026 محفل®. جميع الحقوق محفوظة.</p>
            <Link href="/">
              <a className="text-gray-400 hover:text-white text-sm transition-colors">
                الصفحة الرئيسية
              </a>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
