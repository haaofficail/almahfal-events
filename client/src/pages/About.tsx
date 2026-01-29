import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Award, Target, Heart, ArrowLeft } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <Link href="/">
              <img 
                src="/mahfal-logo-white.png" 
                alt="محفل®" 
                className="h-10 w-auto cursor-pointer"
              />
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:text-accent">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h1 className="text-5xl md:text-6xl font-black mb-6">
            من نحن
          </h1>
          <p className="text-xl text-primary-foreground/80 max-w-3xl mx-auto leading-relaxed">
            محفل® ليست مجرد علامة تجارية، بل رؤية لتقديم تجارب استثنائية
            <br />
            تليق بأهم لحظاتكم
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-24">
        <div className="container max-w-4xl">
          <div className="prose prose-lg mx-auto text-foreground">
            <p className="text-xl leading-relaxed text-center mb-12">
              في <strong className="text-primary">محفل®</strong>، نؤمن بأن كل مناسبة تستحق أن تكون استثنائية. 
              نحن متخصصون في تنظيم الحفلات والمناسبات الفاخرة بأعلى معايير الجودة والاحترافية.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-16">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Target className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">رؤيتنا</h3>
                <p className="text-muted-foreground">
                  أن نكون الخيار الأول لتنظيم المناسبات الفاخرة في المملكة
                </p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Award className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">مهمتنا</h3>
                <p className="text-muted-foreground">
                  تقديم تجارب لا تُنسى من خلال الاهتمام بأدق التفاصيل
                </p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">قيمنا</h3>
                <p className="text-muted-foreground">
                  الجودة، الاحترافية، والالتزام برضا عملائنا
                </p>
              </div>
            </div>

            <p className="text-lg leading-relaxed text-center">
              فريقنا المتخصص يعمل على تحويل رؤيتكم إلى واقع، مع الحرص على تقديم خدمة متميزة
              تعكس مكانتكم وتليق بضيوفكم. نحن نفهم أن كل مناسبة فريدة، ولذلك نقدم حلولاً مخصصة
              تناسب احتياجاتكم وتتجاوز توقعاتكم.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted/30">
        <div className="container text-center">
          <h2 className="text-4xl font-bold mb-6">
            جاهزون للبدء؟
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            دعونا نعمل معاً على إنجاح مناسبتكم القادمة
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking/new">
              <Button size="lg" className="font-medium px-10">
                احجز الآن
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="font-medium px-10">
                تصفح الخدمات
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-8">
        <div className="container text-center space-y-2">
          <p className="text-background/50 text-sm">
            © 2026 محفل®. جميع الحقوق محفوظة
          </p>
          <p className="text-background/30 text-xs">
            تشغيل وإدارة <span className="text-[#A78BFA]">نَسق®</span> لحلول الأعمال
          </p>
        </div>
      </footer>
    </div>
  );
}
