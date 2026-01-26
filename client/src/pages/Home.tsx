import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, Heart, Users, GraduationCap, 
  Gem, Baby, Cake, CheckCircle2, Calendar, Store
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

// أيقونات القوالب
const templateIcons: Record<string, React.ReactNode> = {
  Heart: <Heart className="w-6 h-6" />,
  Users: <Users className="w-6 h-6" />,
  GraduationCap: <GraduationCap className="w-6 h-6" />,
  Gem: <Gem className="w-6 h-6" />,
  Baby: <Baby className="w-6 h-6" />,
  Cake: <Cake className="w-6 h-6" />,
};

export default function Home() {
  const { user } = useAuth();
  const { data: templates, isLoading: templatesLoading } = trpc.tasks.getTemplates.useQuery();

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <img src="/logo.png" alt="محفل" className="h-10 w-auto" />
            </Link>
            
            <div className="flex items-center gap-6">
              {user ? (
                <Link href="/my-events">
                  <span className="text-sm font-medium text-[#8B1538] hover:text-[#6d1029]">
                    مناسباتي
                  </span>
                </Link>
              ) : (
                <Link href="/plan">
                  <Button size="sm" className="bg-[#8B1538] hover:bg-[#6d1029] text-white rounded-full px-5">
                    ابدأ الآن
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-28 pb-16 bg-gradient-to-b from-[#8B1538]/5 to-white">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-5">
              نظّم مناسبتك
              <span className="text-[#8B1538]"> بكل سهولة</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              اختر نوع المناسبة، عدّل المهام، وابدأ فوراً بدون تسجيل
            </p>
            <Link href="/plan">
              <Button size="lg" className="bg-[#8B1538] hover:bg-[#6d1029] text-white rounded-full px-8 h-12 text-base">
                ابدأ التخطيط مجاناً
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* القوالب */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">اختر نوع المناسبة</h2>
            <p className="text-gray-500">قوالب جاهزة بمهام مخصصة لكل مناسبة</p>
          </div>

          {templatesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {templates?.map((template) => (
                <Link key={template.id} href={`/plan/${template.id}`}>
                  <div className="group relative p-5 rounded-xl border-2 border-gray-100 hover:border-[#8B1538] hover:bg-[#8B1538]/5 transition-all duration-200 cursor-pointer text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#8B1538]/10 flex items-center justify-center text-[#8B1538] group-hover:bg-[#8B1538] group-hover:text-white transition-colors">
                      {templateIcons[template.icon || 'Heart']}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
                    <p className="text-sm text-gray-500">
                      {template.taskCount} مهمة
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* الخدمات الثلاث - بطاقات منفصلة وواضحة */}
      <section className="py-16 bg-gray-50">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">خدمات محفل</h2>
            <p className="text-gray-500">كل ما تحتاجه لتنظيم مناسبتك في مكان واحد</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {/* المهام */}
            <Link href="/plan">
              <div className="group bg-white rounded-2xl p-6 border-2 border-gray-100 hover:border-[#8B1538] hover:shadow-lg transition-all duration-200 cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-[#8B1538] flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#8B1538]">المهام</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  خطط لمناسبتك بقوالب جاهزة. أضف، عدّل، أو احذف أي مهمة بكل سهولة.
                </p>
              </div>
            </Link>

            {/* الحجز المباشر */}
            <Link href="/directory">
              <div className="group bg-white rounded-2xl p-6 border-2 border-green-200 hover:border-green-500 hover:shadow-lg transition-all duration-200 cursor-pointer h-full relative overflow-hidden">
                {/* شارة الحجز المباشر */}
                <div className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                  بدون مهام
                </div>
                <div className="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center mb-4">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600">احجز مباشرة</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  احجز من الموردين فوراً بدون إنشاء مناسبة أو مهام. قاعات، مصورين، ضيافة وأكثر.
                </p>
              </div>
            </Link>

            {/* الدليل */}
            <Link href="/services">
              <div className="group bg-white rounded-2xl p-6 border-2 border-gray-100 hover:border-[#8B1538] hover:shadow-lg transition-all duration-200 cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-[#8B1538] flex items-center justify-center mb-4">
                  <Store className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#8B1538]">تصفح الخدمات</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  استعرض جميع الخدمات والموردين مع التقييمات والأسعار.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#8B1538]">
        <div className="container">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-4">
              جاهز للبدء؟
            </h2>
            <p className="text-white/80 mb-8">
              لا تحتاج تسجيل. اختر مناسبتك وابدأ التخطيط الآن مجاناً.
            </p>
            <Link href="/plan">
              <Button 
                size="lg" 
                className="bg-white text-[#8B1538] hover:bg-gray-100 rounded-full px-8 h-12 text-base font-semibold"
              >
                ابدأ التخطيط
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-900">
        <div className="container">
          <div className="flex items-center justify-between">
            <img src="/logo.png" alt="محفل" className="h-8 w-auto brightness-0 invert" />
            <span className="text-sm text-gray-400">© 2026 محفل</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
