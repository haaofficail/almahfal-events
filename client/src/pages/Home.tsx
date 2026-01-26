import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, Heart, Users, GraduationCap, 
  Gem, Baby, Cake, Plus, Sparkles, Calendar,
  Flower2, BookOpen, Briefcase, PartyPopper,
  UtensilsCrossed, Tent, Gift, Star, Store
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

// ألوان وأيقونات المناسبات
const templateStyles: Record<string, { icon: any; color: string; bgColor: string; borderColor: string }> = {
  "حفل زفاف": { 
    icon: Heart, 
    color: "text-rose-600", 
    bgColor: "bg-rose-50", 
    borderColor: "border-rose-200 hover:border-rose-400" 
  },
  "عزاء": { 
    icon: Flower2, 
    color: "text-slate-600", 
    bgColor: "bg-slate-50", 
    borderColor: "border-slate-200 hover:border-slate-400" 
  },
  "حفل تخرج": { 
    icon: GraduationCap, 
    color: "text-blue-600", 
    bgColor: "bg-blue-50", 
    borderColor: "border-blue-200 hover:border-blue-400" 
  },
  "عقد قران": { 
    icon: Gem, 
    color: "text-purple-600", 
    bgColor: "bg-purple-50", 
    borderColor: "border-purple-200 hover:border-purple-400" 
  },
  "حفل مولود": { 
    icon: Baby, 
    color: "text-pink-600", 
    bgColor: "bg-pink-50", 
    borderColor: "border-pink-200 hover:border-pink-400" 
  },
  "حفل عيد ميلاد": { 
    icon: Cake, 
    color: "text-amber-600", 
    bgColor: "bg-amber-50", 
    borderColor: "border-amber-200 hover:border-amber-400" 
  },
  "اجتماع عمل": { 
    icon: Briefcase, 
    color: "text-indigo-600", 
    bgColor: "bg-indigo-50", 
    borderColor: "border-indigo-200 hover:border-indigo-400" 
  },
  "عزيمة": { 
    icon: UtensilsCrossed, 
    color: "text-orange-600", 
    bgColor: "bg-orange-50", 
    borderColor: "border-orange-200 hover:border-orange-400" 
  },
  "كشتة": { 
    icon: Tent, 
    color: "text-emerald-600", 
    bgColor: "bg-emerald-50", 
    borderColor: "border-emerald-200 hover:border-emerald-400" 
  },
};

// الحصول على ستايل المناسبة
const getTemplateStyle = (name: string) => {
  return templateStyles[name] || { 
    icon: Calendar, 
    color: "text-gray-600", 
    bgColor: "bg-gray-50", 
    borderColor: "border-gray-200 hover:border-gray-400" 
  };
};

