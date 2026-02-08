import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Store, Calendar, DollarSign, BarChart3, Users, FileText, Bell, Globe,
  Shield, Settings, CreditCard, MessageSquare, Smartphone, Package,
  TrendingUp, Award, Clock, Eye, Target, Zap, CheckCircle2, Star
} from "lucide-react";
import { useState } from "react";

const BUSINESS_TYPES = [
  { icon: Store, label: "قاعات الأفراح" },
  { icon: Calendar, label: "استوديوهات التصوير" },
  { icon: Package, label: "الضيافة والتموين" },
  { icon: Award, label: "الديكور والزهور" },
  { icon: Users, label: "الترفيه والإنشاد" },
  { icon: Store, label: "الأزياء والعبايات" },
  { icon: Package, label: "الحلويات والكيك" },
  { icon: Calendar, label: "النقل والليموزين" },
  { icon: Zap, label: "الصوت والإضاءة" },
  { icon: Globe, label: "المتاجر الإلكترونية" },
  { icon: Award, label: "الهدايا والتغليف" },
  { icon: Users, label: "تنظيم الحفلات" },
];

const FEATURES = [
  { icon: BarChart3, title: "لوحة تحكم ذكية", desc: "واجهة سهلة مع رؤية شاملة لكل أعمالك" },
  { icon: Calendar, title: "إدارة الحجوزات", desc: "نظام حجز متطور يمنع التضارب تلقائياً" },
  { icon: Package, title: "إدارة المنتجات", desc: "أضف منتجاتك وخدماتك مع صور وأسعار" },
  { icon: DollarSign, title: "المحفظة المالية", desc: "تتبع إيراداتك ومصروفاتك بدقة" },
  { icon: FileText, title: "الفوترة الإلكترونية", desc: "فواتير متوافقة مع هيئة الزكاة" },
  { icon: TrendingUp, title: "تقارير وتحليلات", desc: "إحصائيات تفصيلية لقرارات ذكية" },
  { icon: Users, title: "إدارة العملاء", desc: "قاعدة بيانات عملائك مع سجل كامل" },
  { icon: Bell, title: "تنبيهات فورية", desc: "إشعارات للحجوزات والمدفوعات" },
  { icon: Globe, title: "متجر إلكتروني", desc: "واجهة عرض احترافية لعملائك" },
  { icon: CreditCard, title: "الدفع الإلكتروني", desc: "استقبل المدفوعات أونلاين" },
  { icon: MessageSquare, title: "التواصل المباشر", desc: "دردشة مع العملاء من النظام" },
  { icon: Settings, title: "إعدادات مرنة", desc: "خصص النظام حسب احتياجاتك" },
  { icon: Globe, title: "رابط مخصص", desc: "رابط خاص لمنشأتك" },
  { icon: Smartphone, title: "متوافق مع الجوال", desc: "يعمل على جميع الأجهزة" },
  { icon: Shield, title: "حماية وأمان", desc: "بياناتك محمية بأعلى المعايير" },
  { icon: Users, title: "دعم فني", desc: "فريق دعم جاهز لمساعدتك" },
];

const STEPS = [
  { num: "1", title: "سجّل منشأتك", desc: "في دقائق معدودة" },
  { num: "2", title: "أضف خدماتك", desc: "حدد أسعارك وتفاصيلك" },
  { num: "3", title: "استقبل الحجوزات", desc: "ابدأ العمل فوراً" },
  { num: "4", title: "نمِّ أعمالك", desc: "تابع وطوّر" },
];

const TESTIMONIALS = [
  { quote: "نسق غيّر طريقة إدارتي للحجوزات. زادت حجوزاتي 40%!", initial: "م", name: "محمد الشمري", business: "قاعة الماسة" },
  { quote: "النظام سهل والدعم ممتاز. أنصح كل مقدم خدمة.", initial: "س", name: "سارة العتيبي", business: "شركة تنظيم حفلات" },
  { quote: "لوحة التحكم شاملة والتقارير تساعدني على فهم أدائي.", initial: "ع", name: "عبدالله القحطاني", business: "استوديو تصوير" },
];

