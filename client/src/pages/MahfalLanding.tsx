import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, CheckCircle, Heart, Sparkles, Star, Users, Zap, ShoppingBag, ListChecks, Bell, TrendingUp, Award, Gift, Clock, Target, Lightbulb, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function MahfalLanding() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - بسيط وواضح */}
      <section className="relative overflow-hidden py-24 px-4">
        {/* Background Gradient */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{ background: 'linear-gradient(135deg, var(--mahfal-primary) 0%, var(--color-warning) 100%)' }}
        />
        
        {/* Decorative Elements */}
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full opacity-10 blur-3xl bg-[var(--mahfal-primary)]" />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-10 blur-3xl bg-[var(--color-warning)]" />
        
        <div className="container relative z-10 mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            {/* Text Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[var(--mahfal-primary)]/10 to-[var(--color-warning)]/10 border-2 border-[var(--mahfal-primary)]/20">
                <Sparkles className="h-5 w-5 text-[var(--mahfal-primary)]" />
                <span className="text-sm font-semibold text-[var(--mahfal-primary)]">
                  منصة تنظيم المناسبات الذكية
                </span>
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="block text-gray-900">نظّم مناسبتك</span>
                <span className="block bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--color-warning)] bg-clip-text text-transparent">
                  بكل سهولة
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
                من <strong>التخطيط</strong> إلى <strong>التنفيذ</strong>، محفل يساعدك في تنظيم مناسباتك 
                وحفلاتك بكل سهولة واحترافية. كل شيء في مكان واحد.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link href="/mahfal/preview">
                  <Button 
                    size="lg" 
                    className="text-lg px-10 py-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] text-white"
                  >
                    <Calendar className="ml-2 h-6 w-6" />
                    جرّب محفل قبل التسجيل
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="text-lg px-10 py-6 border-2 border-[var(--mahfal-primary)] text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/5 transition-all duration-300"
                  >
                    كيف يعمل محفل؟
                    <ArrowRight className="mr-2 h-5 w-5" />
                  </Button>
                </a>
              </div>
              
              {/* Quick Stats */}
              <div className="flex flex-wrap gap-8 pt-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center bg-[var(--mahfal-primary)]/10">
                    <CheckCircle className="h-6 w-6 text-[var(--mahfal-primary)]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">سهل الاستخدام</div>
                    <div className="text-xs text-gray-500">بدون تعقيدات</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center bg-[var(--color-warning)]/10">
                    <Zap className="h-6 w-6 text-[var(--color-warning)]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">ذكي ومتكامل</div>
                    <div className="text-xs text-gray-500">كل شيء في مكان واحد</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Visual Element */}
            <div className="relative h-[600px] hidden lg:block">
              {/* Main Card */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-96 rounded-3xl shadow-2xl p-8 transform rotate-6 hover:rotate-0 transition-all duration-500 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]"
              >
                <div className="h-full w-full rounded-2xl bg-white/95 backdrop-blur-sm p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-12 w-12 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-[var(--mahfal-primary)]" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">حفل زفاف</div>
                        <div className="text-xs text-gray-500">15 مارس 2026</div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-gray-700">قاعة الأفراح - محجوزة ✓</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-gray-700">التصوير - محجوز ✓</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-yellow-500" />
                        <span className="text-gray-700">الكوش - قيد التنفيذ</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-500">الحلويات - قريباً</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">التقدم</span>
                      <span className="font-bold text-[var(--mahfal-primary)]">65%</span>
                    </div>
                    <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--color-warning)]" style={{ width: '65%' }} />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Cards */}
              <div 
                className="absolute top-10 right-10 p-5 rounded-2xl shadow-xl bg-white border-2 border-[var(--mahfal-primary)]/20 animate-float"
                style={{ animationDelay: '0s' }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center bg-green-100">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">الميزانية</div>
                    <div className="text-lg font-bold text-gray-900">تحت السيطرة</div>
                  </div>
                </div>
              </div>
              
              <div 
                className="absolute bottom-10 left-10 p-5 rounded-2xl shadow-xl bg-white border-2 border-[var(--color-warning)]/20 animate-float"
                style={{ animationDelay: '1s' }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full flex items-center justify-center bg-[var(--color-warning)]/10">
                    <Users className="h-6 w-6 text-[var(--color-warning)]" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">الضيوف</div>
                    <div className="text-2xl font-bold text-gray-900">150</div>
                  </div>
                </div>
              </div>
              
              {/* Cake Card */}
              <div 
                className="absolute top-1/2 right-0 p-4 rounded-xl shadow-xl bg-white border-2 border-[var(--mahfal-primary)]/20 animate-float"
                style={{ animationDelay: '2s' }}
              >
                <div className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-[var(--mahfal-primary)]" />
                  <span className="text-sm font-semibold text-gray-900">كيك فاخر</span>
                </div>
              </div>
              
              {/* Heart Card */}
              <div 
                className="absolute bottom-1/3 right-1/4 p-3 rounded-lg shadow-xl bg-white border-2 border-red-200 animate-float"
                style={{ animationDelay: '0.5s' }}
              >
                <Heart className="h-5 w-5 fill-red-500 text-red-500" />
              </div>
              
              {/* Star Card */}
              <div 
                className="absolute top-1/3 left-1/4 p-3 rounded-lg shadow-xl bg-white border-2 border-[var(--color-warning)]/20 animate-float"
                style={{ animationDelay: '1.5s' }}
              >
                <Star className="h-5 w-5 fill-[var(--color-warning)] text-[var(--color-warning)]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What You Get - كيف تستفيد */}
      <section className="py-24 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[var(--mahfal-primary)]/10 mb-6">
              <Gift className="h-5 w-5 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-semibold text-[var(--mahfal-primary)]">ماذا تحصل؟</span>
            </div>
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              كيف تستفيد من <span className="text-[var(--mahfal-primary)]">محفل</span>؟
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              أدوات ذكية تجعل تنظيم مناسبتك سهلاً وممتعاً
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Calendar,
                title: "تخطيط ذكي",
                description: "خطط لمناسبتك بسهولة. أنشئ جدول زمني، حدد المهام، وتابع التقدم في مكان واحد.",
                color: 'var(--mahfal-primary)'
              },
              {
                icon: ListChecks,
                title: "إدارة المهام",
                description: "قائمة مهام ذكية تساعدك على تتبع كل شيء. لن تنسى أي تفصيلة مهمة.",
                color: 'var(--mahfal-primary)'
              },
              {
                icon: Users,
                title: "إدارة الضيوف",
                description: "أرسل الدعوات، تتبع الحضور، وإدارة RSVP بكل سهولة واحترافية.",
                color: 'var(--color-warning)'
              },
              {
                icon: ShoppingBag,
                title: "التسوق من سوق",
                description: "احجز جميع خدماتك (قاعة، تصوير، كوش، حلويات) من سوق مباشرة. كل شيء يُربط تلقائياً بمناسبتك.",
                color: 'var(--color-warning)'
              },
              {
                icon: TrendingUp,
                title: "إدارة الميزانية",
                description: "تتبع مصروفاتك، قارن الأسعار، واحصل على نصائح ذكية للتوفير.",
                color: 'var(--color-success)'
              },
              {
                icon: Bell,
                title: "تذكيرات ذكية",
                description: "لن تفوتك أي مهمة. تذكيرات تلقائية لكل موعد وخطوة مهمة.",
                color: 'var(--color-success)'
              }
            ].map((feature, index) => (
              <Card 
                key={index} 
                className="p-8 hover:shadow-2xl transition-all duration-300 border-2 group transform hover:-translate-y-2"
                style={{ borderColor: `${feature.color}20` }}
              >
                <div 
                  className="h-16 w-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg"
                  style={{ background: `${feature.color}20` }}
                >
                  <feature.icon className="h-8 w-8" style={{ color: feature.color }} />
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

      {/* User Journey - رحلة المستخدم */}
      <section id="how-it-works" className="py-24 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[var(--mahfal-primary)]/10 mb-6">
              <Target className="h-5 w-5 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-semibold text-[var(--mahfal-primary)]">رحلتك مع محفل</span>
            </div>
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              من <span className="text-[var(--mahfal-primary)]">التخطيط</span> إلى <span className="text-[var(--color-warning)]">الاحتفال</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              خطوات بسيطة لمناسبة مثالية
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "1",
                icon: Lightbulb,
                title: "التخطيط",
                description: "ابدأ بإنشاء مناسبتك. حدد التاريخ، النوع (زفاف، عيد ميلاد، إلخ)، وعدد الضيوف.",
                color: 'var(--mahfal-primary)'
              },
              {
                step: "2",
                icon: ShoppingBag,
                title: "الحجز",
                description: "تصفح سوق واحجز جميع الخدمات التي تحتاجها. كل حجز يُضاف تلقائياً لمناسبتك.",
                color: 'var(--mahfal-primary)'
              },
              {
                step: "3",
                icon: ListChecks,
                title: "التنظيم",
                description: "تابع مهامك، أدر ميزانيتك، وأرسل الدعوات. محفل يذكرك بكل شيء.",
                color: 'var(--color-warning)'
              },
              {
                step: "4",
                icon: Heart,
                title: "الاحتفال",
                description: "استمتع بمناسبتك! كل شيء منظم ومجهز. لا قلق، لا نسيان.",
                color: 'var(--color-warning)'
              }
            ].map((item, index) => (
              <Card 
                key={index}
                className="p-8 text-center border-2 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group"
                style={{ borderColor: `${item.color}20` }}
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

      {/* Integration with Souq */}
      <section className="py-24 px-4 bg-gradient-to-br from-[var(--mahfal-primary)]/5 via-white to-[var(--color-warning)]/5">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <div 
              className="inline-flex h-20 w-20 items-center justify-center rounded-full mb-8 shadow-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--color-warning)]"
            >
              <Zap className="h-10 w-10 text-white" />
            </div>
            
            <h2 className="text-5xl font-bold mb-6 text-gray-900">
              التكامل مع <span className="text-[var(--souq-primary)]">سوق</span>
            </h2>
            
            <p className="text-2xl text-gray-700 leading-relaxed mb-8 max-w-3xl mx-auto">
              <strong>احجز جميع خدماتك من سوق، وأدرها في محفل تلقائياً</strong>
            </p>
            
            <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto mb-12">
              عند الحجز من سوق (قاعة أفراح، تصوير، كوش، حلويات، إلخ)، يتم ربط كل حجز تلقائياً بمناسبتك في محفل. 
              تابع حالة الطلبات، أدر المهام، وتتبع الميزانية - كل شيء في مكان واحد.
            </p>
            
            <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
              <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white shadow-lg border-2 border-[var(--souq-primary)]/20">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <span className="font-semibold text-gray-900">ربط تلقائي</span>
                <span className="text-sm text-gray-600 text-center">كل حجز يُضاف لمناسبتك فوراً</span>
              </div>
              <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white shadow-lg border-2 border-[var(--souq-primary)]/20">
                <TrendingUp className="h-8 w-8 text-blue-500" />
                <span className="font-semibold text-gray-900">تتبع فوري</span>
                <span className="text-sm text-gray-600 text-center">راقب حالة كل طلب لحظة بلحظة</span>
              </div>
              <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white shadow-lg border-2 border-[var(--souq-primary)]/20">
                <Award className="h-8 w-8 text-[var(--color-warning)]" />
                <span className="font-semibold text-gray-900">مجاني 100%</span>
                <span className="text-sm text-gray-600 text-center">بدون رسوم إضافية</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-[var(--mahfal-primary)] via-[var(--mahfal-primary)] to-[var(--mahfal-primary)] text-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-6">محفل بالأرقام</h2>
            <p className="text-xl opacity-90">
              أرقام حقيقية تعكس ثقة مستخدمينا
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "5K+", label: "مناسبة منظمة", icon: Calendar },
              { value: "15K+", label: "مستخدم نشط", icon: Users },
              { value: "97%", label: "معدل الرضا", icon: Star },
              { value: "50K+", label: "مهمة مكتملة", icon: CheckCircle }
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
            className="inline-flex h-20 w-20 items-center justify-center rounded-full mb-8 shadow-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--color-warning)]"
          >
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            ابدأ تنظيم مناسبتك <span className="text-[var(--mahfal-primary)]">اليوم</span>
          </h2>
          
          <p className="text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            انضم إلى <strong>آلاف المستخدمين</strong> الذين يثقون بمحفل لتنظيم مناسباتهم
          </p>
          
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/mahfal/auth/login">
              <Button 
                size="lg" 
                className="text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] text-white"
              >
                <Calendar className="ml-2 h-7 w-7" />
                ابدأ التخطيط الآن
              </Button>
            </Link>
            <Link href="/souq">
              <Button 
                size="lg" 
                variant="outline" 
                className="text-xl px-12 py-8 border-4 border-[var(--souq-primary)] text-[var(--souq-primary)] hover:bg-[var(--souq-primary)]/5 transition-all duration-300 transform hover:scale-105"
              >
                <ShoppingBag className="ml-2 h-7 w-7" />
                تصفح سوق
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
