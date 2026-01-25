import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, Heart, Users, GraduationCap, 
  Gem, Baby, Cake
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
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - بسيط جداً */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <span className="text-lg font-semibold tracking-tight">محفل</span>
            </Link>
            
            {user && (
              <Link href="/my-events">
                <span className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  مناسباتي
                </span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero - مساحة بيضاء واسعة */}
      <section className="pt-32 pb-20">
        <div className="container">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-semibold text-foreground leading-tight mb-6">
              نظّم مناسبتك
              <br />
              <span className="text-muted-foreground">بكل بساطة</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
              اختر نوع المناسبة، عدّل المهام حسب احتياجك، وابدأ التخطيط فوراً.
            </p>
          </div>
        </div>
      </section>

      {/* القوالب - التصميم الأساسي */}
      <section className="pb-24">
        <div className="container">
          <div className="mb-12">
            <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">ابدأ من هنا</p>
            <h2 className="text-2xl font-semibold">اختر نوع المناسبة</h2>
          </div>

          {templatesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-24 rounded-lg bg-muted/50 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates?.map((template) => (
                <Link key={template.id} href={`/plan/${template.id}`}>
                  <div className="group relative flex items-center gap-4 p-5 rounded-lg border border-border/50 hover:border-foreground/20 hover:bg-muted/30 transition-all duration-200 cursor-pointer">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:bg-accent/10 transition-colors">
                      {templateIcons[template.icon || 'Heart']}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground mb-0.5">{template.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {template.taskCount} مهمة جاهزة
                      </p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground/50 group-hover:text-foreground group-hover:-translate-x-1 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* الخدمات الثلاث - بسيط */}
      <section className="py-24 border-t border-border/50">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-12 md:gap-8">
            <Link href="/plan" className="group">
              <div className="mb-4">
                <span className="text-4xl font-light text-muted-foreground/30 group-hover:text-accent transition-colors">01</span>
              </div>
              <h3 className="text-lg font-medium mb-2 group-hover:text-accent transition-colors">المهام</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                خطط لمناسبتك بقوالب جاهزة. أضف، عدّل، أو احذف أي مهمة.
              </p>
            </Link>

            <Link href="/services" className="group">
              <div className="mb-4">
                <span className="text-4xl font-light text-muted-foreground/30 group-hover:text-accent transition-colors">02</span>
              </div>
              <h3 className="text-lg font-medium mb-2 group-hover:text-accent transition-colors">الحجوزات</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                احجز القاعات والخدمات مباشرة مع تأكيد فوري.
              </p>
            </Link>

            <Link href="/directory" className="group">
              <div className="mb-4">
                <span className="text-4xl font-light text-muted-foreground/30 group-hover:text-accent transition-colors">03</span>
              </div>
              <h3 className="text-lg font-medium mb-2 group-hover:text-accent transition-colors">الدليل</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                اكتشف أفضل الموردين والمتاجر لكل ما تحتاجه.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA - بسيط وواضح */}
      <section className="py-24 bg-foreground text-background">
        <div className="container">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold mb-4">
              جاهز للبدء؟
            </h2>
            <p className="text-background/60 mb-8">
              لا تحتاج تسجيل. اختر مناسبتك وابدأ التخطيط الآن.
            </p>
            <Link href="/plan">
              <Button 
                size="lg" 
                className="bg-background text-foreground hover:bg-background/90 rounded-full px-8"
              >
                ابدأ التخطيط
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer - الحد الأدنى */}
      <footer className="py-8 border-t border-border/50">
        <div className="container">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">محفل</span>
            <span className="text-sm text-muted-foreground">© 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
