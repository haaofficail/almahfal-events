import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Gallery() {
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
            معرض الأعمال
          </h1>
          <p className="text-xl text-primary-foreground/80 max-w-3xl mx-auto leading-relaxed">
            نماذج من تجاربنا الاستثنائية ومناسباتنا الفاخرة
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-24">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Placeholder Cards */}
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div 
                key={item}
                className="group relative aspect-[4/3] bg-muted rounded-lg overflow-hidden cursor-pointer"
              >
                <div className="absolute inset-0 bg-primary/10 group-hover:bg-primary/20 transition-colors flex items-center justify-center">
                  <p className="text-muted-foreground text-sm">
                    صورة {item}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Note */}
          <div className="text-center mt-16">
            <p className="text-muted-foreground text-lg">
              المعرض قيد الإنشاء. سيتم إضافة صور فاخرة قريباً
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted/30">
        <div className="container text-center">
          <h2 className="text-4xl font-bold mb-6">
            اجعل مناسبتكم القادمة استثنائية
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            تواصلوا معنا اليوم وابدأوا التخطيط
          </p>
          <Link href="/booking/new">
            <Button size="lg" className="font-medium px-10">
              احجز الآن
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-8">
        <div className="container text-center">
          <p className="text-background/50 text-sm">
            © 2026 محفل®. جميع الحقوق محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
}
