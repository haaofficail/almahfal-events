import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Heart, GraduationCap, Baby, Flower2, Cake, BookOpen,
  ArrowLeft, Sparkles, Check, Clock, Wallet
} from "lucide-react";
import { NotificationBell } from "@/components/NotificationBell";

// أيقونات القوالب
const templateIcons: Record<string, any> = {
  "حفل زفاف": Heart,
  "عزاء": Flower2,
  "حفل تخرج": GraduationCap,
  "عقد قران": BookOpen,
  "حفل مولود": Baby,
  "حفل عيد ميلاد": Cake,
};

// ألوان القوالب
const templateColors: Record<string, string> = {
  "حفل زفاف": "from-rose-50 to-pink-50 border-rose-200 hover:border-rose-300",
  "عزاء": "from-slate-50 to-gray-50 border-slate-200 hover:border-slate-300",
  "حفل تخرج": "from-blue-50 to-indigo-50 border-blue-200 hover:border-blue-300",
  "عقد قران": "from-emerald-50 to-teal-50 border-emerald-200 hover:border-emerald-300",
  "حفل مولود": "from-sky-50 to-cyan-50 border-sky-200 hover:border-sky-300",
  "حفل عيد ميلاد": "from-amber-50 to-yellow-50 border-amber-200 hover:border-amber-300",
};

const templateIconColors: Record<string, string> = {
  "حفل زفاف": "text-rose-600",
  "عزاء": "text-slate-600",
  "حفل تخرج": "text-blue-600",
  "عقد قران": "text-emerald-600",
  "حفل مولود": "text-sky-600",
  "حفل عيد ميلاد": "text-amber-600",
};

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: templates } = trpc.tasks.getTemplates.useQuery();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent(window.location.pathname)}`;

  // التعامل مع اختيار القالب - بدء فوري بدون تسجيل
  const handleTemplateClick = (templateId: number) => {
    // حفظ القالب المختار في localStorage للاستخدام لاحقاً
    localStorage.setItem("selectedTemplateId", templateId.toString());
    navigate("/plan");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - بسيط وهادئ */}
      <header className="bg-white border-b border-border/50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer">
                <img 
                  src="/mahfal-logo-color.png" 
                  alt="محفل®" 
                  className="h-10 w-auto"
                />
              </div>
            </Link>

            {/* CTA */}
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <NotificationBell />
                  <Link href="/my-events">
                    <Button variant="ghost" size="sm" className="text-muted-foreground">
                      مناسباتي
                    </Button>
                  </Link>
                </>
              ) : (
                <a href={getLoginUrl()}>
                  <Button variant="ghost" size="sm" className="text-muted-foreground">
                    تسجيل الدخول
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - بداية فورية */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            {/* العنوان الرئيسي */}
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              خطّط لمناسبتك
              <br />
              <span className="text-primary">بدون ما تفكر كيف</span>
            </h1>
            
            {/* الوصف */}
            <p className="text-xl text-muted-foreground leading-relaxed">
              اختر نوع مناسبتك وابدأ فوراً
              <br />
              محفل يعرف وش تحتاج
            </p>
          </div>

          {/* القوالب - الاختيار الفوري */}
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {templates?.map((template) => {
                const Icon = templateIcons[template.name] || Sparkles;
                const colorClass = templateColors[template.name] || "from-gray-50 to-slate-50 border-gray-200 hover:border-gray-300";
                const iconColor = templateIconColors[template.name] || "text-gray-600";
                
                return (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateClick(template.id)}
                    className={`
                      group relative bg-gradient-to-br ${colorClass}
                      border-2 rounded-2xl p-6 md:p-8
                      transition-all duration-300 ease-out
                      hover:shadow-lg hover:scale-[1.02]
                      focus:outline-none focus:ring-2 focus:ring-primary/20
                      text-right
                    `}
                  >
                    {/* الأيقونة */}
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white/80 flex items-center justify-center mb-4 shadow-sm ${iconColor}`}>
                      <Icon className="w-6 h-6 md:w-7 md:h-7" />
                    </div>
                    
                    {/* اسم القالب */}
                    <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">
                      {template.name}
                    </h3>
                    
                    {/* معلومات القالب */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Check className="w-4 h-4" />
                        {template.taskCount} مهمة
                      </span>
                    </div>

                    {/* سهم الانتقال */}
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowLeft className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* رسالة الطمأنة */}
            <div className="text-center mt-12">
              <p className="text-muted-foreground text-sm">
                <Sparkles className="w-4 h-4 inline ml-1" />
                ابدأ الآن، التسجيل في آخر خطوة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* قسم المميزات - بسيط وواضح */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-2">مهام جاهزة</h3>
              <p className="text-muted-foreground text-sm">
                كل مناسبة تبدأ بمهام مجهزة مسبقاً
              </p>
            </div>

            <div className="text-center">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-2">جدول زمني</h3>
              <p className="text-muted-foreground text-sm">
                تتبع كل شيء في مكان واحد
              </p>
            </div>

            <div className="text-center">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-2">ميزانية واضحة</h3>
              <p className="text-muted-foreground text-sm">
                اعرف تكلفة كل شيء مقدماً
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - بسيط */}
      <footer className="py-8 border-t border-border/50">
        <div className="container">
          <div className="flex items-center justify-between">
            <img 
              src="/mahfal-logo-color.png" 
              alt="محفل®" 
              className="h-8 w-auto opacity-50"
            />
            <p className="text-muted-foreground text-sm">
              © 2026 محفل®
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
