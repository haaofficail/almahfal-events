import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Search, MapPin, Star, Building2, CheckCircle, 
  ArrowRight, X, Sparkles, Users, ChevronLeft,
  Camera, Music, Utensils, Palette, Car, Gift, Cake, Flower2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  
  // جلب الفئات
  const { data: categoriesData } = trpc.categories.getAll.useQuery();
  
  // جلب المدن
  const { data: cities } = trpc.facilities.getCities.useQuery();
  
  // جلب المنشآت
  const { data: facilitiesData, isLoading } = trpc.facilities.getAll.useQuery({
    search: searchQuery || undefined,
    city: selectedCity || undefined,
    categoryId: selectedCategory,
    limit: 20,
    offset: 0,
  });
  
  // جلب المنشآت المميزة
  const { data: featuredFacilities } = trpc.facilities.getFeatured.useQuery({ limit: 4 });
  
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCity("");
    setSelectedCategory(undefined);
  };
  
  const hasActiveFilters = searchQuery || selectedCity || selectedCategory;
  
  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-neutral-100">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <button className="flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </button>
            </Link>
            
            <h1 className="text-lg font-medium text-neutral-900">السوق</h1>
            
            <div className="w-16" />
          </div>
        </div>
      </header>
      
      {/* Hero Section */}
      <section className="py-12 md:py-16">
        <div className="container">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-medium tracking-[0.15em] uppercase text-neutral-500 mb-3">
              اكتشف
            </p>
            <h2 className="text-3xl md:text-4xl font-light text-neutral-900 mb-4">
              مقدمو الخدمات
            </h2>
            <p className="text-neutral-500">
              منشآت موثوقة تقدم خدمات احترافية لمناسباتك
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input
                type="text"
                placeholder="ابحث عن منشأة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-12 pl-4 h-14 text-base rounded-xl bg-white border-neutral-200 focus:border-neutral-400 focus:ring-0 shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Categories */}
      <section className="pb-8">
        <div className="container">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory(undefined)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                !selectedCategory
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
              }`}
            >
              الكل
            </button>
            {categoriesData?.map((category: any) => {
              const Icon = categoryIcons[category.nameAr] || Users;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category.id
                      ? "bg-neutral-900 text-white"
                      : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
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
      
      <main className="container pb-24">
        {/* Filters Row */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-[150px] h-11 bg-white border-neutral-200 rounded-lg">
                <MapPin className="w-4 h-4 ml-2 text-neutral-400" />
                <SelectValue placeholder="المدينة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المدن</SelectItem>
                {cities?.map((city) => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {hasActiveFilters && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters} 
                className="text-neutral-500 hover:text-neutral-900"
              >
                <X className="w-4 h-4 ml-1" />
                مسح
              </Button>
            )}
          </div>
          
          {facilitiesData && (
            <span className="text-sm text-neutral-500">
              {facilitiesData.total} منشأة
            </span>
          )}
        </div>
        
        {/* Featured Facilities */}
        {!hasActiveFilters && featuredFacilities && featuredFacilities.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                </div>
                <h2 className="text-xl font-medium text-neutral-900">مميزون</h2>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredFacilities.map((facility) => (
                <FacilityCard key={facility.id} facility={facility} featured />
              ))}
            </div>
          </section>
        )}
        
        {/* All Facilities */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-neutral-900">
              {hasActiveFilters ? 'نتائج البحث' : 'جميع المنشآت'}
            </h2>
          </div>
          
          {isLoading ? (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-neutral-100">
                  <div className="aspect-[4/3] bg-neutral-100 animate-pulse" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-neutral-100 rounded animate-pulse w-3/4" />
                    <div className="h-4 bg-neutral-100 rounded animate-pulse w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : facilitiesData && facilitiesData.facilities.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {facilitiesData.facilities.map((facility) => (
                <FacilityCard key={facility.id} facility={facility} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-6">
                <Building2 className="w-8 h-8 text-neutral-400" />
              </div>
              <h3 className="text-lg font-medium text-neutral-900 mb-2">لا توجد منشآت</h3>
              <p className="text-neutral-500 mb-6">
                {hasActiveFilters 
                  ? "لم نجد منشآت تطابق معايير البحث" 
                  : "لا توجد منشآت مسجلة حالياً"}
              </p>
              {hasActiveFilters && (
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="border-neutral-300"
                >
                  مسح الفلاتر
                </Button>
              )}
            </div>
          )}
        </section>
        
        {/* CTA Section */}
        <section className="mt-16">
          <div className="bg-neutral-900 text-white rounded-3xl p-10 md:p-14 text-center">
            <h3 className="text-2xl font-light mb-3">
              هل أنت مقدم خدمة؟
            </h3>
            <p className="text-neutral-400 mb-8 max-w-md mx-auto">
              انضم إلينا واعرض خدماتك لآلاف العملاء المحتملين
            </p>
            <Link href="/provider/register">
              <Button className="h-12 px-8 bg-white text-neutral-900 hover:bg-neutral-100 rounded-lg font-medium">
                سجل كمقدم خدمة
                <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

interface FacilityCardProps {
  facility: {
    id: number;
    name: string;
    slug?: string | null;
    shortDescription?: string | null;
    description?: string | null;
    logo?: string | null;
    coverImage?: string | null;
    city?: string | null;
    rating?: string | null;
    totalReviews?: number | null;
    isVerified?: boolean | null;
    servicesCount?: number;
  };
  featured?: boolean;
}

function FacilityCard({ facility, featured }: FacilityCardProps) {
  return (
    <Link href={`/facility/${facility.id}`}>
      <article className={`group bg-white rounded-2xl overflow-hidden border transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-neutral-900/5 ${
        featured ? 'border-amber-200 hover:border-amber-300' : 'border-neutral-100 hover:border-neutral-200'
      }`}>
        {/* Cover Image */}
        <div className="aspect-[4/3] relative overflow-hidden bg-neutral-100">
          {facility.coverImage ? (
            <img 
              src={facility.coverImage} 
              alt={facility.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 className="w-10 h-10 text-neutral-300" />
            </div>
          )}
          
          {/* Featured Badge */}
          {featured && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800">
                <Sparkles className="w-3 h-3 ml-1" />
                مميز
              </span>
            </div>
          )}
          
          {/* Verified Badge */}
          {facility.isVerified && (
            <div className="absolute top-3 left-3">
              <div className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-blue-500" />
              </div>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-5">
          <h3 className="font-medium text-neutral-900 mb-1 group-hover:text-neutral-700 transition-colors">
            {facility.name}
          </h3>
          
          {facility.shortDescription && (
            <p className="text-sm text-neutral-500 line-clamp-1 mb-4">
              {facility.shortDescription}
            </p>
          )}
          
          {/* Rating & Location */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="font-medium text-neutral-900">
                {Number(facility.rating || 0).toFixed(1)}
              </span>
              <span className="text-neutral-400">
                ({facility.totalReviews || 0})
              </span>
            </div>
            
            {facility.city && (
              <span className="flex items-center gap-1 text-neutral-500">
                <MapPin className="w-3.5 h-3.5" />
                {facility.city}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
