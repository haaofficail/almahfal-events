/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة السوق - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال (80% من المستخدمين)
 * مقاسات مريحة تعطي شعور بالسيطرة والإلمام
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Search, MapPin, Star, Building2, CheckCircle, 
  Grid3X3, List, X, Sparkles, Users, Bell,
  Camera, Music, Utensils, Palette, Car, Gift, Cake, Flower2, 
  Home, Store, Calendar, User, Plus, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      {/* Header مضغوط للجوال */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="h-11 px-3 flex items-center justify-between">
          <Link href="/">
            <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100">
              <ArrowRight className="w-4 h-4 text-[#333]" />
            </button>
          </Link>
          <h1 className="text-xs font-semibold text-[#1A1A1A]">السوق</h1>
          <Link href="/notifications">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <Bell className="w-4 h-4 text-[#666]" />
              </div>
              {notificationsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-[#3B82F6] rounded-full text-white text-[10px] flex items-center justify-center font-bold">
                  {notificationsCount > 99 ? '99+' : notificationsCount}
                </span>
              )}
            </div>
          </Link>
        </div>
      </header>

      {/* Search Bar مضغوط */}
      <section className="bg-white px-3 py-3 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]" />
          <Input
            type="text"
            placeholder="ابحث عن منشأة أو خدمة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-9 pl-3 py-2 h-9 text-xs rounded-lg border-0 bg-[#F5F5F5] focus:ring-1 focus:ring-[#3B82F6]/20"
          />
        </div>
      </section>
      
      {/* Categories - شريط مضغوط */}
      <section className="bg-white border-b border-gray-100">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex gap-1.5 p-2" style={{ minWidth: 'max-content' }}>
            <button
              onClick={() => setSelectedCategory(undefined)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-medium whitespace-nowrap transition-all ${
                !selectedCategory
                  ? "bg-[#3B82F6] text-white"
                  : "bg-[#F5F5F5] text-[#666]"
              }`}
            >
              <Grid3X3 className="w-3 h-3" />
              الكل
            </button>
            {categoriesData?.map((category: any) => {
              const Icon = categoryIcons[category.nameAr] || Users;
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-medium whitespace-nowrap transition-all ${
                    isSelected
                      ? "bg-[#3B82F6] text-white"
                      : "bg-[#F5F5F5] text-[#666]"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {category.nameAr}
                </button>
              );
            })}
          </div>
        </div>
      </section>
      
      <main className="px-3 py-3 pb-20">
        {/* Filters Row مضغوط */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-[100px] h-8 bg-white border-0 shadow-sm rounded-lg text-[10px]">
                <MapPin className="w-3 h-3 ml-1 text-[#3B82F6]" />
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
                className="text-[#3B82F6] h-8 text-[10px] px-2"
              >
                <X className="w-3 h-3 ml-0.5" />
                مسح
              </Button>
            )}
          </div>
          
          <span className="text-[10px] text-[#666]">
            {facilitiesData?.total || 0} منشأة
          </span>
        </div>
        
        {/* Featured Facilities */}
        {!hasActiveFilters && featuredFacilities && featuredFacilities.length > 0 && (
          <section className="mb-4">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <h2 className="text-xs font-bold text-[#1A1A1A]">مميزون</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {featuredFacilities.slice(0, 2).map((facility) => (
                <FacilityCard key={facility.id} facility={facility} featured />
              ))}
            </div>
          </section>
        )}
        
        {/* All Facilities */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-bold text-[#1A1A1A]">
              {hasActiveFilters ? 'نتائج البحث' : 'جميع المنشآت'}
            </h2>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-2 gap-2">
              {[...Array(6)].map((_, i) => (
                <FacilityCardSkeleton key={i} />
              ))}
            </div>
          ) : facilitiesData && facilitiesData.facilities.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {facilitiesData.facilities.map((facility) => (
                <FacilityCard key={facility.id} facility={facility} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <Building2 className="w-10 h-10 text-[#DDD] mx-auto mb-2" />
              <h3 className="text-xs font-medium text-[#1A1A1A] mb-1">لا توجد منشآت</h3>
              <p className="text-[10px] text-[#666]">
                {hasActiveFilters ? "جرب تغيير الفلاتر" : "لا توجد منشآت حالياً"}
              </p>
            </div>
          )}
        </section>
        
        {/* CTA Section مضغوط */}
        <section className="mt-6 py-6 bg-white rounded-xl shadow-sm text-center">
          <div className="w-10 h-10 rounded-full bg-[#3B82F6]/10 flex items-center justify-center mx-auto mb-2">
            <Building2 className="w-5 h-5 text-[#3B82F6]" />
          </div>
          <h3 className="text-sm font-bold text-[#1A1A1A] mb-1">هل أنت مقدم خدمة؟</h3>
          <p className="text-[10px] text-[#666] mb-3 px-4">
            انضم إلى محفل واعرض خدماتك لآلاف العملاء
          </p>
          <Link href="/provider/register">
            <Button className="bg-[#3B82F6] hover:bg-[#6d1029] text-white h-9 text-xs px-6 rounded-lg">
              سجل كمقدم خدمة
            </Button>
          </Link>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200">
        <div className="h-14 flex items-center justify-around px-2">
          <Link href="/">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-medium">الرئيسية</span>
            </button>
          </Link>
          <Link href="/marketplace">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#3B82F6]">
              <Store className="w-5 h-5" />
              <span className="text-[10px] font-medium">السوق</span>
            </button>
          </Link>
          <Link href="/plan">
            <button className="w-12 h-12 -mt-4 rounded-full bg-[#3B82F6] flex items-center justify-center shadow-lg active:scale-95 transition-transform">
              <Plus className="w-6 h-6 text-white" />
            </button>
          </Link>
          <Link href="/my-events">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <Calendar className="w-5 h-5" />
              <span className="text-[10px] font-medium">مناسباتي</span>
            </button>
          </Link>
          <Link href={user ? "/dashboard" : "/login"}>
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <User className="w-5 h-5" />
              <span className="text-[10px] font-medium">حسابي</span>
            </button>
          </Link>
        </div>
      </nav>
    </div>
  );
}

// بطاقة المنشأة - مضغوطة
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
      <div className={`bg-white rounded-xl shadow-sm overflow-hidden active:scale-[0.98] transition-all cursor-pointer ${featured ? 'ring-1 ring-amber-400/50' : ''}`}>
        {/* Cover Image - مضغوط */}
        <div className="h-20 relative overflow-hidden">
          {facility.coverImage ? (
            <img 
              src={facility.coverImage} 
              alt={facility.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#3B82F6]/10 to-[#3B82F6]/5 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-[#3B82F6]/30" />
            </div>
          )}
          
          {/* Logo */}
          {facility.logo && (
            <div className="absolute bottom-1.5 right-1.5">
              <img 
                src={facility.logo} 
                alt={facility.name}
                className="w-8 h-8 rounded-lg object-cover border border-white shadow"
              />
            </div>
          )}
          
          {/* Badges */}
          {featured && (
            <div className="absolute top-1.5 right-1.5">
              <Badge className="bg-amber-500 hover:bg-amber-500 text-[9px] px-1.5 py-0 h-4">
                مميز
              </Badge>
            </div>
          )}
          
          {facility.isVerified && !featured && (
            <div className="absolute top-1.5 right-1.5">
              <Badge className="bg-blue-500 hover:bg-blue-500 text-[9px] px-1.5 py-0 h-4">
                <CheckCircle className="w-2.5 h-2.5 ml-0.5" />
                موثق
              </Badge>
            </div>
          )}
        </div>
        
        <div className="p-2.5">
          <div className="flex items-center gap-1 mb-0.5">
            <h3 className="font-bold text-[#1A1A1A] text-xs line-clamp-1">{facility.name}</h3>
            {facility.isVerified && (
              <CheckCircle className="w-3 h-3 text-blue-500 fill-blue-500 flex-shrink-0" />
            )}
          </div>
          
          {facility.shortDescription && (
            <p className="text-[10px] text-[#666] line-clamp-1 mb-2">
              {facility.shortDescription}
            </p>
          )}
          
          <div className="flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-medium text-[#1A1A1A]">{Number(facility.rating || 0).toFixed(1)}</span>
              <span className="text-[#999]">({facility.totalReviews || 0})</span>
            </div>
            
            {facility.city && (
              <span className="text-[#666] flex items-center gap-0.5">
                <MapPin className="w-2.5 h-2.5" />
                {facility.city}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function FacilityCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <Skeleton className="h-20 w-full" />
      <div className="p-2.5 space-y-1.5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-2.5 w-full" />
        <Skeleton className="h-2.5 w-16" />
      </div>
    </div>
  );
}
