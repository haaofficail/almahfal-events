import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Store, TrendingUp, Users, Calendar, DollarSign, BarChart3, Shield, Zap,
  ArrowLeft, CheckCircle2, Star, Award, Clock, Globe, Bell, Settings,
  CreditCard, FileText, MessageSquare, Palette, MapPin, Gift,
  Smartphone, Lock, LayoutDashboard, Headphones, Percent, Package,
  ChevronDown, ChevronUp, Sparkles, Crown, Rocket, Heart, Target,
  BookOpen, Layers, PieChart, Briefcase, Eye, ThumbsUp
} from "lucide-react";
import { useState } from "react";

const FEATURES = [
  {
    category: "إدارة الحجوزات",
    icon: Calendar,
    color: "from-purple-500 to-violet-600",
    items: [
      { icon: Calendar, title: "تقويم ذكي", desc: "تقويم تفاعلي لإدارة جميع مواعيدك ومنع التعارضات" },
      { icon: Clock, title: "ساعات العمل المرنة", desc: "حدد ساعات عملك وأيام الإجازة بسهولة" },
      { icon: Bell, title: "تذكيرات تلقائية", desc: "إشعارات تلقائية للعملاء والموردين قبل الموعد" },
      { icon: Settings, title: "إعدادات الحجز المتقدمة", desc: "تحكم كامل في سياسات الإلغاء والتعديل والحد الأدنى" },
      { icon: Layers, title: "حجوزات متعددة", desc: "إدارة حجوزات متعددة في نفس اليوم بذكاء" },
      { icon: Smartphone, title: "حجز فوري", desc: "العملاء يحجزون مباشرة بدون انتظار تأكيد" },
    ]
  },
  {
    category: "الإدارة المالية",
    icon: DollarSign,
    color: "from-emerald-500 to-teal-600",
    items: [
      { icon: DollarSign, title: "محفظة رقمية", desc: "تتبع أرباحك ومدفوعاتك في مكان واحد" },
      { icon: FileText, title: "فواتير احترافية", desc: "إنشاء فواتير PDF احترافية تلقائياً لكل حجز" },
      { icon: CreditCard, title: "طرق دفع متعددة", desc: "قبول الدفع الإلكتروني والتحويل البنكي" },
      { icon: PieChart, title: "تقارير مالية", desc: "تقارير تفصيلية عن الإيرادات والمصروفات والأرباح" },
      { icon: Percent, title: "عمولات شفافة", desc: "عمولات واضحة ومنخفضة بدون رسوم مخفية" },
      { icon: Gift, title: "كوبونات وخصومات", desc: "أنشئ كوبونات خصم لجذب المزيد من العملاء" },
    ]
  },
  {
    category: "التسويق والظهور",
    icon: TrendingUp,
    color: "from-orange-500 to-amber-600",
    items: [
      { icon: Globe, title: "صفحة عرض احترافية", desc: "صفحة خاصة بمنشأتك مع رابط مخصص قابل للمشاركة" },
      { icon: Store, title: "ظهور في السوق", desc: "عرض خدماتك في سوق محفل أمام آلاف العملاء مجاناً" },
      { icon: Target, title: "عروض ترويجية", desc: "أنشئ عروض خاصة وموسمية لزيادة المبيعات" },
      { icon: Eye, title: "إحصائيات المشاهدات", desc: "تتبع عدد زوار صفحتك ومعدل التحويل" },
      { icon: Star, title: "نظام التقييمات", desc: "اجمع تقييمات العملاء لبناء سمعة قوية" },
      { icon: Award, title: "شارات الجودة", desc: "احصل على شارات تميز بناءً على أدائك" },
    ]
  },
  {
    category: "إدارة الخدمات",
    icon: Package,
    color: "from-blue-500 to-indigo-600",
    items: [
      { icon: Package, title: "خدمات متنوعة", desc: "أضف خدمات، باقات، منتجات، قوائم طعام، وبطاقات هدايا" },
      { icon: Palette, title: "تخصيص كامل", desc: "خصص كل خدمة بالصور والأسعار والشروط الخاصة" },
      { icon: Layers, title: "إضافات مرنة", desc: "أضف إضافات اختيارية لكل خدمة لزيادة الإيرادات" },
      { icon: BookOpen, title: "قوائم وباقات", desc: "أنشئ قوائم طعام وباقات مخصصة لكل مناسبة" },
      { icon: MapPin, title: "تسعير حسب المسافة", desc: "حدد أسعار مختلفة حسب موقع العميل" },
      { icon: Briefcase, title: "مشاريع متقدمة", desc: "إدارة مشاريع كبيرة مع فريق عمل متكامل" },
    ]
  },
  {
    category: "التواصل والدعم",
    icon: MessageSquare,
    color: "from-pink-500 to-rose-600",
    items: [
      { icon: MessageSquare, title: "رسائل مباشرة", desc: "تواصل مع عملائك مباشرة من داخل المنصة" },
      { icon: Bell, title: "إشعارات فورية", desc: "تنبيهات فورية لكل حجز جديد أو رسالة أو تقييم" },
      { icon: Headphones, title: "دعم فني متواصل", desc: "فريق دعم متخصص متاح لمساعدتك في أي وقت" },
      { icon: Users, title: "إدارة العملاء", desc: "قاعدة بيانات كاملة لعملائك مع سجل التعاملات" },
      { icon: ThumbsUp, title: "ردود سريعة", desc: "قوالب ردود جاهزة للأسئلة المتكررة" },
      { icon: Heart, title: "برنامج الولاء", desc: "كافئ عملائك المتكررين بنقاط ومكافآت" },
    ]
  },
  {
    category: "الأمان والتحكم",
    icon: Shield,
    color: "from-cyan-500 to-sky-600",
    items: [
      { icon: Shield, title: "حماية متقدمة", desc: "تشفير كامل للبيانات وحماية المعاملات المالية" },
      { icon: Lock, title: "صلاحيات الفريق", desc: "حدد صلاحيات كل عضو في فريقك بدقة" },
      { icon: LayoutDashboard, title: "لوحة تحكم شاملة", desc: "لوحة تحكم واحدة لإدارة كل شيء بسهولة" },
      { icon: BarChart3, title: "تحليلات متقدمة", desc: "بيانات وإحصائيات دقيقة لاتخاذ قرارات أفضل" },
      { icon: Settings, title: "إعدادات مرنة", desc: "تحكم كامل في جميع إعدادات منشأتك" },
      { icon: FileText, title: "سجل النشاط", desc: "سجل كامل لجميع العمليات والتغييرات" },
    ]
  },
];

