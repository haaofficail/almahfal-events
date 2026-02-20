/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تفاصيل العرض - Offer Detail Page
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * عرض تفاصيل العرض الكاملة مع:
 * - صورة كبيرة وواضحة
 * - شعار محفل واضح
 * - معلومات المنشأة والتقييم
 * - زر الحجز
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowRight, Building2, BadgeCheck, Star, Users, 
  MapPin, Clock, Timer, Percent, Gift, Calendar,
  Phone, MessageCircle, Share2, Heart, Flame, Zap,
  CheckCircle, AlertCircle, Info, ExternalLink
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { toast } from "sonner";

// شعار محفل الكبير
const MahfalLogo = () => (
  <Link href="/">
    <div className="flex items-center gap-3 cursor-pointer">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] flex items-center justify-center shadow-lg">
        <span className="text-white text-xl font-bold">م</span>
      </div>
      <div>
        <h1 className="text-2xl font-bold text-[var(--mahfal-primary)]">محفل</h1>
        <p className="text-[10px] text-[#666]">منصة تنظيم المناسبات</p>
      </div>
    </div>
  </Link>
);

export default function OfferDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const offerId = parseInt(params.id || "0");
  const [isSaved, setIsSaved] = useState(false);

  const { data: offer, isLoading, error } = trpc.offers.getById.useQuery(
    { id: offerId },
    { enabled: offerId > 0 }
  );

  // حالة التحميل
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white border-b border-[#EEE] px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <MahfalLogo />
            <Skeleton className="w-20 h-8" />
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6">
          <Skeleton className="w-full h-64 rounded-2xl mb-6" />
          <Skeleton className="w-3/4 h-8 mb-4" />
          <Skeleton className="w-1/2 h-6 mb-6" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </main>
      </div>
    );
  }

  // حالة الخطأ أو العرض غير موجود
  if (error || !offer) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white border-b border-[#EEE] px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <MahfalLogo />
            <Link href="/souq/offers">
              <Button variant="ghost" size="sm" className="text-[var(--mahfal-primary)]">
                <ArrowRight className="w-4 h-4 ml-1" />
                العروض
              </Button>
            </Link>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-[var(--mahfal-primary)]" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3">العرض غير موجود</h1>
          <p className="text-[#666] mb-8">
            عذراً، العرض الذي تبحث عنه غير متاح حالياً.
            <br />
            قد يكون انتهى أو تم إزالته.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/souq/offers">
              <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]">
                <Gift className="w-4 h-4 ml-2" />
                تصفح العروض
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="border-[var(--mahfal-primary)] text-[var(--mahfal-primary)]">
                الرئيسية
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isUrgent = offer.daysUntilExpiry <= 3;
  const discountAmount = offer.originalPrice - offer.discountedPrice;

  useEffect(() => {
    if (!offerId || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem("mahfal_saved_offers");
      const savedIds = raw ? (JSON.parse(raw) as number[]) : [];
      setIsSaved(savedIds.includes(offerId));
    } catch {
      setIsSaved(false);
    }
  }, [offerId]);

  const handleShare = async () => {
    const shareData = {
      title: offer.title,
      text: `عرض مميز: ${offer.title} - خصم ${offer.discountPercent}%`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // المستخدم ألغى المشاركة
      }
    } else {
      // نسخ الرابط
      navigator.clipboard.writeText(window.location.href);
      toast.success("تم نسخ رابط العرض");
    }
  };

  const handleToggleSave = () => {
    if (!offerId || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem("mahfal_saved_offers");
      const savedIds = raw ? (JSON.parse(raw) as number[]) : [];
      const next = savedIds.includes(offerId)
        ? savedIds.filter((id) => id !== offerId)
        : [...savedIds, offerId];
      window.localStorage.setItem("mahfal_saved_offers", JSON.stringify(next));
      const savedNow = next.includes(offerId);
      setIsSaved(savedNow);
      toast.success(savedNow ? "تم حفظ العرض" : "تمت إزالة العرض من المحفوظات");
    } catch {
      toast.error("تعذر حفظ العرض حالياً");
    }
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header مع شعار محفل الكبير */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#EEE] px-4 py-3 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <MahfalLogo />
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleShare}
              className="text-[#666] hover:text-[var(--mahfal-primary)]"
            >
              <Share2 className="w-5 h-5" />
            </Button>
            <Link href="/souq/offers">
              <Button variant="ghost" size="sm" className="text-[var(--mahfal-primary)]">
                <ArrowRight className="w-4 h-4 ml-1" />
                العروض
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* صورة العرض الكبيرة */}
        <div className="relative rounded-2xl overflow-hidden mb-6 shadow-lg">
          <div className="aspect-[16/9] bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--mahfal-primary)]/5">
            {offer.imageUrl ? (
              <img 
                src={offer.imageUrl} 
                alt={offer.title} 
                className="w-full h-full object-cover"
              />
            ) : offer.facilityLogo ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-white">
                <img 
                  src={offer.facilityLogo} 
                  alt={offer.facilityName} 
                  className="w-32 h-32 object-contain"
                />
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Gift className="w-24 h-24 text-[var(--mahfal-primary)]/30" />
              </div>
            )}
          </div>

          {/* شارات العرض */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            {offer.discountPercent && (
              <Badge className="bg-[var(--mahfal-primary)] text-white text-lg px-3 py-1.5 shadow-lg">
                <Percent className="w-4 h-4 ml-1" />
                خصم {toArabicNumber(offer.discountPercent)}%
              </Badge>
            )}
            {isUrgent && (
              <Badge className="bg-red-500 text-white px-3 py-1.5 shadow-lg animate-pulse">
                <Flame className="w-4 h-4 ml-1" />
                {offer.urgencyMessage}
              </Badge>
            )}
          </div>

          {/* شارة التوثيق */}
          {offer.facilityIsVerified && (
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-lg">
              <BadgeCheck className="w-5 h-5 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-medium text-[var(--mahfal-primary)]">موثق</span>
            </div>
          )}
        </div>

        {/* معلومات العرض */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-3">{offer.title}</h1>
          
          {offer.description && (
            <p className="text-[#666] leading-relaxed mb-4">{offer.description}</p>
          )}

          {/* الأسعار */}
          <div className="flex items-center gap-4 mb-6 p-4 bg-[var(--mahfal-primary)]/5 rounded-xl">
            <div>
              <p className="text-sm text-[#666] mb-1">السعر بعد الخصم</p>
              <p className="text-3xl font-bold text-[var(--mahfal-primary)]">
                {toArabicNumber(offer.discountedPrice)} <span className="text-lg">ر.س</span>
              </p>
            </div>
            {offer.originalPrice > 0 && (
              <div className="border-r border-[var(--mahfal-primary)]/20 pr-4">
                <p className="text-sm text-[#666] mb-1">السعر الأصلي</p>
                <p className="text-xl text-[#999] line-through">
                  {toArabicNumber(offer.originalPrice)} ر.س
                </p>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="mr-auto bg-green-100 text-green-700 px-3 py-2 rounded-lg">
                <p className="text-sm">توفير</p>
                <p className="font-bold">{toArabicNumber(discountAmount)} ر.س</p>
              </div>
            )}
          </div>

          {/* مدة العرض */}
          <div className="flex items-center gap-3 p-4 rounded-xl mb-4" style={{ backgroundColor: `${offer.urgencyColor}10` }}>
            {isUrgent ? (
              <Zap className="w-6 h-6" style={{ color: offer.urgencyColor }} />
            ) : (
              <Timer className="w-6 h-6" style={{ color: offer.urgencyColor }} />
            )}
            <div>
              <p className="font-medium" style={{ color: offer.urgencyColor }}>
                {offer.urgencyMessage}
              </p>
              <p className="text-sm text-[#666]">
                ينتهي في {format(new Date(offer.validUntil), "d MMMM yyyy", { locale: ar })}
              </p>
            </div>
          </div>

          {/* الشروط والأحكام */}
          {offer.terms && (
            <div className="p-4 bg-[var(--color-bg-light)] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-5 h-5 text-[#666]" />
                <h3 className="font-medium text-foreground">شروط العرض</h3>
              </div>
              <p className="text-sm text-[#666] leading-relaxed">{offer.terms}</p>
            </div>
          )}
        </div>

        {/* معلومات المنشأة */}
        <Card className="mb-6 overflow-hidden">
          <CardContent className="p-0">
            <Link href={`/facility/${offer.facilityId}`}>
              <div className="p-6 hover:bg-background transition-colors cursor-pointer">
                <div className="flex items-start gap-4">
                  {/* شعار المنشأة */}
                  <div className="w-20 h-20 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {offer.facilityLogo ? (
                      <img 
                        src={offer.facilityLogo} 
                        alt={offer.facilityName} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 className="w-10 h-10 text-[var(--mahfal-primary)]/50" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold text-foreground">{offer.facilityName}</h3>
                      {offer.facilityIsVerified && (
                        <BadgeCheck className="w-5 h-5 text-[var(--mahfal-primary)]" />
                      )}
                    </div>

                    {/* التقييم والحجوزات */}
                    <div className="flex items-center gap-4 mb-3">
                      {offer.facilityRating > 0 && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                          <span className="font-medium">{offer.facilityRating.toFixed(1)}</span>
                        </div>
                      )}
                      {offer.facilityTotalBookings > 0 && (
                        <div className="flex items-center gap-1 text-[#666]">
                          <Users className="w-4 h-4" />
                          <span>{toArabicNumber(offer.facilityTotalBookings)} حجز</span>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-[var(--mahfal-primary)] flex items-center gap-1">
                      عرض صفحة المنشأة
                      <ExternalLink className="w-4 h-4" />
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>

        {/* أزرار الإجراءات */}
        <div className="sticky bottom-4 bg-white rounded-2xl p-4 shadow-lg border border-[#EEE]">
          <div className="flex gap-3">
            <Link href={`/facility/${offer.facilityId}`} className="flex-1">
              <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)] h-12 text-lg">
                <Calendar className="w-5 h-5 ml-2" />
                احجز الآن
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="icon"
              className="h-12 w-12 border-[var(--mahfal-primary)] text-[var(--mahfal-primary)]"
              onClick={handleToggleSave}
              aria-label={isSaved ? "إزالة من المحفوظات" : "حفظ العرض"}
            >
              <Heart className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#EEE] py-8 mt-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <MahfalLogo />
          <p className="text-sm text-[#666] mt-4">
            © {new Date().getFullYear()} محفل - جميع الحقوق محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
}
