import { Link } from "wouter";
import { useState, useMemo } from "react";
import {
  Search, Star, Award, MapPin, ArrowLeft, Store, Heart,
  Building2, Camera, Utensils, Palette, Music, Car, Gift,
  Cake, Flower2, SlidersHorizontal, X, Filter, Sparkles,
  TrendingUp, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { trpc } from "@/lib/trpc";
import {
  Sheet, SheetContent, SheetDescription, SheetHeader,
  SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";

const categoryIconMap: Record<string, any> = {
  "قاعات": Building2, "تصوير": Camera, "ضيافة": Utensils,
  "ديكور": Palette, "موسيقى": Music, "نقل": Car,
  "هدايا": Gift, "كيك": Cake, "زهور": Flower2,
};

export default function MarketplaceHome() {
  const { data: categories } = trpc.categories.getAll.useQuery();
  const { data: featuredFacilities } = trpc.facilities.getFeatured.useQuery({ limit: 100 });

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [minRating, setMinRating] = useState(0);
  const [maxDistance, setMaxDistance] = useState(50);
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredFacilities = useMemo(() => {
    if (!featuredFacilities) return [];
    let filtered = [...featuredFacilities];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (f) => f.name?.toLowerCase().includes(q) || f.description?.toLowerCase().includes(q)
      );
    }
    if (minRating > 0) {
      filtered = filtered.filter((f) => (parseFloat(f.rating as any) || 0) >= minRating);
    }
    switch (sortBy) {
      case "rating":
        filtered.sort((a, b) => (parseFloat(b.rating as any) || 0) - (parseFloat(a.rating as any) || 0));
        break;
      case "popular":
        filtered.sort((a, b) => (parseInt(b.totalReviews as any) || 0) - (parseInt(a.totalReviews as any) || 0));
        break;
      default:
        filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
    }
    return filtered.slice(0, 8);
  }, [featuredFacilities, searchQuery, minRating, sortBy]);

  const resetFilters = () => {
    setPriceRange([0, 10000]);
    setMinRating(0);
    setMaxDistance(50);
    setSortBy("newest");
    setSearchQuery("");
  };

  const activeFiltersCount = useMemo(() => {
    let c = 0;
    if (priceRange[0] !== 0 || priceRange[1] !== 10000) c++;
    if (minRating > 0) c++;
    if (maxDistance !== 50) c++;
    if (sortBy !== "newest") c++;
    return c;
  }, [priceRange, minRating, maxDistance, sortBy]);

  return (
    <div className="min-h-[calc(100vh-130px)]" dir="rtl">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-[var(--souq-primary)] via-[var(--souq-primary-dark)] to-[var(--souq-primary-dark)] text-white py-10 md:py-14">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-pink-300 rounded-full blur-3xl" />
        </div>
        <div className="max-w-[1200px] mx-auto px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-sm rounded-full text-xs">
              <Sparkles className="w-3 h-3" />
              كل ما تحتاجه لمناسبتك
            </div>
            <h1 className="text-2xl md:text-4xl font-bold leading-tight">
              اكتشف عالم المناسبات
              <span className="block mt-1 bg-gradient-to-r from-amber-200 to-pink-200 bg-clip-text text-transparent">المثالية</span>
            </h1>
            <p className="text-sm md:text-base text-white/80 max-w-lg mx-auto">
              آلاف الموردين والخدمات والمنتجات المميزة في مكان واحد
            </p>
            <div className="max-w-lg mx-auto">
              <div className="flex gap-2 p-1.5 bg-white rounded-xl shadow-xl">
                <div className="flex-1 relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="ابحث عن متاجر أو خدمات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-9 h-9 border-0 text-sm text-gray-900 placeholder:text-gray-400 focus-visible:ring-0"
                  />
                </div>
                <Button size="sm" className="bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)] text-white px-4 text-xs">
                  بحث
                </Button>
              </div>
            </div>
            <div className="flex justify-center gap-8 pt-3 text-center">
              <div>
                <div className="text-xl font-bold">{featuredFacilities?.length || 0}+</div>
                <div className="text-[11px] text-white/70">متجر</div>
              </div>
              <div>
                <div className="text-xl font-bold">{categories?.length || 0}+</div>
                <div className="text-[11px] text-white/70">فئة</div>
              </div>
              <div>
                <div className="text-xl font-bold">10K+</div>
                <div className="text-[11px] text-white/70">عميل</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 bg-background">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-foreground">تصفح حسب الفئة</h2>
            <Link href="/marketplace/services">
              <button className="text-xs text-[var(--souq-primary)] hover:underline flex items-center gap-0.5">
                عرض الكل <ChevronLeft className="w-3 h-3" />
              </button>
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories?.map((category: any) => {
              const IconComponent = categoryIconMap[category.nameAr] || Store;
              return (
                <Link key={category.id} href={`/marketplace/services?category=${category.id}`}>
                  <div className="shrink-0 w-24 text-center group cursor-pointer">
                    <div className="w-14 h-14 mx-auto mb-1.5 rounded-2xl bg-[var(--souq-primary)]/10 flex items-center justify-center group-hover:bg-[var(--souq-primary)] transition-all">
                      <IconComponent className="w-6 h-6 text-[var(--souq-primary)] group-hover:text-white transition-colors" />
                    </div>
                    <span className="text-[11px] font-medium text-foreground group-hover:text-[var(--souq-primary)] transition-colors line-clamp-1">
                      {category.nameAr}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{category.count || 0}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="py-6 bg-muted/30">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex items-center justify-between mb-4 gap-3">
            <div>
              <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[var(--souq-primary)]" />
                الخدمات المميزة
              </h2>
              <p className="text-[11px] text-muted-foreground">{filteredFacilities.length} نتيجة</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs px-2.5 py-1.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:border-[var(--souq-primary)]"
              >
                <option value="newest">الأحدث</option>
                <option value="rating">الأعلى تقييماً</option>
                <option value="popular">الأكثر شعبية</option>
              </select>
              <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="text-xs gap-1 relative border-border">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    فلاتر
                    {activeFiltersCount > 0 && (
                      <Badge className="absolute -top-1.5 -right-1.5 bg-[var(--souq-primary)] text-white text-[9px] px-1 py-0 h-4 min-w-4">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:max-w-sm">
                  <SheetHeader>
                    <SheetTitle className="text-lg font-bold text-[var(--souq-primary)]">فلاتر البحث</SheetTitle>
                    <SheetDescription className="text-xs">اختر الفلاتر لتضييق البحث</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-semibold text-foreground">نطاق السعر</label>
                        <span className="text-xs text-muted-foreground">{priceRange[0]} - {priceRange[1]} ر.س</span>
                      </div>
                      <Slider value={priceRange} onValueChange={(v) => setPriceRange(v as [number, number])} min={0} max={10000} step={100} />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-foreground">الحد الأدنى للتقييم</label>
                      <div className="flex gap-1.5">
                        {[0, 1, 2, 3, 4, 5].map((r) => (
                          <button
                            key={r}
                            onClick={() => setMinRating(r)}
                            className={`flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                              minRating === r
                                ? "border-[var(--souq-primary)] bg-[var(--souq-primary)]/10 text-[var(--souq-primary)]"
                                : "border-border text-muted-foreground hover:border-[var(--souq-primary)]/50"
                            }`}
                          >
                            <Star className={`w-3 h-3 ${minRating === r ? "fill-amber-400 text-amber-400" : ""}`} />
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-semibold text-foreground">المسافة القصوى</label>
                        <span className="text-xs text-muted-foreground">{maxDistance} كم</span>
                      </div>
                      <Slider value={[maxDistance]} onValueChange={(v) => setMaxDistance(v[0])} min={1} max={100} step={1} />
                    </div>
                    <div className="flex gap-2 pt-3">
                      <Button onClick={resetFilters} variant="outline" size="sm" className="flex-1 text-xs gap-1">
                        <X className="w-3 h-3" /> إعادة تعيين
                      </Button>
                      <Button onClick={() => setIsFilterOpen(false)} size="sm" className="flex-1 text-xs gap-1 bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)] text-white">
                        <Filter className="w-3 h-3" /> تطبيق
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              {activeFiltersCount > 0 && (
                <button onClick={resetFilters} className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-0.5">
                  <X className="w-3 h-3" /> مسح
                </button>
              )}
            </div>
          </div>

          {filteredFacilities.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredFacilities.map((facility: any) => (
                <Link key={facility.id} href={`/facility/${facility.id}`}>
                  <div className="group bg-card rounded-xl overflow-hidden border border-border hover:border-[var(--souq-primary)]/40 hover:shadow-md transition-all cursor-pointer">
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      {facility.images?.[0] ? (
                        <img src={facility.images[0]} alt={facility.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Store className="w-8 h-8 text-muted-foreground/30" />
                        </div>
                      )}
                      <Badge className="absolute top-2 right-2 bg-amber-500/90 text-white text-[9px] px-1.5 py-0.5 gap-0.5">
                        <Award className="w-2.5 h-2.5" /> مميز
                      </Badge>
                      <button className="absolute top-2 left-2 w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors">
                        <Heart className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                    <div className="p-2.5">
                      <h3 className="text-xs font-bold text-foreground mb-0.5 line-clamp-1 group-hover:text-[var(--souq-primary)] transition-colors">
                        {facility.name}
                      </h3>
                      <p className="text-[10px] text-muted-foreground line-clamp-1 mb-1.5">
                        {facility.description || "خدمات احترافية للمناسبات"}
                      </p>
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-foreground">{facility.rating || "5.0"}</span>
                          <span className="text-muted-foreground">({facility.reviewCount || 0})</span>
                        </div>
                        {facility.city && (
                          <span className="flex items-center gap-0.5 text-muted-foreground">
                            <MapPin className="w-2.5 h-2.5" />
                            {facility.city}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[var(--souq-primary)]/10 flex items-center justify-center">
                <Store className="w-7 h-7 text-[var(--souq-primary)]" />
              </div>
              <h3 className="text-sm font-bold text-foreground mb-1">لا توجد نتائج</h3>
              <p className="text-xs text-muted-foreground mb-3">جرب تعديل الفلاتر أو البحث بكلمات مختلفة</p>
              <Button onClick={resetFilters} size="sm" variant="outline" className="text-xs gap-1">
                <X className="w-3 h-3" /> إعادة تعيين
              </Button>
            </div>
          )}

          {filteredFacilities.length > 0 && (
            <div className="text-center mt-6">
              <Link href="/marketplace/services">
                <Button size="sm" className="bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)] text-white text-xs gap-1 px-6">
                  عرض جميع النتائج
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 bg-gradient-to-l from-[var(--souq-primary)] to-[var(--souq-primary-dark)] text-white">
        <div className="max-w-[1200px] mx-auto px-4 text-center">
          <h2 className="text-xl md:text-2xl font-bold mb-2">هل أنت مقدم خدمة؟</h2>
          <p className="text-sm text-white/80 mb-5 max-w-md mx-auto">
            انضم إلى منصتنا واعرض خدماتك لآلاف العملاء
          </p>
          <Link href="/vendors-info">
            <Button size="sm" className="bg-white text-[var(--souq-primary)] hover:bg-white/90 text-xs gap-1 px-6">
              سجل كمقدم خدمة
              <ArrowLeft className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
