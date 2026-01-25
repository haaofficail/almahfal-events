import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { 
  CreditCard, Smartphone, CheckCircle, 
  ArrowRight, Download, Printer
} from "lucide-react";
import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";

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
    toast.info("سيتم إضافة ميزة تحميل PDF قريباً");
  };

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-primary text-primary-foreground shadow-saudi print:hidden">
          <div className="container py-4">
            <Link href="/dashboard">
              <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة للوحة التحكم
              </Button>
            </Link>
          </div>
        </header>

        <div className="container py-8">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Success Message */}
            <Card className="border-primary print:border-0">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-12 h-12 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">تم الدفع بنجاح!</h2>
                <p className="text-muted-foreground mb-4">
                  تم استلام دفعتك وتأكيد حجزك. ستصلك رسالة تأكيد على بريدك الإلكتروني.
                </p>
                <p className="text-sm text-muted-foreground">
                  رقم المعاملة: <span className="font-mono font-bold">{transactionId}</span>
                </p>
              </CardContent>
            </Card>

            {/* Invoice */}
            <Card>
              <CardHeader className="bg-primary text-primary-foreground print:bg-white print:text-foreground">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">فاتورة الحجز</CardTitle>
                    <p className="text-sm opacity-90 print:text-muted-foreground">
                      رقم الحجز: #{booking.id}
                    </p>
                  </div>
                  <div className="text-left print:hidden">
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={handlePrintInvoice}
                      className="ml-2"
                    >
                      <Printer className="w-4 h-4 ml-2" />
                      طباعة
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={handleDownloadInvoice}
                    >
                      <Download className="w-4 h-4 ml-2" />
                      تحميل PDF
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6 space-y-6">
                {/* Customer Info */}
                <div>
                  <h4 className="font-bold mb-2">معلومات العميل</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="text-muted-foreground">الاسم:</span> {user.name}</p>
                    <p><span className="text-muted-foreground">البريد:</span> {user.email}</p>
                    <p><span className="text-muted-foreground">التاريخ:</span> {new Date().toLocaleDateString('ar-SA')}</p>
                  </div>
                </div>

                <Separator />

                {/* Service Info */}
                {service && (
                  <div>
                    <h4 className="font-bold mb-2">تفاصيل الخدمة</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">الخدمة:</span> {service.title}</p>
                      <p><span className="text-muted-foreground">المورّد:</span> {service.supplierName}</p>
                      <p><span className="text-muted-foreground">الموقع:</span> {service.city}</p>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Booking Details */}
                <div>
                  <h4 className="font-bold mb-2">تفاصيل الحجز</h4>
                  <div className="text-sm space-y-1">
                    <p>
                      <span className="text-muted-foreground">من:</span>{' '}
                      {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                    </p>
                    <p>
                      <span className="text-muted-foreground">إلى:</span>{' '}
                      {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                    </p>
                    <p>
                      <span className="text-muted-foreground">عدد الأيام:</span>{' '}
                      {Math.ceil((booking.endDate - booking.startDate) / (1000 * 60 * 60 * 24)) + 1} يوم
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Payment Details */}
                <div>
                  <h4 className="font-bold mb-3">تفاصيل الدفع</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المبلغ الإجمالي</span>
                      <span className="font-medium">{booking.totalPrice} ر.س</span>
                    </div>
                    {booking.deposit && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">التأمين</span>
                        <span className="font-medium">{booking.deposit} ر.س</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">طريقة الدفع</span>
                      <span className="font-medium">
                        {paymentMethod === "credit_card" ? "بطاقة ائتمان" : 
                         paymentMethod === "mada" ? "مدى" : "Apple Pay"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">حالة الدفع</span>
                      <span className="font-medium text-primary">مدفوع</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="bg-primary/5 p-4 rounded-lg">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-lg">المبلغ المدفوع</span>
                    <div>
                      <span className="text-3xl font-bold text-primary">{booking.totalPrice}</span>
                      <span className="text-muted-foreground mr-2">ر.س</span>
                    </div>
                  </div>
                </div>

                <div className="text-center text-sm text-muted-foreground print:mt-12">
                  <p>شكراً لاستخدامكم منصة المحفل</p>
                  <p>للاستفسارات: info@almahfal.com | +966 50 123 4567</p>
                </div>
              </CardContent>
            </Card>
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
          <p className="text-muted-foreground mb-8">اختر طريقة الدفع المناسبة لك</p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Payment Method */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>طريقة الدفع</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 space-x-reverse border rounded-lg p-4 cursor-pointer hover:bg-muted/50">
                        <RadioGroupItem value="credit_card" id="credit_card" />
                        <Label htmlFor="credit_card" className="flex items-center gap-3 cursor-pointer flex-1">
                          <CreditCard className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">بطاقة ائتمان</p>
                            <p className="text-xs text-muted-foreground">Visa, Mastercard, Amex</p>
                          </div>
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 space-x-reverse border rounded-lg p-4 cursor-pointer hover:bg-muted/50">
                        <RadioGroupItem value="mada" id="mada" />
                        <Label htmlFor="mada" className="flex items-center gap-3 cursor-pointer flex-1">
                          <CreditCard className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">مدى</p>
                            <p className="text-xs text-muted-foreground">البطاقة الوطنية السعودية</p>
                          </div>
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 space-x-reverse border rounded-lg p-4 cursor-pointer hover:bg-muted/50">
                        <RadioGroupItem value="apple_pay" id="apple_pay" />
                        <Label htmlFor="apple_pay" className="flex items-center gap-3 cursor-pointer flex-1">
                          <Smartphone className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">Apple Pay</p>
                            <p className="text-xs text-muted-foreground">الدفع السريع والآمن</p>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              <Card className="bg-muted/30">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium mb-1">معلوماتك آمنة</p>
                      <p className="text-muted-foreground">
                        نستخدم تشفير SSL لحماية بياناتك. لن نقوم بتخزين معلومات بطاقتك الائتمانية.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>ملخص الدفع</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {service && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">الخدمة</p>
                      <p className="font-medium line-clamp-2">{service.title}</p>
                    </div>
                  )}

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المبلغ</span>
                      <span>{booking.totalPrice} ر.س</span>
                    </div>
                    {booking.deposit && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">التأمين</span>
                        <span>{booking.deposit} ر.س</span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between items-baseline">
                    <span className="font-bold">المجموع</span>
                    <div>
                      <span className="text-2xl font-bold text-primary">{booking.totalPrice}</span>
                      <span className="text-sm text-muted-foreground mr-1">ر.س</span>
                    </div>
                  </div>

                  <Button
                    className="w-full h-12"
                    size="lg"
                    onClick={handlePayment}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full ml-2" />
                        جاري المعالجة...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 ml-2" />
                        تأكيد الدفع
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    بالنقر على "تأكيد الدفع" فإنك توافق على سياسة الاسترجاع والإلغاء
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
