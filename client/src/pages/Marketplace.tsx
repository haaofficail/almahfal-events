import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Search, MapPin, Star, Filter, Building2, CheckCircle, 
  ArrowRight, Grid3X3, List, X, Sparkles, Users,
  Camera, Music, Utensils, Palette, Car, Gift, Cake, Flower2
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

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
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
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/30">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </button>
            </Link>
            
            <h1 className="text-lg font-bold text-[#8B1538]">سوق مقدمي الخدمات</h1>
            
            <div className="w-16" />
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
              منشآت موثوقة تقدم خدمات احترافية لمناسباتك
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="ابحث عن منشأة..."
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
              onClick={() => setSelectedCategory(undefined)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                !selectedCategory
                  ? "bg-[#8B1538] text-white"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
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
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category.id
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
      
      <main className="container py-6">
        {/* Filters Row */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-[140px]">
                <MapPin className="w-4 h-4 ml-2" />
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
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                <X className="w-4 h-4 ml-1" />
                مسح الفلاتر
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {facilitiesData && (
              <span className="text-sm text-muted-foreground">
                {facilitiesData.total} منشأة
              </span>
            )}
            
            <div className="hidden md:flex items-center gap-1 border rounded-lg p-1">
              <Button 
                variant={viewMode === "grid" ? "secondary" : "ghost"} 
                size="icon"
                className="h-8 w-8"
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button 
                variant={viewMode === "list" ? "secondary" : "ghost"} 
                size="icon"
                className="h-8 w-8"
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
              <h2 className="text-xl font-bold">مقدمو خدمات مميزون</h2>
            </div>
            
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
            <h2 className="text-xl font-bold">
              {hasActiveFilters ? 'نتائج البحث' : 'جميع مقدمي الخدمات'}
            </h2>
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
            <Card>
              <CardContent className="p-12 text-center">
                <Building2 className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">لا توجد منشآت</h3>
                <p className="text-muted-foreground mb-4">
                  {hasActiveFilters 
                    ? "لم نجد منشآت تطابق معايير البحث" 
                    : "لا توجد منشآت مسجلة حالياً"}
                </p>
                {hasActiveFilters && (
                  <Button variant="outline" onClick={clearFilters}>
                    مسح الفلاتر
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </section>
        
        {/* CTA Section */}
        <section className="mt-12 py-12 bg-gradient-to-b from-transparent to-[#8B1538]/5 rounded-2xl">
          <div className="max-w-2xl mx-auto text-center px-4">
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
        <Card className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group">
          <CardContent className="p-0">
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
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              
              {/* Content */}
              <div className="flex-1 py-4 pl-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold group-hover:text-[#8B1538] transition-colors">
                        {facility.name}
                      </h3>
                      {facility.isVerified && (
                        <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500" />
                      )}
                    </div>
                    {facility.city && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {facility.city}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-medium">{Number(facility.rating || 0).toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({facility.totalReviews})</span>
                  </div>
                </div>
                
                {facility.shortDescription && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {facility.shortDescription}
                  </p>
                )}
                
                {facility.servicesCount !== undefined && (
                  <Badge variant="secondary" className="mt-2">
                    {facility.servicesCount} خدمة
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }
  
  return (
    <Link href={`/facility/${facility.id}`}>
      <Card className={`overflow-hidden hover:shadow-lg transition-all cursor-pointer group h-full ${featured ? 'ring-2 ring-amber-400/50' : ''}`}>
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
              <Badge className="bg-amber-500 hover:bg-amber-500">
                <Sparkles className="w-3 h-3 ml-1" />
                مميز
              </Badge>
            </div>
          )}
          
          {/* Verified Badge */}
          {facility.isVerified && !featured && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-blue-500 hover:bg-blue-500">
                <CheckCircle className="w-3 h-3 ml-1" />
                موثق
              </Badge>
            </div>
          )}
        </div>
        
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <h3 className="font-bold group-hover:text-[#8B1538] transition-colors line-clamp-1">
                {facility.name}
              </h3>
              {facility.isVerified && (
                <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500 flex-shrink-0" />
              )}
            </div>
          </div>
          
          {facility.shortDescription && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {facility.shortDescription}
            </p>
          )}
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-medium">{Number(facility.rating || 0).toFixed(1)}</span>
              <span className="text-muted-foreground">({facility.totalReviews || 0})</span>
            </div>
            
            {facility.city && (
              <span className="text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {facility.city}
              </span>
            )}
          </div>
          
          {facility.servicesCount !== undefined && facility.servicesCount > 0 && (
            <div className="mt-3 pt-3 border-t">
              <Badge variant="secondary" className="text-xs">
                {facility.servicesCount} خدمة متاحة
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function FacilityCardSkeleton({ viewMode = "grid" }: { viewMode?: "grid" | "list" }) {
  if (viewMode === "list") {
    return (
      <Card>
        <CardContent className="p-0">
          <div className="flex gap-4">
            <Skeleton className="w-32 h-32 flex-shrink-0" />
            <div className="flex-1 py-4 pl-4 space-y-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[16/10]" />
      <CardContent className="p-4 space-y-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-24" />
      </CardContent>
    </Card>
  );
}
