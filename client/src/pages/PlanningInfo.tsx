import { Link } from "wouter";
import { Button } from "@/components/ui/button";
// Header handled by AutoAppShell

import { Card } from "@/components/ui/card";
import { 
  CheckSquare, Calendar, Brain, Target,
  Sparkles, Clock, ListChecks, Zap,
  ArrowLeft, TrendingUp, Shield
} from "lucide-react";

/**
 * صفحة تعريفية لمهام محفل
 * التصميم: عنابي Maroon (var(--mahfal-primary)) + ذهبي
 * الجمهور: منظمي المناسبات
 */
export default function PlanningInfo() {
  return (
    <div className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgb(217, 119, 6) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        <div className="container mx-auto px-4 py-20 relative">
          {/* Logo + Back Button */}
          <div className="flex items-center justify-between mb-12">
            <Link href="/">
              <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" alt="محفل" className="h-12 w-auto" />
            </Link>
            <Link href="/">
              <Button 
                variant="ghost" 
                className="text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>

          <div className="max-w-4xl mx-auto text-center">
            {/* Icon */}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[#5a0d23] mb-6 shadow-lg shadow-[var(--mahfal-primary)]/50">
              <CheckSquare className="w-10 h-10 text-amber-400" />
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]">
                مهام
              </span>
              {" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
                محفل
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-gray-700 mb-8 leading-relaxed">
              خطط لمناسبتك بذكاء مع نظام المهام الأكثر تطوراً
              <br />
              قوالب جاهزة، تذكيرات ذكية، وتتبع شامل لكل التفاصيل
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/client/register">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)] text-white text-lg px-8 py-6 shadow-lg shadow-[var(--mahfal-primary)]/30"
                >
                  <Sparkles className="w-5 h-5 ml-2" />
                  ابدأ التخطيط الآن
                </Button>
              </Link>
              <Link href="/mahfal/events">
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10 text-lg px-8 py-6"
                >
                  مناسباتي
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-amber-500/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard icon={CheckSquare} value="100,000+" label="مهمة مكتملة" color="maroon" />
            <StatCard icon={Calendar} value="15,000+" label="مناسبة منظمة" color="amber" />
            <StatCard icon={Clock} value="70%" label="توفير في الوقت" color="maroon" />
            <StatCard icon={TrendingUp} value="95%" label="معدل النجاح" color="amber" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[var(--mahfal-primary)] mb-4">
              لماذا مهام محفل؟
            </h2>
            <p className="text-gray-600 text-lg">
              أدوات ذكية لتخطيط مناسبة مثالية بدون تعقيد
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon={Brain}
              title="تخطيط ذكي"
              description="نظام ذكي يقترح عليك المهام المناسبة بناءً على نوع مناسبتك وميزانيتك. لن تنسى أي تفصيلة."
              gradient="from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]"
            />
            <FeatureCard
              icon={ListChecks}
              title="قوالب جاهزة"
              description="قوالب احترافية لجميع أنواع المناسبات: زفاف، تخرج، عيد ميلاد، مؤتمر. ابدأ فوراً بدون تفكير."
              gradient="from-amber-500 to-amber-600"
            />
            <FeatureCard
              icon={Calendar}
              title="جدول زمني ذكي"
              description="تتبع المواعيد النهائية بسهولة. تذكيرات تلقائية قبل كل مهمة لضمان عدم تفويت أي موعد."
              gradient="from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]"
            />
            <FeatureCard
              icon={Target}
              title="تتبع الميزانية"
              description="راقب مصروفاتك بدقة. مقارنة تلقائية بين الميزانية المخططة والفعلية مع تنبيهات ذكية."
              gradient="from-amber-500 to-amber-600"
            />
            <FeatureCard
              icon={Zap}
              title="أتمتة ذكية"
              description="المهام تُنشأ وتُحدّث تلقائياً. النظام يتعلم من تفضيلاتك ويقترح الأفضل لك."
              gradient="from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]"
            />
            <FeatureCard
              icon={Shield}
              title="نسخ احتياطي آمن"
              description="بياناتك محفوظة في السحابة. الوصول من أي جهاز في أي وقت بأمان تام."
              gradient="from-amber-500 to-amber-600"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-[var(--color-primary)]/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[var(--mahfal-primary)] mb-4">
              كيف يعمل النظام؟
            </h2>
            <p className="text-gray-600 text-lg">
              ثلاث خطوات لتخطيط مناسبة مثالية
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <StepCard
              number="1"
              title="اختر القالب"
              description="ابدأ بقالب جاهز مناسب لنوع مناسبتك، أو أنشئ مناسبة من الصفر حسب احتياجك."
              color="maroon"
            />
            <StepCard
              number="2"
              title="خصص المهام"
              description="عدّل المهام حسب احتياجك. أضف، احذف، أو غيّر أولويات المهام بسهولة تامة."
              color="amber"
            />
            <StepCard
              number="3"
              title="تابع وأنجز"
              description="تتبع تقدمك خطوة بخطوة. احصل على تذكيرات ذكية ونصائح لإنجاز مثالي."
              color="maroon"
            />
          </div>
        </div>
      </section>

      {/* Templates Preview */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[var(--mahfal-primary)] mb-4">
              القوالب المتاحة
            </h2>
            <p className="text-gray-600 text-lg">
              قوالب احترافية جاهزة لجميع أنواع المناسبات
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <TemplateCard icon="💍" title="زفاف" tasks="45 مهمة" />
            <TemplateCard icon="🎓" title="تخرج" tasks="25 مهمة" />
            <TemplateCard icon="🎂" title="عيد ميلاد" tasks="20 مهمة" />
            <TemplateCard icon="💼" title="مؤتمر" tasks="35 مهمة" />
            <TemplateCard icon="👶" title="مولود جديد" tasks="18 مهمة" />
            <TemplateCard icon="🏆" title="حفل تكريم" tasks="22 مهمة" />
            <TemplateCard icon="🎉" title="احتفال عام" tasks="15 مهمة" />
            <TemplateCard icon="✨" title="مناسبة خاصة" tasks="قابل للتخصيص" />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-r from-[var(--mahfal-primary)]/20 to-amber-500/10 border-y border-amber-500/20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-[var(--mahfal-primary)] mb-6">
            جاهز لتخطيط مناسبتك؟
          </h2>
          <p className="text-gray-700 text-lg mb-8 max-w-2xl mx-auto">
            انضم لآلاف المستخدمين الذين نظموا مناسباتهم بنجاح مع مهام محفل
          </p>
          <Link href="/client/register">
            <Button 
              size="lg"
              className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)] text-white text-lg px-12 py-6 shadow-lg shadow-[var(--mahfal-primary)]/30"
            >
              <Sparkles className="w-5 h-5 ml-2" />
              ابدأ التخطيط الآن
            </Button>
          </Link>
        </div>
      </section>
      

    </div>
  );
}

