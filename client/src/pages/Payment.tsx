import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { 
  CreditCard, Smartphone, CheckCircle, 
  ArrowRight, Download, Printer,
  Calendar, MapPin, User, Mail, Clock,
  Receipt, Building2, Phone, Shield,
  Sparkles
} from "lucide-react";
import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toFixed(2).toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

export default function Payment() {
  const { id } = useParams(); // booking ID
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  const [paymentMethod, setPaymentMethod] = useState<string>("credit_card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [transactionId, setTransactionId] = useState<string>("");

  const { data: booking, isLoading } = trpc.bookings.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  const { data: service } = trpc.services.getById.useQuery(
    { id: booking?.serviceId || 0 },
    { enabled: !!booking }
  );

  const createPayment = trpc.payments.create.useMutation({
    onSuccess: (data) => {
      setTransactionId(data.transactionId);
      setPaymentComplete(true);
      toast.success("تم الدفع بنجاح!");
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء معالجة الدفع");
      setIsProcessing(false);
    },
  });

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

  if (!booking || !user || booking.userId !== user.id) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground">الحجز غير موجود أو ليس لديك صلاحية الوصول</p>
            <Link href="/dashboard">
              <Button className="mt-4">العودة للوحة التحكم</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    createPayment.mutate({
      bookingId: booking.id,
      amount: booking.totalPrice,
      paymentMethod: paymentMethod === "credit_card" ? "بطاقة ائتمان" : 
                     paymentMethod === "mada" ? "مدى" : "Apple Pay",
    });
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleDownloadInvoice = () => {
    toast.info("قريباً سيتم إضافة ميزة تحميل PDF");
  };

  // حساب عدد الأيام
  const days = Math.ceil((booking.endDate - booking.startDate) / (1000 * 60 * 60 * 24)) + 1;

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white print:bg-white">
        {/* Header - يختفي عند الطباعة */}
        <header className="bg-[#8B1538] text-white shadow-lg print:hidden">
          <div className="container py-4">
            <div className="flex items-center justify-between">
              <Link href="/">
                <Button variant="ghost" className="text-white hover:bg-white/10">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة للرئيسية
                </Button>
              </Link>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handlePrintInvoice}
                  className="text-white hover:bg-white/10"
                >
                  <Printer className="w-4 h-4 ml-2" />
                  طباعة
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleDownloadInvoice}
                  className="text-white hover:bg-white/10"
                >
                  <Download className="w-4 h-4 ml-2" />
                  PDF
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container py-6 md:py-10 max-w-2xl mx-auto px-4">
          {/* رسالة النجاح */}
          <div className="text-center mb-8 print:mb-6">
            <div className="relative inline-block mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-xl print:shadow-none">
                <CheckCircle className="w-14 h-14 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center print:hidden">
                <Sparkles className="w-5 h-5 text-yellow-800" />
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">تم الدفع بنجاح!</h1>
            <p className="text-gray-600">
              تم استلام دفعتك وتأكيد حجزك. ستصلك رسالة تأكيد على بريدك الإلكتروني.
            </p>
            <div className="mt-3 inline-flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-sm">
              <span className="text-gray-500">رقم المعاملة:</span>
              <span className="font-mono font-bold text-[#8B1538]">{transactionId}</span>
            </div>
          </div>

          {/* الفاتورة */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden print:shadow-none print:rounded-none">
            {/* رأس الفاتورة */}
            <div className="bg-gradient-to-l from-[#8B1538] to-[#6d1029] text-white p-6 print:bg-[#8B1538]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Receipt className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">فاتورة الحجز</h2>
                    <p className="text-white/80 text-sm">رقم الحجز: #{booking.id}</p>
                  </div>
                </div>
                <div className="text-left">
                  <img 
                    src="/logo-white.png" 
                    alt="محفل" 
                    className="h-10 hidden print:block"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* معلومات العميل */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#8B1538]" />
                  معلومات العميل
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">الاسم:</span>
                    <span className="font-medium">{user.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500">البريد:</span>
                    <span className="font-medium text-xs md:text-sm">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 md:col-span-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500">التاريخ:</span>
                    <span className="font-medium">{new Date().toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>
              </div>

              {/* تفاصيل الخدمة */}
              {service && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#8B1538]" />
                    تفاصيل الخدمة
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500 shrink-0">الخدمة:</span>
                      <span className="font-bold text-[#8B1538]">{service.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">المورّد:</span>
                      <span className="font-medium">{service.supplierName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500">الموقع:</span>
                      <span className="font-medium">{service.city}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* تفاصيل الحجز */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#8B1538]" />
                  تفاصيل الحجز
                </h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">من</p>
                    <p className="font-bold text-[#8B1538]">
                      {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">إلى</p>
                    <p className="font-bold text-[#8B1538]">
                      {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">عدد الأيام</p>
                    <p className="font-bold text-[#8B1538]">{days} يوم</p>
                  </div>
                </div>
              </div>

              {/* تفاصيل الدفع */}
              <div className="border-t-2 border-dashed pt-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#8B1538]" />
                  تفاصيل الدفع
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">المبلغ الإجمالي</span>
                    <span className="font-medium">{toArabicNumber(Number(booking.totalPrice))} ر.س</span>
                  </div>
                  {booking.deposit && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">التأمين</span>
                      <span className="font-medium">{toArabicNumber(Number(booking.deposit || 0))} ر.س</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">طريقة الدفع</span>
                    <span className="font-medium">
                      {paymentMethod === "credit_card" ? "بطاقة ائتمان" : 
                       paymentMethod === "mada" ? "مدى" : "Apple Pay"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">حالة الدفع</span>
                    <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                      <CheckCircle className="w-4 h-4" />
                      مدفوع
                    </span>
                  </div>
                </div>
              </div>

              {/* المبلغ المدفوع */}
              <div className="bg-gradient-to-l from-[#8B1538]/10 to-[#8B1538]/5 rounded-xl p-5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-gray-900">المبلغ المدفوع</span>
                  <div className="text-left">
                    <span className="text-3xl font-bold text-[#8B1538]">{toArabicNumber(Number(booking.totalPrice))}</span>
                    <span className="text-gray-500 mr-2">ر.س</span>
                  </div>
                </div>
              </div>

              {/* تذييل الفاتورة */}
              <div className="text-center pt-4 border-t">
                <p className="text-gray-600 text-sm mb-1">شكراً لاستخدامكم منصة المحفل</p>
                <p className="text-gray-400 text-xs">
                  للاستفسارات: info@almahfal.com | +966 50 123 4567
                </p>
              </div>
            </div>
          </div>

          {/* أزرار الإجراءات - للموبايل */}
          <div className="mt-6 grid grid-cols-2 gap-3 print:hidden">
            <Link href="/my-bookings" className="block">
              <Button variant="outline" className="w-full">
                حجوزاتي
              </Button>
            </Link>
            <Link href="/" className="block">
              <Button className="w-full bg-[#8B1538] hover:bg-[#6d1029]">
                الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <Link href={`/booking/${booking.serviceId}`}>
            <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </Link>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">إتمام الدفع</h1>
          <p className="text-muted-foreground mb-8">اختر طريقة الدفع المناسبة لإتمام حجزك</p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Payment Methods */}
            <Card>
              <CardHeader>
                <CardTitle>طريقة الدفع</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                  <div className={`flex items-center space-x-4 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'credit_card' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <RadioGroupItem value="credit_card" id="credit_card" />
                    <Label htmlFor="credit_card" className="flex items-center gap-3 cursor-pointer flex-1">
                      <CreditCard className="w-6 h-6 text-primary" />
                      <div>
                        <p className="font-medium">بطاقة ائتمان</p>
                        <p className="text-sm text-muted-foreground">Visa, Mastercard</p>
                      </div>
                    </Label>
                  </div>
                  
                  <div className={`flex items-center space-x-4 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'mada' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <RadioGroupItem value="mada" id="mada" />
                    <Label htmlFor="mada" className="flex items-center gap-3 cursor-pointer flex-1">
                      <CreditCard className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="font-medium">مدى</p>
                        <p className="text-sm text-muted-foreground">البطاقات المصرفية السعودية</p>
                      </div>
                    </Label>
                  </div>

                  <div className={`flex items-center space-x-4 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'apple_pay' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <RadioGroupItem value="apple_pay" id="apple_pay" />
                    <Label htmlFor="apple_pay" className="flex items-center gap-3 cursor-pointer flex-1">
                      <Smartphone className="w-6 h-6" />
                      <div>
                        <p className="font-medium">Apple Pay</p>
                        <p className="text-sm text-muted-foreground">الدفع السريع</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>ملخص الطلب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الخدمة</span>
                  <span className="font-medium">{service?.title || "خدمة"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المدة</span>
                  <span className="font-medium">{days} يوم</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المجموع الفرعي</span>
                  <span>{booking.totalPrice} ر.س</span>
                </div>
                {booking.deposit && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">التأمين (مسترد)</span>
                    <span>{booking.deposit} ر.س</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>الإجمالي</span>
                  <span className="text-primary">{booking.totalPrice} ر.س</span>
                </div>

                <Button 
                  className="w-full mt-4" 
                  size="lg"
                  onClick={handlePayment}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full ml-2" />
                      جاري المعالجة...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 ml-2" />
                      ادفع الآن
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  بالضغط على "ادفع الآن" فإنك توافق على الشروط والأحكام
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