export default function VendorsInfo() {
  const [formData, setFormData] = useState({
    facilityName: "",
    businessType: "",
    ownerName: "",
    city: "",
    phone: "",
    email: "",
    terms: false,
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href="/">
                <span className="text-2xl font-bold text-[var(--nasaq-primary)]">نسق</span>
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link href="/"><span className="text-gray-700 hover:text-[var(--nasaq-primary)] transition-colors text-sm">الرئيسية</span></Link>
                <Link href="/vendors-info"><span className="text-gray-700 hover:text-[var(--nasaq-primary)] transition-colors text-sm">انضم كمورد</span></Link>
                <Link href="/nasaq"><span className="text-gray-700 hover:text-[var(--nasaq-primary)] transition-colors text-sm">تسجيل الدخول</span></Link>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/nasaq"><Button className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white text-sm px-6">ابدأ مجاناً</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-gray-50 to-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-block bg-[var(--nasaq-primary)]/10 border border-[var(--nasaq-primary)]/20 rounded-full px-6 py-2 mb-8">
              <span className="text-sm text-[var(--nasaq-primary)]">⭐ نظام إدارة أعمال متكامل</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">أدِر أعمالك بـ<span className="text-[var(--nasaq-primary)]">ذكاء</span></h1>
            <p className="text-xl text-gray-600 mb-10 leading-relaxed">
              نظام متكامل لإدارة الحجوزات والمبيعات والعملاء. كل ما تحتاجه في مكان واحد.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link href="/nasaq">
                <Button size="lg" className="bg-[var(--nasaq-primary)] text-white hover:bg-[var(--nasaq-primary-hover)] text-lg px-8 py-6">
                  ابدأ مجاناً
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-[var(--nasaq-primary)] text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]/10 text-lg px-8 py-6">
                اكتشف المميزات
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { value: "+500", label: "مورد نشط" },
                { value: "+10K", label: "حجز شهري" },
                { value: "+5M", label: "ريال معاملات" },
                { value: "98%", label: "رضا العملاء" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-[var(--nasaq-primary)] mb-2">{stat.value}</div>
                  <div className="text-gray-600 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Business Types */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">لكل نشاط تجاري</h2>
            <p className="text-gray-600">نسق يخدم جميع أنواع الأنشطة</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
            {BUSINESS_TYPES.map((type, i) => (
              <Card key={i} className="p-6 text-center hover:shadow-md transition-shadow bg-white border border-gray-200">
                <type.icon className="w-8 h-8 mx-auto mb-3 text-[var(--nasaq-primary)]" />
                <div className="text-sm font-medium text-gray-700">{type.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-block bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)] px-4 py-1 rounded-full text-sm mb-4">
              ⚡ مميزات شاملة
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">كل ما تحتاجه لإدارة أعمالك</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">نظام متكامل يغطي جميع جوانب عملك من الحجوزات إلى التقارير</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {FEATURES.map((feature, i) => (
              <Card key={i} className="p-6 border border-gray-200 hover:border-[var(--nasaq-primary)] hover:shadow-md transition-all bg-white">
                <feature.icon className="w-10 h-10 text-[var(--nasaq-primary)] mb-4" />
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">ابدأ في 4 خطوات</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {STEPS.map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 bg-[var(--nasaq-primary)] text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">الباقات والأسعار</h2>
            <p className="text-gray-600">اختر الباقة المناسبة</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Starter */}
            <Card className="p-8 border-2 border-gray-200 bg-white">
              <h3 className="text-xl font-bold mb-2">المبتدئ</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">0</span>
                <span className="text-gray-600 mr-2">مجاناً</span>
              </div>
              <ul className="space-y-3 mb-8">
                {["منشأة واحدة", "5 خدمات", "لوحة تحكم أساسية", "استقبال الحجوزات", "تنبيهات أساسية", "الظهور في السوق", "الفوترة الإلكترونية", "الدعم المميز"].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-[var(--nasaq-primary)] flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/nasaq">
                <Button className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white">ابدأ مجاناً</Button>
              </Link>
            </Card>

            {/* Pro */}
            <Card className="p-8 border-2 border-[var(--nasaq-primary)] bg-white relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[var(--nasaq-primary)] text-white px-4 py-1 rounded-full text-sm">
                الأكثر شيوعاً
              </div>
              <h3 className="text-xl font-bold mb-2">الاحترافي</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">199</span>
                <span className="text-gray-600 mr-2">ر.س</span>
                <span className="text-sm text-gray-500">شهرياً</span>
              </div>
              <ul className="space-y-3 mb-8">
                {["منشأة واحدة", "خدمات غير محدودة", "لوحة تحكم متكاملة", "الظهور في السوق", "الفوترة الإلكترونية", "5 مستخدمين", "تقارير متقدمة", "دعم أولوية", "مدير حساب مخصص"].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-[var(--nasaq-primary)] flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/nasaq">
                <Button className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white">اشترك الآن</Button>
              </Link>
            </Card>

            {/* Enterprise */}
            <Card className="p-8 border-2 border-gray-200 bg-white">
              <h3 className="text-xl font-bold mb-2">المؤسسي</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">499</span>
                <span className="text-gray-600 mr-2">ر.س</span>
                <span className="text-sm text-gray-500">شهرياً</span>
              </div>
              <ul className="space-y-3 mb-8">
                {["منشآت غير محدودة", "خدمات غير محدودة", "الظهور المميز", "دعم VIP", "مدير حساب مخصص", "تكامل API", "تقارير مخصصة", "تدريب الفريق"].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-[var(--nasaq-primary)] flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/nasaq">
                <Button className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white">تواصل معنا</Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">ماذا يقول عملاؤنا</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {TESTIMONIALS.map((testimonial, i) => (
              <Card key={i} className="p-6 bg-white border border-gray-200">
                <p className="text-gray-700 mb-6 italic">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[var(--nasaq-primary)] text-white rounded-full flex items-center justify-center font-bold text-xl">
                    {testimonial.initial}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.business}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">سجّل منشأتك الآن</h2>
              <p className="text-gray-600">ابدأ مجاناً وطوّر أعمالك</p>
            </div>
            <Card className="p-8 bg-white">
              <form className="space-y-6">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">اسم المنشأة *</label>
                  <input
                    type="text"
                    placeholder="مثال: قاعة الماسة"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--nasaq-primary)] text-gray-900"
                    value={formData.facilityName}
                    onChange={(e) => setFormData({...formData, facilityName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">نوع النشاط *</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--nasaq-primary)] text-gray-900">
                    <option>اختر</option>
                    <option>قاعات ومناسبات</option>
                    <option>تصوير</option>
                    <option>ضيافة وتموين</option>
                    <option>ديكور وزهور</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">اسم المالك *</label>
                  <input
                    type="text"
                    placeholder="الاسم الكامل"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--nasaq-primary)] text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">المدينة *</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--nasaq-primary)] text-gray-900">
                    <option>اختر</option>
                    <option>الرياض</option>
                    <option>جدة</option>
                    <option>مكة</option>
                    <option>المدينة</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">رقم الجوال *</label>
                  <input
                    type="tel"
                    placeholder="05xxxxxxxx"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--nasaq-primary)] text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">البريد الإلكتروني *</label>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--nasaq-primary)] text-gray-900"
                  />
                </div>
                <div className="flex items-start gap-2">
                  <input type="checkbox" id="terms" className="mt-1" />
                  <label htmlFor="terms" className="text-sm text-gray-700">
                    أوافق على <Link href="/terms"><span className="text-[var(--nasaq-primary)] underline">الشروط والأحكام</span></Link>
                  </label>
                </div>
                <Button className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white py-6 text-lg">
                  سجّل الآن
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-xl mb-4">نَسق</h3>
              <p className="text-white/60 text-sm">نظام متكامل لإدارة أعمال الموردين — حجوزات، فواتير، تقارير مالية.</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">التنقل</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link href="/"><span className="hover:text-white">الرئيسية</span></Link></li>
                <li><Link href="/vendors-info"><span className="hover:text-white">انضم كمورد</span></Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">روابط مهمة</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link href="/about"><span className="hover:text-white">عن المنصة</span></Link></li>
                <li><Link href="/terms"><span className="hover:text-white">الشروط والأحكام</span></Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">الأنظمة</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link href="/mahfal"><span className="hover:text-white">محفل — للعملاء</span></Link></li>
                <li><Link href="/marketplace"><span className="hover:text-white">السوق — للتصفح والحجز</span></Link></li>
                <li><Link href="/nasaq"><span className="hover:text-white">نسق — للموردين</span></Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-sm text-white/60">
            <p>© 2026 محفل®. جميع الحقوق محفوظة.</p>
            <p className="mt-2">
              <Link href="/"><span className="hover:text-white">الصفحة الرئيسية</span></Link>
              {" • "}
              مدعوم بنظام نسق®
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