const FAQ_ITEMS = [
  { q: "هل التسجيل مجاني؟", a: "نعم! التسجيل مجاني تماماً وتحصل على سنة كاملة مجاناً بجميع المميزات بدون أي رسوم أو التزامات." },
  { q: "كم تبلغ العمولة؟", a: "العمولة تبدأ من 5% فقط على كل حجز مكتمل. لا توجد رسوم شهرية أو رسوم مخفية خلال السنة المجانية." },
  { q: "هل يمكنني عرض خدماتي في السوق؟", a: "بالتأكيد! الظهور في سوق محفل مجاني تماماً ومتاح لجميع مقدمي الخدمات المسجلين." },
  { q: "كيف أستلم أرباحي؟", a: "يتم تحويل أرباحك مباشرة إلى حسابك البنكي أسبوعياً أو شهرياً حسب اختيارك." },
  { q: "هل يمكنني إدارة أكثر من منشأة؟", a: "نعم! يمكنك إدارة عدة منشآت من حساب واحد مع لوحة تحكم موحدة." },
  { q: "ما أنواع الخدمات التي يمكنني تقديمها؟", a: "يمكنك تقديم أي خدمة متعلقة بالمناسبات: قاعات، تصوير، تنسيق، طبخ، ديكور، ترفيه، نقل، وأكثر." },
];

