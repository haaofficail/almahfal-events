/**
 * صفحة الحجز الكاملة - منصة محفل
 * تتضمن: تقويم مع التواريخ المحجوزة، التحقق من التوافر، ربط بالمناسبة
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { 
  Calendar as CalendarIcon, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight,
  Tag,
  Plus,
  Minus,
  Sparkles,
  CalendarDays,
  Clock,
  MapPin,
  User,
  Phone,
  ShoppingCart
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";
import { ar } from "date-fns/locale";
import { format, isSameDay, isWithinInterval, startOfDay, endOfDay } from "date-fns";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

export default function BookingNew() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  // حالة التواريخ
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // حالة النموذج
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<Record<number, number>>({});
  
  // ربط بالمناسبة
  const [linkToEvent, setLinkToEvent] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<number | undefined>();
  const [newEventName, setNewEventName] = useState("");

  // جلب بيانات الخدمة
  const { data: service, isLoading } = trpc.services.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  // جلب التواريخ المحجوزة للشهر الحالي
  const { data: bookedDates } = trpc.booking.getBookedDates.useQuery(
    {
      serviceId: Number(id),
      month: currentMonth.getMonth() + 1,
      year: currentMonth.getFullYear(),
    },
    { enabled: !!id }
  );

  // التحقق من التوافر
  const { data: availabilityData, isLoading: isCheckingAvailability } = trpc.booking.checkAvailability.useQuery(
    {
      serviceId: Number(id),
      startDate: startDate ? startDate.getTime() : 0,
      endDate: endDate ? endDate.getTime() : 0,
      quantity: 1,
    },
    { enabled: !!startDate && !!endDate && !!id }
  );
  
  // جلب الإضافات
  const { data: addons } = trpc.addons.getByService.useQuery(
    { serviceId: Number(id) },
    { enabled: !!id }
  );

  // جلب الإعدادات المتقدمة للخدمة (أسئلة، خصومات، عربون، إضافات متقدمة)
  const { data: advancedSettings } = trpc.serviceAdvanced.getAllAdvancedSettings.useQuery(
    { serviceId: Number(id) },
    { enabled: !!id }
  );

  // جلب مقدمي الخدمة المرتبطين بالخدمة
  const { data: serviceProviders, isLoading: providersLoading } = trpc.providers.getByService.useQuery(
    { serviceId: Number(id) },
    { enabled: !!id }
  );

  // حالة اختيار مقدم الخدمة
  const [selectedProviderId, setSelectedProviderId] = useState<number | undefined>();

  // حالة إجابات الأسئلة المخصصة
  const [questionAnswers, setQuestionAnswers] = useState<Record<number, string>>({});

  // جلب مناسبات المستخدم
  const { data: userEventsData } = trpc.events.getMyEvents.useQuery(
    undefined,
    { enabled: !!user }
  );
  const userEvents = userEventsData?.events || [];

  // إنشاء الحجز
  const createBooking = trpc.booking.create.useMutation({
    onSuccess: (data) => {
      toast.success("تم إنشاء الحجز بنجاح!");
      setLocation(`/payment/${data.bookingId}`);
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الحجز");
      setIsSubmitting(false);
    },
  });
  
  const validateCoupon = trpc.coupons.validate.useMutation();

  // تحديد التواريخ المحجوزة
  const bookedDateRanges = useMemo(() => {
    if (!bookedDates) return [];
    return bookedDates.map((range: { start: number; end: number }) => ({
      start: new Date(range.start),
      end: new Date(range.end),
    }));
  }, [bookedDates]);

  // التحقق من أن التاريخ محجوز
  const isDateBooked = (date: Date): boolean => {
    return bookedDateRanges.some((range: { start: Date; end: Date }) => 
      isWithinInterval(date, { start: startOfDay(range.start), end: endOfDay(range.end) })
    );
  };

  // حساب عدد الأيام
  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const diff = endDate.getTime() - startDate.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  // حساب مجموع الإضافات
  const calculateAddonsTotal = () => {
    if (!addons) return 0;
    return Object.entries(selectedAddons).reduce((total, [addonId, quantity]) => {
      const addon = addons.find((a: any) => a.id === Number(addonId));
      if (addon) {
        return total + (Number(addon.price) * quantity);
      }
      return total;
    }, 0);
  };
  
  // حساب المجموع
  const calculateTotal = () => {
    const days = calculateDays();
    if (days <= 0 || !service) return 0;
    const subtotal = days * Number(service.pricePerDay);
    const addonsTotal = calculateAddonsTotal();
    const totalBeforeDiscount = subtotal + addonsTotal;
    
    if (appliedCoupon) {
      const discount = subtotal - appliedCoupon.finalAmount;
      return totalBeforeDiscount - discount;
    }
    
    return totalBeforeDiscount;
  };
  
  const getSubtotal = () => {
    const days = calculateDays();
    if (days <= 0 || !service) return 0;
    return days * Number(service.pricePerDay);
  };
  
  // تطبيق الكوبون
  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !service) {
      toast.error("يرجى إدخال كود الكوبون");
      return;
    }
    
    const subtotal = getSubtotal();
    if (subtotal <= 0) {
      toast.error("يرجى اختيار التواريخ أولاً");
      return;
    }
    
    setIsValidatingCoupon(true);
    
    try {
      const result = await validateCoupon.mutateAsync({
        code: couponCode,
        serviceId: service.id,
        categoryId: service.categoryId,
        orderAmount: subtotal,
      });
      
      setAppliedCoupon(result);
      toast.success(`تم تطبيق الكوبون! خصم ${toArabicNumber(result.discountAmount)} ريال`);
    } catch (error: any) {
      toast.error(error.message || "الكوبون غير صالح");
      setAppliedCoupon(null);
    } finally {
      setIsValidatingCoupon(false);
    }
  };
  
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    toast.success("تم إزالة الكوبون");
  };

  // إرسال الحجز
  const handleSubmit = async () => {
    if (!startDate || !endDate || !service) {
      toast.error("يرجى اختيار تاريخ البداية والنهاية");
      return;
    }

    if (endDate < startDate) {
      toast.error("تاريخ النهاية يجب أن يكون بعد تاريخ البداية");
      return;
    }

    if (!availabilityData?.available) {
      toast.error(availabilityData?.reason || "الخدمة غير متاحة في التواريخ المحددة");
      return;
    }

    setIsSubmitting(true);
    
    createBooking.mutate({
      serviceId: service.id,
      startDate: startDate.getTime(),
      endDate: endDate.getTime(),
      quantity: 1,
      notes: notes || undefined,
      couponCode: appliedCoupon?.coupon.code,
      eventId: linkToEvent ? selectedEventId : undefined,
      eventName: linkToEvent && !selectedEventId ? newEventName : undefined,
      generateTasks: linkToEvent,
      providerId: selectedProviderId,
    });
  };

  const days = calculateDays();
  const total = calculateTotal();
  const isAvailable = availabilityData?.available ?? true;
  const canBook = startDate && endDate && isAvailable && !isSubmitting && !isCheckingAvailability;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!service || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground">
              {!service ? "الخدمة غير موجودة" : "يجب تسجيل الدخول للحجز"}
            </p>
            <Link href={service ? `/service/${service.id}` : "/services"}>
              <Button className="mt-4">العودة</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32 lg:pb-8">
      {/* Header */}
      <header className="bg-[var(--mahfal-primary)] text-white shadow-lg">
        <div className="container py-4">
          <Link href={`/service/${service.id}`}>
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة لتفاصيل الخدمة
            </Button>
          </Link>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">إتمام الحجز</h1>
          <p className="text-muted-foreground mb-8">اختر التواريخ وأكمل تفاصيل حجزك</p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* نموذج الحجز */}
            <div className="lg:col-span-2 space-y-6">
              {/* معلومات الخدمة */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    تفاصيل الخدمة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <div className="w-28 h-28 bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--mahfal-primary)]/5 rounded-xl flex-shrink-0 overflow-hidden">
                      {service.images && service.images[0]?.imageUrl ? (
                        <img 
                          src={service.images[0].imageUrl} 
                          alt={service.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sparkles className="w-10 h-10 text-[var(--mahfal-primary)]/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                        {service.description}
                      </p>
                      <p className="text-2xl font-bold text-[var(--mahfal-primary)]">
                        {toArabicNumber(Number(service.pricePerDay))} ر.س / يوم
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* اختيار التواريخ */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    اختر التواريخ
                  </CardTitle>
                  <CardDescription>
                    التواريخ المظللة باللون الأحمر محجوزة مسبقاً
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-base font-medium">تاريخ البداية</Label>
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        onMonthChange={setCurrentMonth}
                        disabled={(date) => 
                          date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                          isDateBooked(date)
                        }
                        modifiers={{
                          booked: (date) => isDateBooked(date),
                        }}
                        modifiersStyles={{
                          booked: { 
                            backgroundColor: '#fee2e2', 
                            color: '#991b1b',
                            textDecoration: 'line-through'
                          },
                        }}
                        locale={ar}
                        className="rounded-xl border-2 p-3"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-base font-medium">تاريخ النهاية</Label>
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        onMonthChange={setCurrentMonth}
                        disabled={(date) => 
                          date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                          (startDate ? date < startDate : false) ||
                          isDateBooked(date)
                        }
                        modifiers={{
                          booked: (date) => isDateBooked(date),
                        }}
                        modifiersStyles={{
                          booked: { 
                            backgroundColor: '#fee2e2', 
                            color: '#991b1b',
                            textDecoration: 'line-through'
                          },
                        }}
                        locale={ar}
                        className="rounded-xl border-2 p-3"
                      />
                    </div>
                  </div>

                  {/* حالة التوافر */}
                  {startDate && endDate && (
                    <div className={`p-4 rounded-xl flex items-center gap-3 ${
                      isCheckingAvailability 
                        ? 'bg-gray-100' 
                        : isAvailable 
                          ? 'bg-green-50 border border-green-200' 
                          : 'bg-red-50 border border-red-200'
                    }`}>
                      {isCheckingAvailability ? (
                        <>
                          <div className="animate-spin w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full" />
                          <p className="text-muted-foreground">جاري التحقق من التوافر...</p>
                        </>
                      ) : isAvailable ? (
                        <>
                          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                          <div>
                            <p className="font-semibold text-green-800">متاح للحجز</p>
                            <p className="text-sm text-green-700">
                              الخدمة متاحة من {format(startDate, 'dd MMMM yyyy', { locale: ar })} إلى {format(endDate, 'dd MMMM yyyy', { locale: ar })}
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                          <div>
                            <p className="font-semibold text-red-800">غير متاح</p>
                            <p className="text-sm text-red-700">
                              {availabilityData?.reason || "الخدمة محجوزة في هذه التواريخ، يرجى اختيار تواريخ أخرى"}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* اختيار مقدم الخدمة */}
              {serviceProviders && serviceProviders.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-[var(--mahfal-primary)]" />
                      اختر مقدم الخدمة
                    </CardTitle>
                    <CardDescription>
                      اختر مقدم الخدمة المفضل لديك لضمان توفره في الموعد المحدد
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {serviceProviders.map((provider: any) => {
                        const isSelected = selectedProviderId === provider.id;
                        return (
                          <button
                            key={provider.id}
                            onClick={() => setSelectedProviderId(isSelected ? undefined : provider.id)}
                            className={`
                              p-4 rounded-xl border-2 text-right transition-all relative overflow-hidden
                              ${isSelected ? 'border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5' : 'border-gray-200 hover:border-gray-300'}
                            `}
                          >
                            <div 
                              className="absolute top-0 left-0 right-0 h-1"
                              style={{ backgroundColor: provider.color || "var(--souq-primary-light)" }}
                            />
                            <div className="flex items-center gap-3 mb-2">
                              <div 
                                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                                style={{ backgroundColor: provider.color || "var(--souq-primary-light)" }}
                              >
                                {provider.name?.charAt(0)}
                              </div>
                              <div className="flex-1">
                                <span className="font-medium text-[#1A1A1A] block">{provider.name}</span>
                                {provider.nameEn && (
                                  <span className="text-xs text-gray-400">{provider.nameEn}</span>
                                )}
                              </div>
                            </div>
                            {provider.schedules && provider.schedules.length > 0 && (
                              <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {provider.schedules.filter((s: any) => s.isWorking).length > 0 
                                    ? `متاح ${provider.schedules.filter((s: any) => s.isWorking).length} أيام/أسبوع`
                                    : 'غير متاح حالياً'
                                  }
                                </span>
                              </div>
                            )}
                            {isSelected && (
                              <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center">
                                <CheckCircle className="w-4 h-4 text-white" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    
                    {selectedProviderId && (
                      <div className="mt-4 p-3 bg-green-50 rounded-xl border border-green-200">
                        <p className="text-sm text-green-700">
                          تم اختيار: <strong>{serviceProviders.find((p: any) => p.id === selectedProviderId)?.name}</strong>
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* ربط بمناسبة */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    ربط بمناسبة (اختياري)
                  </CardTitle>
                  <CardDescription>
                    اربط هذا الحجز بمناسبة لتتبع جميع الحجوزات والمهام في مكان واحد
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="linkToEvent"
                      checked={linkToEvent}
                      onChange={(e) => setLinkToEvent(e.target.checked)}
                      className="w-5 h-5 rounded border-gray-300 text-[var(--mahfal-primary)] focus:ring-[var(--mahfal-primary)]"
                    />
                    <Label htmlFor="linkToEvent" className="cursor-pointer">
                      ربط هذا الحجز بمناسبة
                    </Label>
                  </div>

                  {linkToEvent && (
                    <div className="space-y-4 pt-2">
                      {userEvents && userEvents.length > 0 && (
                        <div className="space-y-2">
                          <Label>اختر مناسبة موجودة</Label>
                          <Select
                            value={selectedEventId?.toString() || "new"}
                            onValueChange={(val) => {
                              if (val === "new") {
                                setSelectedEventId(undefined);
                              } else {
                                setSelectedEventId(Number(val));
                                setNewEventName("");
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="اختر مناسبة" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">إنشاء مناسبة جديدة</SelectItem>
                              {userEvents.map((event: any) => (
                                <SelectItem key={event.id} value={event.id.toString()}>
                                  {event.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {(!selectedEventId || !userEvents?.length) && (
                        <div className="space-y-2">
                          <Label>اسم المناسبة الجديدة</Label>
                          <Input
                            placeholder="مثال: حفل زفاف أحمد ونورة"
                            value={newEventName}
                            onChange={(e) => setNewEventName(e.target.value)}
                          />
                        </div>
                      )}

                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-sm text-blue-800">
                          <strong>ملاحظة:</strong> عند ربط الحجز بمناسبة، سيتم إنشاء مهام تلقائية لمتابعة الحجز وتذكيرك بالمواعيد المهمة.
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* الأسئلة المخصصة */}
              {advancedSettings?.questions && advancedSettings.questions.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-[var(--mahfal-primary)]" />
                      معلومات إضافية مطلوبة
                    </CardTitle>
                    <CardDescription>يرجى الإجابة على الأسئلة التالية لإتمام الحجز</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {advancedSettings.questions.map((question: any) => (
                        <div key={question.id} className="space-y-2">
                          <Label className="flex items-center gap-2">
                            {question.questionText}
                            {question.isRequired && <span className="text-red-500">*</span>}
                          </Label>
                          
                          {question.questionType === 'text' && (
                            <Input
                              placeholder="أدخل إجابتك"
                              value={questionAnswers[question.id] || ''}
                              onChange={(e) => setQuestionAnswers({
                                ...questionAnswers,
                                [question.id]: e.target.value
                              })}
                              required={question.isRequired}
                            />
                          )}
                          
                          {question.questionType === 'number' && (
                            <Input
                              type="number"
                              placeholder="أدخل رقم"
                              value={questionAnswers[question.id] || ''}
                              onChange={(e) => setQuestionAnswers({
                                ...questionAnswers,
                                [question.id]: e.target.value
                              })}
                              required={question.isRequired}
                            />
                          )}
                          
                          {question.questionType === 'date' && (
                            <Input
                              type="date"
                              value={questionAnswers[question.id] || ''}
                              onChange={(e) => setQuestionAnswers({
                                ...questionAnswers,
                                [question.id]: e.target.value
                              })}
                              required={question.isRequired}
                            />
                          )}
                          
                          {question.questionType === 'select' && question.options && (
                            <Select
                              value={questionAnswers[question.id] || ''}
                              onValueChange={(val) => setQuestionAnswers({
                                ...questionAnswers,
                                [question.id]: val
                              })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="اختر إجابة" />
                              </SelectTrigger>
                              <SelectContent>
                                {question.options.map((opt: string, idx: number) => (
                                  <SelectItem key={idx} value={opt}>{opt}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          
                          {question.questionType === 'textarea' && (
                            <Textarea
                              placeholder="أدخل إجابتك"
                              value={questionAnswers[question.id] || ''}
                              onChange={(e) => setQuestionAnswers({
                                ...questionAnswers,
                                [question.id]: e.target.value
                              })}
                              required={question.isRequired}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* الإضافات */}
              {addons && addons.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>الإضافات المتاحة</CardTitle>
                    <CardDescription>عزز تجربتك بخدمات إضافية</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {addons.map((addon: any) => (
                        <div
                          key={addon.id}
                          className="flex items-center justify-between p-4 border-2 rounded-xl hover:border-[var(--mahfal-primary)]/30 transition-colors"
                        >
                          <div className="flex-1">
                            <p className="font-medium">{addon.nameAr}</p>
                            {addon.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {addon.description}
                              </p>
                            )}
                            <p className="text-sm font-bold text-[var(--mahfal-primary)] mt-2">
                              {toArabicNumber(Number(addon.price))} ر.س
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                const current = selectedAddons[addon.id] || 0;
                                if (current > 0) {
                                  setSelectedAddons({
                                    ...selectedAddons,
                                    [addon.id]: current - 1,
                                  });
                                }
                              }}
                              disabled={!selectedAddons[addon.id]}
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="w-8 text-center font-medium">
                              {toArabicNumber(selectedAddons[addon.id] || 0)}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                const current = selectedAddons[addon.id] || 0;
                                setSelectedAddons({
                                  ...selectedAddons,
                                  [addon.id]: current + 1,
                                });
                              }}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* ملاحظات */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>ملاحظات إضافية</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="أضف أي ملاحظات أو متطلبات خاصة..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </CardContent>
              </Card>
            </div>

            {/* ملخص الحجز - للشاشات الكبيرة */}
            <div className="lg:col-span-1 hidden lg:block">
              <Card className="sticky top-4 border-0 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[#6B1028] text-white rounded-t-xl">
                  <CardTitle className="text-white">ملخص الحجز</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {startDate && endDate ? (
                    <>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4" />
                            تاريخ البداية
                          </span>
                          <span className="font-medium">
                            {format(startDate, 'dd MMMM yyyy', { locale: ar })}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4" />
                            تاريخ النهاية
                          </span>
                          <span className="font-medium">
                            {format(endDate, 'dd MMMM yyyy', { locale: ar })}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            عدد الأيام
                          </span>
                          <span className="font-medium">{toArabicNumber(days)} يوم</span>
                        </div>
                      </div>

                      <div className="border-t pt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">السعر لليوم</span>
                          <span>{toArabicNumber(Number(service.pricePerDay))} ر.س</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">عدد الأيام</span>
                          <span>× {toArabicNumber(days)}</span>
                        </div>
                        <div className="flex justify-between font-medium">
                          <span>المجموع الجزئي</span>
                          <span>{toArabicNumber(getSubtotal())} ر.س</span>
                        </div>
                        {calculateAddonsTotal() > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">الإضافات</span>
                            <span>{toArabicNumber(calculateAddonsTotal())} ر.س</span>
                          </div>
                        )}
                        {service.deposit && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">التأمين (مسترد)</span>
                            <span>{toArabicNumber(Number(service.deposit))} ر.س</span>
                          </div>
                        )}
                        {/* عرض العربون من الإعدادات المتقدمة */}
                        {advancedSettings?.deposit?.enabled && (
                          <div className="flex justify-between bg-amber-50 p-2 rounded-lg">
                            <span className="text-amber-800 font-medium">العربون المطلوب</span>
                            <span className="font-bold text-amber-900">
                              {advancedSettings.deposit.type === 'percentage' 
                                ? `${toArabicNumber(Math.round(getSubtotal() * advancedSettings.deposit.value / 100))} ر.س (${toArabicNumber(advancedSettings.deposit.value)}%)`
                                : `${toArabicNumber(advancedSettings.deposit.value)} ر.س`
                              }
                            </span>
                          </div>
                        )}
                        {/* عرض الخصومات المتقدمة */}
                        {advancedSettings?.discounts && advancedSettings.discounts.length > 0 && (
                          <div className="flex justify-between bg-green-50 p-2 rounded-lg">
                            <span className="text-green-800 font-medium">خصم خاص</span>
                            <span className="font-bold text-green-900">
                              -{toArabicNumber(advancedSettings.discounts[0].discountValue)} ر.س
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* قسم الكوبون */}
                      <div className="border-t pt-4">
                        {!appliedCoupon ? (
                          <div className="space-y-2">
                            <Label htmlFor="coupon" className="text-sm">لديك كوبون؟</Label>
                            <div className="flex gap-2">
                              <Input
                                id="coupon"
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                placeholder="أدخل الكود"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                onClick={handleApplyCoupon}
                                disabled={isValidatingCoupon || !couponCode.trim()}
                              >
                                {isValidatingCoupon ? (
                                  <div className="animate-spin w-4 h-4 border-2 border-[var(--mahfal-primary)] border-t-transparent rounded-full" />
                                ) : (
                                  <Tag className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between bg-green-50 p-3 rounded-xl border border-green-200">
                              <div className="flex items-center gap-2">
                                <Tag className="w-4 h-4 text-green-600" />
                                <div>
                                  <p className="text-sm font-medium text-green-900">
                                    {appliedCoupon.coupon.code}
                                  </p>
                                  <p className="text-xs text-green-700">
                                    خصم {toArabicNumber(appliedCoupon.discountAmount)} ر.س
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleRemoveCoupon}
                                className="text-xs"
                              >
                                إزالة
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="border-t pt-4">
                        <div className="flex justify-between items-baseline">
                          <span className="font-semibold text-lg">المجموع</span>
                          <div className="text-left">
                            <span className="text-3xl font-bold text-[var(--mahfal-primary)]">{toArabicNumber(total)}</span>
                            <span className="text-sm text-muted-foreground mr-1">ر.س</span>
                          </div>
                        </div>
                      </div>

                      <Button
                        className="w-full h-14 text-lg bg-[var(--mahfal-primary)] hover:bg-[#6B1028]"
                        size="lg"
                        onClick={handleSubmit}
                        disabled={!canBook}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full ml-2" />
                            جاري المعالجة...
                          </>
                        ) : (
                          'تأكيد الحجز والدفع'
                        )}
                      </Button>

                      <p className="text-xs text-center text-muted-foreground">
                        بالنقر على "تأكيد الحجز" فإنك توافق على الشروط والأحكام
                      </p>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <CalendarIcon className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        اختر تاريخ البداية والنهاية لعرض ملخص الحجز
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* شريط الحجز الثابت للموبايل */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-100 shadow-2xl lg:hidden z-50">
        <div className="container py-4">
          {startDate && endDate ? (
            <div className="space-y-3">
              {/* ملخص سريع */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-muted-foreground">المدة: </span>
                    <span className="font-medium">{toArabicNumber(days)} يوم</span>
                  </div>
                  <div className="h-4 w-px bg-gray-300" />
                  <div>
                    <span className="text-muted-foreground">من </span>
                    <span className="font-medium">{format(startDate, 'dd/MM', { locale: ar })}</span>
                    <span className="text-muted-foreground"> إلى </span>
                    <span className="font-medium">{format(endDate, 'dd/MM', { locale: ar })}</span>
                  </div>
                </div>
              </div>
              
              {/* السعر وزر الحجز */}
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">المجموع</p>
                  <p className="text-2xl font-bold text-[var(--mahfal-primary)]">
                    {toArabicNumber(total)} <span className="text-sm font-normal">ر.س</span>
                  </p>
                </div>
                <Button
                  className="flex-1 h-14 text-lg bg-[var(--mahfal-primary)] hover:bg-[#6B1028]"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={!canBook}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full ml-2" />
                      جاري المعالجة...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5 ml-2" />
                      تأكيد الحجز
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">اختر التواريخ</p>
                <p className="text-sm text-muted-foreground">حدد تاريخ البداية والنهاية للمتابعة</p>
              </div>
              <div className="flex items-center gap-2 text-[var(--mahfal-primary)]">
                <CalendarIcon className="w-6 h-6" />
                <span className="text-lg font-bold">{toArabicNumber(Number(service.pricePerDay))} ر.س/يوم</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
