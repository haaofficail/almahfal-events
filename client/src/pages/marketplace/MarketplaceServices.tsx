import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Filter, MapPin, Star, ArrowLeft, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";

export default function MarketplaceServices() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories } = trpc.categories.getAll.useQuery();
  const { data: cities } = trpc.facilities.getCities.useQuery();
  
  // استخدام marketplace.getServices بدلاً من facilities.getAll
  const { data: servicesData, isLoading } = trpc.marketplace.getServices.useQuery({
    search: searchQuery || undefined,
    city: selectedCity || undefined,
    category: selectedCategory,
    sortBy: sortBy === "featured" ? "newest" : sortBy as any,
    page: 1,
    limit: 12,
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCity("");
    setSelectedCategory(undefined);
  };

  const hasActiveFilters = searchQuery || selectedCity || selectedCategory;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link href="/souq">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-foreground">تصفح الخدمات</h1>
                <p className="text-sm text-muted-foreground">
                  {servicesData?.total || 0} خدمة متاحة
                </p>
              </div>
            </div>
            
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              فلترة
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="ابحث عن خدمة أو منشأة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-12 pl-4 py-3 text-base"
            />
          </div>
        </div>
      </header>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card border-b border-border">
          <div className="container mx-auto px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">الفئة</label>
                <Select value={selectedCategory?.toString()} onValueChange={(v) => setSelectedCategory(v === "all" ? undefined : Number(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="جميع الفئات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الفئات</SelectItem>
                    {categories?.map((cat: any) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>{cat.nameAr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">المدينة</label>
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger>
                    <SelectValue placeholder="جميع المدن" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع المدن</SelectItem>
                    {cities?.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">الترتيب</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">الأكثر تميزاً</SelectItem>
                    <SelectItem value="rating">الأعلى تقييماً</SelectItem>
                    <SelectItem value="reviews">الأكثر تقييمات</SelectItem>
                    <SelectItem value="newest">الأحدث</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                {hasActiveFilters && (
                  <Button variant="outline" onClick={clearFilters} className="w-full gap-2">
                    <X className="w-4 h-4" />
                    مسح الفلاتر
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Services Grid */}
      <main className="container mx-auto px-6 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <ServiceCardSkeleton key={i} />
            ))}
          </div>
        ) : servicesData && servicesData.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesData.items.map((service: any) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </main>
    </div>
  );
}

function ServiceCard({ service }: { service: any }) {
  return (
    <Link href={`/souq/services/${service.id}`}>
      <div className="group bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-border">
        <div className="relative h-56 overflow-hidden">
          <img
            src={service.images?.[0] || "/placeholder.png"}
            alt={service.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </div>
        
        <div className="p-5">
          <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-[var(--souq-primary)] transition-colors">
            {service.title}
          </h3>
          <p className="text-muted-foreground text-sm mb-3">{service.supplierName}</p>
          <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{service.description}</p>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{service.city}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-foreground">{service.rating || "0.0"}</span>
              <span className="text-sm text-muted-foreground">({service.totalReviews || 0})</span>
            </div>
          </div>

          <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)] text-white">
            عرض التفاصيل
          </Button>
        </div>
      </div>
    </Link>
  );
}

function ServiceCardSkeleton() {
  return (
    <div className="bg-card rounded-xl overflow-hidden shadow-sm border border-border animate-pulse">
      <div className="h-56 bg-muted"></div>
      <div className="p-5">
        <div className="h-6 bg-muted rounded mb-2"></div>
        <div className="h-4 bg-muted rounded mb-4 w-3/4"></div>
        <div className="flex items-center justify-between mb-4">
          <div className="h-4 bg-muted rounded w-20"></div>
          <div className="h-4 bg-muted rounded w-16"></div>
        </div>
        <div className="h-10 bg-muted rounded"></div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
        <Search className="w-12 h-12 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-bold text-foreground mb-2">لا توجد نتائج</h3>
      <p className="text-muted-foreground mb-6">جرب تغيير الفلاتر أو البحث بكلمات مختلفة</p>
      <Link href="/souq">
        <Button variant="outline">
          العودة للرئيسية
        </Button>
      </Link>
    </div>
  );
}
