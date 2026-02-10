/**
 * Home - Landing Page فاخرة لمنصة محفل
 * صفحة هبوط احترافية تعكس رفاهية النظام وتناسب جميع الفئات
 */

import { Link } from "wouter";
import { 
  Store, Calendar, BarChart3, Users, Shield, Zap, 
  CheckCircle, Star, TrendingUp, Award, Clock, Heart,
  Building2, UserCheck, Briefcase, UsersRound, ShoppingBag,
  ArrowRight, Sparkles, ChevronDown, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] bg-clip-text text-transparent">
              محفل
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-slate-600 hover:text-[var(--mahfal-primary)] transition-colors">المميزات</a>
            <a href="#portals" className="text-slate-600 hover:text-[var(--mahfal-primary)] transition-colors">البوابات</a>
            <a href="#testimonials" className="text-slate-600 hover:text-[var(--mahfal-primary)] transition-colors">آراء العملاء</a>
            <a href="#faq" className="text-slate-600 hover:text-[var(--mahfal-primary)] transition-colors">الأسئلة الشائعة</a>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-slate-700">
                تسجيل الدخول
              </Button>
            </Link>
            <Link href="/portal-selector">
              <Button className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)]">
                ابدأ الآن
                <ArrowRight className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-[var(--mahfal-primary)]/5 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-[var(--color-info)]/5 rounded-full blur-3xl animate-float-delayed" />
        </div>

        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in">
            <Badge className="bg-gradient-to-r from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary-hover)]/10 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)]/20 px-6 py-2 text-sm">
              <Sparkles className="w-4 h-4 ml-2" />
              منصة محفل المتكاملة
            </Badge>

            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-[var(--mahfal-primary)] via-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary)] bg-clip-text text-transparent">
                منصة شاملة لإدارة
              </span>
              <br />
              <span className="text-slate-900">
                الفعاليات والخدمات
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              منصة شاملة لإدارة الفعاليات والخدمات - اختر البوابة التي تناسب احتياجاتك واستمتع بتجربة استثنائية
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/portal-selector">
                <Button size="lg" className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)] text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all">
                  <Sparkles className="w-5 h-5 ml-2" />
                  ابدأ رحلتك الآن
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-2 hover:bg-slate-50">
                <ChevronDown className="w-5 h-5 ml-2" />
                اكتشف المزيد
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-8 pt-8 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--mahfal-primary)]" />
                <span>+10,000 مستخدم نشط</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span>4.9/5 تقييم</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span>معتمد وموثوق</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Users, label: "مستخدم نشط", value: "+10,000", color: "text-[var(--mahfal-primary)]" },
              { icon: Store, label: "مقدم خدمة", value: "+500", color: "text-[var(--color-danger)]" },
              { icon: Calendar, label: "حجز شهرياً", value: "+10,000", color: "text-[var(--color-info)]" },
              { icon: Star, label: "رضا العملاء", value: "98%", color: "text-yellow-500" },
            ].map((stat, idx) => (
              <div key={idx} className="text-center space-y-3 animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="flex justify-center">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${stat.color === "text-[var(--mahfal-primary)]" ? "from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary-hover)]/10" : stat.color === "text-[var(--color-danger)]" ? "from-[var(--color-danger)]/10 to-[var(--souq-accent)]/10" : stat.color === "text-[var(--color-info)]" ? "from-[var(--color-info)]/10 to-[var(--color-info-dark)]/10" : "from-yellow-100 to-orange-100"} flex items-center justify-center`}>
                    <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  </div>
                </div>
                <div className="text-3xl md:text-4xl font-bold text-slate-900">{stat.value}</div>
                <div className="text-slate-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Target Audience Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)]/20">
              للجميع
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900">
              مناسب لجميع الفئات
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              سواء كنت فرداً أو شركة أو جهة حكومية، محفل يوفر لك الحل المثالي
            </p>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { icon: UserCheck, label: "الأفراد", desc: "حجز سريع وسهل", color: "from-blue-500 to-cyan-500" },
              { icon: Building2, label: "الشركات", desc: "حلول مؤسسية", color: "from-purple-500 to-pink-500" },
              { icon: Shield, label: "الجهات الحكومية", desc: "أمان وموثوقية", color: "from-green-500 to-emerald-500" },
              { icon: UsersRound, label: "المجموعات", desc: "حجوزات جماعية", color: "from-orange-500 to-red-500" },
              { icon: Briefcase, label: "مقدمو الخدمات", desc: "إدارة احترافية", color: "from-indigo-500 to-purple-500" },
              { icon: ShoppingBag, label: "التجار", desc: "سوق إلكتروني", color: "from-pink-500 to-rose-500" },
            ].map((audience, idx) => (
              <Card key={idx} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-[var(--mahfal-primary)]/20">
                <CardContent className="p-6 text-center space-y-4">
                  <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${audience.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <audience.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{audience.label}</h3>
                  <p className="text-sm text-slate-600">{audience.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)]/20">
              المميزات
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900">
              لماذا تختار محفل؟
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              نوفر لك أفضل الأدوات والمميزات لإدارة فعالياتك وخدماتك باحترافية
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Zap, title: "سرعة فائقة", desc: "حجز فوري في ثوانٍ معدودة", color: "text-yellow-500" },
              { icon: Shield, title: "أمان تام", desc: "حماية بياناتك بأعلى معايير الأمان", color: "text-green-600" },
              { icon: TrendingUp, title: "تقارير ذكية", desc: "تحليلات متقدمة لأداء أعمالك", color: "text-blue-600" },
              { icon: Heart, title: "دعم متواصل", desc: "فريق دعم متاح 24/7", color: "text-red-500" },
              { icon: Clock, title: "توفير الوقت", desc: "أتمتة كاملة لجميع العمليات", color: "text-[var(--nasaq-primary)]" },
              { icon: Award, title: "جودة عالية", desc: "خدمات بجودة عالمية", color: "text-orange-500" },
              { icon: CheckCircle, title: "سهولة الاستخدام", desc: "واجهة بسيطة وسهلة للجميع", color: "text-cyan-600" },
              { icon: Users, title: "مجتمع نشط", desc: "آلاف المستخدمين الراضين", color: "text-pink-600" },
            ].map((feature, idx) => (
              <Card key={idx} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-[var(--mahfal-primary)]/20">
                <CardContent className="p-6 space-y-4">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color === "text-yellow-500" ? "from-yellow-100 to-orange-100" : feature.color === "text-green-600" ? "from-green-100 to-emerald-100" : feature.color === "text-blue-600" ? "from-blue-100 to-cyan-100" : feature.color === "text-red-500" ? "from-red-100 to-pink-100" : feature.color === "text-[var(--nasaq-primary)]" ? "from-purple-100 to-pink-100" : feature.color === "text-orange-500" ? "from-orange-100 to-red-100" : feature.color === "text-cyan-600" ? "from-cyan-100 to-blue-100" : "from-pink-100 to-rose-100"} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                  <p className="text-slate-600">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Value Proposition Section - كيف نساعدك على الإنجاز */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)]/20">
              <Sparkles className="w-4 h-4 ml-2" />
              نقاط قوتنا
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900">
              كيف نساعدك على الإنجاز؟
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              نوفر لك الأدوات الذكية التي تحتاجها لإنجاز مهامك بسرعة وكفاءة
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* إنجاز المهام بسرعة */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-[var(--mahfal-primary)]/20 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)]" />
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary-hover)]/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Zap className="w-8 h-8 text-[var(--mahfal-primary)]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">إنجاز المهام بسرعة فائقة</h3>
                    <p className="text-slate-600 leading-relaxed mb-4">
                      نظام متكامل يساعدك على إنجاز مهامك في ثوانٍ معدودة بدلاً من ساعات
                    </p>
                    <div className="bg-gradient-to-r from-[var(--mahfal-primary)]/5 to-[var(--mahfal-primary-hover)]/5 rounded-lg p-4 mb-4 border border-[var(--mahfal-primary)]/10">
                      <p className="text-sm text-slate-700">
                        <strong className="text-[var(--mahfal-primary)]">مثال سريع:</strong> أحمد احتاج قاعة أفراح، وجدها وحجزها ودفع العربون في <strong>3 دقائق فقط</strong> بدلاً من أيام من البحث والاتصالات
                      </p>
                    </div>
                    
                    {/* Mockup Screenshot */}
                    <div className="relative rounded-xl overflow-hidden border-2 border-[var(--mahfal-primary)]/20 shadow-lg group-hover:shadow-2xl transition-shadow mb-4">
                      <div className="bg-gradient-to-br from-slate-50 to-white p-6 space-y-3">
                        <div className="flex items-center justify-between pb-3 border-b">
                          <span className="text-xs font-semibold text-slate-500">قائمة الخدمات</span>
                          <span className="text-xs text-green-600 font-semibold">✓ تم الحجز في 3 دقائق</span>
                        </div>
                        {[
                          { name: "قاعة أفراح الفخامة", status: "محجوز", color: "bg-green-100 text-green-700" },
                          { name: "قاعة مؤتمرات VIP", status: "متاح", color: "bg-blue-100 text-blue-700" },
                          { name: "قاعة مناسبات", status: "متاح", color: "bg-blue-100 text-blue-700" },
                        ].map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <span className="text-xs font-medium text-slate-700">{item.name}</span>
                            <span className={`text-[10px] px-2 py-1 rounded-full font-semibold ${item.color}`}>{item.status}</span>
                          </div>
                        ))}
                      </div>
                      <div className="absolute top-2 left-2 bg-[var(--mahfal-primary)] text-white text-[10px] px-2 py-1 rounded-full font-semibold">
                        مثال توضيحي
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>حجز فوري:</strong> احجز خدمتك في أقل من دقيقة</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>دفع مرن:</strong> خيارات دفع متعددة (نقدي، تحويل، أقساط)</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>تأكيد تلقائي:</strong> تأكيد فوري بدون انتظار</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* قوالب جاهزة */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-[var(--color-info)]/20 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[var(--color-info)] to-[var(--color-info-dark)]" />
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--color-info)]/10 to-[var(--color-info-dark)]/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <FileText className="w-8 h-8 text-[var(--color-info)]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">قوالب جاهزة توفر وقتك</h3>
                    <p className="text-slate-600 leading-relaxed mb-4">
                      مكتبة ضخمة من القوالب الجاهزة لجميع أنواع الفعاليات والخدمات
                    </p>
                    <div className="bg-gradient-to-r from-[var(--color-info)]/5 to-[var(--color-info-dark)]/5 rounded-lg p-4 mb-4 border border-[var(--color-info)]/10">
                      <p className="text-sm text-slate-700">
                        <strong className="text-[var(--color-info)]">مثال سريع:</strong> سارة استخدمت قالب مؤتمر جاهز (قاعة + كوفي بريك + معدات) ووفرت <strong>5 ساعات تخطيط</strong> وحصلت على باقة متكاملة
                      </p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>قوالب متنوعة:</strong> أفراح، مؤتمرات، ورش عمل، احتفالات</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>تخصيص سهل:</strong> عدّل القالب بما يناسب احتياجاتك</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>توفير الوقت:</strong> وفّر 80% من وقت التخطيط</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* تذكير ذكي */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-[var(--color-danger)]/20 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[var(--color-danger)] to-[var(--souq-accent)]" />
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--color-danger)]/10 to-[var(--souq-accent)]/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Clock className="w-8 h-8 text-[var(--color-danger)]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">تذكير ذكي لا ينسى</h3>
                    <p className="text-slate-600 leading-relaxed mb-4">
                      نظام تذكير متقدم يضمن عدم تفويت أي موعد أو مهمة مهمة
                    </p>
                    <div className="bg-gradient-to-r from-[var(--color-danger)]/5 to-[var(--souq-accent)]/5 rounded-lg p-4 mb-4 border border-[var(--color-danger)]/10">
                      <p className="text-sm text-slate-700">
                        <strong className="text-[var(--color-danger)]">مثال سريع:</strong> محمد تلقى تذكير قبل موعد القسط بـ <strong>3 أيام</strong> عبر إشعار + إيميل + SMS، فدفع في الوقت وتجنب أي غرامات
                      </p>
                    </div>
                    
                    {/* Mockup: شكل التنبيه + الموقت + رسالة المورد */}
                    <div className="space-y-4 mb-4">
                      {/* تنبيه العميل */}
                      <div className="relative rounded-xl overflow-hidden border-2 border-[var(--color-danger)]/20 shadow-lg">
                        <div className="bg-gradient-to-br from-slate-50 to-white p-5">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-full bg-[var(--color-danger)] flex items-center justify-center flex-shrink-0">
                              <Clock className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-bold text-slate-900">تذكير: موعد القسط الثاني</span>
                                <span className="text-xs text-slate-500">قبل 3 أيام</span>
                              </div>
                              <p className="text-xs text-slate-600 mb-3">طلب #1234 - قاعة أفراح الفخامة<br/>موعد الدفع: 15 يناير 2026</p>
                              <div className="flex gap-2">
                                <span className="text-[9px] px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">📧 إيميل</span>
                                <span className="text-[9px] px-2 py-1 rounded-full bg-green-100 text-green-700 font-semibold">📱 SMS</span>
                                <span className="text-[9px] px-2 py-1 rounded-full bg-[var(--nasaq-bg-light)] text-purple-700 font-semibold">🔔 إشعار</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="absolute top-2 left-2 bg-[var(--color-danger)] text-white text-[9px] px-2 py-1 rounded-full font-semibold">
                          تنبيه للعميل
                        </div>
                      </div>
                      
                      {/* رسالة للمورد */}
                      <div className="relative rounded-xl overflow-hidden border-2 border-orange-500/20 shadow-lg">
                        <div className="bg-gradient-to-br from-orange-50 to-white p-5">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-bold text-slate-900">تنبيه: المناسبة بكرة!</span>
                                <span className="text-xs text-orange-600 font-semibold">⏰ عاجل</span>
                              </div>
                              <p className="text-xs text-slate-600 mb-2">طلب #1234 - فرح أحمد وسارة<br/>الموعد: غداً الساعة 6 مساءً</p>
                              <div className="bg-orange-100 rounded-lg p-2 text-[10px] text-orange-800">
                                <strong>مطلوب:</strong> تجهيز القاعة + الزينة + الكوشة
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="absolute top-2 left-2 bg-orange-500 text-white text-[9px] px-2 py-1 rounded-full font-semibold">
                          تنبيه للمورد
                        </div>
                      </div>
                      
                      {/* الموقت */}
                      <div className="relative rounded-xl overflow-hidden border-2 border-red-500/20 shadow-lg">
                        <div className="bg-gradient-to-br from-red-50 to-white p-5 text-center">
                          <div className="text-xs text-slate-600 mb-2">الوقت المتبقي للمناسبة</div>
                          <div className="flex items-center justify-center gap-3 mb-2">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-red-600">23</div>
                              <div className="text-[9px] text-slate-500">ساعة</div>
                            </div>
                            <div className="text-2xl font-bold text-red-600">:</div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-red-600">45</div>
                              <div className="text-[9px] text-slate-500">دقيقة</div>
                            </div>
                            <div className="text-2xl font-bold text-red-600">:</div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-red-600">12</div>
                              <div className="text-[9px] text-slate-500">ثانية</div>
                            </div>
                          </div>
                          <div className="text-[10px] text-slate-600">طلب #1234 - فرح أحمد وسارة</div>
                        </div>
                        <div className="absolute top-2 left-2 bg-red-500 text-white text-[9px] px-2 py-1 rounded-full font-semibold">
                          عداد تنازلي
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>تنبيهات مسبقة:</strong> تذكير قبل الموعد بوقت كافٍ</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>تنبيهات متعددة:</strong> إشعارات، بريد إلكتروني، رسائل SMS</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>تذكير بالدفعات:</strong> تنبيه قبل موعد الأقساط</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* اقتراحات ذكية */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-500/20 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-purple-500 to-indigo-500" />
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Sparkles className="w-8 h-8 text-[var(--nasaq-primary)]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">اقتراحات ذكية مخصصة</h3>
                    <p className="text-slate-600 leading-relaxed mb-4">
                      نظام ذكاء اصطناعي يقترح لك الخيارات الأنسب بناءً على تفضيلاتك
                    </p>
                    <div className="bg-gradient-to-r from-purple-500/5 to-indigo-500/5 rounded-lg p-4 mb-4 border border-purple-500/10">
                      <p className="text-sm text-slate-700">
                        <strong className="text-[var(--nasaq-primary)]">مثال سريع:</strong> فاطمة (عميلة دائمة) حصلت على اقتراح عرض خاص <strong>خصم 20%</strong> على قاعة مناسبات لأنها حجزت 3 مرات سابقاً
                      </p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>توصيات ذكية:</strong> اقتراحات مبنية على سجلك وتفضيلاتك</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>عروض مخصصة:</strong> خصومات وعروض تناسب احتياجاتك</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span><strong>توقعات ذكية:</strong> اقتراح المواعيد والخدمات المناسبة</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link href="/portal-selector">
              <Button size="lg" className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)] text-lg px-8 py-6 shadow-xl">
                <Sparkles className="w-5 h-5 ml-2" />
                جرّب الآن مجاناً
                <ArrowRight className="w-5 h-5 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Portals Section */}
      <section id="portals" className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)]/20">
              البوابات
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900">
              اختر البوابة المناسبة لك
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              ثلاث بوابات متخصصة لتلبية جميع احتياجاتك
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Marketplace Portal */}
            <Link href="/souq">
              <Card className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-3 border-2 hover:border-[var(--mahfal-primary)]/30 cursor-pointer overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-[var(--mahfal-primary)] via-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary)]" />
                <CardContent className="p-8 space-y-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary-hover)]/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Store className="w-10 h-10 text-[var(--mahfal-primary)]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">بوابة السوق</h3>
                    <p className="text-slate-600">اكتشف آلاف العروض والخدمات</p>
                  </div>
                  <div className="space-y-3 pt-4 border-t">
                    {[
                      "تصفح آلاف الخدمات",
                      "مقارنة الأسعار",
                      "تقييمات حقيقية",
                      "بحث متقدم"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-[var(--mahfal-primary)]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)] group-hover:shadow-lg">
                    ابدأ التصفح
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Client Portal */}
            <Link href="/client">
              <Card className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-3 border-2 hover:border-[var(--color-info)]/30 cursor-pointer overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-[var(--color-info)] via-[var(--color-info-dark)] to-[var(--color-text)]" />
                <CardContent className="p-8 space-y-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-info)]/10 to-[var(--color-info-dark)]/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Calendar className="w-10 h-10 text-[var(--color-info)]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">بوابة محفل</h3>
                    <p className="text-slate-600">حجوزاتي ومدفوعاتي</p>
                  </div>
                  <div className="space-y-3 pt-4 border-t">
                    {[
                      "حجز فوري",
                      "إدارة ذكية",
                      "تقويم شخصي",
                      "رسائل مباشرة"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-[var(--color-info)]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full bg-gradient-to-r from-[var(--color-info)] to-[var(--color-info-dark)] hover:from-[var(--color-info-dark)] hover:to-[var(--color-text)] group-hover:shadow-lg">
                    ابدأ الآن
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Vendor Portal */}
            <Link href="/nasaq">
              <Card className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-3 border-2 hover:border-[var(--color-danger)]/30 cursor-pointer overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-[var(--color-danger)] via-[var(--souq-accent)] to-[var(--souq-primary-light)]" />
                <CardContent className="p-8 space-y-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-danger)]/10 to-[var(--souq-accent)]/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <BarChart3 className="w-10 h-10 text-[var(--color-danger)]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">بوابة نسق</h3>
                    <p className="text-slate-600">لوحة التحكم المتقدمة</p>
                  </div>
                  <div className="space-y-3 pt-4 border-t">
                    {[
                      "لوحة تحكم متقدمة",
                      "تقارير ذكية",
                      "إدارة العملاء",
                      "إدارة الخدمات"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-[var(--color-danger)]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full bg-gradient-to-r from-[var(--color-danger)] to-[var(--souq-accent)] hover:from-[var(--souq-accent)] hover:to-[var(--souq-primary-light)] group-hover:shadow-lg">
                    للأعمال
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[var(--mahfal-primary)] via-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary)] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE0YzMuMzEgMCA2LTIuNjkgNi02cy0yLjY5LTYtNi02LTYgMi42OS02IDYgMi42OSA2IDYgNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold">
              ابدأ رحلتك مع محفل اليوم
            </h2>
            <p className="text-xl text-white/90">
              انضم إلى آلاف المستخدمين الراضين واستمتع بتجربة استثنائية
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/portal-selector">
                <Button size="lg" className="bg-white text-[var(--mahfal-primary)] hover:bg-slate-100 text-lg px-8 py-6 shadow-xl">
                  <Sparkles className="w-5 h-5 ml-2" />
                  ابدأ مجاناً
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-6">
                تواصل معنا
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] rounded-lg flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">محفل</span>
              </div>
              <p className="text-slate-400">
                منصة شاملة لإدارة الفعاليات والخدمات
              </p>
            </div>

            <div>
              <h3 className="font-bold mb-4">روابط سريعة</h3>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#features" className="hover:text-white transition-colors">المميزات</a></li>
                <li><a href="#portals" className="hover:text-white transition-colors">البوابات</a></li>
                <li><a href="#" className="hover:text-white transition-colors">الأسعار</a></li>
                <li><a href="#" className="hover:text-white transition-colors">المدونة</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">الدعم</h3>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">مركز المساعدة</a></li>
                <li><a href="#" className="hover:text-white transition-colors">الأسئلة الشائعة</a></li>
                <li><a href="#" className="hover:text-white transition-colors">تواصل معنا</a></li>
                <li><a href="#" className="hover:text-white transition-colors">الشروط والأحكام</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">تابعنا</h3>
              <div className="flex gap-3">
                {["twitter", "facebook", "instagram", "linkedin"].map((social) => (
                  <a
                    key={social}
                    href="#"
                    className="w-10 h-10 rounded-full bg-slate-800 hover:bg-[var(--mahfal-primary)] flex items-center justify-center transition-colors"
                  >
                    <span className="sr-only">{social}</span>
                    <div className="w-5 h-5 bg-white/20 rounded-full" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
            <p>© 2026 محفل. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>

      {/* Animations CSS */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
}