// Stat Card Component
function StatCard({ icon: Icon, value, label, color }: { icon: any; value: string; label: string; color: 'maroon' | 'amber' }) {
  const bgColor = color === 'maroon' ? 'bg-[var(--mahfal-primary)]/20' : 'bg-amber-500/20';
  const textColor = color === 'maroon' ? 'text-[var(--mahfal-primary)]' : 'text-amber-400';
  
  return (
    <div className="text-center">
      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${bgColor} mb-3`}>
        <Icon className={`w-6 h-6 ${textColor}`} />
      </div>
      <div className="text-3xl font-bold text-[var(--mahfal-primary)] mb-1">{value}</div>
      <div className="text-gray-600 text-sm">{label}</div>
    </div>
  );
}

// Feature Card Component
function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  gradient 
}: { 
  icon: any; 
  title: string; 
  description: string; 
  gradient: string;
}) {
  return (
    <Card className="bg-[var(--color-primary)]/50 border-amber-500/20 backdrop-blur-sm p-6 hover:border-amber-400/40 transition-all duration-300">
      <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} mb-4 shadow-lg`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </Card>
  );
}

// Step Card Component
function StepCard({ number, title, description, color }: { number: string; title: string; description: string; color: 'maroon' | 'amber' }) {
  const gradient = color === 'maroon' 
    ? 'from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]' 
    : 'from-amber-500 to-amber-600';
  
  return (
    <div className="text-center">
      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br ${gradient} text-white text-2xl font-bold mb-4 shadow-lg`}>
        {number}
      </div>
      <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

// Template Card Component
function TemplateCard({ icon, title, tasks }: { icon: string; title: string; tasks: string }) {
  return (
    <Card className="bg-[var(--color-primary)]/50 border-amber-500/20 backdrop-blur-sm p-6 text-center hover:border-amber-400/40 hover:scale-105 transition-all duration-300 cursor-pointer">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-bold text-[var(--mahfal-primary)] mb-1">{title}</h3>
      <p className="text-amber-400 text-sm">{tasks}</p>
    </Card>
  );
}
