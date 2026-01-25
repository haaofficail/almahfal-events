import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, Search, MapPin, Star, Phone, ExternalLink,
  Store, Building2, Camera, Utensils, Music, Flower2,
  Car, Gift, Sparkles, Filter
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

// بيانات تجريبية للمتاجر
const mockStores = [
  {
    id: 1,
    name: "قاعة الماسة",
    category: "قاعات",
    city: "الرياض",
    rating: 4.8,
    reviewCount: 124,
    priceRange: "$$$$",
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400",
    description: "قاعة فاخرة للمناسبات الكبيرة",
  },
  {
    id: 2,
    name: "استوديو لحظة",
    category: "تصوير",
    city: "جدة",
    rating: 4.9,
    reviewCount: 89,
    priceRange: "$$$",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400",
    description: "تصوير احترافي للمناسبات",
  },
  {
    id: 3,
    name: "ضيافة الكرم",
    category: "ضيافة",
    city: "الرياض",
    rating: 4.7,
    reviewCount: 156,
    priceRange: "$$",
    image: "https://images.unsplash.com/photo-1555244162-803834f70033?w=400",
    description: "خدمات ضيافة متكاملة",
  },
  {
    id: 4,
    name: "زهور الربيع",
    category: "زهور",
    city: "الدمام",
    rating: 4.6,
    reviewCount: 67,
    priceRange: "$$",
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=400",
    description: "تنسيق زهور وديكورات",
  },
  {
    id: 5,
    name: "ليموزين VIP",
    category: "نقل",
    city: "الرياض",
    rating: 4.5,
    reviewCount: 45,
    priceRange: "$$$",
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400",
    description: "سيارات فاخرة للمناسبات",
  },
  {
    id: 6,
    name: "هدايا السعادة",
    category: "هدايا",
    city: "جدة",
    rating: 4.8,
    reviewCount: 78,
    priceRange: "$$",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400",
    description: "هدايا وتوزيعات مميزة",
  },
];

const categories = [
  { id: "all", name: "الكل", icon: Store },
  { id: "قاعات", name: "قاعات", icon: Building2 },
  { id: "تصوير", name: "تصوير", icon: Camera },
  { id: "ضيافة", name: "ضيافة", icon: Utensils },
  { id: "زهور", name: "زهور", icon: Flower2 },
  { id: "نقل", name: "نقل", icon: Car },
  { id: "هدايا", name: "هدايا", icon: Gift },
  { id: "ديكور", name: "ديكور", icon: Sparkles },
];

const cities = ["الكل", "الرياض", "جدة", "الدمام", "مكة", "المدينة"];

export default function Directory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCity, setSelectedCity] = useState("الكل");

  // تصفية المتاجر
  const filteredStores = mockStores.filter(store => {
    const matchesSearch = store.name.includes(searchQuery) || store.description.includes(searchQuery);
    const matchesCategory = selectedCategory === "all" || store.category === selectedCategory;
    const matchesCity = selectedCity === "الكل" || store.city === selectedCity;
    return matchesSearch && matchesCategory && matchesCity;
  });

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
            <h1 className="text-3xl font-bold text-foreground mb-4">
              اكتشف أفضل الموردين لمناسبتك
            </h1>
            <p className="text-muted-foreground mb-8">
              دليل شامل لكل ما تحتاجه من خدمات ومنتجات للمناسبات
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
            {categories.map((category) => {
              const Icon = category.icon;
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
                  {category.name}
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

      {/* قائمة المتاجر */}
      <section className="py-8">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg">
              {filteredStores.length} متجر
            </h2>
          </div>

          {filteredStores.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStores.map((store) => {
                const CategoryIcon = categoryIcons[store.category] || categoryIcons.default;
                const categoryColor = categoryColors[store.category] || "#6B7280";
                
                return (
                  <Card key={store.id} className="group overflow-hidden hover:shadow-lg transition-all">
                    {/* صورة المتجر */}
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={store.image} 
                        alt={store.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <Badge 
                        className="absolute top-3 right-3"
                        style={{ backgroundColor: categoryColor }}
                      >
                        {store.category}
                      </Badge>
                    </div>

                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg">{store.name}</h3>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-medium">{store.rating}</span>
                          <span className="text-muted-foreground text-sm">({store.reviewCount})</span>
                        </div>
                      </div>

                      <p className="text-muted-foreground text-sm mb-3">{store.description}</p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {store.city}
                        </div>
                        <span className="text-sm font-medium text-primary">{store.priceRange}</span>
                      </div>

                      <div className="flex items-center gap-2 mt-4">
                        <Button className="flex-1" size="sm">
                          عرض التفاصيل
                        </Button>
                        <Button variant="outline" size="sm">
                          <Phone className="w-4 h-4" />
                        </Button>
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
