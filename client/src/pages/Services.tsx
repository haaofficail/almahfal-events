import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { 
  Search, Star, MapPin, Filter, X, ChevronLeft,
  Home, ShoppingBag, User, Bell, Plus, Sparkles
} from "lucide-react";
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
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header العلوي الفاخر */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            {/* الشعار */}
            <Link href="/">
              <img 
                src="/logo.png" 
                alt="محفل®" 
                className="h-10 w-auto"
              />
            </Link>
            
            {/* عنوان الصفحة */}
            <h1 className="font-bold text-xl text-[#1A1A1A]">موردو محفل</h1>
            
            {/* الإشعارات */}
            <Link href="/notifications">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#666]" />
                </div>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--mahfal-primary)] rounded-full text-white text-xs flex items-center justify-center font-bold">
                  5
                </span>
              </div>
            </Link>
          </div>
        </div>
        
        {/* التنقل العلوي بدوائر */}
        <div className="px-5 pb-4">
          <div className="flex items-center justify-center gap-6">
            <Link href="/">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[var(--mahfal-primary)]/10 transition-colors">
                  <Home className="w-5 h-5 text-[#666] group-hover:text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[var(--mahfal-primary)]">الرئيسية</span>
              </div>
            </Link>
            
            {/* السوق - الصفحة الحالية */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-12 h-12 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-[var(--mahfal-primary)]" />
              </div>
              <span className="text-xs text-[var(--mahfal-primary)] font-medium">السوق</span>
            </div>
            
            {/* زر إضافة مناسبة */}
            <Link href="/mahfal/plan">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center shadow-lg shadow-[var(--mahfal-primary)]/30 hover:shadow-[var(--mahfal-primary)]/50 hover:scale-105 transition-all">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs text-[var(--mahfal-primary)] font-medium">جديد</span>
              </div>
            </Link>
            
            <Link href="/mahfal/events">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[var(--mahfal-primary)]/10 transition-colors">
                  <Sparkles className="w-5 h-5 text-[#666] group-hover:text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[var(--mahfal-primary)]">مناسباتي</span>
              </div>
            </Link>
            
            <Link href="/dashboard">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[var(--mahfal-primary)]/10 transition-colors">
                  <User className="w-5 h-5 text-[#666] group-hover:text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[var(--mahfal-primary)]">حسابي</span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* شريط البحث */}
      <div className="bg-white border-b border-[#EEE] py-4">
        <div className="px-5">
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999]" />
            <Input
              placeholder="ابحث عن خدمة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-12 py-6 rounded-xl border-[#EEE] bg-[#F5F5F5] focus:bg-white"
            />
          </div>
          <p className="text-xs text-[#999] text-center mt-2">
            ابحث عن مقدمي الخدمات حسب الاسم أو نوع الخدمة
          </p>
        </div>
      </div>

      {/* الفئات */}
      <div className="bg-[#F5F5F5] py-4 overflow-x-auto">
        <div className="px-5">
          <div className="flex gap-2 pb-2">
            <button
              onClick={() => setCategoryId(undefined)}
              className={`
                px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all
                ${categoryId === undefined 
                  ? "bg-[var(--mahfal-primary)] text-white shadow-md" 
                  : "bg-white text-[#666] shadow-sm hover:shadow-md"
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
                  px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all
                  ${categoryId === category.id 
                    ? "bg-[var(--mahfal-primary)] text-white shadow-md" 
                    : "bg-white text-[#666] shadow-sm hover:shadow-md"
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
      <div className="px-5 py-6">
        {/* نص توضيحي */}
        <div className="mb-4">
          <p className="text-sm text-[#666]">
            {services.length > 0 
              ? `تم العثور على ${services.length} مقدم خدمة. اختر من القائمة أدناه.`
              : "لا توجد خدمات متاحة حالياً."
            }
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--mahfal-primary)]"></div>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-[#CCC]" />
            </div>
            <p className="text-[#666]">لا توجد خدمات متاحة</p>
            <p className="text-xs text-[#999] mt-2">جرب البحث بكلمات مختلفة أو اختر فئة أخرى</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              // الحصول على اسم الفئة للصورة الافتراضية
              const categoryName = categories.find(c => c.id === service.categoryId)?.nameAr || "";
              const imageUrl = service.primaryImage || categoryDefaultImages[categoryName] || defaultImage;
              
              return (
                <Link key={service.id} href={`/service/${service.id}`}>
                  <div className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group overflow-hidden">
                    {/* صورة الخدمة */}
                    <div className="aspect-[16/10] bg-[#F5F5F5] relative overflow-hidden">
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
                        <div className="absolute top-3 right-3 bg-[var(--mahfal-primary)]/90 backdrop-blur-sm text-white rounded-lg px-2.5 py-1 text-xs font-medium">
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
                          <span className="text-2xl font-bold text-[var(--mahfal-primary)]">
                            {Number(service.pricePerDay)?.toLocaleString('ar-SA')}
                          </span>
                          <span className="text-[#999] text-sm">ر.س</span>
                        </div>
                        <Button size="sm" className="gap-1 rounded-lg bg-[var(--mahfal-primary)] hover:bg-[#6D102C]">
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
            <div className="p-4 border-b border-[#EEE] flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-bold text-lg">الفلاتر</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              {/* الفئات */}
              <div>
                <label className="text-sm font-medium text-[#666] mb-2 block">الفئة</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setCategoryId(undefined)}
                    className={`px-3 py-1.5 rounded-full text-sm ${categoryId === undefined ? "bg-[var(--mahfal-primary)] text-white" : "bg-[#F5F5F5] text-[#666]"}`}
                  >
                    الكل
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setCategoryId(category.id)}
                      className={`px-3 py-1.5 rounded-full text-sm ${categoryId === category.id ? "bg-[var(--mahfal-primary)] text-white" : "bg-[#F5F5F5] text-[#666]"}`}
                    >
                      {category.nameAr}
                    </button>
                  ))}
                </div>
              </div>

              <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[#6D102C]" onClick={() => setShowFilters(false)}>
                تطبيق
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
