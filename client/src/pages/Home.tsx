import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ClipboardList, Calendar, Store, Heart, Users, GraduationCap, 
  Gem, Baby, Cake, ArrowLeft, Sparkles, CheckCircle2, Clock,
  MapPin, Star, ChevronLeft
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

// أيقونات القوالب
const templateIcons: Record<string, React.ReactNode> = {
  Heart: <Heart className="w-8 h-8" />,
  Users: <Users className="w-8 h-8" />,
  GraduationCap: <GraduationCap className="w-8 h-8" />,
  Gem: <Gem className="w-8 h-8" />,
  Baby: <Baby className="w-8 h-8" />,
  Cake: <Cake className="w-8 h-8" />,
};

export default function Home() {
  const { user } = useAuth();
  const { data: templates, isLoading: templatesLoading } = trpc.tasks.getTemplates.useQuery();
  // const { data: categories } = trpc.services.getCategories.useQuery();

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-xl">م</span>
                </div>
                <span className="text-xl font-bold text-foreground">محفل</span>
              </div>
            </Link>
            
            <div className="flex items-center gap-3">
              {user ? (
                <Link href="/my-events">
                  <Button variant="outline" size="sm">
                    مناسباتي
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-b from-primary/5 to-background">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            نظّم مناسبتك
            <span className="text-primary"> بكل سهولة</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            منصة متكاملة لتخطيط المناسبات، حجز الخدمات، واكتشاف أفضل الموردين
          </p>
        </div>
      </section>

      {/* Three Main Sections */}
      <section className="py-12">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {/* قسم المهام */}
            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/30 overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-950/30 dark:to-rose-900/20 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-rose-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <ClipboardList className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">المهام</h2>
                  <p className="text-muted-foreground mb-6">
                    خطط لمناسبتك خطوة بخطوة مع قوالب جاهزة ومهام قابلة للتخصيص
                  </p>
                  <Link href="#templates">
                    <Button className="w-full bg-rose-500 hover:bg-rose-600">
                      ابدأ التخطيط
                      <ArrowLeft className="w-4 h-4 mr-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* قسم الحجوزات */}
            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/30 overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-blue-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Calendar className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">الحجوزات</h2>
                  <p className="text-muted-foreground mb-6">
                    احجز القاعات والخدمات بسهولة مع تأكيد فوري وأسعار واضحة
                  </p>
                  <Link href="/services">
                    <Button className="w-full bg-blue-500 hover:bg-blue-600">
                      تصفح الخدمات
                      <ArrowLeft className="w-4 h-4 mr-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* قسم دليل المتاجر */}
            <Card className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/30 overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/20 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Store className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">دليل المتاجر</h2>
                  <p className="text-muted-foreground mb-6">
                    اكتشف أفضل الموردين والمتاجر لكل ما يخص مناسبتك
                  </p>
                  <Link href="/directory">
                    <Button className="w-full bg-amber-500 hover:bg-amber-600">
                      تصفح الدليل
                      <ArrowLeft className="w-4 h-4 mr-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* قسم القوالب */}
          <div id="templates" className="scroll-mt-24">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-foreground mb-3">
                اختر نوع مناسبتك
              </h2>
              <p className="text-muted-foreground">
                قوالب جاهزة بمهام مخصصة لكل نوع من المناسبات
              </p>
            </div>

            {templatesLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-40 rounded-2xl bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {templates?.map((template) => (
                  <Link key={template.id} href={`/plan/${template.id}`}>
                    <Card 
                      className="group cursor-pointer hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/50 h-full"
                      style={{ 
                        background: template.color ? `linear-gradient(135deg, ${template.color}10, ${template.color}05)` : undefined,
                      }}
                    >
                      <CardContent className="p-6 text-center">
                        <div 
                          className="w-14 h-14 rounded-xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform"
                          style={{ backgroundColor: template.color ? `${template.color}20` : undefined, color: template.color || undefined }}
                        >
                          {templateIcons[template.icon || 'Heart']}
                        </div>
                        <h3 className="font-bold text-foreground mb-1">{template.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {template.taskCount} مهمة
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* قسم التصنيفات */}
          <div className="mt-16">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-foreground mb-3">
                تصفح حسب التصنيف
              </h2>
              <p className="text-muted-foreground">
                اكتشف الخدمات والموردين حسب احتياجاتك
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {/* categories?.slice(0, 12).map((category) => (
                <Link key={category.id} href={`/services?category=${category.slug}`}>
                  <Card className="group cursor-pointer hover:shadow-md transition-all border hover:border-primary/30">
                    <CardContent className="p-4 text-center">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 mx-auto mb-2 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <span className="text-2xl">{category.icon || '📦'}</span>
                      </div>
                      <h3 className="font-medium text-sm text-foreground">{category.nameAr}</h3>
                    </CardContent>
                  </Card>
                </Link>
              )) */}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">
              لماذا محفل؟
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">قوالب ذكية</h3>
              <p className="text-muted-foreground">
                قوالب جاهزة لكل نوع من المناسبات مع مهام مخصصة للثقافة السعودية
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">عمل جماعي</h3>
              <p className="text-muted-foreground">
                ادعُ أفراد عائلتك وأصدقاءك للمشاركة في تنظيم المناسبة
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">تذكيرات ذكية</h3>
              <p className="text-muted-foreground">
                تذكيرات تلقائية قبل موعد كل مهمة لضمان عدم نسيان أي شيء
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container">
          <Card className="bg-gradient-to-br from-primary to-primary/80 border-0">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold text-primary-foreground mb-4">
                جاهز لتنظيم مناسبتك؟
              </h2>
              <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
                ابدأ الآن بدون تسجيل. اختر نوع مناسبتك وابدأ التخطيط فوراً
              </p>
              <Link href="#templates">
                <Button size="lg" variant="secondary" className="text-lg px-8">
                  ابدأ الآن مجاناً
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold">م</span>
              </div>
              <span className="font-bold text-foreground">محفل</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 محفل. جميع الحقوق محفوظة
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
