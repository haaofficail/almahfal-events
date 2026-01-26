import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { 
  Search, MapPin, Star, Filter, ChevronDown, 
  ArrowRight, Phone, Heart, Camera, Music, 
  Utensils, Palette, Car, Gift, Sparkles,
  Building2, Users, Cake, Flower2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// أيقونات الفئات
const categoryIcons: Record<string, any> = {
  "قاعات": Building2,
  "تصوير": Camera,
  "ضيافة": Utensils,
  "ديكور": Palette,
  "موسيقى": Music,
  "نقل": Car,
  "هدايا": Gift,
  "تجميل": Sparkles,
  "كيك": Cake,
  "زهور": Flower2,
};

// ألوان الفئات
const categoryColors: Record<string, string> = {
  "قاعات": "bg-blue-50 text-blue-600 border-blue-200",
  "تصوير": "bg-purple-50 text-purple-600 border-purple-200",
  "ضيافة": "bg-orange-50 text-orange-600 border-orange-200",
  "ديكور": "bg-pink-50 text-pink-600 border-pink-200",
  "موسيقى": "bg-indigo-50 text-indigo-600 border-indigo-200",
  "نقل": "bg-green-50 text-green-600 border-green-200",
  "هدايا": "bg-amber-50 text-amber-600 border-amber-200",
  "تجميل": "bg-rose-50 text-rose-600 border-rose-200",
  "كيك": "bg-yellow-50 text-yellow-600 border-yellow-200",
  "زهور": "bg-emerald-50 text-emerald-600 border-emerald-200",
};

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  // جلب الفئات
  const { data: categories } = trpc.categories.getAll.useQuery();
  
  // جلب الخدمات
  const { data: services, isLoading } = trpc.services.list.useQuery({
    categoryId: selectedCategory ? parseInt(selectedCategory) : undefined,
    city: selectedCity || undefined,
    search: searchQuery || undefined,
    limit: 20,
  });

  

  // الفئات الشائعة للعرض السريع
  const popularCategories = [
    { name: "قاعات", icon: Building2, color: "bg-blue-500" },
    { name: "تصوير", icon: Camera, color: "bg-purple-500" },
    { name: "ضيافة", icon: Utensils, color: "bg-orange-500" },
    { name: "ديكور", icon: Palette, color: "bg-pink-500" },
    { name: "تجميل", icon: Sparkles, color: "bg-rose-500" },
    { name: "كيك", icon: Cake, color: "bg-yellow-500" },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/30">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </button>
            </Link>

            <h1 className="text-lg font-bold text-[#8B1538]">سوق الخدمات</h1>

            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#8B1538]/5 to-transparent py-8">
        <div className="container">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              اعثر على أفضل مقدمي الخدمات
            </h2>
            <p className="text-muted-foreground">
              مصورين، قاعات، ضيافة، ديكور وأكثر
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="ابحث عن خدمة أو مقدم خدمة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-12 pl-4 py-6 text-lg rounded-xl border-border/50 focus:border-[#8B1538]/30"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-6 border-b border-border/30">
        <div className="container">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                !selectedCategory
                  ? "bg-[#8B1538] text-white"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              الكل
            </button>
            {categories?.map((category: any) => {
              const Icon = categoryIcons[category.nameAr] || Users;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id.toString())}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category.id.toString()
                      ? "bg-[#8B1538] text-white"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {category.nameAr}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-8">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-muted/30 rounded-xl h-72 animate-pulse" />
              ))}
            </div>
          ) : (!services || services.length === 0) ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">
                لا توجد خدمات
              </h3>
              <p className="text-muted-foreground mb-6">
                لم نجد خدمات تطابق بحثك. جرب البحث بكلمات مختلفة.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory(null);
                }}
              >
                عرض جميع الخدمات
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(services || []).map((service: any) => (
                <Link key={service.id} href={`/service/${service.id}`}>
                  <div className="group bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg hover:border-[#8B1538]/20 transition-all cursor-pointer">
                    {/* Image */}
                    <div className="relative h-48 bg-muted/30">
                      {service.primaryImage ? (
                        <img
                          src={service.primaryImage}
                          alt={service.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Camera className="w-12 h-12 text-muted-foreground/30" />
                        </div>
                      )}
                      {/* Favorite Button */}
                      <button className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors">
                        <Heart className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-foreground line-clamp-1 group-hover:text-[#8B1538] transition-colors">
                          {service.title}
                        </h3>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-medium">
                            {service.rating || "جديد"}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {service.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span className="text-sm">{service.city}</span>
                        </div>
                        <div className="text-left">
                          <span className="text-lg font-bold text-[#8B1538]">
                            {Number(service.pricePerDay).toLocaleString()}
                          </span>
                          <span className="text-xs text-muted-foreground mr-1">
                            ر.س/يوم
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 bg-gradient-to-b from-transparent to-[#8B1538]/5">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-xl font-bold text-foreground mb-3">
              هل أنت مقدم خدمة؟
            </h3>
            <p className="text-muted-foreground mb-6">
              انضم إلينا واعرض خدماتك لآلاف العملاء المحتملين
            </p>
            <Link href="/provider/register">
              <Button className="bg-[#8B1538] hover:bg-[#6d1029] text-white px-8">
                سجل كمقدم خدمة
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