const SUCCESS_STORIES = [
  { name: "قاعة الماسة", type: "قاعات أفراح", growth: "+340%", quote: "منذ انضمامنا لنسق، تضاعفت حجوزاتنا 3 مرات وأصبحت إدارة المواعيد أسهل بكثير", rating: 5 },
  { name: "استوديو لمسة", type: "تصوير فوتوغرافي", growth: "+250%", quote: "المنصة وفرت علينا ساعات من العمل اليدوي في إدارة الحجوزات والفواتير", rating: 5 },
  { name: "مطبخ الضيافة", type: "تقديم طعام", growth: "+180%", quote: "العملاء يجدوننا بسهولة في السوق والحجز الفوري زاد مبيعاتنا بشكل ملحوظ", rating: 5 },
];

export default function VendorsInfo() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showAllFeatures, setShowAllFeatures] = useState(false);

  return (
    <div className="min-h-screen bg-white">

      {/* Hero Section - Premium Design */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-950 text-white">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(168,85,247,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(99,102,241,0.3) 0%, transparent 50%), radial-gradient(circle at 50% 80%, rgba(139,92,246,0.3) 0%, transparent 50%)'
          }} />
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)',
            backgroundSize: '48px 48px'
          }} />
        </div>

        <div className="container mx-auto px-4 py-8 relative">
          {/* Nav */}
          <div className="flex items-center justify-between mb-16">
            <Link href="/">
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-indigo-300 bg-clip-text text-transparent">نسق</span>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="text-purple-200 hover:text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>

          <div className="max-w-5xl mx-auto text-center pb-16">
            {/* Free Offer Badge */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/30 rounded-full px-6 py-2.5 mb-8">
              <Crown className="w-5 h-5 text-amber-400" />
              <span className="text-amber-300 font-bold text-sm">عرض حصري: سنة كاملة مجاناً!</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-6 leading-tight">
              <span className="bg-gradient-to-r from-white via-purple-100 to-white bg-clip-text text-transparent">
                انطلق بأعمالك
              </span>
              <br />
              <span className="bg-gradient-to-r from-purple-300 via-indigo-300 to-purple-300 bg-clip-text text-transparent">
                إلى مستوى جديد
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-purple-200/80 mb-10 max-w-3xl mx-auto leading-relaxed">
              منصة <strong className="text-white">نسق</strong> هي الحل المتكامل لإدارة أعمالك في عالم المناسبات والفعاليات.
              احجز أكثر، أدِر بسهولة، واربح أكثر مع أكثر من <strong className="text-white">36 أداة احترافية</strong>.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link href="/nasaq">
                <Button size="lg" className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-lg px-10 py-7 shadow-2xl shadow-purple-500/30 rounded-xl">
                  <Rocket className="w-5 h-5 ml-2" />
                  ابدأ مجاناً الآن
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="border-purple-400/40 text-purple-200 hover:bg-white/10 text-lg px-10 py-7 rounded-xl bg-transparent">
                  <Eye className="w-5 h-5 ml-2" />
                  استكشف المميزات
                </Button>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center gap-6 text-sm text-purple-300/70">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>بدون بطاقة ائتمان</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>سنة مجانية كاملة</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>دخول السوق مجاناً</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>إلغاء في أي وقت</span>
              </div>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,80 L0,80 Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Free Offer Banner */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-amber-200/30 rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-yellow-200/30 rounded-full translate-x-1/2 translate-y-1/2" />
            
            <div className="relative flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0">
                <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200">
                  <Gift className="w-10 h-10 text-white" />
                </div>
              </div>
              <div className="flex-1 text-center md:text-right">
                <h3 className="text-2xl font-bold text-amber-900 mb-2">عرض الانطلاقة: سنة كاملة مجاناً!</h3>
                <p className="text-amber-700 leading-relaxed">
                  سجل الآن واحصل على <strong>جميع المميزات مجاناً لمدة سنة كاملة</strong> بدون أي رسوم اشتراك.
                  بالإضافة إلى <strong>ظهور مجاني في سوق محفل</strong> أمام آلاف العملاء المحتملين.
                </p>
              </div>
              <div className="flex-shrink-0">
                <Link href="/nasaq">
                  <Button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-amber-200">
                    سجل مجاناً
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Store, value: "500+", label: "مقدم خدمة نشط", color: "text-purple-600" },
              { icon: Calendar, value: "50,000+", label: "حجز شهرياً", color: "text-indigo-600" },
              { icon: DollarSign, value: "5M+", label: "ريال إيرادات شهرية", color: "text-emerald-600" },
              { icon: Star, value: "4.8/5", label: "متوسط التقييم", color: "text-amber-600" },
            ].map((stat, i) => (
              <div key={i} className="text-center bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <stat.icon className={`w-8 h-8 mx-auto mb-3 ${stat.color}`} />
                <div className="text-3xl font-black text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-purple-100 text-purple-700 border-purple-200 mb-4 text-sm px-4 py-1">+36 أداة احترافية</Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">كل ما تحتاجه في مكان واحد</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">أدوات متكاملة لإدارة حجوزاتك، أموالك، تسويقك، وفريقك بكفاءة واحترافية</p>
          </div>

          <div className="space-y-8 max-w-6xl mx-auto">
            {(showAllFeatures ? FEATURES : FEATURES.slice(0, 3)).map((section, si) => (
              <div key={si}>
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center shadow-md`}>
                    <section.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{section.category}</h3>
                  <Badge variant="outline" className="text-xs">{section.items.length} أدوات</Badge>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {section.items.map((item, ii) => (
                    <Card key={ii} className="p-5 border border-gray-100 hover:border-purple-200 hover:shadow-md transition-all duration-300 bg-white group">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-50 group-hover:bg-purple-100 flex items-center justify-center flex-shrink-0 transition-colors">
                          <item.icon className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                          <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {!showAllFeatures && (
            <div className="text-center mt-10">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setShowAllFeatures(true)}
                className="border-purple-300 text-purple-700 hover:bg-purple-50"
              >
                <ChevronDown className="w-4 h-4 ml-2" />
                عرض جميع المميزات ({FEATURES.length * 6} أداة)
              </Button>
            </div>
          )}
          {showAllFeatures && (
            <div className="text-center mt-10">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setShowAllFeatures(false)}
                className="border-purple-300 text-purple-700 hover:bg-purple-50"
              >
                <ChevronUp className="w-4 h-4 ml-2" />
                إخفاء
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-indigo-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">ابدأ في 3 خطوات بسيطة</h2>
            <p className="text-gray-500 text-lg">لا تحتاج خبرة تقنية — كل شيء جاهز لك</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { num: "1", title: "سجل وأنشئ ملفك", desc: "سجل كمقدم خدمة مجاناً وأنشئ ملفك الاحترافي. أضف خدماتك، صورك، وأسعارك في دقائق.", icon: Store },
              { num: "2", title: "انشر عروضك في السوق", desc: "انشر عروضك في سوق محفل مجاناً. حدد أسعارك وشروطك وابدأ في استقبال الحجوزات فوراً.", icon: Rocket },
              { num: "3", title: "أدِر واربح", desc: "استقبل الحجوزات، أدِر مواعيدك، وتتبع إيراداتك من لوحة تحكم واحدة شاملة.", icon: TrendingUp },
            ].map((step, i) => (
              <div key={i} className="text-center relative">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-purple-200 rotate-3 hover:rotate-0 transition-transform">
                  <step.icon className="w-10 h-10 text-white" />
                </div>
                <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-2 w-8 h-8 bg-white border-2 border-purple-300 rounded-full flex items-center justify-center text-purple-700 font-bold text-sm shadow-sm">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-amber-100 text-amber-700 border-amber-200 mb-4 text-sm px-4 py-1">قصص نجاح</Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">ماذا يقول مقدمو الخدمات؟</h2>
            <p className="text-gray-500 text-lg">انضم لمئات مقدمي الخدمات الناجحين على منصة نسق</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {SUCCESS_STORIES.map((story, i) => (
              <Card key={i} className="p-6 border border-gray-100 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: story.rating }).map((_, si) => (
                    <Star key={si} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed mb-6 italic">"{story.quote}"</p>
                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                  <div>
                    <div className="font-bold text-gray-900">{story.name}</div>
                    <div className="text-sm text-gray-500">{story.type}</div>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-bold">
                    <TrendingUp className="w-3 h-3 ml-1" />
                    {story.growth}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Marketplace Access */}
      <section className="py-20 bg-gradient-to-br from-indigo-950 via-purple-950 to-violet-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 30% 40%, rgba(168,85,247,0.5) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(99,102,241,0.4) 0%, transparent 50%)'
        }} />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 rounded-full px-5 py-2 mb-8">
              <Store className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300 font-bold text-sm">مجاناً بالكامل</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-6">ظهور مجاني في سوق محفل</h2>
            <p className="text-purple-200/80 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
              عند تسجيلك كمقدم خدمة في نسق، تحصل تلقائياً على <strong className="text-white">ظهور مجاني</strong> في سوق محفل
              أمام آلاف العملاء الذين يبحثون عن خدمات المناسبات.
            </p>
            <div className="grid sm:grid-cols-3 gap-6 mb-10">
              {[
                { icon: Eye, title: "آلاف المشاهدات", desc: "خدماتك تظهر أمام آلاف العملاء يومياً" },
                { icon: Target, title: "عملاء مستهدفون", desc: "عملاء يبحثون فعلاً عن خدماتك" },
                { icon: DollarSign, title: "بدون رسوم إضافية", desc: "الظهور في السوق مجاني بالكامل" },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <item.icon className="w-8 h-8 text-purple-300 mx-auto mb-3" />
                  <h4 className="font-bold text-white mb-2">{item.title}</h4>
                  <p className="text-sm text-purple-200/70">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">لماذا نسق أفضل؟</h2>
            <p className="text-gray-500 text-lg">مقارنة مع المنصات الأخرى</p>
          </div>
          <div className="max-w-4xl mx-auto overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-purple-200">
                  <th className="text-right py-4 px-4 font-bold text-gray-700">الميزة</th>
                  <th className="text-center py-4 px-4">
                    <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent font-black text-lg">نسق</span>
                  </th>
                  <th className="text-center py-4 px-4 text-gray-400">المنافسون</th>
                </tr>
              </thead>
              <tbody>
                {[
                  "سنة مجانية كاملة",
                  "ظهور مجاني في السوق",
                  "فواتير PDF احترافية",
                  "محفظة رقمية متكاملة",
                  "تقويم ذكي بدون تعارضات",
                  "إدارة فريق بصلاحيات",
                  "تسعير حسب المسافة",
                  "ربط مع نظام المناسبات",
                  "دعم فني بالعربي",
                  "تطبيق جوال متجاوب",
                ].map((feature, i) => (
                  <tr key={i} className="border-b border-gray-100 hover:bg-purple-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-700">{feature}</td>
                    <td className="py-3 px-4 text-center"><CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" /></td>
                    <td className="py-3 px-4 text-center text-gray-300">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">أسئلة شائعة</h2>
            <p className="text-gray-500 text-lg">إجابات على أكثر الأسئلة شيوعاً</p>
          </div>
          <div className="max-w-3xl mx-auto space-y-3">
            {FAQ_ITEMS.map((faq, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-right hover:bg-gray-50 transition-colors"
                >
                  <span className="font-bold text-gray-900">{faq.q}</span>
                  {expandedFaq === i ? (
                    <ChevronUp className="w-5 h-5 text-purple-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                {expandedFaq === i && (
                  <div className="px-5 pb-5 text-gray-600 leading-relaxed border-t border-gray-100 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.2) 0%, transparent 50%)'
        }} />
        <div className="container mx-auto px-4 text-center relative">
          <Crown className="w-12 h-12 text-amber-300 mx-auto mb-6" />
          <h2 className="text-3xl sm:text-4xl font-black mb-4">جاهز لتنمية أعمالك؟</h2>
          <p className="text-purple-100 text-lg mb-8 max-w-2xl mx-auto">
            انضم لمئات مقدمي الخدمات الناجحين واحصل على سنة كاملة مجاناً
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/nasaq">
              <Button size="lg" className="bg-white text-purple-700 hover:bg-purple-50 text-lg px-10 py-7 rounded-xl font-bold shadow-xl">
                <Rocket className="w-5 h-5 ml-2" />
                ابدأ مجاناً الآن
              </Button>
            </Link>
          </div>
          <p className="text-purple-200/60 text-sm mt-6">بدون بطاقة ائتمان — بدون التزامات — إلغاء في أي وقت</p>
        </div>
      </section>

    </div>
  );
}
