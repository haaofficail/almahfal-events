/**
 * صفحة مراجعة الحجز - منصة محفل
 * تعرض ملخص شامل للحجز قبل التأكيد النهائي
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { 
  CheckCircle, 
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  Package,
  Tag,
  CreditCard,
  FileText,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Edit2,
  Shield,
  Gift,
  HelpCircle,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { toast } from "sonner";
import { ar } from "date-fns/locale";
import { format } from "date-fns";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

interface BookingReviewData {
  serviceId: number;
  startDate: number;
  endDate: number;
  notes?: string;
  couponCode?: string;
  selectedAddons: Record<number, number>;
  questionAnswers: Record<number, string>;
  customFieldAnswers: Record<number, any>;
  selectedProviderId?: number;
  eventId?: number;
  newEventName?: string;
}

export default function BookingReview() {
  const { id } = useParams() as { id: string };
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingData, setBookingData] = useState<BookingReviewData | null>(null);

  // جلب بيانات الحجز من sessionStorage
  useEffect(() => {
    const savedData = sessionStorage.getItem(`booking_${id}`);
    if (savedData) {
      try {
        setBookingData(JSON.parse(savedData));
      } catch {
        toast.error("خطأ في تحميل بيانات الحجز");
        navigate(`/book/${id}`);
      }
    } else {
      toast.error("لم يتم العثور على بيانات الحجز");
      navigate(`/book/${id}`);
    }
  }, [id, navigate]);

  // جلب بيانات الخدمة
  const { data: service, isLoading: serviceLoading } = trpc.services.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  // جلب الإضافات
  const { data: addons } = trpc.addons.getByService.useQuery(
    { serviceId: Number(id) },
    { enabled: !!id }
  );

  // جلب الأسئلة المخصصة
  const { data: customFields } = trpc.customFields.getByService.useQuery(
    { serviceId: Number(id), scope: 'booking' },
    { enabled: !!id }
  );

  // جلب بيانات الكوبون
  const [couponData, setCouponData] = useState<{ discountAmount?: number } | null>(null);
  
  // التحقق من الكوبون عند تحميل الصفحة
  useEffect(() => {
    if (bookingData?.couponCode && service) {
      // حساب الخصم بشكل بسيط (يمكن تحسينه لاحقاً)
      setCouponData({ discountAmount: 0 });
    }
  }, [bookingData?.couponCode, service]);

  // إنشاء الحجز
  const createBooking = trpc.booking.create.useMutation({
    onSuccess: (data) => {
      // حفظ إجابات الأسئلة المخصصة
      if (bookingData?.customFieldAnswers && Object.keys(bookingData.customFieldAnswers).length > 0) {
        saveCustomFieldAnswers.mutate({
          bookingId: data.bookingId || 0,
          answers: Object.entries(bookingData.customFieldAnswers).map(([fieldId, value]) => ({
            fieldId: Number(fieldId),
            textValue: typeof value === 'string' ? value : undefined,
            numberValue: typeof value === 'number' ? value : undefined,
            selectedOptions: Array.isArray(value) ? value : undefined,
          })),
        });
      }
      
      // مسح بيانات الحجز من sessionStorage
      sessionStorage.removeItem(`booking_${id}`);
      
      toast.success("تم إنشاء الحجز بنجاح!");
      navigate(`/payment/${data.bookingId}`);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الحجز");
      setIsSubmitting(false);
    },
  });

  // حفظ إجابات الأسئلة المخصصة
  const saveCustomFieldAnswers = trpc.customFields.saveBookingAnswers.useMutation();

  // حساب عدد الأيام
  function calculateDays() {
    if (!bookingData?.startDate || !bookingData?.endDate) return 0;
    const diff = bookingData.endDate - bookingData.startDate;
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  }

  // حساب المجموع الجزئي
  function calculateSubtotal() {
    const days = calculateDays();
    if (days <= 0 || !service) return 0;
    return days * Number(service.pricePerDay);
  }

  // حساب مجموع الإضافات
  function calculateAddonsTotal() {
    if (!addons || !bookingData?.selectedAddons) return 0;
    return Object.entries(bookingData.selectedAddons).reduce((total, [addonId, quantity]) => {
      const addon = addons.find((a: any) => a.id === Number(addonId));
      if (addon && quantity > 0) {
        return total + (Number(addon.price) * quantity);
      }
      return total;
    }, 0);
  }

  // حساب مجموع الأسئلة المسعرة
  function calculateCustomFieldsTotal() {
    if (!customFields || !bookingData?.customFieldAnswers) return 0;
    return customFields.reduce((total: number, field: any) => {
      if (field.isPriced && field.price) {
        const answer = bookingData.customFieldAnswers[field.id];
        if (answer !== undefined && answer !== null && answer !== '') {
          if (field.pricingType === 'per_unit' && typeof answer === 'number') {
            return total + (Number(field.price) * answer);
          } else {
            return total + Number(field.price);
          }
        }
      }
      return total;
    }, 0);
  }

  // حساب المجموع الكلي
  function calculateTotal() {
    const subtotal = calculateSubtotal();
    const addonsTotal = calculateAddonsTotal();
    const customFieldsTotal = calculateCustomFieldsTotal();
    const totalBeforeDiscount = subtotal + addonsTotal + customFieldsTotal;
    
    if (couponData?.discountAmount) {
      return totalBeforeDiscount - couponData.discountAmount;
    }
    
    return totalBeforeDiscount;
  }

  // إرسال الحجز
  const handleSubmit = async () => {
    if (!bookingData || !service) return;

    setIsSubmitting(true);

    try {
      // تحضير الإضافات
      const addonsArray = Object.entries(bookingData.selectedAddons || {})
        .filter(([_, qty]) => qty > 0)
        .map(([addonId, quantity]) => ({
          addonId: Number(addonId),
          quantity,
        }));

      await createBooking.mutateAsync({
        serviceId: Number(id),
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
        notes: bookingData.notes,
        couponCode: bookingData.couponCode,
        providerId: bookingData.selectedProviderId,
        eventId: bookingData.eventId,
        eventName: bookingData.newEventName,
      });
    } catch (error) {
      setIsSubmitting(false);
    }
  };

  // تنسيق إجابة السؤال المخصص
  function formatCustomFieldAnswer(field: any, value: any): string {
    if (value === undefined || value === null || value === '') return '-';
    
    switch (field.fieldType) {
      case 'date':
        return format(new Date(value), 'dd MMMM yyyy', { locale: ar });
      case 'dropdown':
      case 'text':
        return value;
      case 'multi_select':
        return Array.isArray(value) ? value.join('، ') : value;
      case 'number':
        return toArabicNumber(Number(value));
      case 'location':
        return typeof value === 'object' ? value.address : value;
      default:
        return String(value);
    }
  }

  if (authLoading || serviceLoading || !bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[var(--mahfal-primary)] mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل بيانات الحجز...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">الخدمة غير موجودة</h2>
          <Button onClick={() => navigate('/services')}>
            العودة للخدمات
          </Button>
        </div>
      </div>
    );
  }

  const days = calculateDays();
  const subtotal = calculateSubtotal();
  const addonsTotal = calculateAddonsTotal();
  const customFieldsTotal = calculateCustomFieldsTotal();
  const total = calculateTotal();
  const startDate = new Date(bookingData.startDate);
  const endDate = new Date(bookingData.endDate);

  // الإضافات المختارة
  const selectedAddonsList = addons?.filter((addon: any) => 
    bookingData.selectedAddons[addon.id] && bookingData.selectedAddons[addon.id] > 0
  ) || [];

  // الأسئلة المجابة
  const answeredFields = customFields?.filter((field: any) => {
    const answer = bookingData.customFieldAnswers?.[field.id];
    return answer !== undefined && answer !== null && answer !== '';
  }) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-32">
      {/* Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(`/book/${id}`)}
                className="rounded-xl"
              >
                <ArrowRight className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">مراجعة الحجز</h1>
                <p className="text-sm text-gray-500">تأكد من جميع التفاصيل قبل التأكيد</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                الخطوة الأخيرة
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* معلومات الخدمة */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] p-6 text-white">
              <div className="flex items-start gap-4">
                {service.images && service.images[0] && (
                  <img
                    src={service.images[0].imageUrl}
                    alt={(service as any).nameAr || service.title}
                    className="w-24 h-24 rounded-xl object-cover border-2 border-white/20"
                  />
                )}
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-1">{(service as any).nameAr || service.title}</h2>
                  <p className="text-white/80 text-sm line-clamp-2">{service.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-sm text-white/70">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {service.location || 'غير محدد'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Tag className="w-4 h-4" />
                      {toArabicNumber(Number(service.pricePerDay))} ر.س/يوم
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate(`/book/${id}`)}
                  className="text-white hover:bg-white/10 rounded-xl"
                >
                  <Edit2 className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </Card>

          {/* تفاصيل الحجز */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[var(--mahfal-primary)]" />
                تفاصيل الحجز
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">تاريخ البداية</p>
                  <p className="text-lg font-bold text-gray-900">
                    {format(startDate, 'dd MMMM yyyy', { locale: ar })}
                  </p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">تاريخ النهاية</p>
                  <p className="text-lg font-bold text-gray-900">
                    {format(endDate, 'dd MMMM yyyy', { locale: ar })}
                  </p>
                </div>
                <div className="text-center p-4 bg-[var(--mahfal-primary)]/5 rounded-xl border border-[var(--mahfal-primary)]/20">
                  <p className="text-sm text-[var(--mahfal-primary)] mb-1">المدة الإجمالية</p>
                  <p className="text-2xl font-bold text-[var(--mahfal-primary)]">
                    {toArabicNumber(days)} يوم
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* الإضافات المختارة */}
          {selectedAddonsList.length > 0 && (
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  الإضافات المختارة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedAddonsList.map((addon: any) => {
                    const qty = bookingData.selectedAddons[addon.id];
                    const addonTotal = Number(addon.price) * qty;
                    return (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                            <Gift className="w-5 h-5 text-[var(--mahfal-primary)]" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{addon.nameAr}</p>
                            <p className="text-sm text-gray-500">
                              {toArabicNumber(Number(addon.price))} ر.س × {toArabicNumber(qty)}
                            </p>
                          </div>
                        </div>
                        <p className="font-bold text-[var(--mahfal-primary)]">
                          {toArabicNumber(addonTotal)} ر.س
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* الأسئلة المخصصة */}
          {answeredFields.length > 0 && (
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  المعلومات الإضافية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {answeredFields.map((field: any) => {
                    const answer = bookingData.customFieldAnswers?.[field.id];
                    return (
                      <div
                        key={field.id}
                        className="flex items-start justify-between p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{field.label}</p>
                          <p className="text-gray-600 mt-1">
                            {formatCustomFieldAnswer(field, answer)}
                          </p>
                        </div>
                        {field.isPriced && field.price && (
                          <p className="font-bold text-[var(--mahfal-primary)] mr-4">
                            +{toArabicNumber(
                              field.pricingType === 'per_unit' && typeof answer === 'number'
                                ? Number(field.price) * answer
                                : Number(field.price)
                            )} ر.س
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* ملاحظات */}
          {bookingData.notes && (
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  ملاحظات إضافية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-xl">
                  {bookingData.notes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* ملخص التكلفة */}
          <Card className="border-0 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] text-white rounded-t-xl">
              <CardTitle className="text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                ملخص التكلفة
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {/* السعر الأساسي */}
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    {toArabicNumber(Number(service.pricePerDay))} ر.س × {toArabicNumber(days)} يوم
                  </span>
                  <span className="font-medium">{toArabicNumber(subtotal)} ر.س</span>
                </div>

                {/* الإضافات */}
                {addonsTotal > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">الإضافات</span>
                    <span className="font-medium">{toArabicNumber(addonsTotal)} ر.س</span>
                  </div>
                )}

                {/* الأسئلة المسعرة */}
                {customFieldsTotal > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">رسوم إضافية</span>
                    <span className="font-medium">{toArabicNumber(customFieldsTotal)} ر.س</span>
                  </div>
                )}

                {/* الكوبون */}
                {couponData?.discountAmount && (
                  <div className="flex justify-between items-center text-green-600">
                    <span className="flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      خصم الكوبون ({bookingData.couponCode})
                    </span>
                    <span className="font-medium">-{toArabicNumber(couponData.discountAmount)} ر.س</span>
                  </div>
                )}

                {/* التأمين */}
                {service.deposit && Number(service.deposit) > 0 && (
                  <div className="flex justify-between items-center text-amber-600">
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      التأمين (مسترد)
                    </span>
                    <span className="font-medium">{toArabicNumber(Number(service.deposit))} ر.س</span>
                  </div>
                )}

                {/* الخط الفاصل */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-lg font-bold text-gray-900">المجموع الكلي</span>
                    <div className="text-left">
                      <span className="text-3xl font-bold text-[var(--mahfal-primary)]">
                        {toArabicNumber(total)}
                      </span>
                      <span className="text-sm text-gray-500 mr-1">ر.س</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات الضمان */}
          <Card className="border-0 shadow-lg bg-green-50 border-green-200">
            <CardContent className="py-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900">حجزك محمي</h3>
                  <p className="text-sm text-green-700">
                    جميع الحجوزات مؤمنة ومحمية. يمكنك الإلغاء أو التعديل وفقاً لسياسة الإلغاء.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* شريط التأكيد الثابت */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-100 shadow-2xl z-50">
        <div className="container py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">المجموع الكلي</p>
              <p className="text-2xl font-bold text-[var(--mahfal-primary)]">
                {toArabicNumber(total)} <span className="text-sm font-normal text-gray-500">ر.س</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => navigate(`/book/${id}`)}
                className="h-12 px-6"
              >
                <ArrowRight className="w-4 h-4 ml-2" />
                تعديل
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="h-12 px-8 bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)] text-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 ml-2" />
                    تأكيد الحجز والدفع
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
