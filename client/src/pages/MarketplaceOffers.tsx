/**
 * صفحة عروض السوق — تصميم متوافق مع هوية السوق الموحدة
 * المبدأ: عدالة كاملة — بدون توصيات لأحد
 */
import { useState, useMemo } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Star, MapPin, Users, Clock, Search,
  ArrowUpDown, Eye, Package, SlidersHorizontal, X, ArrowLeft
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* ═══ ألوان السوق ═══ */
const S = {
  primary: "var(--souq-primary)",
  dark: "var(--souq-primary-dark)",
  darker: "var(--souq-primary-dark)",
  light: "var(--souq-primary-light)",
  lighter: "var(--souq-primary-light)",
  bg: "var(--souq-bg-light)",
};

export default function MarketplaceOffers() {
  const [category, setCategory] = useState<string>("all");
  const [eventType, setEventType] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "rating_desc" | "reviews_desc" | "newest">("newest");
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data: offers, isLoading } = trpc.serviceOffers.getOffers.useQuery({
    category: category === "all" ? undefined : category,
    eventType: eventType === "all" ? undefined : eventType,
    sortBy,
    minPrice,
    maxPrice,
    isActive: true,
  });

  const filteredOffers = useMemo(() => {
    if (!offers || !searchQuery.trim()) return offers;
    const q = searchQuery.toLowerCase();
    return offers.filter((o: any) =>
      o.title?.toLowerCase().includes(q) ||
      o.description?.toLowerCase().includes(q) ||
      o.location?.toLowerCase().includes(q)
    );
  }, [offers, searchQuery]);

  const activeFiltersCount = [
    category !== "all" ? 1 : 0,
    eventType !== "all" ? 1 : 0,
    minPrice ? 1 : 0,
    maxPrice ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const clearFilters = () => {
    setCategory("all");
    setEventType("all");
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div
        className="relative overflow-hidden text-white"
        style={{ background: `linear-gradient(135deg, ${S.darker}, ${S.dark}, ${S.primary})` }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full blur-[100px]" style={{ background: S.light }} />
          <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full blur-[80px]" style={{ background: S.lighter }} />
        </div>
        <div className="relative container py-10 md:py-14">
          <Link href="/souq" className="inline-flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" />
            العودة للسوق
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">عروض السوق</h1>
          <p className="opacity-70 max-w-xl">اكتشف أفضل العروض لمناسبتك — عرض محايد وعادل للجميع</p>

          {/* Search */}
          <div className="mt-6 max-w-xl">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 opacity-50" />
              <Input
                placeholder="ابحث في العروض..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-white/50 h-12 text-base"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              الفلاتر
              {activeFiltersCount > 0 && (
                <Badge
                  className="text-white text-xs px-1.5 py-0 min-w-[20px] h-5"
                  style={{ background: S.primary }}
                >
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground text-xs gap-1">
                <X className="w-3 h-3" /> مسح الكل
              </Button>
            )}
            <span className="text-sm text-muted-foreground">
              <Eye className="w-4 h-4 inline ml-1" />
              {filteredOffers?.length || 0} عرض
            </span>
          </div>

          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-[180px] h-9 text-sm">
              <ArrowUpDown className="w-3.5 h-3.5 ml-2" />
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

        {/* Filters Panel */}
        {showFilters && (
          <Card className="p-5 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">الفئة</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="جميع الفئات" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الفئات</SelectItem>
                    <SelectItem value="venue">قاعات وأماكن</SelectItem>
                    <SelectItem value="catering">تموين وضيافة</SelectItem>
                    <SelectItem value="decoration">تزيين وديكور</SelectItem>
                    <SelectItem value="photography">تصوير</SelectItem>
                    <SelectItem value="entertainment">ترفيه</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">نوع المناسبة</label>
                <Select value={eventType} onValueChange={setEventType}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="جميع المناسبات" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع المناسبات</SelectItem>
                    <SelectItem value="wedding">زفاف</SelectItem>
                    <SelectItem value="birthday">عيد ميلاد</SelectItem>
                    <SelectItem value="corporate">مؤسسي</SelectItem>
                    <SelectItem value="graduation">تخرج</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">السعر من</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={minPrice || ""}
                  onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">السعر إلى</label>
                <Input
                  type="number"
                  placeholder="بلا حد"
                  value={maxPrice || ""}
                  onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </Card>
        )}

        {/* Offers Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <div className="h-48 bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-5 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                  <div className="h-8 bg-muted rounded w-1/3 mt-4" />
                </div>
              </Card>
            ))}
          </div>
        ) : filteredOffers && filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOffers.map((offer: any) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-1">لا توجد عروض</h3>
            <p className="text-sm text-muted-foreground mb-4">جرب تغيير الفلاتر أو العودة لاحقاً</p>
            {activeFiltersCount > 0 && (
              <Button variant="outline" size="sm" onClick={clearFilters}>مسح الفلاتر</Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── بطاقة عرض محايدة ─── */
function OfferCard({ offer }: { offer: any }) {
  const price = parseFloat(offer.price || "0");

  return (
    <Link href={`/souq/offer/${offer.id}`}>
      <Card className="group overflow-hidden border-border/50 hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col"
        style={{ ["--hover-border" as any]: S.light }}
      >
        {/* Image */}
        <div className="relative h-48 bg-muted overflow-hidden">
          {offer.images && offer.images.length > 0 ? (
            <img
              src={offer.images[0]}
              alt={offer.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${S.bg}, var(--souq-bg-light))` }}>
              <Package className="w-12 h-12 opacity-30" style={{ color: S.primary }} />
            </div>
          )}

          {/* Rating */}
          {parseFloat(offer.averageRating) > 0 && (
            <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-white text-xs font-semibold">{parseFloat(offer.averageRating).toFixed(1)}</span>
              <span className="text-white/60 text-[10px]">({offer.totalReviews})</span>
            </div>
          )}

          {/* Image count */}
          {offer.images && offer.images.length > 1 && (
            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white/80">
              +{offer.images.length - 1} صور
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-foreground mb-1 line-clamp-2 transition-colors"
            style={{ ["--tw-group-hover-color" as any]: S.primary }}
          >
            {offer.title}
          </h3>
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2 flex-1">
            {offer.description}
          </p>

          {/* Meta */}
          <div className="space-y-1.5 mb-3">
            {offer.location && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="w-3.5 h-3.5" style={{ color: S.primary }} />
                <span className="truncate">{offer.location}</span>
              </div>
            )}
            {offer.capacity && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Users className="w-3.5 h-3.5" style={{ color: S.primary }} />
                <span>حتى {offer.capacity} شخص</span>
              </div>
            )}
            {offer.duration && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" style={{ color: S.primary }} />
                <span>{offer.duration}</span>
              </div>
            )}
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between pt-3 border-t border-border/50 mt-auto">
            <div>
              <span className="text-lg font-bold" style={{ color: S.dark }}>
                {price.toLocaleString("ar-SA")}
              </span>
              <span className="text-xs text-muted-foreground mr-1">{offer.currency || "ريال"}</span>
            </div>
            <span className="text-xs font-medium group-hover:underline" style={{ color: S.primary }}>
              عرض التفاصيل ←
            </span>
          </div>

          {/* Features */}
          {offer.features && offer.features.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-border/30">
              {offer.features.slice(0, 3).map((feature: string, idx: number) => (
                <Badge key={idx} variant="secondary" className="text-[10px] px-2 py-0">
                  {feature}
                </Badge>
              ))}
              {offer.features.length > 3 && (
                <Badge variant="outline" className="text-[10px] px-2 py-0">
                  +{offer.features.length - 3}
                </Badge>
              )}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
