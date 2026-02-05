import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Star, MapPin, Users, Clock, Filter, 
  ArrowUpDown, Eye, TrendingUp, TrendingDown, Minus
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * صفحة عرض العروض المحايدة
 * 
 * المبدأ الأساسي: عدالة كاملة - بدون توصيات لأحد
 * - جميع البطاقات بنفس الحجم والتصميم
 * - بدون أي تمييز أو ترتيب تفضيلي
 * - المستخدم يختار طريقة الترتيب
 * - ملاحظات محايدة فقط عن السعر والميزانية
 */
export default function MarketplaceOffers() {
  const [category, setCategory] = useState<string>("");
  const [eventType, setEventType] = useState<string>("");
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rating_desc' | 'reviews_desc' | 'newest'>('newest');
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();

  const { data: offers, isLoading } = trpc.serviceOffers.getOffers.useQuery({
    category: category || undefined,
    eventType: eventType || undefined,
    sortBy,
    minPrice,
    maxPrice,
    isActive: true,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-purple-500/20 bg-slate-900/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-400">
                سوق محفل
              </h1>
              <p className="text-slate-400 mt-1">
                اكتشف أفضل العروض لمناسبتك - عرض محايد وعادل للجميع
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Eye className="w-4 h-4" />
              <span>{offers?.length || 0} عرض متاح</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters & Sort */}
        <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-semibold text-white">الفلاتر والترتيب</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div>
              <label className="text-sm text-slate-400 mb-2 block">الفئة</label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="bg-slate-700/50 border-purple-500/30 text-white">
                  <SelectValue placeholder="جميع الفئات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">جميع الفئات</SelectItem>
                  <SelectItem value="venue">قاعات وأماكن</SelectItem>
                  <SelectItem value="catering">تموين وضيافة</SelectItem>
                  <SelectItem value="decoration">تزيين وديكور</SelectItem>
                  <SelectItem value="photography">تصوير</SelectItem>
                  <SelectItem value="entertainment">ترفيه</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Event Type Filter */}
            <div>
              <label className="text-sm text-slate-400 mb-2 block">نوع المناسبة</label>
              <Select value={eventType} onValueChange={setEventType}>
                <SelectTrigger className="bg-slate-700/50 border-purple-500/30 text-white">
                  <SelectValue placeholder="جميع المناسبات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">جميع المناسبات</SelectItem>
                  <SelectItem value="wedding">زفاف</SelectItem>
                  <SelectItem value="birthday">عيد ميلاد</SelectItem>
                  <SelectItem value="corporate">مؤسسي</SelectItem>
                  <SelectItem value="graduation">تخرج</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price Range */}
            <div>
              <label className="text-sm text-slate-400 mb-2 block">نطاق السعر</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="من"
                  className="w-full px-3 py-2 bg-slate-700/50 border border-purple-500/30 rounded-md text-white text-sm"
                  value={minPrice || ''}
                  onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                />
                <input
                  type="number"
                  placeholder="إلى"
                  className="w-full px-3 py-2 bg-slate-700/50 border border-purple-500/30 rounded-md text-white text-sm"
                  value={maxPrice || ''}
                  onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
            </div>

            {/* Sort By */}
            <div>
              <label className="text-sm text-slate-400 mb-2 block flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4" />
                ترتيب حسب
              </label>
              <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                <SelectTrigger className="bg-slate-700/50 border-purple-500/30 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">الأحدث</SelectItem>
                  <SelectItem value="price_asc">الأقل سعراً</SelectItem>
                  <SelectItem value="price_desc">الأعلى سعراً</SelectItem>
                  <SelectItem value="rating_desc">الأعلى تقييماً</SelectItem>
                  <SelectItem value="reviews_desc">الأكثر تقييمات</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Offers Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="bg-slate-800/50 border-purple-500/20 p-6 animate-pulse">
                <div className="h-48 bg-slate-700/50 rounded-lg mb-4"></div>
                <div className="h-6 bg-slate-700/50 rounded mb-2"></div>
                <div className="h-4 bg-slate-700/50 rounded w-3/4"></div>
              </Card>
            ))}
          </div>
        ) : offers && offers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        ) : (
          <Card className="bg-slate-800/50 border-purple-500/20 p-12 text-center">
            <div className="text-slate-400 text-lg">
              لا توجد عروض متاحة حالياً
            </div>
            <p className="text-slate-500 text-sm mt-2">
              جرب تغيير الفلاتر أو العودة لاحقاً
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

/**
 * بطاقة عرض محايدة
 * جميع البطاقات متساوية تماماً في الحجم والتصميم
 */
function OfferCard({ offer }: { offer: any }) {
  const price = parseFloat(offer.price);
  
  // Budget status indicator (neutral, factual only)
  const getBudgetIndicator = () => {
    // This would be calculated based on user's budget if available
    // For now, just show the price
    return null;
  };

  return (
    <Card className="group bg-slate-800/50 border-purple-500/20 backdrop-blur-sm overflow-hidden hover:border-purple-400/40 transition-all duration-300">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-purple-500/10 to-purple-500/10 overflow-hidden">
        {offer.images && offer.images.length > 0 ? (
          <img
            src={offer.images[0]}
            alt={offer.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-6xl text-purple-400/20">🎉</div>
          </div>
        )}
        
        {/* Rating Badge */}
        <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span className="text-white text-sm font-semibold">
            {parseFloat(offer.averageRating).toFixed(1)}
          </span>
          <span className="text-slate-400 text-xs">
            ({offer.totalReviews})
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-purple-400 transition-colors">
          {offer.title}
        </h3>

        {/* Description */}
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">
          {offer.description}
        </p>

        {/* Meta Info */}
        <div className="space-y-2 mb-4">
          {offer.location && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="w-4 h-4 text-purple-400" />
              <span>{offer.location}</span>
            </div>
          )}
          
          {offer.capacity && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Users className="w-4 h-4 text-purple-400" />
              <span>حتى {offer.capacity} شخص</span>
            </div>
          )}
          
          {offer.duration && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>{offer.duration}</span>
            </div>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between pt-4 border-t border-purple-500/20">
          <div>
            <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-400">
              {price.toLocaleString('ar-SA')} {offer.currency || 'ريال'}
            </div>
            {offer.viewCount > 0 && (
              <div className="text-xs text-slate-500 mt-1">
                {offer.viewCount} مشاهدة
              </div>
            )}
          </div>
          
          <Button
            className="bg-gradient-to-r from-purple-500 to-purple-500 hover:from-purple-600 hover:to-purple-600 text-white"
          >
            عرض التفاصيل
          </Button>
        </div>

        {/* Features Preview */}
        {offer.features && offer.features.length > 0 && (
          <div className="mt-4 pt-4 border-t border-purple-500/20">
            <div className="flex flex-wrap gap-2">
              {offer.features.slice(0, 3).map((feature: string, idx: number) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="bg-purple-500/10 border-purple-500/30 text-purple-400 text-xs"
                >
                  {feature}
                </Badge>
              ))}
              {offer.features.length > 3 && (
                <Badge
                  variant="outline"
                  className="bg-slate-700/50 border-slate-600 text-slate-400 text-xs"
                >
                  +{offer.features.length - 3} المزيد
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
