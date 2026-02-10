import { Link } from "wouter";
import { Building2, Users, Target, Award, ArrowRight, Sparkles, Zap, Handshake, Lightbulb, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" 
              alt="محفل" 
              className="h-20 md:h-24 w-auto object-contain transition-all duration-300 ease-out group-hover:scale-110 group-hover:brightness-110 cursor-pointer" 
            />
            <span className="text-2xl font-bold text-slate-800 transition-all duration-300 group-hover:scale-105">
              منصة محفل
            </span>
          </Link>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowRight className="h-4 w-4 ml-2" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-slate-800">
              من نحن
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed">
              منصة محفل هي منصة متكاملة لتنظيم المناسبات والحجوزات، تجمع بين تخطيط المناسبات، السوق الإلكتروني، وإدارة المنشآت في نظام واحد متكامل.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="p-8 border-2 border-slate-200 hover:border-slate-300 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-slate-100 rounded-xl">
                  <Target className="h-8 w-8 text-slate-700" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">رؤيتنا</h2>
              </div>
              <p className="text-slate-600 leading-relaxed">
                أن نكون المنصة الرائدة في المملكة العربية السعودية لتنظيم المناسبات والفعاليات، نوفر تجربة سلسة ومتكاملة تربط بين العملاء والموردين بكفاءة عالية.
              </p>
            </Card>

            <Card className="p-8 border-2 border-slate-200 hover:border-slate-300 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-slate-100 rounded-xl">
                  <Award className="h-8 w-8 text-slate-700" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">رسالتنا</h2>
              </div>
              <p className="text-slate-600 leading-relaxed">
                تسهيل عملية تنظيم المناسبات من خلال توفير أدوات ذكية، سوق متكامل للخدمات، ونظام إدارة احترافي للموردين، مع التركيز على الجودة والكفاءة.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Our Systems - Directory */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4 text-slate-800">
            أنظمتنا المتكاملة
          </h2>
          <p className="text-center text-slate-600 mb-12 max-w-2xl mx-auto">
            ثلاثة أنظمة متكاملة تخدم جميع احتياجاتك في تنظيم المناسبات وإدارة الأعمال
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Mahfal */}
            <Card className="p-8 border-2 border-[var(--mahfal-primary)]/20 hover:shadow-xl transition-all group">
              <div className="flex justify-center mb-6">
                <img 
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" 
                  alt="محفل" 
                  className="h-24 w-auto object-contain group-hover:scale-110 transition-transform drop-shadow-lg" 
                />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-center text-[var(--mahfal-primary)]">محفل</h3>
              <p className="text-slate-600 leading-relaxed mb-6 text-center">
                نظام تخطيط المناسبات الذكي
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--mahfal-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">إدارة المهام والجدول الزمني</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--mahfal-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">تتبع الميزانية والمصروفات</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--mahfal-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">إدارة قوائم الضيوف</p>
                </div>
              </div>
              
              <Link href="/mahfal">
                <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)]">
                  استكشف محفل
                </Button>
              </Link>
            </Card>

            {/* Souq */}
            <Card className="p-8 border-2 border-[var(--souq-primary)]/30 hover:shadow-xl transition-all group">
              <div className="flex justify-center mb-6">
                <img 
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/ViDmwXBNZTBOQEqm.png" 
                  alt="السوق" 
                  className="h-24 w-auto object-contain group-hover:scale-110 transition-transform drop-shadow-lg" 
                />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-center text-[var(--souq-primary)]">السوق</h3>
              <p className="text-slate-600 leading-relaxed mb-6 text-center">
                سوق متكامل للخدمات والمنتجات
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--souq-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">تصفح المنشآت والخدمات</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--souq-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">مقارنة الأسعار والعروض</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--souq-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">الحجز والدفع الإلكتروني</p>
                </div>
              </div>
              
              <Link href="/souq">
                <Button className="w-full bg-[var(--souq-primary)] hover:bg-[var(--color-surface2)]">
                  تصفح السوق
                </Button>
              </Link>
            </Card>

            {/* Nasaq */}
            <Card className="p-8 border-2 border-[var(--nasaq-primary)]/30 hover:shadow-xl transition-all group">
              <div className="flex justify-center mb-6">
                <img 
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/PkRYyLenWeEWbSyx.png" 
                  alt="نسق" 
                  className="h-24 w-auto object-contain group-hover:scale-110 transition-transform drop-shadow-lg" 
                />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-center text-[var(--nasaq-primary)]">نسق</h3>
              <p className="text-slate-600 leading-relaxed mb-6 text-center">
                نظام إدارة احترافي للموردين
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--nasaq-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">إدارة المنشآت والخدمات</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--nasaq-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">متابعة الحجوزات والطلبات</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--nasaq-primary)] flex-shrink-0"></div>
                  <p className="text-sm text-slate-600">إصدار الفواتير الإلكترونية</p>
                </div>
              </div>
              
              <Link href="/nasaq">
                <Button className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)]">
                  انضم لنسق
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
            قيمنا الأساسية
          </h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="p-6 text-center hover:shadow-lg transition-all border-2 border-slate-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-slate-100 rounded-full">
                  <Sparkles className="h-8 w-8 text-slate-700" />
                </div>
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الجودة</h3>
              <p className="text-sm text-slate-600">
                نلتزم بأعلى معايير الجودة في كل ما نقدمه
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all border-2 border-slate-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-slate-100 rounded-full">
                  <Zap className="h-8 w-8 text-slate-700" />
                </div>
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الكفاءة</h3>
              <p className="text-sm text-slate-600">
                نوفر حلول سريعة وفعالة لتوفير وقتك
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all border-2 border-slate-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-slate-100 rounded-full">
                  <Handshake className="h-8 w-8 text-slate-700" />
                </div>
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الشراكة</h3>
              <p className="text-sm text-slate-600">
                نبني علاقات طويلة الأمد مع عملائنا وشركائنا
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all border-2 border-slate-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-slate-100 rounded-full">
                  <Lightbulb className="h-8 w-8 text-slate-700" />
                </div>
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الابتكار</h3>
              <p className="text-sm text-slate-600">
                نطور حلول مبتكرة لتحسين تجربتك
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-slate-700 to-slate-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ابدأ رحلتك معنا اليوم
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            انضم إلى آلاف العملاء والموردين الذين يثقون بمنصة محفل لتنظيم مناسباتهم وإدارة أعمالهم
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/mahfal">
              <Button size="lg" variant="secondary" className="text-lg px-8">
                ابدأ كعميل
              </Button>
            </Link>
            <Link href="/nasaq">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 hover:bg-white/20 border-white text-white">
                انضم كمورد
              </Button>
            </Link>
            <Link href="/admin">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-white/5 hover:bg-white/15 border-white/50 text-white/90 flex items-center gap-2">
                <Shield className="h-5 w-5" />
                بوابة الأدمن
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* NO FOOTER - This is a directory/index page */}
    </div>
  );
}
