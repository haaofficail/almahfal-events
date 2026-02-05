import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { NasaqHeader } from "@/components/NasaqHeader";
import { NasaqFooter } from "@/components/NasaqFooter";
import { Card } from "@/components/ui/card";
import { 
  Store, TrendingUp, Users, Calendar,
  DollarSign, BarChart3, Shield, Zap,
  ArrowLeft, CheckCircle2, Star, Award
} from "lucide-react";

/**
 * صفحة تعريفية لنسق (للموردين)
 * التصميم: بنفسجي Purple
 * الجمهور: مقدمي الخدمات
 */
export default function VendorsInfo() {
  return (
    <div className="min-h-screen bg-white">
      <NasaqHeader />
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgb(168, 85, 247) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        <div className="container mx-auto px-4 py-20 relative">
          {/* Logo + Back Button */}
          <div className="flex items-center justify-between mb-12">
            <Link href="/">
              <img src="/nasaq-logo.png" alt="نسق" className="h-16 w-auto" />
            </Link>
            <Link href="/">
              <Button 
                variant="ghost" 
                className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>

          <div className="max-w-4xl mx-auto text-center">
            {/* Icon */}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 mb-6 shadow-lg shadow-blue-500/50">
              <Store className="w-10 h-10 text-white" />
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 mb-6">
              نسق
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-slate-300 mb-8 leading-relaxed">
              منصة متكاملة لإدارة أعمالك وخدماتك في عالم المناسبات
              <br />
              احجز أكثر، أدِر بسهولة، واربح أكثر
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/vendor/register">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-lg px-8 py-6 shadow-lg shadow-purple-500/30"
                >
                  <Store className="w-5 h-5 ml-2" />
                  انضم كمقدم خدمة
                </Button>
              </Link>
              <Link href="/vendor/login">
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10 text-lg px-8 py-6"
                >
                  تسجيل الدخول
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-purple-500/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard icon={Store} value="500+" label="مقدم خدمة نشط" />
            <StatCard icon={Calendar} value="50,000+" label="حجز شهرياً" />
            <StatCard icon={DollarSign} value="5M+" label="إيرادات شهرية" />
            <StatCard icon={Star} value="4.8/5" label="متوسط التقييم" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              لماذا نسق؟
            </h2>
            <p className="text-slate-400 text-lg">
              كل ما تحتاجه لإدارة أعمالك بكفاءة واحترافية
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon={Calendar}
              title="إدارة الحجوزات"
              description="نظام متقدم لإدارة جميع حجوزاتك. تقويم ذكي، تذكيرات تلقائية، وتتبع شامل لكل حجز."
              color="purple"
            />
            <FeatureCard
              icon={Users}
              title="قاعدة عملاء واسعة"
              description="وصول مباشر لآلاف العملاء المحتملين. زد من مبيعاتك واحصل على حجوزات أكثر."
              color="indigo"
            />
            <FeatureCard
              icon={BarChart3}
              title="تقارير وإحصائيات"
              description="تقارير تفصيلية عن أدائك، إيراداتك، وتقييماتك. اتخذ قرارات مبنية على بيانات دقيقة."
              color="purple"
            />
            <FeatureCard
              icon={DollarSign}
              title="إدارة مالية متكاملة"
              description="تتبع إيراداتك ومصروفاتك بسهولة. فواتير احترافية وتقارير مالية شاملة."
              color="indigo"
            />
            <FeatureCard
              icon={Shield}
              title="حماية وأمان"
              description="معاملات آمنة ومحمية. ضمان حقوقك المالية مع سياسات واضحة وشفافة."
              color="purple"
            />
            <FeatureCard
              icon={Zap}
              title="أدوات تسويق قوية"
              description="عروض خاصة، خصومات، وحملات ترويجية. أدوات تساعدك في جذب المزيد من العملاء."
              color="indigo"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-purple-900/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              كيف تبدأ؟
            </h2>
            <p className="text-slate-400 text-lg">
              ثلاث خطوات بسيطة لبدء رحلتك معنا
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <StepCard
              number="1"
              title="سجل وأنشئ ملفك"
              description="سجل كمقدم خدمة وأنشئ ملفك الاحترافي. أضف خدماتك، صورك، وأسعارك بسهولة."
            />
            <StepCard
              number="2"
              title="انشر عروضك"
              description="انشر عروضك الخاصة في السوق. حدد أسعارك، شروطك، وابدأ في استقبال الحجوزات."
            />
            <StepCard
              number="3"
              title="أدِر واربح"
              description="استقبل الحجوزات، أدِر مواعيدك، وتتبع إيراداتك من لوحة تحكم واحدة."
            />
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              مميزات إضافية
            </h2>
            <p className="text-slate-400 text-lg">
              استفد من أدوات احترافية لتطوير أعمالك
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <BenefitCard
              icon={CheckCircle2}
              title="صفحة عرض احترافية"
              description="احصل على صفحة عرض خاصة بك مع رابط مخصص. اعرض خدماتك، صورك، وتقييماتك بشكل احترافي."
            />
            <BenefitCard
              icon={Award}
              title="شارات الجودة"
              description="احصل على شارات تميز بناءً على أدائك وتقييماتك. زد من ثقة العملاء بخدماتك."
            />
            <BenefitCard
              icon={TrendingUp}
              title="تحليلات متقدمة"
              description="تتبع أداء عروضك، مشاهداتك، ومعدلات التحويل. حسّن استراتيجيتك باستمرار."
            />
            <BenefitCard
              icon={Users}
              title="إدارة الفريق"
              description="أضف أعضاء فريقك وحدد صلاحياتهم. تعاون بكفاءة وأدِر أعمالك بشكل أفضل."
            />
          </div>
        </div>
      </section>

      {/* Pricing Hint */}
      <section className="py-20 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border-y border-purple-500/20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 mb-6">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              باقات مرنة تناسب جميع الأحجام
            </h2>
            <p className="text-slate-300 text-lg mb-6">
              من المشاريع الصغيرة إلى الشركات الكبيرة، لدينا الباقة المناسبة لك
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                <span>بدون عمولات مخفية</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                <span>إلغاء في أي وقت</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                <span>دعم فني مجاني</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            جاهز لتنمية أعمالك؟
          </h2>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
            انضم لمئات مقدمي الخدمات الناجحين على منصة نسق
          </p>
          <Link href="/vendor/register">
            <Button 
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-lg px-12 py-6 shadow-lg shadow-purple-500/30"
            >
              <Store className="w-5 h-5 ml-2" />
              انضم الآن مجاناً
            </Button>
          </Link>
        </div>
      </section>
      
      <NasaqFooter />
    </div>
  );
}

// Stat Card Component
function StatCard({ icon: Icon, value, label }: { icon: any; value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-500/20 mb-3">
        <Icon className="w-6 h-6 text-purple-400" />
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-slate-400 text-sm">{label}</div>
    </div>
  );
}

// Feature Card Component
function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  color 
}: { 
  icon: any; 
  title: string; 
  description: string; 
  color: 'purple' | 'indigo';
}) {
  const colorClasses = color === 'purple' 
    ? 'from-purple-500 to-purple-600' 
    : 'from-indigo-500 to-indigo-600';

  return (
    <Card className="bg-purple-900/30 border-purple-500/20 backdrop-blur-sm p-6 hover:border-purple-400/40 transition-all duration-300">
      <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${colorClasses} mb-4 shadow-lg`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{description}</p>
    </Card>
  );
}

// Step Card Component
function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white text-2xl font-bold mb-4 shadow-lg">
        {number}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}

// Benefit Card Component
function BenefitCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="flex gap-4 p-6 bg-purple-900/30 border border-purple-500/20 rounded-lg hover:border-purple-400/40 transition-all duration-300">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
