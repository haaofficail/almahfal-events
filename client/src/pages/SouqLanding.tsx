import { ShoppingBag, Sparkles, Shield, Clock, TrendingUp, Users, Award, CheckCircle2, Store, Package, Heart, Star, ArrowRight, ArrowLeft, Search, MapPin, BadgeCheck, Zap, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";

export default function SouqLanding() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - مغري وراقي */}
      <section className="relative overflow-hidden py-24 px-4">
        {/* Background Gradient */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{ background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)' }}
        />
        
        {/* Decorative Elements */}
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--souq-primary)' }} />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--souq-primary-dark)' }} />
        
        <div className="container relative z-10 mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            {/* Text Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[var(--souq-primary)]/10 to-[var(--souq-primary-dark)]/10 border-2 border-[var(--souq-primary)]/20">
                <Sparkles className="h-5 w-5" style={{ color: 'var(--souq-primary)' }} />
                <span className="text-sm font-semibold" style={{ color: 'var(--souq-primary)' }}>
                  سوق متكامل للفعاليات والمناسبات
                </span>
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="block text-gray-900">اكتشف عالم</span>
                <span 
                  className="block bg-gradient-to-l from-[var(--souq-primary)] to-[var(--souq-primary-dark)] bg-clip-text text-transparent"
                >
                  الحفلات المثالية
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
                منصة راقية تجمع <strong>أفضل مقدمي الخدمات</strong> مع <strong>أذكى العملاء</strong>. 
                تسوق بثقة، ادفع بأمان، وأدر جميع مشترياتك عبر نظام محفل الذكي.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link href="/souq/services">
                  <Button 
                    size="lg" 
                    className="text-lg px-10 py-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                    style={{ 
                      background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)',
                      color: 'white',
                      border: 'none'
                    }}
                  >
                    <ShoppingBag className="ml-2 h-6 w-6" />
                    تصفّح الخدمات بدون تسجيل
                  </Button>
                </Link>
                <Link href="#how-it-works">
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="text-lg px-10 py-6 border-2 hover:bg-[var(--souq-primary)]/5 transition-all duration-300"
                    style={{ 
                      borderColor: 'var(--souq-primary)',
                      color: 'var(--souq-primary)'
                    }}
                  >
                    كيف يعمل سوق؟
                    <ArrowRight className="mr-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
              
              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-8 pt-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center" style={{ background: 'var(--color-achievement-bg)' }}>
                    <Shield className="h-6 w-6" style={{ color: 'var(--color-achievement)' }} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">دفع آمن 100%</div>
                    <div className="text-xs text-gray-500">محمي بأعلى المعايير</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center" style={{ background: 'var(--souq-primary-lighter)' }}>
                    <BadgeCheck className="h-6 w-6" style={{ color: 'var(--souq-primary)' }} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">موردون معتمدون</div>
                    <div className="text-xs text-gray-500">مراجعون بعناية</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Visual Element - Floating Cards */}
            <div className="relative h-[600px] hidden lg:block">
              {/* Main Card */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-96 rounded-3xl shadow-2xl p-8 transform rotate-6 hover:rotate-0 transition-all duration-500"
                style={{ background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)' }}
              >
                <div className="h-full w-full rounded-2xl bg-white/95 backdrop-blur-sm p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-12 w-12 rounded-full" style={{ background: 'var(--souq-primary-lighter)' }} />
                      <div>
                        <div className="text-sm font-bold text-gray-900">قاعة الأفراح الفاخرة</div>
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          الرياض
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-32 rounded-xl" style={{ background: 'var(--souq-primary-lighter)' }} />
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold text-gray-900">4.9</span>
                        <span className="text-xs text-gray-500">(245 تقييم)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500">السعر يبدأ من</div>
                      <div className="text-2xl font-bold" style={{ color: 'var(--souq-primary)' }}>15,000 ر.س</div>
                    </div>
                    <Button size="sm" style={{ background: 'var(--souq-primary)', color: 'white' }}>
                      احجز الآن
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Floating Stats */}
              <div 
                className="absolute top-10 right-10 p-5 rounded-2xl shadow-xl bg-white border-2 animate-float"
                style={{ borderColor: 'var(--souq-primary-lighter)', animationDelay: '0s' }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center" style={{ background: 'var(--color-achievement-bg)' }}>
                    <TrendingUp className="h-6 w-6" style={{ color: 'var(--color-achievement)' }} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">معدل الرضا</div>
                    <div className="text-2xl font-bold" style={{ color: 'var(--color-achievement)' }}>98%</div>
                  </div>
                </div>
              </div>
              
              <div 
                className="absolute bottom-10 left-10 p-5 rounded-2xl shadow-xl bg-white border-2 animate-float"
                style={{ borderColor: 'var(--souq-primary-lighter)', animationDelay: '1s' }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center" style={{ background: 'var(--souq-primary-lighter)' }}>
                    <Users className="h-6 w-6" style={{ color: 'var(--souq-primary)' }} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">عملاء نشطون</div>
                    <div className="text-2xl font-bold" style={{ color: 'var(--souq-primary)' }}>12K+</div>
                  </div>
                </div>
              </div>
              
              <div 
                className="absolute top-1/2 right-0 p-4 rounded-xl shadow-xl bg-white border-2 animate-float"
                style={{ borderColor: 'var(--souq-primary-lighter)', animationDelay: '2s' }}
              >
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                  <span className="text-sm font-semibold text-gray-900">+150</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - شرح النظام */}
      <section id="how-it-works" className="py-24 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[var(--souq-primary)]/10 mb-6">
              <Zap className="h-5 w-5" style={{ color: 'var(--souq-primary)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--souq-primary)' }}>كيف يعمل سوق؟</span>
            </div>
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              نظام بسيط، <span style={{ color: 'var(--souq-primary)' }}>نتائج مذهلة</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              سوق يربط بين <strong>العملاء الباحثين عن الأفضل</strong> و<strong>الموردين الطامحين للنمو</strong> 
              في منصة واحدة ذكية وآمنة
            </p>
          </div>
          
          {/* System Diagram */}
          <div className="grid gap-12 lg:grid-cols-3 mb-16">
            {/* العميل */}
            <Card className="p-8 text-center border-2 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2" style={{ borderColor: 'var(--souq-primary-lighter)' }}>
              <div 
                className="h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"
                style={{ background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)' }}
              >
                <Users className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{ color: 'var(--souq-primary)' }}>العميل</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                يبحث عن أفضل الخدمات والمنتجات لمناسبته. يريد الجودة، الأمان، والسهولة.
              </p>
              <div className="space-y-3 text-right">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يتصفح آلاف العروض المعتمدة</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يقارن الأسعار والتقييمات</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يحجز ويدفع بأمان 100%</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يدير مشترياته عبر محفل</span>
                </div>
              </div>
            </Card>
            
            {/* سوق (المنصة) */}
            <Card className="p-8 text-center border-4 shadow-2xl transform scale-105 relative overflow-hidden" style={{ borderColor: 'var(--souq-primary)' }}>
              <div className="absolute top-0 right-0 px-4 py-1 rounded-bl-xl text-xs font-bold text-white" style={{ background: 'var(--souq-primary)' }}>
                المنصة الذكية
              </div>
              <div 
                className="h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl"
                style={{ background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)' }}
              >
                <ShoppingBag className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-3xl font-bold mb-4" style={{ color: 'var(--souq-primary)' }}>سوق</h3>
              <p className="text-gray-700 leading-relaxed mb-6 font-medium">
                المنصة الذكية التي تجمع الطرفين، تضمن الجودة، وتحمي المعاملات
              </p>
              <div className="space-y-3 text-right">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--souq-primary)' }} />
                  <span className="text-sm font-medium text-gray-800">نظام دفع آمن ومحمي</span>
                </div>
                <div className="flex items-start gap-3">
                  <BadgeCheck className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--souq-primary)' }} />
                  <span className="text-sm font-medium text-gray-800">اعتماد ومراجعة الموردين</span>
                </div>
                <div className="flex items-start gap-3">
                  <Search className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--souq-primary)' }} />
                  <span className="text-sm font-medium text-gray-800">بحث ذكي وفلاتر متقدمة</span>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--souq-primary)' }} />
                  <span className="text-sm font-medium text-gray-800">ربط تلقائي مع محفل</span>
                </div>
              </div>
            </Card>
            
            {/* المورد */}
            <Card className="p-8 text-center border-2 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2" style={{ borderColor: 'var(--souq-primary-lighter)' }}>
              <div 
                className="h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"
                style={{ background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)' }}
              >
                <Store className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{ color: 'var(--souq-primary)' }}>المورد</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                يقدم خدماته ومنتجاته لآلاف العملاء. يريد النمو، الانتشار، والإدارة السهلة.
              </p>
              <div className="space-y-3 text-right">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يعرض خدماته لآلاف العملاء</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يدير عروضه وحجوزاته بسهولة</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يحصل على دفعات آمنة وسريعة</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-700">يبني سمعته عبر التقييمات</span>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Flow Arrows */}
          <div className="text-center">
            <div className="inline-flex items-center gap-4 px-8 py-4 rounded-2xl bg-white shadow-lg border-2" style={{ borderColor: 'var(--souq-primary-lighter)' }}>
              <span className="text-lg font-semibold text-gray-700">العميل يبحث</span>
              <ArrowLeft className="h-6 w-6" style={{ color: 'var(--souq-primary)' }} />
              <span className="text-lg font-bold" style={{ color: 'var(--souq-primary)' }}>سوق يربط</span>
              <ArrowLeft className="h-6 w-6" style={{ color: 'var(--souq-primary)' }} />
              <span className="text-lg font-semibold text-gray-700">المورد يقدم</span>
              <ArrowLeft className="h-6 w-6" style={{ color: 'var(--souq-primary)' }} />
              <span className="text-lg font-bold" style={{ color: 'var(--color-achievement)' }}>الجميع يربح ✨</span>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Journey - رحلة العميل */}
      <section className="py-24 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[var(--souq-primary)]/10 mb-6">
              <Users className="h-5 w-5" style={{ color: 'var(--souq-primary)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--souq-primary)' }}>رحلة العميل</span>
            </div>
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              من البحث إلى <span style={{ color: 'var(--souq-primary)' }}>الاحتفال</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              رحلة سهلة وممتعة من أول بحث حتى يوم المناسبة
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "1",
                icon: Search,
                title: "ابحث واستكشف",
                description: "تصفح آلاف الخدمات والعروض من موردين معتمدين. استخدم الفلاتر الذكية للعثور على ما يناسبك.",
                color: 'var(--souq-primary)'
              },
              {
                step: "2",
                icon: Star,
                title: "قارن واختر",
                description: "قارن الأسعار، اقرأ التقييمات، وشاهد أعمال الموردين السابقة. اختر الأفضل لمناسبتك.",
                color: 'var(--souq-primary)'
              },
              {
                step: "3",
                icon: Shield,
                title: "احجز وادفع بأمان",
                description: "احجز بضغطة زر وادفع عبر نظام دفع محمي 100%. أموالك في أمان حتى إتمام الخدمة.",
                color: 'var(--color-achievement)'
              },
              {
                step: "4",
                icon: Gift,
                title: "استمتع بمناسبتك",
                description: "تابع حالة طلباتك عبر محفل، وتواصل مع الموردين، واستمتع بمناسبة لا تُنسى.",
                color: 'var(--color-achievement)'
              }
            ].map((item, index) => (
              <Card 
                key={index}
                className="p-8 text-center border-2 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group"
                style={{ borderColor: 'var(--souq-primary-lighter)' }}
              >
                {/* Step Number */}
                <div 
                  className="absolute -top-4 -right-4 h-16 w-16 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-xl group-hover:scale-110 transition-transform duration-300"
                  style={{ background: item.color }}
                >
                  {item.step}
                </div>
                
                <div 
                  className="h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `${item.color}20` }}
                >
                  <item.icon className="h-8 w-8" style={{ color: item.color }} />
                </div>
                
                <h3 className="text-xl font-bold mb-4 text-gray-900">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Vendor Journey - رحلة المورد */}
      <section className="py-24 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[var(--souq-primary)]/10 mb-6">
              <Store className="h-5 w-5" style={{ color: 'var(--souq-primary)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--souq-primary)' }}>رحلة المورد</span>
            </div>
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              من الانضمام إلى <span style={{ color: 'var(--souq-primary)' }}>النجاح</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              منصة متكاملة تساعدك على النمو والوصول لآلاف العملاء
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "1",
                icon: BadgeCheck,
                title: "سجل وأثبت جودتك",
                description: "انضم لسوق، أكمل ملفك الاحترافي، وأضف أعمالك السابقة. نحن نراجع ونعتمد الموردين المتميزين فقط.",
                color: 'var(--souq-primary)'
              },
              {
                step: "2",
                icon: Package,
                title: "أضف عروضك",
                description: "أنشئ عروضك بسهولة، حدد الأسعار، أضف الصور، واشرح خدماتك. كل عرض يصل لآلاف العملاء.",
                color: 'var(--souq-primary)'
              },
              {
                step: "3",
                icon: TrendingUp,
                title: "استقبل الحجوزات",
                description: "العملاء يبحثون عنك! استقبل الحجوزات، أدر طلباتك، وتواصل مع العملاء عبر لوحة تحكم ذكية.",
                color: 'var(--color-profit)'
              },
              {
                step: "4",
                icon: Award,
                title: "انمُ واربح",
                description: "احصل على دفعات آمنة، اجمع التقييمات الإيجابية، وبني سمعتك. النجاح يبدأ من هنا.",
                color: 'var(--color-profit)'
              }
            ].map((item, index) => (
              <Card 
                key={index}
                className="p-8 text-center border-2 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group"
                style={{ borderColor: 'var(--souq-primary-lighter)' }}
              >
                {/* Step Number */}
                <div 
                  className="absolute -top-4 -right-4 h-16 w-16 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-xl group-hover:scale-110 transition-transform duration-300"
                  style={{ background: item.color }}
                >
                  {item.step}
                </div>
                
                <div 
                  className="h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `${item.color}20` }}
                >
                  <item.icon className="h-8 w-8" style={{ color: item.color }} />
                </div>
                
                <h3 className="text-xl font-bold mb-4 text-gray-900">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </Card>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/nasaq">
              <Button 
                size="lg" 
                className="text-lg px-10 py-6 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{ 
                  background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)',
                  color: 'white'
                }}
              >
                <Store className="ml-2 h-6 w-6" />
                انضم كمورد الآن
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features - المميزات */}
      <section className="py-24 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              لماذا <span style={{ color: 'var(--souq-primary)' }}>سوق</span>؟
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              مميزات تجعل تجربتك استثنائية
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: ShoppingBag,
                title: "تشكيلة واسعة",
                description: "آلاف الخدمات والمنتجات من قاعات أفراح، تصوير، تنسيق، كوش، حلويات، وأكثر"
              },
              {
                icon: Shield,
                title: "دفع آمن 100%",
                description: "نظام دفع محمي بأعلى معايير الأمان. أموالك محفوظة حتى إتمام الخدمة"
              },
              {
                icon: BadgeCheck,
                title: "موردون معتمدون",
                description: "جميع الموردين مراجعون ومعتمدون. نضمن لك الجودة والاحترافية"
              },
              {
                icon: Star,
                title: "تقييمات حقيقية",
                description: "اقرأ تجارب العملاء السابقين واختر بثقة بناءً على تقييمات حقيقية"
              },
              {
                icon: Zap,
                title: "ربط ذكي مع محفل",
                description: "جميع مشترياتك تُربط تلقائياً بمناسبتك في محفل. إدارة ذكية ومتكاملة"
              },
              {
                icon: Clock,
                title: "دعم على مدار الساعة",
                description: "فريق دعم متاح دائماً لمساعدتك في أي استفسار أو مشكلة"
              }
            ].map((feature, index) => (
              <Card 
                key={index} 
                className="p-8 hover:shadow-2xl transition-all duration-300 border-2 group transform hover:-translate-y-2"
                style={{ borderColor: 'var(--souq-primary-lighter)' }}
              >
                <div 
                  className="h-16 w-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg"
                  style={{ background: 'var(--souq-primary-lighter)' }}
                >
                  <feature.icon className="h-8 w-8" style={{ color: 'var(--souq-primary)' }} />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-[var(--souq-primary)] via-[var(--souq-primary-dark)] to-[var(--souq-primary)] text-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-6">سوق بالأرقام</h2>
            <p className="text-xl opacity-90">
              أرقام حقيقية تعكس ثقة عملائنا وموردينا
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "600+", label: "مورد نشط", icon: Store },
              { value: "12K+", label: "عميل راضٍ", icon: Users },
              { value: "98%", label: "معدل الرضا", icon: TrendingUp },
              { value: "8M+", label: "ريال معاملات", icon: Award }
            ].map((stat, index) => (
              <div 
                key={index} 
                className="text-center p-10 rounded-3xl bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
              >
                <stat.icon className="h-12 w-12 mx-auto mb-4 opacity-80" />
                <div className="text-6xl font-bold mb-3">
                  {stat.value}
                </div>
                <div className="text-xl font-medium opacity-90">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-white">
        <div className="container mx-auto max-w-5xl text-center">
          <div 
            className="inline-flex h-20 w-20 items-center justify-center rounded-full mb-8 shadow-2xl"
            style={{ background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)' }}
          >
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            ابدأ رحلتك مع <span style={{ color: 'var(--souq-primary)' }}>سوق</span> اليوم
          </h2>
          
          <p className="text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            انضم إلى <strong>آلاف العملاء والموردين</strong> الذين يثقون بسوق لمناسباتهم وأعمالهم
          </p>
          
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/souq/marketplace">
              <Button 
                size="lg" 
                className="text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105"
                style={{ 
                  background: 'linear-gradient(135deg, var(--souq-primary) 0%, var(--souq-primary-dark) 100%)',
                  color: 'white'
                }}
              >
                <ShoppingBag className="ml-2 h-7 w-7" />
                ابدأ التسوق الآن
              </Button>
            </Link>
            <Link href="/nasaq">
              <Button 
                size="lg" 
                variant="outline" 
                className="text-xl px-12 py-8 border-4 hover:bg-[var(--souq-primary)]/5 transition-all duration-300 transform hover:scale-105"
                style={{ 
                  borderColor: 'var(--souq-primary)',
                  color: 'var(--souq-primary)'
                }}
              >
                <Store className="ml-2 h-7 w-7" />
                انضم كمورد
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Add floating animation */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
