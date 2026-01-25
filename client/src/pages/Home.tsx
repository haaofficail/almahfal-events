import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NotificationBell } from "@/components/NotificationBell";
import { trpc } from "@/lib/trpc";
import { 
  Search, Calendar, CheckCircle, Star, 
  PartyPopper, Tent, Armchair, Lightbulb, 
  Users, MapPin, Phone, Mail
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: categories = [] } = trpc.categories.list.useQuery();
  const { data: topServices = [] } = trpc.services.list.useQuery({ 
    sortBy: 'rating', 
    limit: 6 
  });

  const categoryIcons: Record<string, any> = {
    'parties': PartyPopper,
    'trips': Tent,
    'furniture': Armchair,
    'events': Lightbulb,
    'services': Users,
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-secondary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">منصة المحفل</h1>
                <p className="text-sm opacity-90">لحجز الفعاليات والمناسبات</p>
              </div>
            </div>
            
            <nav className="flex items-center gap-4">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                      لوحة التحكم
                    </Button>
                  </Link>
                  <Link href="/loyalty">
                    <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                      برنامج الولاء
                    </Button>
                  </Link>
                  <Link href="/referrals">
                    <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                      أحِل صديق
                    </Button>
                  </Link>
                  <div className="text-primary-foreground">
                    <NotificationBell />
                  </div>
                  {user.role === 'admin' && (
                    <Link href="/admin">
                      <Button variant="secondary">
                        الإدارة
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <Link href="/api/oauth/login">
                  <Button variant="secondary">
                    تسجيل الدخول
                  </Button>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-pattern py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              احجز خدمات فعالياتك ومناسباتك بسهولة
            </h2>
            <p className="text-xl text-muted-foreground">
              منصة متكاملة لحجز قاعات الحفلات، معدات الرحلات، الأثاث، وجميع خدمات المناسبات في السعودية
            </p>
            
            {/* Search Bar */}
            <div className="flex gap-2 max-w-2xl mx-auto">
              <Input
                type="search"
                placeholder="ابحث عن خدمة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="h-14 text-lg"
              />
              <Button 
                onClick={handleSearch}
                className="h-14 px-8 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              >
                <Search className="w-5 h-5 ml-2" />
                بحث
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-card">
        <div className="container">
          <h3 className="text-3xl font-bold text-center mb-12">فئات الخدمات</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {categories.map((category) => {
              const Icon = categoryIcons[category.slug] || PartyPopper;
              return (
                <Link key={category.id} href={`/category/${category.slug}`}>
                  <Card className="hover:shadow-saudi transition-all cursor-pointer border-2 hover:border-primary">
                    <CardContent className="p-6 text-center space-y-3">
                      <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                        <Icon className="w-8 h-8 text-primary" />
                      </div>
                      <h4 className="font-bold text-lg">{category.nameAr}</h4>
                      {category.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {category.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Services Section */}
      <section className="py-16">
        <div className="container">
          <h3 className="text-3xl font-bold text-center mb-12">الخدمات الأعلى تقييماً</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topServices.map((service) => (
              <Link key={service.id} href={`/service/${service.id}`}>
                <Card className="hover:shadow-saudi transition-all cursor-pointer h-full">
                  <div className="aspect-video bg-muted relative overflow-hidden">
                    <div className="absolute inset-0 gradient-primary opacity-20" />
                    <div className="absolute top-4 left-4 bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-bold">
                      {service.pricePerDay} ر.س / يوم
                    </div>
                  </div>
                  <CardContent className="p-6 space-y-3">
                    <h4 className="font-bold text-xl line-clamp-1">{service.title}</h4>
                    <p className="text-muted-foreground line-clamp-2 text-sm">
                      {service.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-secondary">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-bold">{service.rating}</span>
                        <span className="text-muted-foreground">({service.totalReviews})</span>
                      </div>
                      
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{service.city}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link href="/services">
              <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                عرض جميع الخدمات
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-card">
        <div className="container">
          <h3 className="text-3xl font-bold text-center mb-12">كيف يعمل الموقع؟</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-primary rounded-full flex items-center justify-center">
                <Search className="w-10 h-10 text-primary-foreground" />
              </div>
              <h4 className="text-xl font-bold">1. ابحث عن الخدمة</h4>
              <p className="text-muted-foreground">
                تصفح الفئات أو استخدم البحث للعثور على الخدمة المناسبة لمناسبتك
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-secondary rounded-full flex items-center justify-center">
                <Calendar className="w-10 h-10 text-secondary-foreground" />
              </div>
              <h4 className="text-xl font-bold">2. احجز التاريخ</h4>
              <p className="text-muted-foreground">
                اختر التاريخ المناسب من التقويم وتحقق من التوافر الفوري
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-primary rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-primary-foreground" />
              </div>
              <h4 className="text-xl font-bold">3. أكمل الدفع</h4>
              <p className="text-muted-foreground">
                ادفع بأمان واحصل على تأكيد فوري لحجزك مع الفاتورة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <h4 className="text-xl font-bold">منصة المحفل</h4>
              <p className="text-sm opacity-90">
                منصتك المتكاملة لحجز جميع خدمات الفعاليات والمناسبات في المملكة العربية السعودية
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-bold">روابط سريعة</h4>
              <ul className="space-y-2 text-sm opacity-90">
                <li><Link href="/services" className="hover:text-secondary transition-colors">جميع الخدمات</Link></li>
                <li><Link href="/about" className="hover:text-secondary transition-colors">من نحن</Link></li>
                <li><Link href="/contact" className="hover:text-secondary transition-colors">اتصل بنا</Link></li>
                <li><Link href="/terms" className="hover:text-secondary transition-colors">الشروط والأحكام</Link></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-bold">الفئات</h4>
              <ul className="space-y-2 text-sm opacity-90">
                {categories.slice(0, 4).map((cat) => (
                  <li key={cat.id}>
                    <Link href={`/category/${cat.slug}`} className="hover:text-secondary transition-colors">
                      {cat.nameAr}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-bold">تواصل معنا</h4>
              <ul className="space-y-3 text-sm opacity-90">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>+966 50 123 4567</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>info@almahfal.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>الرياض، المملكة العربية السعودية</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm opacity-90">
            <p>© 2026 منصة المحفل. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
