import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Search, Star, MapPin, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Services() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [city, setCity] = useState<string | undefined>();
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [minRating, setMinRating] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState<'newest' | 'rating' | 'price_asc' | 'price_desc'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories = [] } = trpc.categories.getAll.useQuery();
  const { data: services = [], isLoading } = trpc.services.list.useQuery({
    search: searchQuery || undefined,
    categoryId,
    city,
    minPrice,
    maxPrice,
    minRating,
    sortBy,
  });

  const cities = ['الرياض', 'جدة', 'مكة', 'المدينة', 'الدمام', 'الخبر', 'الطائف', 'تبوك', 'أبها'];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header style={{ backgroundColor: '#7F011A' }} className="text-white shadow-lg">
        <div className="container py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              خدماتنا
            </h1>
            <p className="text-lg opacity-90">
              اكتشف مجموعة متنوعة من الخدمات الفاخرة لجميع مناسباتكم
            </p>
          </div>
        </div>
      </header>

      {/* Category Filter Buttons */}
      <div className="bg-white border-b">
        <div className="container py-6">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              variant={categoryId === undefined ? "default" : "outline"}
              onClick={() => setCategoryId(undefined)}
              style={categoryId === undefined ? { backgroundColor: '#7F011A' } : {}}
              className={categoryId === undefined ? "text-white hover:opacity-90" : "hover:border-[#7F011A] hover:text-[#7F011A]"}
            >
              الكل
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={categoryId === category.id ? "default" : "outline"}
                onClick={() => setCategoryId(category.id)}
                style={categoryId === category.id ? { backgroundColor: '#7F011A' } : {}}
                className={categoryId === category.id ? "text-white hover:opacity-90" : "hover:border-[#7F011A] hover:text-[#7F011A]"}
              >
                {category.nameAr}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className={`lg:w-80 space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold" style={{ color: '#7F011A' }}>الفلاتر</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setCategoryId(undefined);
                      setCity(undefined);
                      setMinPrice(undefined);
                      setMaxPrice(undefined);
                      setMinRating(undefined);
                      setSortBy('newest');
                    }}
                  >
                    إعادة تعيين
                  </Button>
                </div>

                {/* Search */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">بحث</label>
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="ابحث عن خدمة..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">الفئة</label>
                  <Select value={categoryId?.toString() || "all"} onValueChange={(v) => setCategoryId(v === "all" ? undefined : Number(v))}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الفئات" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الفئات</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.nameAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* City */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">المدينة</label>
                  <Select value={city || "all"} onValueChange={(v) => setCity(v === "all" ? undefined : v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع المدن" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع المدن</SelectItem>
                      {cities.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">نطاق السعر (ر.س)</label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="من"
                      value={minPrice || ""}
                      onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                    />
                    <Input
                      type="number"
                      placeholder="إلى"
                      value={maxPrice || ""}
                      onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                    />
                  </div>
                </div>

                {/* Rating */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">التقييم الأدنى</label>
                  <Select value={minRating?.toString() || "all"} onValueChange={(v) => setMinRating(v === "all" ? undefined : Number(v))}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع التقييمات" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع التقييمات</SelectItem>
                      <SelectItem value="4">4+ نجوم</SelectItem>
                      <SelectItem value="3">3+ نجوم</SelectItem>
                      <SelectItem value="2">2+ نجوم</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="flex-1 space-y-6">
            {/* Sort and Filter Toggle */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {services.length} خدمة متاحة
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal className="w-4 h-4 ml-2" />
                  الفلاتر
                </Button>

                <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">الأحدث</SelectItem>
                    <SelectItem value="rating">الأعلى تقييماً</SelectItem>
                    <SelectItem value="price_asc">السعر: من الأقل للأعلى</SelectItem>
                    <SelectItem value="price_desc">السعر: من الأعلى للأقل</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Services Grid */}
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                <p className="mt-4 text-muted-foreground">جاري التحميل...</p>
              </div>
            ) : services.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-lg text-muted-foreground">لا توجد خدمات متاحة بهذه المعايير</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearchQuery("");
                      setCategoryId(undefined);
                      setCity(undefined);
                      setMinPrice(undefined);
                      setMaxPrice(undefined);
                      setMinRating(undefined);
                    }}
                  >
                    إعادة تعيين الفلاتر
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {services.map((service) => (
                  <Link key={service.id} href={`/service/${service.id}`}>
                    <Card className="hover:shadow-2xl transition-all cursor-pointer h-full border-2" style={{ borderColor: '#7F011A10' }}>
                      <div className="aspect-video bg-muted relative overflow-hidden">
                        {service.primaryImage ? (
                          <img 
                            src={service.primaryImage} 
                            alt={service.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 gradient-primary opacity-20" />
                        )}
                        <div className="absolute top-4 left-4 text-white px-3 py-1 rounded-full text-sm font-bold" style={{ backgroundColor: '#7F011A' }}>
                          {service.pricePerDay} ر.س / يوم
                        </div>
                        {service.isAvailable ? (
                          <div className="absolute top-4 right-4 text-white px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: '#2D7A3E' }}>
                            متاح
                          </div>
                        ) : (
                          <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-bold">
                            محجوز
                          </div>
                        )}
                      </div>
                      <CardContent className="p-6 space-y-3">
                        <h4 className="font-bold text-xl line-clamp-1 hover:text-[#7F011A] transition-colors">{service.title}</h4>
                        <p className="text-muted-foreground line-clamp-2 text-sm">
                          {service.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 text-secondary">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="font-bold">{service.rating}</span>
                            <span className="text-muted-foreground">({service.totalReviews})</span>
                          </div>
                          
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            <span>{service.city}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
