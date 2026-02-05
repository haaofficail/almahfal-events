import { Link } from "wouter";
import { Building2, Users, Target, Award, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <a className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              منصة محفل
            </a>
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
            <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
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
            <Card className="p-8 border-2 border-purple-100 hover:border-purple-300 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Target className="h-8 w-8 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">رؤيتنا</h2>
              </div>
              <p className="text-slate-600 leading-relaxed">
                أن نكون المنصة الرائدة في المملكة العربية السعودية لتنظيم المناسبات والفعاليات، نوفر تجربة سلسة ومتكاملة تربط بين العملاء والموردين بكفاءة عالية.
              </p>
            </Card>

            <Card className="p-8 border-2 border-pink-100 hover:border-pink-300 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-pink-100 rounded-xl">
                  <Award className="h-8 w-8 text-pink-600" />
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

      {/* Our Systems */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
            أنظمتنا المتكاملة
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Mahfal */}
            <Card className="p-6 border-2 border-[var(--mahfal-primary)] hover:shadow-xl transition-all">
              <div className="p-4 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] rounded-xl mb-4 inline-block">
                <Building2 className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[var(--mahfal-primary)]">محفل</h3>
              <p className="text-slate-600 leading-relaxed mb-4">
                نظام تخطيط المناسبات الذكي للعملاء، يوفر أدوات متقدمة لإدارة المهام، الميزانية، والجدول الزمني بكفاءة عالية.
              </p>
              <Link href="/client">
                <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[#6B0F28]">
                  استكشف محفل
                </Button>
              </Link>
            </Card>

            {/* Marketplace */}
            <Card className="p-6 border-2 border-[var(--nasaq-primary)] hover:shadow-xl transition-all">
              <div className="p-4 bg-gradient-to-br from-[var(--nasaq-primary)] to-[var(--nasaq-primary-light)] rounded-xl mb-4 inline-block">
                <Users className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[var(--nasaq-primary)]">السوق</h3>
              <p className="text-slate-600 leading-relaxed mb-4">
                سوق متكامل للخدمات والمنتجات، يربط العملاء بأفضل الموردين والمنشآت المتخصصة في تنظيم المناسبات والفعاليات.
              </p>
              <Link href="/souq">
                <Button className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]">
                  تصفح السوق
                </Button>
              </Link>
            </Card>

            {/* Nasaq */}
            <Card className="p-6 border-2 border-[var(--souq-primary)] hover:shadow-xl transition-all">
              <div className="p-4 bg-gradient-to-br from-[var(--souq-primary)] to-[var(--souq-accent)] rounded-xl mb-4 inline-block">
                <Award className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-[var(--souq-primary)]">نسق</h3>
              <p className="text-slate-600 leading-relaxed mb-4">
                نظام إدارة احترافي للموردين والمنشآت، يوفر أدوات متقدمة لإدارة العروض، الحجوزات، والفواتير بكفاءة عالية.
              </p>
              <Link href="/facility">
                <Button className="w-full bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)]">
                  انضم لنسق
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">
            قيمنا الأساسية
          </h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="p-6 text-center hover:shadow-lg transition-all">
              <div className="text-4xl mb-3">🎯</div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الجودة</h3>
              <p className="text-sm text-slate-600">
                نلتزم بأعلى معايير الجودة في كل ما نقدمه
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all">
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الكفاءة</h3>
              <p className="text-sm text-slate-600">
                نوفر حلول سريعة وفعالة لتوفير وقتك
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all">
              <div className="text-4xl mb-3">🤝</div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الشراكة</h3>
              <p className="text-sm text-slate-600">
                نبني علاقات طويلة الأمد مع عملائنا وشركائنا
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all">
              <div className="text-4xl mb-3">💡</div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">الابتكار</h3>
              <p className="text-sm text-slate-600">
                نطور حلول مبتكرة لتحسين تجربتك
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ابدأ رحلتك معنا اليوم
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            انضم إلى آلاف العملاء والموردين الذين يثقون بمنصة محفل لتنظيم مناسباتهم وإدارة أعمالهم
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/client">
              <Button size="lg" variant="secondary" className="text-lg px-8">
                ابدأ كعميل
              </Button>
            </Link>
            <Link href="/facility">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 hover:bg-white/20 border-white text-white">
                انضم كمورد
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400">
            © 2026 منصة محفل. جميع الحقوق محفوظة.
          </p>
          <p className="text-sm text-slate-500 mt-2">
            مدعوم بنظام نسق
          </p>
        </div>
      </footer>
    </div>
  );
}
