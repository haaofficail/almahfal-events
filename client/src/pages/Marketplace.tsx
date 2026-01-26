import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Search, MapPin, Star, Building2, CheckCircle, 
  Grid3X3, List, X, Sparkles, Users, Bell,
  Camera, Music, Utensils, Palette, Car, Gift, Cake, Flower2, Home
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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

// Navigation items
const navItems = [
  { id: 'home', label: 'الرئيسية', icon: Home, href: '/' },
  { id: 'marketplace', label: 'السوق', icon: Building2, href: '/marketplace' },
  { id: 'new', label: 'جديد', icon: null, href: '/plan' },
  { id: 'events', label: 'مناسباتي', icon: Sparkles, href: '/my-events' },
  { id: 'account', label: 'حسابي', icon: Users, href: '/dashboard' },
];

export default function Marketplace() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
  // جلب عدد الإشعارات
  const { data: notificationsData } = trpc.notifications.getUnreadCount.useQuery(
    undefined,
    { enabled: !!user }
  );
  const notificationsCount = notificationsData?.count ?? 0;
  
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
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/">
              <img src="/logo.png" alt="محفل®" className="h-12 w-auto" />
            </Link>
            
            {/* Page Title */}
            <h1 className="text-lg font-bold text-[#1A1A1A]">السوق</h1>
            
            {/* Notifications */}
            {user && (
              <Link href="/notifications">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                    <Bell className="w-5 h-5 text-[#666]" />
                  </div>
                  {notificationsCount && notificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B1538] text-white text-xs rounded-full flex items-center justify-center font-medium">
                      {notificationsCount > 9 ? '9+' : notificationsCount}
                    </span>
                  )}
                </div>
              </Link>
            )}
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="px-5 pb-4">
          <div className="flex items-center justify-center gap-2">
            {navItems.map((item) => {
              const isActive = item.href === '/marketplace';
              const isNew = item.id === 'new';
              
              if (isNew) {
                return (
                  <Link key={item.id} href={item.href}>
                    <div className="w-12 h-12 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg mx-2">
                      <span className="text-white text-2xl font-light">+</span>
                    </div>
                  </Link>
                );
              }
              
              const Icon = item.icon;
              return (
                <Link key={item.id} href={item.href}>
                  <div className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-[#8B1538]/10' 
                      : 'hover:bg-gray-100'
                  }`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isActive 
                        ? 'bg-[#8B1538] text-white' 
                        : 'bg-[#F5F5F5] text-[#666]'
                    }`}>
                      {Icon && <Icon className="w-5 h-5" />}
                    </div>
                    <span className={`text-xs font-medium ${
                      isActive ? 'text-[#8B1538]' : 'text-[#666]'
                    }`}>
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
      
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#8B1538]/5 to-transparent py-8">
        <div className="px-5">
          <div className="text-center mb-6">
            <p className="text-sm text-[#8B1538] mb-2">اكتشف أفضل مقدمي الخدمات</p>
            <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">
              سوق مقدمي الخدمات
            </h2>
            <p className="text-[#666] text-sm">
              منشآت موثوقة تقدم خدمات احترافية لمناسباتك
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999]" />
              <Input
                type="text"
                placeholder="ابحث عن منشأة أو خدمة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-12 pl-4 py-6 text-base rounded-2xl border-0 bg-white shadow-sm focus:ring-2 focus:ring-[#8B1538]/20"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Categories - Grid Layout */}
      <section className="py-6 border-b border-gray-100 bg-white">
        <div className="px-5">
          <p className="text-sm text-[#666] mb-4 text-center">اختر نوع الخدمة</p>
          <div className="grid grid-cols-4 gap-3">
            <button
              onClick={() => setSelectedCategory(undefined)}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                !selectedCategory
                  ? "bg-[#8B1538] text-white shadow-md"
                  : "bg-[#F5F5F5] text-[#666] hover:bg-[#8B1538]/10"
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                !selectedCategory ? "bg-white/20" : "bg-white"
              }`}>
                <Grid3X3 className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium">الكل</span>
            </button>
            {categoriesData?.slice(0, 7).map((category: any) => {
              const Icon = categoryIcons[category.nameAr] || Users;
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                    isSelected
                      ? "bg-[#8B1538] text-white shadow-md"
                      : "bg-[#F5F5F5] text-[#666] hover:bg-[#8B1538]/10"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isSelected ? "bg-white/20" : "bg-white"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-center leading-tight">{category.nameAr}</span>
                </button>
              );
            })}
          </div>
          {/* More Categories Row */}
          {categoriesData && categoriesData.length > 7 && (
            <div className="mt-3 overflow-x-auto">
              <div className="flex gap-2 pb-2">
                {categoriesData.slice(7).map((category: any) => {
                  const Icon = categoryIcons[category.nameAr] || Users;
                  const isSelected = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                        isSelected
                          ? "bg-[#8B1538] text-white shadow-md"
                          : "bg-[#F5F5F5] text-[#666] hover:bg-[#8B1538]/10"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {category.nameAr}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
      
      <main className="px-5 py-6">
        {/* Filters Row */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-[140px] bg-white border-0 shadow-sm rounded-xl">
                <MapPin className="w-4 h-4 ml-2 text-[#8B1538]" />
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
                className="text-[#8B1538] hover:bg-[#8B1538]/10"
              >
                <X className="w-4 h-4 ml-1" />
                مسح
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {facilitiesData && (
              <span className="text-sm text-[#666]">
                {facilitiesData.total} منشأة
              </span>
            )}
            
            <div className="hidden md:flex items-center gap-1 bg-white rounded-xl p-1 shadow-sm">
              <Button 
                variant={viewMode === "grid" ? "secondary" : "ghost"} 
                size="icon"
                className={`h-8 w-8 rounded-lg ${viewMode === "grid" ? "bg-[#8B1538] text-white" : ""}`}
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button 
                variant={viewMode === "list" ? "secondary" : "ghost"} 
                size="icon"
                className={`h-8 w-8 rounded-lg ${viewMode === "list" ? "bg-[#8B1538] text-white" : ""}`}
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Featured Facilities */}
        {!hasActiveFilters && featuredFacilities && featuredFacilities.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-[#1A1A1A]">مقدمو خدمات مميزون</h2>
            </div>
            <p className="text-sm text-[#666] mb-4">منشآت موثوقة ومعتمدة تقدم خدمات عالية الجودة</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredFacilities.map((facility) => (
                <FacilityCard key={facility.id} facility={facility} featured />
              ))}
            </div>
          </section>
        )}
        
        {/* All Facilities */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1A1A1A]">
                {hasActiveFilters ? 'نتائج البحث' : 'جميع مقدمي الخدمات'}
              </h2>
              <p className="text-sm text-[#666]">
                {hasActiveFilters 
                  ? 'المنشآت التي تطابق معايير البحث' 
                  : 'تصفح جميع المنشآت المسجلة في المنصة'}
              </p>
            </div>
          </div>
          
          {isLoading ? (
            <div className={`grid gap-4 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
              {[...Array(6)].map((_, i) => (
                <FacilityCardSkeleton key={i} viewMode={viewMode} />
              ))}
            </div>
          ) : facilitiesData && facilitiesData.facilities.length > 0 ? (
            <div className={`grid gap-4 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
              {facilitiesData.facilities.map((facility) => (
                <FacilityCard key={facility.id} facility={facility} viewMode={viewMode} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <Building2 className="w-16 h-16 text-[#DDD] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[#1A1A1A] mb-2">لا توجد منشآت</h3>
              <p className="text-[#666] mb-4">
                {hasActiveFilters 
                  ? "لم نجد منشآت تطابق معايير البحث. جرب تغيير الفلاتر." 
                  : "لا توجد منشآت مسجلة حالياً في المنصة."}
              </p>
              {hasActiveFilters && (
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="border-[#8B1538] text-[#8B1538] hover:bg-[#8B1538]/10"
                >
                  مسح الفلاتر
                </Button>
              )}
            </div>
          )}
        </section>
        
        {/* CTA Section */}
        <section className="mt-12 py-10 bg-white rounded-2xl shadow-sm">
          <div className="max-w-2xl mx-auto text-center px-4">
            <div className="w-16 h-16 rounded-full bg-[#8B1538]/10 flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-[#8B1538]" />
            </div>
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-3">
              هل أنت مقدم خدمة؟
            </h3>
            <p className="text-[#666] mb-6">
              انضم إلى منصة محفل واعرض خدماتك لآلاف العملاء المحتملين. سجل الآن واحصل على فرصة للوصول إلى جمهور أوسع.
            </p>
            <Link href="/provider/register">
              <Button className="bg-[#8B1538] hover:bg-[#6d1029] text-white px-8 py-6 rounded-xl shadow-lg">
                سجل كمقدم خدمة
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
  viewMode?: "grid" | "list";
  featured?: boolean;
}

function FacilityCard({ facility, viewMode = "grid", featured }: FacilityCardProps) {
  if (viewMode === "list") {
    return (
      <Link href={`/facility/${facility.id}`}>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-all cursor-pointer group">
          <div className="flex gap-4">
            {/* Image */}
            <div className="w-32 h-32 flex-shrink-0 relative overflow-hidden">
              {facility.coverImage || facility.logo ? (
                <img 
                  src={facility.coverImage || facility.logo || ""} 
                  alt={facility.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#8B1538]/10 to-[#8B1538]/5 flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-[#8B1538]/30" />
                </div>
              )}
            </div>
            
            {/* Content */}
            <div className="flex-1 py-4 pl-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-[#1A1A1A] group-hover:text-[#8B1538] transition-colors">
                      {facility.name}
                    </h3>
                    {facility.isVerified && (
                      <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500" />
                    )}
                  </div>
                  {facility.city && (
                    <p className="text-sm text-[#666] flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {facility.city}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-[#1A1A1A]">{Number(facility.rating || 0).toFixed(1)}</span>
                  <span className="text-xs text-[#666]">({facility.totalReviews})</span>
                </div>
              </div>
              
              {facility.shortDescription && (
                <p className="text-sm text-[#666] mt-2 line-clamp-2">
                  {facility.shortDescription}
                </p>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }
  
  return (
    <Link href={`/facility/${facility.id}`}>
      <div className={`bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-all cursor-pointer group h-full ${featured ? 'ring-2 ring-amber-400/50' : ''}`}>
        {/* Cover Image */}
        <div className="aspect-[16/10] relative overflow-hidden">
          {facility.coverImage ? (
            <img 
              src={facility.coverImage} 
              alt={facility.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#8B1538]/10 to-[#8B1538]/5 flex items-center justify-center">
              <Building2 className="w-12 h-12 text-[#8B1538]/30" />
            </div>
          )}
          
          {/* Logo Overlay */}
          {facility.logo && (
            <div className="absolute bottom-3 right-3">
              <img 
                src={facility.logo} 
                alt={facility.name}
                className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-lg"
              />
            </div>
          )}
          
          {/* Featured Badge */}
          {featured && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-amber-500 hover:bg-amber-500 shadow-md">
                <Sparkles className="w-3 h-3 ml-1" />
                مميز
              </Badge>
            </div>
          )}
          
          {/* Verified Badge */}
          {facility.isVerified && !featured && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-blue-500 hover:bg-blue-500 shadow-md">
                <CheckCircle className="w-3 h-3 ml-1" />
                موثق
              </Badge>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[#1A1A1A] group-hover:text-[#8B1538] transition-colors line-clamp-1">
                {facility.name}
              </h3>
              {facility.isVerified && (
                <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500 flex-shrink-0" />
              )}
            </div>
          </div>
          
          {facility.shortDescription && (
            <p className="text-sm text-[#666] line-clamp-2 mb-3">
              {facility.shortDescription}
            </p>
          )}
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-medium text-[#1A1A1A]">{Number(facility.rating || 0).toFixed(1)}</span>
              <span className="text-[#666]">({facility.totalReviews || 0})</span>
            </div>
            
            {facility.city && (
              <span className="text-[#666] flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {facility.city}
              </span>
            )}
          </div>
          
          {facility.servicesCount !== undefined && facility.servicesCount > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <Badge variant="secondary" className="text-xs bg-[#8B1538]/10 text-[#8B1538] hover:bg-[#8B1538]/20">
                {facility.servicesCount} خدمة متاحة
              </Badge>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

function FacilityCardSkeleton({ viewMode = "grid" }: { viewMode?: "grid" | "list" }) {
  if (viewMode === "list") {
    return (
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex gap-4">
          <Skeleton className="w-32 h-32 flex-shrink-0" />
          <div className="flex-1 py-4 pl-4 space-y-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <Skeleton className="aspect-[16/10]" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  );
}
