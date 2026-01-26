import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Search, Star, MapPin, ArrowRight, Filter, X, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

// صور افتراضية حسب الفئة
const categoryDefaultImages: Record<string, string> = {
  "نقل وسيارات": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80",
  "فرق موسيقية": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80",
  "إضاءة وصوتيات": "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&q=80",
  "ديكور وتجهيزات": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&q=80",
  "زهور وتنسيقات": "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=600&q=80",
  "ضيافة وطعام": "https://images.unsplash.com/photo-1555244162-803834f70033?w=600&q=80",
  "تصوير فوتوغرافي": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80",
  "قاعات ومناسبات": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&q=80",
  "معدات أفراح": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80",
  "رحلات وتخييم": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&q=80",
  "أثاث وفرش": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80",
  "حفلات ومناسبات": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80",
  "خدمات إضافية": "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&q=80",
};

const defaultImage = "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&q=80";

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              // الحصول على اسم الفئة للصورة الافتراضية
              const categoryName = categories.find(c => c.id === service.categoryId)?.nameAr || "";
              const imageUrl = service.primaryImage || categoryDefaultImages[categoryName] || defaultImage;
              
              return (
                <Link key={service.id} href={`/service/${service.id}`}>
                  <div className="bg-white rounded-2xl shadow-sm border border-border/30 overflow-hidden hover:shadow-xl hover:border-primary/40 transition-all duration-300 cursor-pointer group">
                    {/* صورة الخدمة */}
                    <div className="aspect-[16/10] bg-gradient-to-br from-muted to-muted/50 relative overflow-hidden">
                      <img 
                        src={imageUrl} 
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = defaultImage;
                        }}
                      />
                      {/* تدرج للقراءة */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      
                      {/* التقييم */}
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shadow-sm">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-bold">{Number(service.rating || 0).toFixed(1)}</span>
                      </div>
                      
                      {/* الفئة */}
                      {categoryName && (
                        <div className="absolute top-3 right-3 bg-primary/90 backdrop-blur-sm text-white rounded-lg px-2.5 py-1 text-xs font-medium">
                          {categoryName}
                        </div>
                      )}
                      
                      {/* اسم الخدمة على الصورة */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="font-bold text-lg text-white line-clamp-1 drop-shadow-lg">{service.title}</h3>
                        {service.city && (
                          <p className="text-white/90 text-sm flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {service.city}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* تفاصيل الخدمة */}
                    <div className="p-4">
                      {/* السعر والزر */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-bold text-primary">
                            {Number(service.pricePerDay)?.toLocaleString('ar-SA')}
                          </span>
                          <span className="text-muted-foreground text-sm">ر.س</span>
                        </div>
                        <Button size="sm" className="gap-1 rounded-lg bg-primary hover:bg-primary/90">
                          التفاصيل
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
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