export default function Home() {
  const { user } = useAuth();
  const { data: templates, isLoading: templatesLoading } = trpc.tasks.getTemplates.useQuery();

  // المناسبات الرئيسية (أول 6)
  const mainTemplates = templates?.slice(0, 6) || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white" dir="rtl">
      {/* Header - بسيط وأنيق */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <img src="/logo.png" alt="محفل" className="h-10 w-auto" />
            </Link>
            
            <div className="flex items-center gap-4">
              <Link href="/marketplace">
                <span className="text-sm font-medium text-gray-600 hover:text-[#8B1538] transition-colors">
                  سوق الخدمات
                </span>
              </Link>
              {user && (
                <Link href="/my-events">
                  <span className="text-sm font-medium text-[#8B1538] hover:text-[#6d1029]">
                    مناسباتي
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - مختصر وواضح */}
      <section className="pt-24 pb-8">
        <div className="container">
          <div className="text-center max-w-xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              نظّم مناسبتك <span className="text-[#8B1538]">بكل سهولة</span>
            </h1>
            <p className="text-gray-500 text-base">
              اختر نوع المناسبة وابدأ التخطيط فوراً
            </p>
          </div>
        </div>
      </section>

      {/* بطاقات المناسبات */}
      <section className="py-8">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            
            {templatesLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-36 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {/* بطاقات المناسبات */}
                {mainTemplates.map((template) => {
                  const style = getTemplateStyle(template.name);
                  const Icon = style.icon;
                  
                  return (
                    <Link key={template.id} href={`/plan/${template.id}`}>
                      <div className={`
                        group relative p-5 rounded-2xl border-2 ${style.borderColor} ${style.bgColor}
                        transition-all duration-300 cursor-pointer h-36
                        hover:shadow-lg hover:-translate-y-1
                      `}>
                        {/* الأيقونة */}
                        <div className={`
                          w-12 h-12 rounded-xl ${style.bgColor} border ${style.borderColor.split(' ')[0]}
                          flex items-center justify-center mb-3
                          group-hover:scale-110 transition-transform
                        `}>
                          <Icon className={`w-6 h-6 ${style.color}`} />
                        </div>
                        
                        {/* الاسم */}
                        <h3 className="font-bold text-gray-900 text-lg mb-1">
                          {template.name}
                        </h3>
                        
                        {/* عدد المهام */}
                        <p className="text-sm text-gray-500">
                          {template.taskCount} مهمة جاهزة
                        </p>
                        
                        {/* سهم الانتقال */}
                        <ArrowLeft className={`
                          absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${style.color}
                          opacity-0 group-hover:opacity-100 transition-opacity
                        `} />
                      </div>
                    </Link>
                  );
                })}

                {/* بطاقة مناسبة مخصصة */}
                <Link href="/plan/custom">
                  <div className={`
                    group relative p-5 rounded-2xl border-2 border-dashed border-[#8B1538]/30
                    bg-gradient-to-br from-[#8B1538]/5 to-[#8B1538]/10
                    transition-all duration-300 cursor-pointer h-36
                    hover:border-[#8B1538] hover:shadow-lg hover:-translate-y-1
                  `}>
                    {/* الأيقونة */}
                    <div className="w-12 h-12 rounded-xl bg-[#8B1538]/10 border border-[#8B1538]/20 flex items-center justify-center mb-3 group-hover:bg-[#8B1538] group-hover:border-[#8B1538] transition-colors">
                      <Plus className="w-6 h-6 text-[#8B1538] group-hover:text-white transition-colors" />
                    </div>
                    
                    {/* الاسم */}
                    <h3 className="font-bold text-[#8B1538] text-lg mb-1">
                      مناسبة مخصصة
                    </h3>
                    
                    {/* الوصف */}
                    <p className="text-sm text-gray-500">
                      أنشئ مناسبتك الخاصة
                    </p>
                    
                    {/* أيقونة النجمة */}
                    <Sparkles className="absolute left-4 top-4 w-4 h-4 text-[#8B1538]/40 group-hover:text-[#8B1538] transition-colors" />
                  </div>
                </Link>
              </div>
            )}

            {/* زر عرض المزيد */}
            {templates && templates.length > 6 && (
              <div className="text-center mt-6">
                <Link href="/plan">
                  <Button variant="outline" className="rounded-full px-6 border-gray-300 hover:border-[#8B1538] hover:text-[#8B1538]">
                    عرض جميع المناسبات ({templates.length})
                    <ArrowLeft className="w-4 h-4 mr-2" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* قسم المميزات - بسيط */}
      <section className="py-12 bg-white">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-100 flex items-center justify-center">
                  <Star className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">مجاني</h3>
                <p className="text-sm text-gray-500">بدون تسجيل أو رسوم</p>
              </div>
              <div>
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-100 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">منظم</h3>
                <p className="text-sm text-gray-500">تتبع كل التفاصيل</p>
              </div>
              <div>
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-purple-100 flex items-center justify-center">
                  <Gift className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">مرن</h3>
                <p className="text-sm text-gray-500">خصص حسب احتياجك</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - مختصر */}
      <footer className="py-6 border-t border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between">
            <img src="/logo.png" alt="محفل" className="h-8 w-auto opacity-50" />
            <span className="text-sm text-gray-400">© 2026 محفل</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
