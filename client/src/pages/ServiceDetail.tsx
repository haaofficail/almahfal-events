/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تفاصيل الخدمة - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال (80% من المستخدمين)
 * مقاسات مريحة تعطي شعور بالسيطرة والإلمام
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { 
  Star, MapPin, Phone, Mail, Calendar, 
  Users, CheckCircle, ArrowRight, Clock, Maximize2,
  Home, Store, Plus, User
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "wouter";
import { MapView } from "@/components/Map";
import { getLoginUrl } from "@/const";
import { ImageLightbox } from "@/components/ImageLightbox";
import { ReviewSection } from "@/components/ReviewSection";
import { SimilarServices } from "@/components/SimilarServices";
import { PaymentMethodsInline, CompactPaymentBadge } from "@/components/PaymentMethodsIcons";

export default function ServiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { data: service, isLoading } = trpc.services.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="animate-spin w-8 h-8 border-3 border-[var(--mahfal-primary)] border-t-transparent rounded-full mx-auto" />
          <p className="text-xs text-gray-500">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <p className="text-sm text-gray-500 mb-3">الخدمة غير موجودة</p>
            <Link href="/services">
              <Button size="sm" className="bg-[var(--mahfal-primary)] hover:bg-[#6d1029] h-8 text-xs">
                العودة للخدمات
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const features = service.features ? JSON.parse(service.features) : [];
  const images = service.images && service.images.length > 0 
    ? service.images 
    : [{ id: 0, imageUrl: '', isPrimary: true, displayOrder: 0 }];

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Lightbox */}
      {lightboxOpen && images[0].imageUrl && (
        <ImageLightbox
          images={images.filter(img => img.imageUrl)}
          currentIndex={selectedImage}
          onClose={() => setLightboxOpen(false)}
          onNext={() => setSelectedImage((prev) => (prev + 1) % images.length)}
          onPrevious={() => setSelectedImage((prev) => (prev - 1 + images.length) % images.length)}
        />
      )}

      {/* Header مضغوط */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="h-11 px-3 flex items-center justify-between">
          <Link href="/services">
            <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100">
              <ArrowRight className="w-4 h-4 text-[#333]" />
            </button>
          </Link>
          <h1 className="text-xs font-semibold text-[#1A1A1A] truncate max-w-[200px]">{service.title}</h1>
          <div className="w-8" />
        </div>
      </header>

      <main className="pb-32">
        {/* Image Gallery - مضغوط */}
        <section className="relative h-48 bg-gray-100">
          {images[0].imageUrl ? (
            <>
              <img 
                src={images[selectedImage]?.imageUrl || images[0].imageUrl}
                alt={service.title}
                className="w-full h-full object-cover"
                onClick={() => setLightboxOpen(true)}
              />
              {images.length > 1 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${
                        idx === selectedImage ? 'bg-white w-3' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              )}
              <button 
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center"
              >
                <Maximize2 className="w-3.5 h-3.5 text-white" />
              </button>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5 flex items-center justify-center">
              <Calendar className="w-12 h-12 text-[var(--mahfal-primary)]/30" />
            </div>
          )}
        </section>

        {/* Service Info - مضغوط */}
        <section className="px-3 py-3">
          <div className="bg-white rounded-xl shadow-sm p-3">
            {/* Title & Rating */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <h1 className="text-sm font-bold text-[#1A1A1A] mb-1">{service.title}</h1>
                <div className="flex items-center gap-2 text-[10px] text-gray-500">
                  {service.location && (
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3 h-3" />
                      {service.location}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-center bg-amber-50 rounded-lg px-2 py-1.5 flex-shrink-0">
                <div className="flex items-center gap-0.5">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-600">{Number(service.rating || 0).toFixed(1)}</span>
                </div>
                <p className="text-[9px] text-gray-500">{service.totalReviews} تقييم</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-[11px] text-gray-600 leading-relaxed mb-3">{service.description}</p>

            {/* Stats */}
            <div className="flex items-center gap-4 py-2 border-t border-gray-100">
              {service.capacity && (
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                    <Users className="w-3 h-3 text-[var(--mahfal-primary)]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold leading-none">{service.capacity}</p>
                    <p className="text-[9px] text-gray-500">شخص</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Calendar className="w-3 h-3 text-green-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold leading-none">{service.totalBookings}</p>
                  <p className="text-[9px] text-gray-500">حجز</p>
                </div>
              </div>
            </div>

            {/* Features */}
            {features.length > 0 && (
              <div className="pt-2 border-t border-gray-100">
                <h4 className="text-[10px] font-bold text-gray-700 mb-1.5">المميزات</h4>
                <div className="flex flex-wrap gap-1">
                  {features.slice(0, 6).map((feature: string, idx: number) => (
                    <span key={idx} className="inline-flex items-center gap-0.5 text-[9px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      <CheckCircle className="w-2.5 h-2.5 text-green-600" />
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Supplier Info - مضغوط */}
        <section className="px-3 pb-3">
          <div className="bg-white rounded-xl shadow-sm p-3">
            <h4 className="text-[10px] font-bold text-gray-700 mb-2">معلومات المورّد</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[10px]">
                <Users className="w-3 h-3 text-gray-400" />
                <span className="font-medium">{service.supplierName}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <Phone className="w-3 h-3 text-gray-400" />
                <a href={`tel:${service.supplierPhone}`} className="text-[var(--mahfal-primary)]">
                  {service.supplierPhone}
                </a>
              </div>
              {service.supplierEmail && (
                <div className="flex items-center gap-2 text-[10px]">
                  <Mail className="w-3 h-3 text-gray-400" />
                  <a href={`mailto:${service.supplierEmail}`} className="text-[var(--mahfal-primary)]">
                    {service.supplierEmail}
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Map - مضغوط */}
        {service.latitude && service.longitude && (
          <section className="px-3 pb-3">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-3 border-b border-gray-100">
                <h4 className="text-[10px] font-bold text-gray-700">الموقع</h4>
                <p className="text-[9px] text-gray-500">{service.location}</p>
              </div>
              <div className="h-40">
                <MapView
                  onMapReady={(map: any) => {
                    const google = (window as any).google;
                    const position = {
                      lat: Number(service.latitude),
                      lng: Number(service.longitude)
                    };
                    new google.maps.Marker({ position, map, title: service.title });
                    map.setCenter(position);
                    map.setZoom(15);
                  }}
                />
              </div>
            </div>
          </section>
        )}

        {/* Reviews */}
        <section className="px-3 pb-3">
          <ReviewSection serviceId={service.id} />
        </section>

        {/* Similar Services */}
        <section className="px-3 pb-3">
          <SimilarServices categoryId={service.categoryId} currentServiceId={service.id} />
        </section>
      </main>

      {/* Fixed Booking Bar - مضغوط */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
        <div className="px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            {/* Price */}
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-[var(--mahfal-primary)]">{service.pricePerDay}</span>
                <span className="text-[10px] text-gray-500">ر.س / يوم</span>
              </div>
              {service.deposit && (
                <p className="text-[9px] text-gray-500">التأمين: {service.deposit} ر.س</p>
              )}
            </div>

            {/* Book Button */}
            {user ? (
              service.isAvailable ? (
                <Link href={`/booking/${service.id}`}>
                  <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6d1029] h-10 px-6 text-sm rounded-lg">
                    <Calendar className="w-4 h-4 ml-1.5" />
                    احجز الآن
                  </Button>
                </Link>
              ) : (
                <Button className="h-10 px-6 text-sm rounded-lg" disabled>
                  غير متاح
                </Button>
              )
            ) : (
              <a href={getLoginUrl()}>
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6d1029] h-10 px-6 text-sm rounded-lg">
                  سجل للحجز
                </Button>
              </a>
            )}
          </div>

          {/* Trust Badges & Payment */}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-3 text-[9px] text-green-600">
              <span className="flex items-center gap-0.5">
                <CheckCircle className="w-3 h-3" />
                تأكيد فوري
              </span>
              <span className="flex items-center gap-0.5">
                <CheckCircle className="w-3 h-3" />
                إلغاء مجاني
              </span>
            </div>
            <CompactPaymentBadge />
          </div>
        </div>
      </div>
    </div>
  );
}
