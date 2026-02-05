import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { SouqHeader } from "@/components/SouqHeader";
import { SouqFooter } from "@/components/SouqFooter";
import { Card } from "@/components/ui/card";
import { 
  Search, Filter, Star, ShieldCheck, 
  TrendingUp, Users, Award, Zap,
  ArrowLeft, CheckCircle2
} from "lucide-react";

/**
 * صفحة تعريفية لسوق محفل
 * التصميم: أزرق Teal (#8B5CF6)
 * الجمهور: العملاء الباحثين عن خدمات
 */
export default function MarketplaceInfo() {
  return (
    <div className="min-h-screen bg-white">
      <SouqHeader />
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgb(6, 182, 212) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        <div className="container mx-auto px-4 py-20 relative">
          {/* Logo + Back Button */}
          <div className="flex items-center justify-between mb-12">
            <Link href="/">
              <img src="/souq-logo.png" alt="سوق محفل" className="h-16 w-auto" />
            </Link>
            <Link href="/">
              <Button 
                variant="ghost" 
                className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>

          <div className="max-w-4xl mx-auto text-center">
            {/* Icon */}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-500 mb-6">
              <Search className="w-10 h-10 text-white" />
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-400 mb-6">
              سوق محفل
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-slate-300 mb-8 leading-relaxed">
              اكتشف آلاف الخدمات والعروض لمناسبتك القادمة
              <br />
              قارن الأسعار، اقرأ التقييمات، واحجز بثقة
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/marketplace/offers">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-purple-500 to-purple-500 hover:from-purple-600 hover:to-purple-600 text-white text-lg px-8 py-6"
                >
                  <Search className="w-5 h-5 ml-2" />
                  استكشف السوق الآن
                </Button>
              </Link>
              <Link href="/client/register">
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10 text-lg px-8 py-6"
                >
                  ابدأ مجاناً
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
            <StatCard icon={Users} value="10,000+" label="مستخدم نشط" />
            <StatCard icon={Award} value="500+" label="مقدم خدمة" />
            <StatCard icon={Star} value="98%" label="رضا العملاء" />
            <StatCard icon={CheckCircle2} value="50,000+" label="حجز ناجح" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              لماذا سوق محفل؟
            </h2>
            <p className="text-slate-400 text-lg">
              كل ما تحتاجه لإيجاد الخدمة المثالية لمناسبتك
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon={Search}
              title="بحث متقدم"
              description="ابحث بسهولة عن الخدمات حسب الفئة، النوع، السعر، والتقييم. فلاتر ذكية تساعدك في إيجاد ما تبحث عنه بسرعة."
              color="cyan"
            />
            <FeatureCard
              icon={Filter}
              title="مقارنة شاملة"
              description="قارن بين العروض المختلفة من حيث السعر، المميزات، والتقييمات. اتخذ قرارك بناءً على معلومات دقيقة."
              color="teal"
            />
            <FeatureCard
              icon={Star}
              title="تقييمات حقيقية"
              description="اقرأ تجارب العملاء السابقين وتقييماتهم الصادقة. كل تقييم موثق ومن عملاء حقيقيين."
              color="cyan"
            />
            <FeatureCard
              icon={ShieldCheck}
              title="حماية كاملة"
              description="نضمن لك حقوقك بالكامل. سياسات واضحة للإلغاء والاسترجاع، وفريق دعم جاهز لمساعدتك."
              color="teal"
            />
            <FeatureCard
              icon={TrendingUp}
              title="أسعار تنافسية"
              description="احصل على أفضل الأسعار في السوق. عروض حصرية وخصومات خاصة لمستخدمي محفل."
              color="cyan"
            />
            <FeatureCard
              icon={Zap}
              title="حجز فوري"
              description="احجز خدمتك في دقائق معدودة. عملية حجز سريعة وآمنة مع تأكيد فوري."
              color="teal"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-slate-800/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              كيف يعمل السوق؟
            </h2>
            <p className="text-slate-400 text-lg">
              ثلاث خطوات بسيطة للوصول لخدمتك المثالية
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <StepCard
              number="1"
              title="ابحث واستكشف"
              description="تصفح آلاف الخدمات والعروض المتاحة. استخدم الفلاتر للوصول بسرعة لما تبحث عنه."
            />
            <StepCard
              number="2"
              title="قارن واختر"
              description="قارن بين العروض المختلفة من حيث السعر والمميزات. اقرأ التقييمات واختر الأفضل."
            />
            <StepCard
              number="3"
              title="احجز وتمتع"
              description="أكمل الحجز بخطوات بسيطة. احصل على تأكيد فوري وتمتع بخدمة مميزة."
            />
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              الفئات المتاحة
            </h2>
            <p className="text-slate-400 text-lg">
              خدمات متنوعة لجميع أنواع المناسبات
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <CategoryCard icon="🏛️" title="قاعات وأماكن" count="150+" />
            <CategoryCard icon="🍽️" title="تموين وضيافة" count="200+" />
            <CategoryCard icon="🎨" title="تزيين وديكور" count="120+" />
            <CategoryCard icon="📸" title="تصوير وفيديو" count="180+" />
            <CategoryCard icon="🎵" title="ترفيه وموسيقى" count="90+" />
            <CategoryCard icon="🚗" title="نقل ومواصلات" count="80+" />
            <CategoryCard icon="💐" title="ورود وهدايا" count="100+" />
            <CategoryCard icon="🎂" title="حلويات وكيك" count="150+" />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-r from-purple-500/10 to-purple-500/10 border-y border-purple-500/20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            جاهز للبدء؟
          </h2>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
            انضم لآلاف المستخدمين الذين وجدوا خدماتهم المثالية في سوق محفل
          </p>
          <Link href="/marketplace/offers">
            <Button 
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-purple-500 hover:from-purple-600 hover:to-purple-600 text-white text-lg px-12 py-6"
            >
              <Search className="w-5 h-5 ml-2" />
              استكشف السوق الآن
            </Button>
          </Link>
        </div>
      </section>
      
      <SouqFooter />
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
  color: 'cyan' | 'teal';
}) {
  const colorClasses = color === 'cyan' 
    ? 'from-purple-500 to-violet-600' 
    : 'from-purple-500 to-purple-600';

  return (
    <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm p-6 hover:border-purple-400/40 transition-all duration-300">
      <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${colorClasses} mb-4`}>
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
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-purple-500 text-white text-2xl font-bold mb-4">
        {number}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}

// Category Card Component
function CategoryCard({ icon, title, count }: { icon: string; title: string; count: string }) {
  return (
    <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm p-6 text-center hover:border-purple-400/40 hover:scale-105 transition-all duration-300 cursor-pointer">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
      <p className="text-purple-400 text-sm">{count} خدمة</p>
    </Card>
  );
}
