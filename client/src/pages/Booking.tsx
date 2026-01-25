import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Calendar as CalendarIcon, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Tag, Plus, Minus } from "lucide-react";
import { ar } from "date-fns/locale";

export default function Booking() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<Record<number, number>>({});

  const { data: service, isLoading } = trpc.services.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  const { data: availabilityData } = trpc.bookings.checkAvailability.useQuery(
    {
      serviceId: Number(id),
      startDate: startDate ? startDate.getTime() : 0,
      endDate: endDate ? endDate.getTime() : 0,
    },
    { enabled: !!startDate && !!endDate && !!id }
  );
  
  const { data: addons } = trpc.addons.getByService.useQuery(
    { serviceId: Number(id) },
    { enabled: !!id }
  );

  const createBooking = trpc.bookings.create.useMutation({
    onSuccess: (data) => {
      toast.success("تم إنشاء الحجز بنجاح!");
      setLocation(`/payment/${data.bookingId}`);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الحجز");
      setIsSubmitting(false);
    },
  });
  
  const validateCoupon = trpc.coupons.validate.useMutation();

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

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const diff = endDate.getTime() - startDate.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1; // Include both start and end days
  };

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
  
  const calculateTotal = () => {
    const days = calculateDays();
    if (days <= 0) return 0;
    const subtotal = days * Number(service.pricePerDay);
    const addonsTotal = calculateAddonsTotal();
    const totalBeforeDiscount = subtotal + addonsTotal;
    
    if (appliedCoupon) {
      // Apply discount to base price only, not add-ons
      const discount = subtotal - appliedCoupon.finalAmount;
      return totalBeforeDiscount - discount;
    }
    
    return totalBeforeDiscount;
  };
  
  const getSubtotal = () => {
    const days = calculateDays();
    if (days <= 0) return 0;
    return days * Number(service.pricePerDay);
  };
  
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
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
      toast.success(`تم تطبيق الكوبون! خصم ${result.discountAmount.toFixed(2)} ريال`);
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

  const handleSubmit = async () => {
    if (!startDate || !endDate) {
      toast.error("يرجى اختيار تاريخ البداية والنهاية");
      return;
    }

    if (endDate < startDate) {
      toast.error("تاريخ النهاية يجب أن يكون بعد تاريخ البداية");
      return;
    }

    if (!availabilityData?.available) {
      toast.error("الخدمة غير متاحة في التواريخ المحددة");
      return;
    }

    setIsSubmitting(true);
    
    createBooking.mutate({
      serviceId: service.id,
      startDate: startDate.getTime(),
      endDate: endDate.getTime(),
      totalPrice: calculateTotal().toString(),
      deposit: service.deposit || undefined,
      notes: notes || undefined,
      couponId: appliedCoupon?.coupon.id,
      discountAmount: appliedCoupon?.discountAmount.toString(),
    });
  };

  const days = calculateDays();
  const total = calculateTotal();
  const isAvailable = availabilityData?.available ?? true;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <Link href={`/service/${service.id}`}>
            <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة لتفاصيل الخدمة
            </Button>
          </Link>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">إتمام الحجز</h1>
          <p className="text-muted-foreground mb-8">اختر التواريخ وأكمل تفاصيل حجزك</p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Service Info */}
              <Card>
                <CardHeader>
                  <CardTitle>تفاصيل الخدمة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <div className="w-24 h-24 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                      {service.images && service.images[0]?.imageUrl ? (
                        <img 
                          src={service.images[0].imageUrl} 
                          alt={service.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full gradient-primary opacity-30" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-1">{service.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{service.description}</p>
                      <p className="text-primary font-bold mt-2">{service.pricePerDay} ر.س / يوم</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Date Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5" />
                    اختر التواريخ
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>تاريخ البداية</Label>
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        locale={ar}
                        className="rounded-md border"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>تاريخ النهاية</Label>
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        disabled={(date) => 
                          date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                          (startDate ? date < startDate : false)
                        }
                        locale={ar}
                        className="rounded-md border"
                      />
                    </div>
                  </div>

                  {startDate && endDate && (
                    <div className={`p-4 rounded-lg flex items-center gap-3 ${
                      isAvailable ? 'bg-primary/10' : 'bg-destructive/10'
                    }`}>
                      {isAvailable ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                          <div>
                            <p className="font-medium text-primary">متاح للحجز</p>
                            <p className="text-sm text-muted-foreground">
                              الخدمة متاحة في التواريخ المحددة
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                          <div>
                            <p className="font-medium text-destructive">غير متاح</p>
                            <p className="text-sm text-muted-foreground">
                              الخدمة محجوزة في هذه التواريخ، يرجى اختيار تواريخ أخرى
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Add-ons */}
              {addons && addons.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>الإضافات المتاحة</CardTitle>
                    <CardDescription>عزز تجربتك بخدمات إضافية</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {addons.map((addon: any) => (
                        <div
                          key={addon.id}
                          className="flex items-center justify-between p-4 border rounded-lg"
                        >
                          <div className="flex-1">
                            <p className="font-medium">{addon.nameAr}</p>
                            {addon.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {addon.description}
                              </p>
                            )}
                            <p className="text-sm font-bold text-primary mt-2">
                              {Number(addon.price).toFixed(2)} ر.س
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
                              {selectedAddons[addon.id] || 0}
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
              
              {/* Additional Notes */}
              <Card>
                <CardHeader>
                  <CardTitle>ملاحظات إضافية</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="أضف أي ملاحظات أو متطلبات خاصة..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Booking Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>ملخص الحجز</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {startDate && endDate ? (
                    <>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">تاريخ البداية</span>
                          <span className="font-medium">
                            {startDate.toLocaleDateString('ar-SA')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">تاريخ النهاية</span>
                          <span className="font-medium">
                            {endDate.toLocaleDateString('ar-SA')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">عدد الأيام</span>
                          <span className="font-medium">{days} يوم</span>
                        </div>
                      </div>

                      <div className="border-t pt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">السعر لليوم</span>
                          <span>{service.pricePerDay} ر.س</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">عدد الأيام</span>
                          <span>× {days}</span>
                        </div>
                        <div className="flex justify-between font-medium">
                          <span>المجموع الجزئي</span>
                          <span>{getSubtotal()} ر.س</span>
                        </div>
                        {calculateAddonsTotal() > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">الإضافات</span>
                            <span>{calculateAddonsTotal().toFixed(2)} ر.س</span>
                          </div>
                        )}
                        {service.deposit && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">التأمين</span>
                            <span>{service.deposit} ر.س</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Coupon Section */}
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
                                  <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full" />
                                ) : (
                                  <Tag className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between bg-green-50 dark:bg-green-950 p-3 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Tag className="w-4 h-4 text-green-600" />
                                <div>
                                  <p className="text-sm font-medium text-green-900 dark:text-green-100">
                                    {appliedCoupon.coupon.code}
                                  </p>
                                  <p className="text-xs text-green-700 dark:text-green-300">
                                    خصم {appliedCoupon.discountAmount.toFixed(2)} ر.س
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
                          <span className="font-medium">المجموع</span>
                          <div className="text-left">
                            <span className="text-2xl font-bold text-primary">{total}</span>
                            <span className="text-sm text-muted-foreground mr-1">ر.س</span>
                          </div>
                        </div>
                      </div>

                      <Button
                        className="w-full h-12"
                        size="lg"
                        onClick={handleSubmit}
                        disabled={!isAvailable || isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full ml-2" />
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
                      <CalendarIcon className="w-12 h-12 text-muted mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">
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
    </div>
  );
}
