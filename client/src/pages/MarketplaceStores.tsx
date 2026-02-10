import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  MapPin,
  Star,
  Store,
  Filter,
  ChevronLeft,
  ChevronRight,
  Navigation,
  AlertCircle,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FacilityBadges } from "@/components/FacilityBadges";
import { PaymentMethodIcons } from "@/components/PaymentMethodIcons";
import VerifiedBadge from "@/components/VerifiedBadge";
// Auth handled by trpc

export default function MarketplaceStores() {
  const { toast } = useToast();
  const { data: authData } = trpc.auth.me.useQuery();
  const user = authData;
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [city, setCity] = useState<string | undefined>();
  const [minRating, setMinRating] = useState<number | undefined>();
  const [isVerified, setIsVerified] = useState<boolean | undefined>();
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const { data: storesData, isLoading } = trpc.marketplace.getStores.useQuery({
    category: categoryId?.toString() || "all",
    city: city || "all",
    verified: isVerified === true ? "verified" : "all",
    search: search || undefined,
    page: currentPage,
    limit: 12,
  });

  const facilities = storesData?.items || [];

  // طلب موقع المستخدم
  const requestLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "غير مدعوم",
        description: "متصفحك لا يدعم تحديد الموقع",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setSortByDistance(true);
        setIsLoadingLocation(false);
        toast({
          title: "تم تحديد موقعك",
          description: "جاري الآن عرض المنشآت الأقرب إليك",
        });
      },
      (error) => {
        setIsLoadingLocation(false);
        toast({
          title: "فشل تحديد الموقع",
          description: "الرجاء السماح بالوصول إلى موقعك",
          variant: "destructive",
        });
      }
    );
  };

  const { data: categories } = trpc.marketplace.getCategories.useQuery();
  const { data: cities } = trpc.marketplace.getCities.useQuery();
  const categoriesList = categories || [];

  // Guest Browsing: زر استفسر
  const handleInquiryClick = (facilityId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast({
        title: "تسجيل الدخول مطلوب",
        description: "يجب تسجيل الدخول لإرسال استفسار",
        action: (
          <Button
            size="sm"
            onClick={() => { window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`; }}
          >
            تسجيل الدخول
          </Button>
        ),
      });
      return;
    }

    // TODO: فتح نافذة الاستفسار
    toast({
      title: "قريباً",
      description: "سيتم إضافة نافذة الاستفسار قريباً",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[var(--souq-primary)] to-[var(--souq-primary-dark)] text-white py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Store className="w-12 h-12" />
              <h1 className="text-4xl md:text-5xl font-bold">سوق المنشآت</h1>
            </div>
            <p className="text-xl text-white/90">
              اكتشف أفضل المنشآت والخدمات في مدينتك
            </p>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Filters */}
        <Card className="p-6 mb-8 border-border shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-[var(--souq-primary)]" />
            <h2 className="font-semibold text-lg">البحث والتصفية</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث عن منشأة..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
            </div>

            {/* Category */}
            <Select
              value={categoryId?.toString() || "all"}
              onValueChange={(val) => setCategoryId(val === "all" ? undefined : parseInt(val))}
            >
              <SelectTrigger>
                <SelectValue placeholder="التصنيف" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                {categoriesList.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* City */}
            <Select
              value={city || "all"}
              onValueChange={(val) => setCity(val === "all" ? undefined : val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="المدينة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                {cities?.filter(Boolean).map((cityName) => (
                  <SelectItem key={cityName} value={cityName as string}>
                    {cityName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Verified Filter */}
            <Select
              value={isVerified === undefined ? "all" : isVerified.toString()}
              onValueChange={(val) => setIsVerified(val === "all" ? undefined : val === "true")}
            >
              <SelectTrigger>
                <SelectValue placeholder="التوثيق" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="true">موثقة فقط</SelectItem>
                <SelectItem value="false">غير موثقة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Location & Reset */}
          <div className="flex flex-wrap gap-3 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={requestLocation}
              disabled={isLoadingLocation}
              className="gap-2"
            >
              <Navigation className="w-4 h-4" />
              {isLoadingLocation ? "جاري التحديد..." : "الأقرب إلي"}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setCategoryId(undefined);
                setCity(undefined);
                setMinRating(undefined);
                setIsVerified(undefined);
                setUserLocation(null);
                setSortByDistance(false);
              }}
            >
              إعادة تعيين
            </Button>
          </div>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="aspect-video bg-gray-200 rounded-lg mb-3" />
                <div className="h-5 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </Card>
            ))}
          </div>
        ) : facilities && facilities.length > 0 ? (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-muted-foreground">
                عرض <span className="font-semibold text-[var(--souq-primary)]">{storesData?.items.length || 0}</span> من أصل <span className="font-semibold">{storesData?.total || 0}</span> منشأة
              </p>
              {storesData && storesData.totalPages > 1 && (
                <p className="text-sm text-muted-foreground">
                  الصفحة {currentPage} من {storesData.totalPages}
                </p>
              )}
            </div>

            {/* Grid ذكي: 1 col موبايل، 2 تابلت، 3-4 كمبيوتر */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {facilities.map((facility) => (
                <Card 
                  key={facility.id} 
                  className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-border hover:border-[var(--souq-primary)]/40 flex flex-col"
                >
                  {/* Cover Image - مدمج */}
                  <Link href={`/souq/store/${facility.id}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      {facility.coverImage ? (
                        <img
                          src={facility.coverImage}
                          alt={facility.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Store className="w-12 h-12 text-muted-foreground/30" />
                        </div>
                      )}

                      {/* Badges - أيقونات صغيرة */}
                      <div className="absolute top-2 right-2">
                        <FacilityBadges
                          isVerified={facility.isVerified || false}
                          isFeatured={facility.isFeatured || false}
                          rating={parseFloat(facility.rating || "0")}
                          size="sm"
                        />
                      </div>

                      {/* مغلق مؤقتاً */}
                      {facility?.isTemporarilyClosed && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <div className="text-center text-white px-4">
                            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                            <p className="font-semibold">مغلق مؤقتاً</p>
                            <p className="text-xs mt-1">بانتظار تجديد الوثائق</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Content - مدمج */}
                  <div className="p-4 flex-1 flex flex-col">
                    <Link href={`/souq/store/${facility.id}`} className="block flex-1">
                      {/* Name + Verified Badge */}
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-base text-foreground group-hover:text-[var(--souq-primary)] transition-colors line-clamp-1 flex-1">
                          {facility.name}
                        </h3>
                        <VerifiedBadge 
                          // @ts-expect-error auto-fix
                          status={facility.legalVerificationStatus as any} 
                          size="sm" 
                          showLabel={false}
                        />
                      </div>

                      {/* Category */}
                      {facility.categoryName && (
                        <p className="text-xs text-muted-foreground mb-2">{facility.categoryName}</p>
                      )}

                      {/* Location */}
                      {(facility.city || facility.region) && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                          <MapPin className="w-3 h-3 text-[var(--souq-primary)]" />
                          <span className="line-clamp-1">
                            {facility.city}
                            {facility.region && `, ${facility.region}`}
                          </span>
                        </div>
                      )}

                      {/* Rating */}
                      <div className="flex items-center gap-1 mb-3">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-sm font-semibold text-foreground">
                          {facility.rating || "0.00"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({facility.totalReviews || 0})
                        </span>
                      </div>
                    </Link>

                    {/* Payment Icons */}
                    <div className="mb-3">
                      <PaymentMethodIcons
                        supportedMethods={{
                          mada: facility?.supportsMada ?? true,
                          visa: facility?.supportsVisa ?? true,
                          mastercard: facility?.supportsMastercard ?? true,
                          applePay: facility?.supportsApplePay ?? true,
                          tabby: facility?.supportsTabby ?? false,
                          tamara: facility?.supportsTamara ?? false,
                        }}
                        size="sm"
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link href={`/souq/store/${facility.id}`} className="flex-1">
                        <Button 
                          size="sm" 
                          className="w-full bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)] text-white"
                          disabled={!!facility?.isTemporarilyClosed}
                        >
                          عرض التفاصيل
                        </Button>
                      </Link>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => handleInquiryClick(facility.id, e)}
                        disabled={!!facility?.isTemporarilyClosed}
                        className="gap-1"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
                 </div>

            {/* Pagination */}
            {storesData && storesData.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                {/* Previous Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="gap-2"
                >
                  <ChevronRight className="h-4 w-4" />
                  السابق
                </Button>

                {/* Page Numbers */}
                <div className="flex gap-1">
                  {Array.from({ length: storesData.totalPages }, (_, i) => i + 1).map((pageNum) => {
                    // Show first, last, current, and adjacent pages
                    const showPage = 
                      pageNum === 1 ||
                      pageNum === storesData.totalPages ||
                      Math.abs(pageNum - currentPage) <= 1;
                    
                    const showEllipsis = 
                      (pageNum === 2 && currentPage > 3) ||
                      (pageNum === storesData.totalPages - 1 && currentPage < storesData.totalPages - 2);

                    if (showEllipsis) {
                      return <span key={pageNum} className="px-2 text-muted-foreground">…</span>;
                    }

                    if (!showPage) return null;

                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={currentPage === pageNum ? "bg-[var(--souq-primary)] hover:bg-[var(--souq-primary)]/90" : ""}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>

                {/* Next Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(storesData.totalPages, p + 1))}
                  disabled={currentPage === storesData.totalPages}
                  className="gap-2"
                >
                  التالي
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card className="p-12 text-center">
            <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-semibold mb-2">لا توجد منشآت</h3>
            <p className="text-muted-foreground">جرب تغيير الفلاتر أو البحث بكلمات أخرى</p>
          </Card>
        )}
      </div>
    </div>
  );
}
