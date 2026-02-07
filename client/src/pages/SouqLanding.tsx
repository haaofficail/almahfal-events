import { ShoppingBag, Sparkles, Shield, Clock, TrendingUp, Users, Award, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SouqLanding() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--souq-bg)' }}>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        {/* Background Gradient */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{ background: 'var(--gradient-souq)' }}
        />
        
        <div className="container relative z-10 mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            {/* Text Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ 
                background: 'var(--souq-primary-lighter)', 
                color: 'var(--souq-primary-dark)' 
              }}>
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-medium">سوق راقي للخدمات الفاخرة</span>
              </div>
              
              <h1 className="text-5xl font-bold leading-tight lg:text-6xl" style={{ color: 'var(--souq-primary)' }}>
                اكتشف أفضل الخدمات
                <br />
                <span style={{ background: 'var(--gradient-souq)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  لمناسباتك الفاخرة
                </span>
              </h1>
              
              <p className="text-lg text-gray-600 leading-relaxed">
                منصة راقية تجمع أفضل مقدمي الخدمات والمنتجات الفاخرة للحفلات والمناسبات. 
                تسوق بثقة، وادفع بأمان، وأدر جميع مشترياتك عبر نظام محفل الذكي مجاناً.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="text-lg px-8"
                  style={{ 
                    background: 'var(--gradient-souq)', 
                    color: 'white',
                    border: 'none'
                  }}
                >
                  <ShoppingBag className="ml-2 h-5 w-5" />
                  ابدأ التسوق الآن
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="text-lg px-8"
                  style={{ 
                    borderColor: 'var(--souq-primary)',
                    color: 'var(--souq-primary)'
                  }}
                >
                  تصفح الخدمات
                </Button>
              </div>
              
              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-600">دفع آمن 100%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-600">موردون معتمدون</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
                  <span className="text-sm text-gray-600">توصيل سريع</span>
                </div>
              </div>
            </div>
            
            {/* Visual Element */}
            <div className="relative">
              <div 
                className="aspect-square rounded-3xl p-8 shadow-2xl"
                style={{ background: 'var(--gradient-souq)' }}
              >
                <div className="h-full w-full rounded-2xl bg-white/95 backdrop-blur-sm p-8 flex items-center justify-center">
                  <ShoppingBag className="h-48 w-48" style={{ color: 'var(--souq-primary)', opacity: 0.2 }} />
                </div>
              </div>
              
              {/* Floating Cards */}
              <div 
                className="absolute -top-4 -right-4 p-4 rounded-xl shadow-lg bg-white"
                style={{ border: '2px solid var(--souq-primary-lighter)' }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ background: 'var(--color-achievement-bg)' }}>
                    <TrendingUp className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">معدل الرضا</div>
                    <div className="text-lg font-bold" style={{ color: 'var(--color-achievement)' }}>98%</div>
                  </div>
                </div>
              </div>
              
              <div 
                className="absolute -bottom-4 -left-4 p-4 rounded-xl shadow-lg bg-white"
                style={{ border: '2px solid var(--souq-primary-lighter)' }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ background: 'var(--souq-primary-lighter)' }}>
                    <Users className="h-5 w-5" style={{ color: 'var(--souq-primary)' }} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">عملاء نشطون</div>
                    <div className="text-lg font-bold" style={{ color: 'var(--souq-primary)' }}>10K+</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4" style={{ color: 'var(--souq-primary)' }}>
              لماذا سوق؟
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              منصة متكاملة توفر لك كل ما تحتاجه لمناسبة فاخرة لا تُنسى
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: ShoppingBag,
                title: "تشكيلة واسعة",
                description: "آلاف المنتجات والخدمات الفاخرة من أفضل الموردين"
              },
              {
                icon: Shield,
                title: "دفع آمن",
                description: "نظام دفع محمي بأعلى معايير الأمان العالمية"
              },
              {
                icon: Award,
                title: "جودة مضمونة",
                description: "جميع الموردين معتمدون ومراجعون بعناية"
              },
              {
                icon: Clock,
                title: "توصيل سريع",
                description: "خدمة توصيل احترافية في الوقت المحدد"
              },
              {
                icon: TrendingUp,
                title: "أسعار تنافسية",
                description: "أفضل الأسعار مع عروض حصرية مستمرة"
              },
              {
                icon: CheckCircle2,
                title: "إدارة ذكية",
                description: "ربط تلقائي مع محفل لإدارة مشترياتك ومهامك"
              }
            ].map((feature, index) => (
              <Card 
                key={index} 
                className="p-6 hover:shadow-xl transition-all duration-300 border-2"
                style={{ borderColor: 'var(--souq-primary-lighter)' }}
              >
                <div 
                  className="h-14 w-14 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: 'var(--souq-primary-lighter)' }}
                >
                  <feature.icon className="h-7 w-7" style={{ color: 'var(--souq-primary)' }} />
                </div>
                <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--souq-primary-dark)' }}>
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

      {/* Integration with Mahfal Section */}
      <section className="py-20 px-4" style={{ background: 'var(--souq-bg-warm)' }}>
        <div className="container mx-auto max-w-4xl text-center">
          <div 
            className="inline-flex h-16 w-16 items-center justify-center rounded-full mb-6"
            style={{ background: 'var(--gradient-souq)' }}
          >
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          
          <h2 className="text-4xl font-bold mb-6" style={{ color: 'var(--souq-primary)' }}>
            إدارة ذكية لمشترياتك
          </h2>
          
          <p className="text-xl text-gray-700 leading-relaxed mb-8">
            <strong>يمكنك إدارة جميع مشترياتك وتنظيمها عبر نظام محفل الذكي مع مهامك مجاناً</strong>
          </p>
          
          <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            عند الشراء من سوق، يتم ربط طلباتك تلقائياً بمناسبتك في محفل. 
            تابع حالة الطلبات، أدر المهام، ونظّم كل شيء في مكان واحد.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm">
              <CheckCircle2 className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
              <span className="text-sm font-medium text-gray-700">ربط تلقائي</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm">
              <CheckCircle2 className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
              <span className="text-sm font-medium text-gray-700">تتبع فوري</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm">
              <CheckCircle2 className="h-5 w-5" style={{ color: 'var(--color-achievement)' }} />
              <span className="text-sm font-medium text-gray-700">مجاني 100%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4" style={{ color: 'var(--souq-primary)' }}>
              سوق بالأرقام
            </h2>
            <p className="text-lg text-gray-600">
              أرقام حقيقية تعكس ثقة عملائنا
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "500+", label: "مورد نشط", color: 'var(--souq-primary)' },
              { value: "10K+", label: "عميل راضٍ", color: 'var(--souq-primary)' },
              { value: "98%", label: "معدل الرضا", color: 'var(--color-achievement)' },
              { value: "5M+", label: "ريال معاملات", color: 'var(--color-profit)' }
            ].map((stat, index) => (
              <div 
                key={index} 
                className="text-center p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                style={{ 
                  background: 'linear-gradient(135deg, white, var(--souq-bg-warm))',
                  border: '2px solid var(--souq-primary-lighter)'
                }}
              >
                <div className="text-5xl font-bold mb-2" style={{ color: stat.color }}>
                  {stat.value}
                </div>
                <div className="text-lg font-medium text-gray-700">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4" style={{ background: 'var(--gradient-souq)' }}>
        <div className="container mx-auto max-w-4xl text-center text-white">
          <h2 className="text-4xl font-bold mb-6">
            ابدأ رحلتك مع سوق اليوم
          </h2>
          <p className="text-xl mb-8 opacity-95">
            انضم إلى آلاف العملاء الذين يثقون بسوق لمناسباتهم الفاخرة
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              className="text-lg px-8 bg-white hover:bg-gray-100"
              style={{ color: 'var(--souq-primary)' }}
            >
              <ShoppingBag className="ml-2 h-5 w-5" />
              ابدأ التسوق الآن
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 border-2 border-white text-white hover:bg-white/10"
            >
              تعرف على المزيد
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
