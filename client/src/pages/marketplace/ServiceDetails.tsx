import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowLeft, MapPin, Star, Calendar, Clock, Phone, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { souqBookingDraft } from "@/lib/preauthDraft";

export default function ServiceDetails() {
  const [, params] = useRoute<{ id: string }>("/souq/services/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const serviceId = params?.id ? parseInt(params.id) : 0;

  const { data: service, isLoading } = trpc.marketplace.getServiceById.useQuery(
    { id: serviceId },
    { enabled: serviceId > 0 }
  );

  const createBookingMutation = trpc.marketplace.createBooking.useMutation({
    onSuccess: () => {
      toast({
        title: "تم إنشاء الحجز بنجاح",
        description: "سيتم التواصل معك قريباً",
      });
      navigate("/souq");
    },
    onError: (error) => {
      toast({
        title: "فشل إنشاء الحجز",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleBooking = () => {
    if (!user) {
      // نحفظ مسودة الحجز ونرجع المستخدم بعد تسجيل الدخول لنفس الصفحة
      const now = Date.now();
      const tomorrow = now + 24 * 60 * 60 * 1000;
      souqBookingDraft.set({
        serviceId,
        startDate: now,
        endDate: tomorrow,
        notes: "حجز من السوق",
      });
      const returnTo = `${window.location.pathname}?autobook=1`;
      window.location.href = `${getLoginUrl('souq')}?returnTo=${encodeURIComponent(returnTo)}`;
      return;
    }

    // حجز بسيط لمدة يوم واحد (اليوم)
    const now = Date.now();
    const tomorrow = now + 24 * 60 * 60 * 1000;

    createBookingMutation.mutate({
      serviceId,
      startDate: now,
      endDate: tomorrow,
      notes: "حجز من السوق",
    });
  };

  // إذا رجع المستخدم بعد تسجيل الدخول، نفّذ الحجز من المسودة تلقائياً
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const autobook = urlParams.get("autobook") === "1";
    if (!user || !autobook) return;
    if (createBookingMutation.isPending) return;

    const draft = souqBookingDraft.get();
    if (!draft || draft.serviceId !== serviceId) return;

    // تنظيف الباراميتر من العنوان بدون إعادة تحميل
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, "", cleanUrl);

    souqBookingDraft.clear();
    createBookingMutation.mutate({
      serviceId: draft.serviceId,
      startDate: draft.startDate,
      endDate: draft.endDate,
      notes: draft.notes || "حجز من السوق",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, serviceId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--souq-primary)] mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">الخدمة غير موجودة</h2>
          <Button onClick={() => navigate("/souq/services")}>العودة للخدمات</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <Button variant="ghost" onClick={() => navigate("/souq/services")} className="gap-2">
            <ArrowLeft className="w-5 h-5" />
            العودة للخدمات
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            <Card className="p-0 overflow-hidden">
              <div className="relative h-96">
                <img
                  src={service.images?.[0] || "/placeholder.png"}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </Card>

            {/* Details */}
            <Card className="p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{service.title}</h1>
              
              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{service.city}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-gray-900">{service.rating}</span>
                  <span className="text-gray-500">({service.totalReviews} تقييم)</span>
                </div>
              </div>

              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold mb-3">الوصف</h3>
                <p className="text-gray-700 leading-relaxed">{service.description}</p>
              </div>

              {service.features && service.features.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xl font-semibold mb-3">المميزات</h3>
                  <ul className="grid grid-cols-2 gap-3">
                    {service.features.map((feature: string, index: number) => (
                      <li key={index} className="flex items-center gap-2 text-gray-700">
                        <span className="w-2 h-2 bg-[var(--souq-primary)] rounded-full"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>

            {/* Supplier Info */}
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">معلومات المورد</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{service.supplierName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{service.supplierPhone}</span>
                </div>
                {service.supplierEmail && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">{service.supplierEmail}</span>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <div className="mb-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {service.pricePerDay} ر.س
                  <span className="text-base font-normal text-gray-600"> / يوم</span>
                </div>
                {service.pricePerHour && (
                  <div className="text-lg text-gray-600">
                    أو {service.pricePerHour} ر.س / ساعة
                  </div>
                )}
              </div>

              {service.capacity && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-gray-700">
                    <User className="w-5 h-5" />
                    <span>السعة: {service.capacity} شخص</span>
                  </div>
                </div>
              )}

              <Button
                onClick={handleBooking}
                disabled={createBookingMutation.isPending}
                className="w-full bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-hover)] text-white py-6 text-lg"
              >
                {createBookingMutation.isPending ? "جاري الحجز..." : "احجز الآن"}
              </Button>

              <p className="text-sm text-gray-500 text-center mt-4">
                سيتم التواصل معك لتأكيد الحجز
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
