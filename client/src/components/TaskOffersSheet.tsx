import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Clock, Tag, ExternalLink, Check, Sparkles, ShoppingCart } from "lucide-react";
import { useLocation } from "wouter";

interface TaskOffer {
  id: number;
  title: string;
  description: string | null;
  originalPrice: string | null;
  discountedPrice: string;
  discountPercent: number | null;
  validUntil: Date;
  images: string | null;
  facility: {
    id: number | null;
    name: string;
    rating: string | null;
    city: string | null;
  } | null;
}

interface TaskOffersSheetProps {
  isOpen: boolean;
  onClose: () => void;
  taskCategory: string;
  taskName: string;
  onSelectOffer: (offer: TaskOffer) => void;
  selectedOfferId?: number | null;
}

export default function TaskOffersSheet({
  isOpen,
  onClose,
  taskCategory,
  taskName,
  onSelectOffer,
  selectedOfferId,
}: TaskOffersSheetProps) {
  const { data: offers, isLoading } = trpc.marketplace.getOffersForTaskCategory.useQuery(
    { taskCategory, limit: 10 },
    { enabled: isOpen }
  );

  const formatPrice = (price: string | null) => {
    if (!price) return "0";
    return Math.round(parseFloat(price)).toLocaleString("ar-SA");
  };

  const getFirstImage = (images: string | null) => {
    if (!images) return null;
    try {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : null;
    } catch {
      return null;
    }
  };

  const getDaysRemaining = (validUntil: Date) => {
    const now = new Date();
    const diff = new Date(validUntil).getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 text-right">
            <Sparkles className="w-5 h-5 text-[var(--mahfal-primary)]" />
            عروض مناسبة لـ "{taskName}"
          </SheetTitle>
          <SheetDescription className="text-right">
            اختر من العروض المتاحة لإضافتها لمهمتك
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-32 rounded-lg mb-2" />
                <div className="bg-gray-200 h-4 w-3/4 rounded mb-1" />
                <div className="bg-gray-200 h-4 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : offers && offers.length > 0 ? (
          <div className="space-y-4">
            {offers.map((offer) => {
              const isSelected = selectedOfferId === offer.id;
              const image = getFirstImage(offer.images);
              const daysRemaining = getDaysRemaining(new Date(offer.validUntil));
              const discountPercent = offer.originalPrice
                ? Math.round(
                    ((parseFloat(offer.originalPrice) - parseFloat(offer.discountedPrice)) /
                      parseFloat(offer.originalPrice)) *
                      100
                  )
                : 0;

              return (
                <div
                  key={offer.id}
                  className={`border rounded-xl overflow-hidden transition-all ${
                    isSelected
                      ? "border-[var(--mahfal-primary)] ring-2 ring-[var(--mahfal-primary)]/20 bg-[var(--mahfal-primary)]/5"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                  }`}
                >
                  {/* صورة العرض */}
                  <div className="relative h-32 bg-gradient-to-br from-gray-100 to-gray-50">
                    {image ? (
                      <img
                        src={image}
                        alt={offer.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Tag className="w-12 h-12 text-gray-300" />
                      </div>
                    )}
                    
                    {/* شارة الخصم */}
                    {discountPercent > 0 && (
                      <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                        خصم {discountPercent}%
                      </Badge>
                    )}
                    
                    {/* الوقت المتبقي */}
                    {daysRemaining <= 7 && daysRemaining > 0 && (
                      <Badge className="absolute top-2 left-2 bg-orange-500 text-white">
                        <Clock className="w-3 h-3 ml-1" />
                        {daysRemaining} يوم متبقي
                      </Badge>
                    )}
                  </div>

                  {/* تفاصيل العرض */}
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">
                      {offer.title}
                    </h3>
                    
                    {offer.facility && (
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                        <span>{offer.facility.name}</span>
                        {offer.facility.rating && parseFloat(offer.facility.rating) > 0 && (
                          <span className="flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            {parseFloat(offer.facility.rating).toFixed(1)}
                          </span>
                        )}
                        {offer.facility.city && (
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" />
                            {offer.facility.city}
                          </span>
                        )}
                      </div>
                    )}

                    {offer.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                        {offer.description}
                      </p>
                    )}

                    {/* السعر */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-[var(--mahfal-primary)]">
                          {formatPrice(offer.discountedPrice)} ر.س
                        </span>
                        {offer.originalPrice && parseFloat(offer.originalPrice) > parseFloat(offer.discountedPrice) && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatPrice(offer.originalPrice)} ر.س
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={isSelected ? "default" : "outline"}
                          className={isSelected ? "bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]" : ""}
                          onClick={() => onSelectOffer(offer as any)}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-4 h-4 ml-1" />
                              تم الاختيار
                            </>
                          ) : (
                            "اختيار"
                          )}
                        </Button>
                        {offer.facility?.id && (
                          <Button
                            size="sm"
                            variant="default"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => window.location.href = `/booking/${offer.facility?.id}`}
                          >
                            <ShoppingCart className="w-4 h-4 ml-1" />
                            احجز
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              لا توجد عروض متاحة حالياً
            </h3>
            <p className="text-gray-500 text-sm mb-4">
              لم نجد عروض مناسبة لهذه المهمة في الوقت الحالي
            </p>
            <Button variant="outline" onClick={onClose}>
              إغلاق
            </Button>
          </div>
        )}

        {/* زر تصفح السوق */}
        {offers && offers.length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => window.open("/marketplace", "_blank")}
            >
              <ExternalLink className="w-4 h-4 ml-2" />
              تصفح جميع العروض في السوق
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
