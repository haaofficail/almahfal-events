import { Link } from "wouter";
import { useState, useMemo } from "react";
import { Search, Star, Sparkles, Award, MapPin, ArrowLeft, Store, Package, TrendingUp, Heart, Building2, Camera, Utensils, Flower2, Palette, Music, Car, Gift, Cake, SlidersHorizontal, X, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { trpc } from "@/lib/trpc";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

// أيقونات الفئات
const categoryIconMap: Record<string, any> = {
  "قاعات": Building2,
  "تصوير": Camera,
  "ضيافة": Utensils,
  "ديكور": Palette,
  "موسيقى": Music,
  "نقل": Car,
  "هدايا": Gift,
  "كيك": Cake,
  "زهور": Flower2,
};

export default function MarketplaceHome() {
  const { data: categories } = trpc.categories.getAll.useQuery();
  const { data: featuredFacilities } = trpc.facilities.getFeatured.useQuery({ limit: 100 });

  // حالة الفلاتر
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // تطبيق الفلاتر
  const filteredFacilities = useMemo(() => {
    if (!featuredFacilities) return [];

    let filtered = [...featuredFacilities];

    // فلتر البحث
    if (searchQuery) {
      filtered = filtered.filter(f => 
        f.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // فلتر السعر (افتراضي - يمكن ربطه بـ API لاحقاً)
    // filtered = filtered.filter(f => {
    //   const price = (f as any).price || 0;
    //   return price >= priceRange[0] && price <= priceRange[1];
    // });

    // فلتر التقييم
    if (minRating > 0) {
      filtered = filtered.filter(f => (parseFloat(f.rating as any) || 0) >= minRating);
    }

    // الترتيب
    switch (sortBy) {
      case "rating":
        filtered.sort((a, b) => (parseFloat(b.rating as any) || 0) - (parseFloat(a.rating as any) || 0));
        break;
      case "price-low":
        filtered.sort((a, b) => ((a as any).price || 0) - ((b as any).price || 0));
        break;
      case "price-high":
        filtered.sort((a, b) => ((b as any).price || 0) - ((a as any).price || 0));
        break;
      case "popular":
        filtered.sort((a, b) => (parseInt(b.totalReviews as any) || 0) - (parseInt(a.totalReviews as any) || 0));
        break;
      case "newest":
      default:
        filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
        break;
    }

    return filtered.slice(0, 6);
  }, [featuredFacilities, searchQuery, priceRange, minRating, sortBy]);

  // إعادة تعيين الفلاتر
  const resetFilters = () => {
    setPriceRange([0, 10000]);
    setMinRating(0);
    setMaxDistance(50);
    setSortBy("newest");
    setSearchQuery("");
  };

  // عدد الفلاتر النشطة
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (priceRange[0] !== 0 || priceRange[1] !== 10000) count++;
    if (minRating > 0) count++;
    if (maxDistance !== 50) count++;
    if (sortBy !== "newest") count++;
    return count;
  }, [priceRange, minRating, maxDistance, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50" dir="rtl">
      {/* Hero Section فاخر بنفسجي */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-violet-600 to-purple-700 text-white pt-32 pb-24">
        {/* خلفية متحركة */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm">
              <Sparkles className="w-4 h-4" />
              <span>كل ما تحتاجه لحفلاتك ومناسباتك</span>
            </div>
            
            {/* العنوان الرئيسي */}
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              اكتشف عالم الحفلات
              <br />
              <span className="bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
                المثالية
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-purple-100 max-w-2xl mx-auto">
              آلاف الموردين والخدمات والمنتجات المميزة في مكان واحد
            </p>

            {/* البحث الذكي */}
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3 p-2 bg-white rounded-2xl shadow-2xl">
                <div className="flex-1 relative">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="ابحث عن متاجر، خدمات، أو منتجات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-12 h-12 border-0 text-gray-900 placeholder:text-gray-400 focus-visible:ring-0"
                  />
                </div>
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg px-8"
                >
                  <span>بحث</span>
                  <Search className="w-5 h-5 mr-2" />
                </Button>
              </div>
            </div>

            {/* إحصائيات سريعة */}
            <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold">{featuredFacilities?.length || 0}+</div>
                <div className="text-sm text-purple-100">متجر مميز</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{categories?.length || 0}+</div>
                <div className="text-sm text-purple-100">فئة</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">10K+</div>
                <div className="text-sm text-purple-100">عميل سعيد</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section - فاخر */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent mb-4">
              تصفح حسب الفئة
            </h2>
            <p className="text-xl text-gray-600">اختر الفئة المناسبة لمناسبتك</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {categories?.map((category: any) => {
              const IconComponent = categoryIconMap[category.nameAr] || Store;
              return (
                <Link key={category.id} href={`/marketplace/services?category=${category.id}`}>
                  <div className="group bg-white border-2 border-purple-100 rounded-2xl p-8 hover:border-purple-500 hover:shadow-2xl transition-all cursor-pointer">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-600 to-violet-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 text-center mb-2 group-hover:text-purple-600 transition-colors">
                      {category.nameAr}
                    </h3>
                    <p className="text-sm text-gray-500 text-center">{category.count || 0} خدمة</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link href="/marketplace/services">
              <Button 
                size="lg"
                variant="outline"
                className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-500"
              >
                عرض الكل
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Services - بطاقات فاخرة مع الفلاتر */}
      <section className="py-16 bg-gradient-to-br from-purple-50 via-white to-violet-50">
        <div className="container mx-auto px-6">
          {/* Header مع الفلاتر */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent mb-2">
                الخدمات المميزة
              </h2>
              <p className="text-xl text-gray-600">
                {filteredFacilities.length} نتيجة متاحة
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* خيارات الترتيب */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border-2 border-purple-200 rounded-xl bg-white text-gray-700 focus:outline-none focus:border-purple-500 cursor-pointer"
              >
                <option value="newest">الأحدث</option>
                <option value="rating">الأعلى تقييماً</option>
                <option value="popular">الأكثر شعبية</option>
                <option value="price-low">الأقل سعراً</option>
                <option value="price-high">الأعلى سعراً</option>
              </select>

              {/* زر الفلاتر */}
              <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <SheetTrigger asChild>
                  <Button 
                    variant="outline"
                    className="border-2 border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-500 relative"
                  >
                    <SlidersHorizontal className="w-5 h-5 ml-2" />
                    <span>فلاتر</span>
                    {activeFiltersCount > 0 && (
                      <Badge className="absolute -top-2 -right-2 bg-purple-600 text-white px-2 py-1 text-xs">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:max-w-md">
                  <SheetHeader>
                    <SheetTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
                      فلاتر البحث
                    </SheetTitle>
                    <SheetDescription>
                      اختر الفلاتر المناسبة لتضييق نطاق البحث
                    </SheetDescription>
                  </SheetHeader>

                  <div className="mt-8 space-y-8">
                    {/* فلتر نطاق السعر */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-lg font-bold text-gray-900">نطاق السعر</label>
                        <span className="text-sm text-gray-600">
                          {priceRange[0]} - {priceRange[1]} ريال
                        </span>
                      </div>
                      <Slider
                        value={priceRange}
                        onValueChange={(value) => setPriceRange(value as [number, number])}
                        min={0}
                        max={10000}
                        step={100}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>0 ريال</span>
                        <span>10,000 ريال</span>
                      </div>
                    </div>

                    {/* فلتر التقييم */}
                    <div className="space-y-4">
                      <label className="text-lg font-bold text-gray-900">الحد الأدنى للتقييم</label>
                      <div className="grid grid-cols-5 gap-2">
                        {[0, 1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => setMinRating(rating)}
                            className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl border-2 transition-all ${
                              minRating === rating
                                ? "border-purple-500 bg-purple-50 text-purple-600"
                                : "border-gray-200 hover:border-purple-300"
                            }`}
                          >
                            <Star className={`w-4 h-4 ${minRating === rating ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`} />
                            <span className="text-sm font-bold">{rating}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* فلتر المسافة */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-lg font-bold text-gray-900">المسافة القصوى</label>
                        <span className="text-sm text-gray-600">{maxDistance} كم</span>
                      </div>
                      <Slider
                        value={[maxDistance]}
                        onValueChange={(value) => setMaxDistance(value[0])}
                        min={1}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>1 كم</span>
                        <span>100 كم</span>
                      </div>
                    </div>

                    {/* أزرار الإجراءات */}
                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={resetFilters}
                        variant="outline"
                        className="flex-1 border-2 border-gray-200 hover:border-gray-300"
                      >
                        <X className="w-4 h-4 ml-2" />
                        إعادة تعيين
                      </Button>
                      <Button
                        onClick={() => setIsFilterOpen(false)}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white"
                      >
                        <Filter className="w-4 h-4 ml-2" />
                        تطبيق الفلاتر
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              {/* زر إعادة التعيين */}
              {activeFiltersCount > 0 && (
                <Button
                  onClick={resetFilters}
                  variant="ghost"
                  size="sm"
                  className="text-gray-600 hover:text-purple-600"
                >
                  <X className="w-4 h-4 ml-1" />
                  إعادة تعيين
                </Button>
              )}
            </div>
          </div>

          {/* البطاقات */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFacilities.map((facility: any) => (
              <Link key={facility.id} href={`/facility/${facility.id}`}>
                <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 hover:border-purple-500 cursor-pointer">
                  {/* الصورة */}
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-purple-100 to-violet-100">
                    {facility.images?.[0] ? (
                      <img
                        src={facility.images[0]}
                        alt={facility.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Store className="w-16 h-16 text-purple-300" />
                      </div>
                    )}
                    
                    {/* شارة ذهبية للمميزين */}
                    <Badge className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-4 py-2 text-sm shadow-lg">
                      <Award className="w-4 h-4 ml-1" />
                      مميز
                    </Badge>
                  </div>

                  {/* المحتوى */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors mb-2">
                        {facility.name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {facility.description || "خدمات احترافية لجميع أنواع المناسبات"}
                      </p>
                    </div>

                    {/* التقييم والموقع */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold text-gray-900">{facility.rating || "5.0"}</span>
                        <span className="text-gray-500">({facility.reviewCount || "0"})</span>
                      </div>
                      
                      {facility.city && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{facility.city}</span>
                        </div>
                      )}
                    </div>

                    {/* زر الإجراء */}
                    <Button 
                      className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg"
                    >
                      <span>عرض التفاصيل</span>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* رسالة عدم وجود نتائج */}
          {filteredFacilities.length === 0 && (
            <div className="text-center py-16">
              <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">لا توجد نتائج</h3>
              <p className="text-gray-600 mb-6">جرب تعديل الفلاتر أو البحث بكلمات مختلفة</p>
              <Button
                onClick={resetFilters}
                className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white"
              >
                <X className="w-4 h-4 ml-2" />
                إعادة تعيين الفلاتر
              </Button>
            </div>
          )}

          {/* زر عرض المزيد */}
          {filteredFacilities.length > 0 && (
            <div className="text-center mt-12">
              <Link href="/marketplace/services">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg px-12"
                >
                  عرض جميع النتائج
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-violet-600 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">هل أنت مقدم خدمة؟</h2>
          <p className="text-xl mb-8 text-purple-100 max-w-2xl mx-auto">
            انضم إلى منصتنا واعرض خدماتك لآلاف العملاء المحتملين
          </p>
          <Link href="/vendors-info">
            <Button 
              size="lg"
              className="bg-white text-purple-600 hover:bg-gray-100 shadow-2xl px-8 py-6 text-lg"
            >
              <span>سجل كمقدم خدمة</span>
              <ArrowLeft className="w-5 h-5 mr-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer احترافي كامل */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* معلومات المنصة */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
                محفل®
              </h3>
              <p className="text-gray-400 text-sm">
                منصة متكاملة لتنظيم المناسبات والحجوزات مع سوق داخلي لجميع الخدمات
              </p>
            </div>

            {/* روابط سريعة */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold">روابط سريعة</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/" className="hover:text-purple-400 transition-colors">الصفحة الرئيسية</Link></li>
                <li><Link href="/marketplace" className="hover:text-purple-400 transition-colors">السوق</Link></li>
                <li><Link href="/about" className="hover:text-purple-400 transition-colors">عن محفل</Link></li>
                <li><Link href="/vendors-info" className="hover:text-purple-400 transition-colors">نَسق® للموردين</Link></li>
              </ul>
            </div>

            {/* السياسات */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold">السياسات والشروط</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/privacy" className="hover:text-purple-400 transition-colors">سياسة الخصوصية</Link></li>
                <li><Link href="/terms" className="hover:text-purple-400 transition-colors">الشروط والأحكام</Link></li>
                <li><Link href="/faq" className="hover:text-purple-400 transition-colors">الأسئلة الشائعة</Link></li>
              </ul>
            </div>

            {/* معلومات الاتصال */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold">تواصل معنا</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>البريد الإلكتروني: info@mahfal.sa</li>
                <li>الهاتف: +966 50 123 4567</li>
                <li>الموقع: الرياض، المملكة العربية السعودية</li>
              </ul>
            </div>
          </div>

          {/* خط فاصل */}
          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
              <p>© 2026 محفل®. جميع الحقوق محفوظة.</p>
              <p className="flex items-center gap-2">
                <span>مدعوم بنظام</span>
                <span className="font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  نَسق®
                </span>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
