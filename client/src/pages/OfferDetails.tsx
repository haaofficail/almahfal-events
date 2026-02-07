/**
 * صفحة تفاصيل العرض — تصميم متوافق مع هوية السوق الموحدة
 * بيانات حقيقية من API + معرض صور + حجز + عروض مشابهة
 */
import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  ArrowRight, Star, MapPin, Calendar, Tag, Share2, Heart,
  ExternalLink, Clock, Shield, CheckCircle2,
  ChevronLeft, Package, Loader2, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { BookingDialog } from "@/components/BookingDialog";

/* ═══ ألوان السوق ═══ */
const S = {
  primary: "var(--souq-primary)",
  dark: "var(--souq-primary-dark)",
  darker: "var(--souq-primary-dark)",
  light: "var(--souq-primary-light)",
  bg: "var(--souq-bg-light)",
};

export default function OfferDetails() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);

  const offerId = parseInt(id || "0");
  const { data: offer, isLoading, error } = trpc.offers.getById.useQuery(
    { id: offerId },
    { enabled: offerId > 0 }
  );

  // عروض مشابهة
  const { data: publicOffers } = trpc.offers.getPublicOffers.useQuery(
    { limit: 4 },
    { enabled: !!offer }
  );

  const similarOffers = useMemo(() => {
    if (!publicOffers || !offer) return [];
    return (publicOffers.offers || []).filter((o: any) => o.id !== offer.id).slice(0, 4);
  }, [publicOffers, offer]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: offer?.title, text: offer?.description, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("تم نسخ الرابط!");
    }
  };

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? "تمت الإزالة من المفضلة" : "تمت الإضافة للمفضلة");
  };

  const handleBookNow = () => {
    if (!user) {
      toast.info("يرجى تسجيل الدخول أولاً للحجز");
      window.location.href = getLoginUrl();
      return;
    }
    setIsBookingDialogOpen(true);
  };

  /* ─── Loading ─── */
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto" style={{ color: S.primary }} />
          <p className="text-muted-foreground text-sm">جاري تحميل العرض...</p>
        </div>
      </div>
    );
  }

  /* ─── Not Found ─── */
  if (error || !offer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full mx-4 text-center p-8">
          <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
          <h2 className="text-xl font-bold mb-2">العرض غير موجود</h2>
          <p className="text-muted-foreground text-sm mb-6">ربما تم حذف هذا العرض أو انتهت صلاحيته</p>
          <Button onClick={() => setLocation("/souq/offers")} style={{ background: S.primary }} className="text-white">
            <ArrowRight className="ml-2 h-4 w-4" />
            تصفح العروض
          </Button>
        </Card>
      </div>
    );
  }

  /* ─── Data ─── */
  const images: string[] = [offer.imageUrl].filter(Boolean) as string[];
  if (images.length === 0) images.push("");

  const daysLeft = offer.daysUntilExpiry || 0;
  const urgencyBadge = daysLeft <= 3
    ? { text: `ينتهي خلال ${daysLeft} أيام`, color: "bg-red-500" }
    : daysLeft <= 7
    ? { text: `متبقي ${daysLeft} أيام`, color: "bg-orange-500" }
    : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb Bar */}
      <div className="border-b bg-card">
        <div className="container py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/souq" className="hover:text-foreground transition-colors">السوق</Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <Link href="/souq/offers" className="hover:text-foreground transition-colors">العروض</Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="text-foreground font-medium truncate max-w-[200px]">{offer.title}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={handleShare} className="h-8 w-8">
                <Share2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleFavorite}
                className={`h-8 w-8 ${isFavorite ? "text-red-500" : ""}`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* ═══ القسم الرئيسي ═══ */}
          <div className="lg:col-span-2 space-y-6">
            {/* معرض الصور */}
            <Card className="overflow-hidden">
              <div className="relative aspect-[16/9] bg-muted">
                {images[selectedImage] ? (
                  <img
                    src={images[selectedImage]}
                    alt={offer.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${S.bg}, var(--souq-bg-light))` }}>
                    <Package className="w-20 h-20 opacity-20" style={{ color: S.primary }} />
                  </div>
                )}

                {/* Urgency Badge */}
                {urgencyBadge && (
                  <div className={`absolute top-4 right-4 ${urgencyBadge.color} text-white px-3 py-1.5 rounded-full text-sm font-semibold shadow-lg flex items-center gap-1.5`}>
                    <Clock className="w-3.5 h-3.5" />
                    {urgencyBadge.text}
                  </div>
                )}

                {/* Discount Badge */}
                {offer.discountPercent && offer.discountPercent > 0 && (
                  <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                    خصم {offer.discountPercent}%
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="p-3 flex gap-2 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-20 h-14 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                        selectedImage === idx
                          ? "ring-1"
                          : "border-border hover:border-muted-foreground/30"
                      }`}
                      style={selectedImage === idx ? { borderColor: S.primary } : {}}
                    >
                      <img src={img} alt={`صورة ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </Card>

            {/* تفاصيل العرض */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl font-bold mb-3">{offer.title}</CardTitle>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      {offer.facilityRating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold">{Number(offer.facilityRating).toFixed(1)}</span>
                        </div>
                      )}
                      {offer.facilityIsVerified && (
                        <Badge variant="secondary" className="text-green-700 bg-green-50 border-green-200 text-xs">
                          <Shield className="w-3 h-3 ml-1" />
                          موثق
                        </Badge>
                      )}
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        صالح حتى {new Date(offer.validUntil).toLocaleDateString("ar-SA")}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* الوصف */}
                {offer.description && (
                  <div>
                    <h3 className="text-base font-semibold mb-2">وصف العرض</h3>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{offer.description}</p>
                  </div>
                )}

                <Separator />

                {/* الشروط والأحكام */}
                {offer.terms && (
                  <div>
                    <h3 className="text-base font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" style={{ color: S.primary }} />
                      الشروط والأحكام
                    </h3>
                    <div className="rounded-lg p-4 text-sm leading-relaxed whitespace-pre-line border" style={{ background: `color-mix(in oklch, ${S.primary} 5%, transparent)` }}>
                      {offer.terms}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ═══ القسم الجانبي ═══ */}
          <div className="space-y-5">
            {/* بطاقة السعر والحجز */}
            <Card className="sticky top-4 overflow-hidden">
              <div className="p-6 text-white" style={{ background: `linear-gradient(135deg, ${S.darker}, ${S.primary})` }}>
                <div className="space-y-1">
                  {offer.originalPrice && Number(offer.originalPrice) > Number(offer.discountedPrice) && (
                    <p className="line-through opacity-60 text-lg">
                      {Number(offer.originalPrice).toLocaleString("ar-SA")} ريال
                    </p>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{Number(offer.discountedPrice).toLocaleString("ar-SA")}</span>
                    <span className="text-lg opacity-70">ريال</span>
                  </div>
                  {offer.discountPercent && offer.discountPercent > 0 && (
                    <p className="text-green-300 text-sm font-medium">
                      وفر {(Number(offer.originalPrice || 0) - Number(offer.discountedPrice)).toLocaleString("ar-SA")} ريال
                    </p>
                  )}
                </div>
              </div>

              <CardContent className="p-5 space-y-4">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4 flex-shrink-0" style={{ color: S.primary }} />
                    <span>صالح حتى: {new Date(offer.validUntil).toLocaleDateString("ar-SA")}</span>
                  </div>
                  {offer.facilityName && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: S.primary }} />
                      <span>{offer.facilityName}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <Button
                  onClick={handleBookNow}
                  className="w-full text-white font-bold py-6 text-base shadow-md hover:shadow-lg transition-all"
                  style={{ background: `linear-gradient(135deg, ${S.primary}, ${S.dark})` }}
                >
                  احجز الآن
                </Button>
                <p className="text-[11px] text-center text-muted-foreground">
                  حجز فوري &middot; دفع آمن &middot; إلغاء مجاني
                </p>
              </CardContent>
            </Card>

            {/* بطاقة المورد */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">معلومات المورد</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  {offer.facilityLogo ? (
                    <img
                      src={offer.facilityLogo}
                      alt={offer.facilityName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-border"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold"
                      style={{ background: S.primary }}
                    >
                      {(offer.facilityName || "م").charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate">{offer.facilityName}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {offer.facilityRating && (
                        <span className="flex items-center gap-0.5">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                          {Number(offer.facilityRating).toFixed(1)}
                        </span>
                      )}
                      {offer.facilityIsVerified && (
                        <Badge variant="outline" className="text-green-600 border-green-200 text-[10px] px-1.5 py-0">
                          <Shield className="w-2.5 h-2.5 ml-0.5" />
                          موثق
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start text-sm gap-2" onClick={() => toast.info("قريباً — نظام المراسلة")}>
                    <MessageSquare className="h-4 w-4" />
                    أرسل رسالة
                  </Button>
                  {offer.facilityId && (
                    <Link href={`/souq/facility/${offer.facilityId}`}>
                      <Button variant="outline" size="sm" className="w-full justify-start text-sm gap-2">
                        <ExternalLink className="h-4 w-4" />
                        عرض الملف الشخصي
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* عروض مشابهة */}
        {similarOffers.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
              <Tag className="w-5 h-5" style={{ color: S.primary }} />
              عروض مشابهة
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {similarOffers.map((similar: any) => (
                <Link key={similar.id} href={`/souq/offer/${similar.id}`}>
                  <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer h-full">
                    <div className="relative aspect-video bg-muted overflow-hidden">
                      {similar.imageUrl ? (
                        <img
                          src={similar.imageUrl}
                          alt={similar.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${S.bg}, var(--souq-bg-light))` }}>
                          <Package className="w-10 h-10 opacity-20" style={{ color: S.primary }} />
                        </div>
                      )}
                      {similar.discountPercent > 0 && (
                        <Badge className="absolute top-2 left-2 bg-green-500 text-white text-[10px]">
                          -{similar.discountPercent}%
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-semibold text-sm mb-1.5 line-clamp-1 group-hover:underline">
                        {similar.title}
                      </h3>
                      <div className="flex items-center justify-between">
                        {similar.facilityName && (
                          <span className="text-xs text-muted-foreground truncate max-w-[120px]">{similar.facilityName}</span>
                        )}
                        <span className="text-sm font-bold" style={{ color: S.dark }}>
                          {Number(similar.discountedPrice).toLocaleString("ar-SA")} <span className="text-[10px] font-normal text-muted-foreground">ريال</span>
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Dialog */}
      {offer && (
        <BookingDialog
          open={isBookingDialogOpen}
          onOpenChange={setIsBookingDialogOpen}
          offerId={offerId}
          offerTitle={offer.title}
          basePrice={offer.discountedPrice}
          vendorId={offer.userId}
        />
      )}
    </div>
  );
}
