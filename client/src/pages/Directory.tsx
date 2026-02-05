import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowRight, Search, MapPin, Star, Phone,
  Store, Building2, Camera, Utensils, Music, Flower2,
  Car, Gift, Sparkles, CheckCircle
} from "lucide-react";

// أيقونات التصنيفات - بدون ألوان للحفاظ على الثيم الموحد
const categoryIcons: Record<string, any> = {
  "قاعات": Building2,
  "قاعات ومناسبات": Building2,
  "تصوير": Camera,
  "تصوير فوتوغرافي": Camera,
  "ضيافة": Utensils,
  "ضيافة وطعام": Utensils,
  "موسيقى": Music,
  "فرق موسيقية": Music,
  "زهور": Flower2,
  "زهور وتنسيقات": Flower2,
  "نقل": Car,
  "نقل وسيارات": Car,
  "هدايا": Gift,
  "ديكور": Sparkles,
  "ديكور وتجهيزات": Sparkles,
  "إضاءة وصوتيات": Sparkles,
  "default": Store,
};

const cities = ["الكل", "الرياض", "جدة", "الدمام", "مكة", "المدينة"];

export default function Directory() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number>(0);
  const [selectedCity, setSelectedCity] = useState("الكل");

  // جلب التصنيفات من قاعدة البيانات
  const { data: dbCategories } = trpc.categories.getAll.useQuery();
  
  // جلب الخدمات من قاعدة البيانات
  const { data: servicesData, isLoading } = trpc.services.list.useQuery({
    categoryId: selectedCategory > 0 ? selectedCategory : undefined,
    city: selectedCity !== "الكل" ? selectedCity : undefined,
    search: searchQuery || undefined,
  });

  // دمج التصنيفات مع إضافة "الكل" في البداية
  const categories = dbCategories?.length ? [
    { id: 0, name: "الكل", nameAr: "الكل" },
    ...dbCategories
  ] : [{ id: 0, name: "الكل", nameAr: "الكل" }];

  const services = servicesData || [];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - متوافق مع الصفحة الرئيسية */}
      <header className="bg-white border-b border-border/30 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </Button>
            </Link>
            <h1 className="font-bold text-lg text-foreground">دليل المتاجر</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* Hero Section - بنفس ستايل الصفحة الرئيسية */}
      <section className="bg-gradient-to-b from-secondary/30 to-background py-10">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            {/* شارة الحجز المباشر */}
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <CheckCircle className="w-4 h-4" />
              احجز مباشرة بدون إنشاء مناسبة
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              احجز من <span className="text-primary">الموردين</span> مباشرة
            </h1>
            <p className="text-muted-foreground mb-2">
              تصفح واحجز أي خدمة فوراً - قاعات، مصورين، ضيافة وأكثر
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              لا تحتاج لإنشاء مناسبة أو مهام - فقط اختر الخدمة واحجز!
            </p>

            {/* شريط البحث */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="ابحث عن متجر أو خدمة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-12 h-12 text-base rounded-xl border-border/50 bg-white shadow-sm focus:shadow-md transition-shadow"
              />
            </div>
          </div>
        </div>
      </section>

      {/* التصنيفات - بنفس ستايل الصفحة الرئيسية */}
      <section className="py-6 bg-white border-b border-border/30">
        <div className="container">
          {/* فلتر التصنيفات */}
          <div className="relative">
            <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {categories.map((category: any) => {
                const Icon = categoryIcons[category.name] || categoryIcons[category.nameAr] || categoryIcons.default;
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all text-sm font-medium flex-shrink-0
                      ${isActive 
                        ? "bg-primary text-primary-foreground shadow-sm" 
                        : "bg-secondary/50 text-foreground hover:bg-secondary border border-border/30"
                      }
                    `}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span>{category.nameAr || category.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* فلتر المدينة */}
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border/30">
            <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={`
                    px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all flex-shrink-0
                    ${selectedCity === city 
                      ? "bg-primary/10 text-primary font-medium border border-primary/20" 
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent"
                    }
                  `}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* قائمة الخدمات */}
      <section className="py-8 bg-secondary/20">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg text-foreground">
              {services.length} خدمة متاحة
            </h2>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="overflow-hidden bg-white border-border/30">
                  <Skeleton className="h-48 w-full" />
                  <CardContent className="p-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-3" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : services.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service: any) => {
                const categoryName = service.categoryName || "خدمات";
                const CategoryIcon = categoryIcons[categoryName] || categoryIcons.default;
                
                return (
                  <Card key={service.id} className="group overflow-hidden bg-white border-border/30 hover:shadow-lg hover:border-primary/20 transition-all">
                    {/* صورة الخدمة */}
                    <div className="relative h-48 overflow-hidden bg-secondary/30">
                      {service.mainImage ? (
                        <img 
                          src={service.mainImage} 
                          alt={service.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <CategoryIcon className="w-16 h-16 text-muted-foreground/20" />
                        </div>
                      )}
                      {/* شارة التصنيف - بالثيم الأساسي */}
                      <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground">
                        {categoryName}
                      </Badge>
                      {/* شارة جديد */}
                      <Badge variant="secondary" className="absolute top-3 left-3 bg-white/90 text-primary">
                        جديد
                      </Badge>
                    </div>

                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-foreground">{service.title}</h3>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-medium text-sm">{service.averageRating || "جديد"}</span>
                          {service.reviewCount > 0 && (
                            <span className="text-muted-foreground text-xs">({service.reviewCount})</span>
                          )}
                        </div>
                      </div>

                      <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                        {service.description || service.supplierName}
                      </p>

                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {service.city}
                        </div>
                        <span className="text-sm font-bold text-primary">
                          {Number(service.pricePerDay).toLocaleString()} ر.س
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button 
                          className="flex-1" 
                          size="sm"
                          onClick={() => navigate(`/booking/${service.id}`)}
                        >
                          احجز الآن
                        </Button>
                        <Button 
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/service/${service.id}`)}
                        >
                          التفاصيل
                        </Button>
                        {service.supplierPhone && (
                          <Button 
                            variant="outline" 
                            size="icon"
                            className="w-9 h-9"
                            onClick={() => window.open(`tel:${service.supplierPhone}`, '_self')}
                          >
                            <Phone className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-border/30">
              <Store className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="font-bold text-lg text-foreground mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground">جرب تغيير معايير البحث</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA للموردين - بالثيم الأساسي */}
      <section className="py-12 bg-white">
        <div className="container">
          <Card className="bg-gradient-to-br from-primary to-primary/80 border-0 overflow-hidden">
            <CardContent className="p-8 text-center relative">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0xMHY2aDZ2LTZoLTZ6bTEwIDEwdjZoNnYtNmgtNnptMC0xMHY2aDZ2LTZoLTZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
              <div className="relative">
                <h2 className="text-2xl font-bold text-white mb-3">
                  هل أنت مورد خدمات؟
                </h2>
                <p className="text-white/80 mb-6">
                  انضم لدليل محفل واحصل على عملاء جدد
                </p>
                <Link href="/souq/facilities/register">
                  <Button variant="secondary" size="lg" className="bg-white text-primary hover:bg-white/90">
                    سجل منشأتك الآن
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
