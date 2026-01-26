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
  Car, Gift, Sparkles
} from "lucide-react";

// أيقونات التصنيفات
const categoryIcons: Record<string, any> = {
  "قاعات": Building2,
  "تصوير": Camera,
  "ضيافة": Utensils,
  "موسيقى": Music,
  "زهور": Flower2,
  "نقل": Car,
  "هدايا": Gift,
  "ديكور": Sparkles,
  "default": Store,
};

// ألوان التصنيفات
const categoryColors: Record<string, string> = {
  "قاعات": "#E11D48",
  "تصوير": "#7C3AED",
  "ضيافة": "#F59E0B",
  "موسيقى": "#3B82F6",
  "زهور": "#EC4899",
  "نقل": "#10B981",
  "هدايا": "#8B5CF6",
  "ديكور": "#F97316",
};

const defaultCategories = [
  { id: 0, name: "الكل", icon: Store },
  { id: 1, name: "قاعات", icon: Building2 },
  { id: 2, name: "تصوير", icon: Camera },
  { id: 3, name: "ضيافة", icon: Utensils },
  { id: 4, name: "زهور", icon: Flower2 },
  { id: 5, name: "نقل", icon: Car },
  { id: 6, name: "هدايا", icon: Gift },
  { id: 7, name: "ديكور", icon: Sparkles },
];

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

  // دمج التصنيفات
  const categories = dbCategories?.length ? [
    { id: 0, name: "الكل", nameAr: "الكل" },
    ...dbCategories
  ] : defaultCategories;

  const services = servicesData || [];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </Button>
            </Link>
            <h1 className="font-bold text-lg">دليل المتاجر</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-amber-50 to-background py-12">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            {/* شارة الحجز المباشر */}
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              احجز مباشرة بدون إنشاء مناسبة
            </div>
            
            <h1 className="text-3xl font-bold text-foreground mb-4">
              احجز من الموردين مباشرة
            </h1>
            <p className="text-muted-foreground mb-4">
              تصفح واحجز أي خدمة فوراً - قاعات، مصورين، ضيافة وأكثر
            </p>
            <p className="text-sm text-muted-foreground/80 mb-8">
              لا تحتاج لإنشاء مناسبة أو مهام - فقط اختر الخدمة واحجز!
            </p>

            {/* شريط البحث */}
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="ابحث عن متجر أو خدمة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-12 h-14 text-lg rounded-2xl border-2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* التصنيفات */}
      <section className="py-6 border-b border-border/50">
        <div className="container">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category: any) => {
              const Icon = categoryIcons[category.name] || categoryIcons[category.nameAr] || categoryIcons.default;
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all
                    ${isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted hover:bg-muted/80"
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {category.nameAr || category.name}
                </button>
              );
            })}
          </div>

          {/* فلتر المدينة */}
          <div className="flex items-center gap-2 mt-4">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <div className="flex items-center gap-2 overflow-x-auto">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={`
                    px-3 py-1 rounded-full text-sm whitespace-nowrap transition-all
                    ${selectedCity === city 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-muted-foreground hover:text-foreground"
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
      <section className="py-8">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg">
              {services.length} خدمة
            </h2>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="overflow-hidden">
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
                const categoryColor = categoryColors[categoryName] || "#6B7280";
                
                return (
                  <Card key={service.id} className="group overflow-hidden hover:shadow-lg transition-all">
                    {/* صورة الخدمة */}
                    <div className="relative h-48 overflow-hidden bg-muted">
                      {service.mainImage ? (
                        <img 
                          src={service.mainImage} 
                          alt={service.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <CategoryIcon className="w-16 h-16 text-muted-foreground/30" />
                        </div>
                      )}
                      <Badge 
                        className="absolute top-3 right-3"
                        style={{ backgroundColor: categoryColor }}
                      >
                        {categoryName}
                      </Badge>
                    </div>

                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg">{service.title}</h3>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-medium">{service.averageRating || "جديد"}</span>
                          {service.reviewCount > 0 && (
                            <span className="text-muted-foreground text-sm">({service.reviewCount})</span>
                          )}
                        </div>
                      </div>

                      <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                        {service.description || service.supplierName}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {service.city}
                        </div>
                        <span className="text-sm font-bold text-primary">
                          {Number(service.pricePerDay).toLocaleString()} ر.س
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-4">
                        <Button 
                          className="flex-1 bg-primary hover:bg-primary/90" 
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
                            size="sm"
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
            <div className="text-center py-16">
              <Store className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground">جرب تغيير معايير البحث</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA للموردين */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 border-0">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold text-white mb-3">
                هل أنت مورد خدمات؟
              </h2>
              <p className="text-white/80 mb-6">
                انضم لدليل محفل واحصل على عملاء جدد
              </p>
              <Link href="/facility/register">
                <Button variant="secondary" size="lg">
                  سجل منشأتك الآن
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
