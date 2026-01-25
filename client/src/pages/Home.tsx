import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Calendar, Sparkles, Users, Award, ArrowLeft } from "lucide-react";
import { NotificationBell } from "@/components/NotificationBell";

export default function Home() {
  const { user, loading } = useAuth();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent(window.location.pathname)}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Luxury Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer group">
                <img 
                  src="/mahfal-logo-color.png" 
                  alt="محفل®" 
                  className="h-12 w-auto transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/">
                <button className="text-sm font-medium hover:text-accent transition-colors">
                  الرئيسية
                </button>
              </Link>
              <Link href="/services">
                <button className="text-sm font-medium hover:text-accent transition-colors">
                  الخدمات
                </button>
              </Link>
              <Link href="/about">
                <button className="text-sm font-medium hover:text-accent transition-colors">
                  من نحن
                </button>
              </Link>
              <Link href="/gallery">
                <button className="text-sm font-medium hover:text-accent transition-colors">
                  المعرض
                </button>
              </Link>
            </nav>

            {/* CTA */}
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <NotificationBell />
                  <Link href="/dashboard">
                    <Button variant="secondary" size="sm" className="font-medium">
                      لوحة التحكم
                    </Button>
                  </Link>
                </>
              ) : (
                <a href={getLoginUrl()}>
                  <Button variant="secondary" size="sm" className="font-medium">
                    تسجيل الدخول
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Luxury & Minimal */}
      <section className="relative bg-primary text-primary-foreground">
        <div className="container py-32 md:py-40">
          <div className="max-w-3xl">
            {/* Luxury Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/30 px-4 py-2 rounded-full mb-8">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-white">تجارب استثنائية</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight" style={{ fontFamily: "'Tajawal', sans-serif" }}>
              نحوّل مناسباتكم
              <br />
              <span className="text-accent">إلى ذكريات خالدة</span>
            </h1>

            {/* Subheading */}
            <p className="text-xl md:text-2xl text-primary-foreground/90 mb-12 font-light leading-relaxed">
              محفل® متخصصون في تنظيم الحفلات والمناسبات الفاخرة
              <br />
              بأعلى معايير الجودة والاحترافية
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/services">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto font-medium px-8 py-6 text-lg">
                  استكشف خدماتنا
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <Link href="/booking/new">
                <Button size="lg" variant="outline" className="w-full sm:w-auto font-medium px-8 py-6 text-lg border-2 border-white text-white hover:bg-white hover:text-primary">
                  احجز الآن
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Subtle Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-background" style={{ clipPath: 'polygon(0 50%, 100% 0, 100% 100%, 0 100%)' }}></div>
      </section>

      {/* Services Preview - Clean & Elegant */}
      <section className="py-24 bg-background">
        <div className="container">
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-sm font-semibold text-accent uppercase tracking-wider mb-3">
              خدماتنا
            </p>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              نقدم تجارب متكاملة
            </h2>
            <p className="text-lg text-muted-foreground">
              من التخطيط إلى التنفيذ، نحن معكم في كل خطوة
            </p>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Service 1 */}
            <Link href="/services?category=حفلات">
              <div className="group bg-card border border-border hover:border-primary/30 transition-all duration-500 p-8 cursor-pointer hover:shadow-lg">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Sparkles className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-card-foreground mb-3">
                  الحفلات
                </h3>
                <p className="text-card-foreground/70 leading-relaxed">
                  تنظيم حفلات فاخرة بأدق التفاصيل لجعل مناسبتكم استثنائية
                </p>
              </div>
            </Link>

            {/* Service 2 */}
            <Link href="/services?category=مناسبات">
              <div className="group bg-card border border-border hover:border-primary/30 transition-all duration-500 p-8 cursor-pointer hover:shadow-lg">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Calendar className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-card-foreground mb-3">
                  المناسبات
                </h3>
                <p className="text-card-foreground/70 leading-relaxed">
                  تنظيم مناسباتكم الخاصة بلمسة احترافية وذوق رفيع
                </p>
              </div>
            </Link>

            {/* Service 3 */}
            <Link href="/services?category=استقبالات">
              <div className="group bg-card border border-border hover:border-primary/30 transition-all duration-500 p-8 cursor-pointer hover:shadow-lg">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Users className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-card-foreground mb-3">
                  الاستقبالات
                </h3>
                <p className="text-card-foreground/70 leading-relaxed">
                  استقبالات راقية تليق بضيوفكم وتعكس مكانتكم
                </p>
              </div>
            </Link>
          </div>

          {/* View All Services */}
          <div className="text-center mt-12">
            <Link href="/services">
              <Button variant="outline" size="lg" className="font-medium px-8">
                عرض جميع الخدمات
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Mahfal - Trust Section */}
      <section className="py-24 bg-muted">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">
                خبرة موثوقة
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                سنوات من الخبرة في تنظيم أرقى الفعاليات
              </p>
            </div>

            <div>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">
                تفاصيل مميزة
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                نهتم بأدق التفاصيل لضمان تجربة لا تُنسى
              </p>
            </div>

            <div>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">
                فريق محترف
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                فريق متخصص يعمل على إنجاح مناسبتكم
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            جاهزون لتحويل رؤيتكم إلى واقع؟
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-10 max-w-2xl mx-auto">
            تواصلوا معنا اليوم وابدأوا التخطيط لمناسبتكم الاستثنائية
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking/new">
              <Button size="lg" variant="secondary" className="font-medium px-10 py-6 text-lg">
                احجز الآن
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="font-medium px-10 py-6 text-lg border-2 border-white text-white hover:bg-white hover:text-primary">
                تصفح الخدمات
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer - Minimal & Elegant */}
      <footer className="bg-primary text-primary-foreground py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div>
              <img 
                src="/mahfal-logo-white.png" 
                alt="محفل®" 
                className="h-10 w-auto mb-4"
              />
              <p className="text-primary-foreground/80 text-sm leading-relaxed">
                محفل® علامة متخصصة في تنظيم الحفلات والمناسبات الفاخرة
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/services">
                    <span className="text-primary-foreground/80 hover:text-primary-foreground transition-colors cursor-pointer">
                      الخدمات
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/about">
                    <span className="text-primary-foreground/80 hover:text-primary-foreground transition-colors cursor-pointer">
                      من نحن
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/gallery">
                    <span className="text-primary-foreground/80 hover:text-primary-foreground transition-colors cursor-pointer">
                      المعرض
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/booking/new">
                    <span className="text-primary-foreground/80 hover:text-primary-foreground transition-colors cursor-pointer">
                      احجز الآن
                    </span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold mb-4">تواصل معنا</h4>
              <p className="text-primary-foreground/80 text-sm leading-relaxed">
                للاستفسارات والحجوزات
                <br />
                نحن هنا لخدمتكم
              </p>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-primary-foreground/20 pt-8 text-center">
            <p className="text-primary-foreground/60 text-sm">
              © 2026 محفل®. جميع الحقوق محفوظة
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
