import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Search, Star, MapPin, ArrowRight, Filter, X, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function Services() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories = [] } = trpc.categories.getAll.useQuery();
  const { data: services = [], isLoading } = trpc.services.list.useQuery({
    search: searchQuery || undefined,
    categoryId,
  });

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - بسيط وثابت */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Button variant="ghost" size="sm" className="gap-2" onClick={() => window.history.back()}>
              <ArrowRight className="w-4 h-4" />
              رجوع
            </Button>
            <h1 className="font-bold">موردو محفل</h1>
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* شريط البحث */}
      <div className="bg-white border-b border-border/50 py-4">
        <div className="container">
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="ابحث عن خدمة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-12 py-6 rounded-xl border-border/50"
            />
          </div>
        </div>
      </div>

      {/* الفئات */}
      <div className="bg-muted/30 py-4 overflow-x-auto">
        <div className="container">
          <div className="flex gap-2 pb-2">
            <button
              onClick={() => setCategoryId(undefined)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors
                ${categoryId === undefined 
                  ? "bg-primary text-white" 
                  : "bg-white border border-border/50 hover:border-primary/30"
                }
              `}
            >
              الكل
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setCategoryId(category.id)}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors
                  ${categoryId === category.id 
                    ? "bg-primary text-white" 
                    : "bg-white border border-border/50 hover:border-primary/30"
                  }
                `}
              >
                {category.nameAr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* قائمة الخدمات */}
      <div className="container py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">لا توجد خدمات متاحة</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service) => (
              <Link key={service.id} href={`/service/${service.id}`}>
                <div className="bg-white rounded-2xl border border-border/50 overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer group">
                  {/* صورة الخدمة */}
                  <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                    {service.primaryImage ? (
                      <img 
                        src={service.primaryImage} 
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        لا توجد صورة
                      </div>
                    )}
                    {/* التقييم */}
                    {service.rating && (
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-medium">{service.rating}</span>
                      </div>
                    )}
                  </div>

                  {/* تفاصيل الخدمة */}
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-1 line-clamp-1">{service.title}</h3>
                    
                    {/* الموقع */}
                    {service.city && (
                      <p className="text-muted-foreground text-sm flex items-center gap-1 mb-3">
                        <MapPin className="w-4 h-4" />
                        {service.city}
                      </p>
                    )}

                    {/* السعر والزر */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl font-bold text-primary">
                          {Number(service.pricePerDay)?.toLocaleString()}
                        </span>
                        <span className="text-muted-foreground text-sm mr-1">ر.س</span>
                      </div>
                      <Button size="sm" className="gap-1">
                        التفاصيل
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* نافذة الفلاتر */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center">
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="p-4 border-b border-border/50 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-bold text-lg">الفلاتر</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              {/* الفئات */}
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">الفئة</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setCategoryId(undefined)}
                    className={`px-3 py-1.5 rounded-full text-sm ${categoryId === undefined ? "bg-primary text-white" : "bg-muted"}`}
                  >
                    الكل
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setCategoryId(category.id)}
                      className={`px-3 py-1.5 rounded-full text-sm ${categoryId === category.id ? "bg-primary text-white" : "bg-muted"}`}
                    >
                      {category.nameAr}
                    </button>
                  ))}
                </div>
              </div>

              <Button className="w-full" onClick={() => setShowFilters(false)}>
                تطبيق
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
