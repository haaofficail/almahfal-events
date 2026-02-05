/**
 * صفحة تفاصيل الحجز المحسنة - منصة محفل
 * تتضمن: Timeline للمهام، العد التنازلي، سجل التعديلات، تصدير PDF
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { Package, HelpCircle, Gift } from "lucide-react";
import { 
  Calendar, 
  MapPin, 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowRight, 
  Phone, 
  Mail,
  FileText,
  Download,
  Timer,
  ListTodo,
  History,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Loader2,
  QrCode,
  Share2,
  Printer,
  Edit,
  Ban,
} from "lucide-react";
import { useParams, Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

// مكون زر تحميل الفاتورة PDF
function InvoicePdfButton({ bookingId }: { bookingId: number }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { data: invoiceData, isLoading: isLoadingData } = trpc.invoicePdf.getBookingInvoice.useQuery(
    { bookingId },
    { enabled: showPreview }
  );

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      // فتح نافذة الطباعة مع HTML الفاتورة
      if (invoiceData?.html) {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(invoiceData.html);
          printWindow.document.close();
          printWindow.focus();
          setTimeout(() => printWindow.print(), 500);
        }
      } else {
        setShowPreview(true);
        toast.info("جاري تحميل الفاتورة...");
      }
    } catch (error) {
      toast.error("حدث خطأ في تحميل الفاتورة");
    } finally {
      setIsLoading(false);
    }
  };

  // عند تحميل البيانات، افتح نافذة الطباعة
  useEffect(() => {
    if (showPreview && invoiceData?.html && !isLoadingData) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(invoiceData.html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 500);
      }
      setShowPreview(false);
    }
  }, [invoiceData, isLoadingData, showPreview]);

  return (
    <Button 
      variant="outline" 
      className="w-full justify-start" 
      onClick={handleDownload}
      disabled={isLoading || isLoadingData}
    >
      {isLoading || isLoadingData ? (
        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
      ) : (
        <Download className="w-4 h-4 ml-2" />
      )}
      تحميل الفاتورة PDF
    </Button>
  );
}

// مكون زر عرض QR Code
function QrCodeButton({ booking }: { booking: any }) {
  const [showQr, setShowQr] = useState(false);
  
  const qrData = JSON.stringify({
    bookingId: booking.id,
    service: booking.service?.title,
    date: new Date(booking.startDate).toLocaleDateString('ar-SA'),
    status: booking.status,
  });

  return (
    <>
      <Button 
        variant="outline" 
        className="w-full justify-start" 
        onClick={() => setShowQr(!showQr)}
      >
        <QrCode className="w-4 h-4 ml-2" />
        {showQr ? 'إخفاء QR Code' : 'عرض QR Code'}
      </Button>
      
      {showQr && (
        <div className="mt-3 p-4 bg-white rounded-lg border text-center">
          <div className="w-32 h-32 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-2">
            {/* QR Code بسيط - في الإنتاج يُستخدم مكتبة qrcode */}
            <svg viewBox="0 0 100 100" width="100" height="100">
              <rect fill="var(--mahfal-primary)" x="10" y="10" width="20" height="20"/>
              <rect fill="var(--mahfal-primary)" x="70" y="10" width="20" height="20"/>
              <rect fill="var(--mahfal-primary)" x="10" y="70" width="20" height="20"/>
              <rect fill="var(--mahfal-primary)" x="40" y="40" width="20" height="20"/>
              <rect fill="var(--mahfal-primary)" x="35" y="15" width="10" height="10"/>
              <rect fill="var(--mahfal-primary)" x="55" y="35" width="10" height="10"/>
              <rect fill="var(--mahfal-primary)" x="15" y="45" width="10" height="10"/>
              <rect fill="var(--mahfal-primary)" x="75" y="55" width="10" height="10"/>
              <rect fill="var(--mahfal-primary)" x="45" y="75" width="10" height="10"/>
            </svg>
          </div>
          <p className="text-xs text-muted-foreground">حجز #{booking.id}</p>
        </div>
      )}
    </>
  );
}

// مكون زر المشاركة
function ShareButton({ booking }: { booking: any }) {
  const handleShare = async () => {
    const shareData = {
      title: `حجز ${booking.service?.title}`,
      text: `تفاصيل الحجز #${booking.id} - ${booking.service?.title}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // نسخ الرابط للحافظة
        await navigator.clipboard.writeText(window.location.href);
        toast.success("تم نسخ رابط الحجز");
      }
    } catch (error) {
      // نسخ الرابط كبديل
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("تم نسخ رابط الحجز");
      } catch {
        toast.error("تعذر مشاركة الحجز");
      }
    }
  };

  return (
    <Button 
      variant="outline" 
      className="w-full justify-start" 
      onClick={handleShare}
    >
      <Share2 className="w-4 h-4 ml-2" />
      مشاركة الحجز
    </Button>
  );
}

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// حساب العد التنازلي
function useCountdown(targetDate: number) {
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOverdue: false,
    displayText: "",
  });

  useEffect(() => {
    const calculateCountdown = () => {
      const now = Date.now();
      const diff = targetDate - now;
      const isOverdue = diff < 0;
      const absDiff = Math.abs(diff);

      const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((absDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((absDiff % (1000 * 60)) / 1000);

      let displayText = "";
      if (isOverdue) {
        displayText = "انتهت المناسبة";
      } else if (days > 0) {
        displayText = `باقي ${days} يوم و ${hours} ساعة`;
      } else if (hours > 0) {
        displayText = `باقي ${hours} ساعة و ${minutes} دقيقة`;
      } else {
        displayText = `باقي ${minutes} دقيقة و ${seconds} ثانية`;
      }

      setCountdown({ days, hours, minutes, seconds, isOverdue, displayText });
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return countdown;
}

export default function BookingDetailsNew() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const bookingId = params.id ? parseInt(params.id) : 0;
  
  const { data: booking, isLoading, error, refetch } = trpc.booking.getById.useQuery(
    { id: bookingId },
    { enabled: bookingId > 0 }
  );

  const updateStatus = trpc.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الحجز");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  const countdown = useCountdown(booking?.startDate || Date.now());

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[var(--mahfal-primary)] mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل تفاصيل الحجز...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-12">
            <XCircle className="w-16 h-16 mx-auto mb-4 text-destructive" />
            <h2 className="text-2xl font-bold mb-2">الحجز غير موجود</h2>
            <p className="text-muted-foreground mb-6">
              عذراً، لم نتمكن من العثور على هذا الحجز.
            </p>
            <Link href="/dashboard">
              <Button>
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة للوحة التحكم
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'confirmed':
        return { icon: CheckCircle, color: 'bg-green-100 text-green-800 border-green-200', label: 'مؤكد' };
      case 'pending':
        return { icon: Clock, color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'بانتظار التأكيد' };
      case 'cancelled':
        return { icon: XCircle, color: 'bg-gray-100 text-gray-800 border-gray-200', label: 'ملغي' };
      case 'rejected':
        return { icon: XCircle, color: 'bg-red-100 text-red-800 border-red-200', label: 'مرفوض' };
      case 'completed':
        return { icon: CheckCircle2, color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'مكتمل' };
      default:
        return { icon: Circle, color: 'bg-gray-100 text-gray-800 border-gray-200', label: status };
    }
  };

  const statusConfig = getStatusConfig(booking.status);
  const StatusIcon = statusConfig.icon;

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
  const canConfirm = booking.status === 'pending' && (user?.role === 'provider' || user?.role === 'admin');
  const canComplete = booking.status === 'confirmed' && (user?.role === 'provider' || user?.role === 'admin');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[#6B1028] text-white shadow-lg">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/dashboard">
                <Button variant="ghost" className="text-white hover:bg-white/10 mb-2">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة
                </Button>
              </Link>
              <h1 className="text-2xl font-bold">تفاصيل الحجز #{toArabicNumber(booking.id)}</h1>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${statusConfig.color}`}>
              <StatusIcon className="w-5 h-5" />
              <span className="font-medium">{statusConfig.label}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* العمود الرئيسي */}
          <div className="lg:col-span-2 space-y-6">
            {/* العد التنازلي */}
            {booking.status === 'confirmed' && !countdown.isOverdue && (
              <Card className="border-0 shadow-lg bg-gradient-to-r from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5">
                <CardContent className="py-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center">
                        <Timer className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">العد التنازلي للمناسبة</p>
                        <p className="text-xl font-bold text-[var(--mahfal-primary)]">{countdown.displayText}</p>
                      </div>
                    </div>
                    <div className="flex gap-4 text-center">
                      <div className="bg-white rounded-lg px-4 py-2 shadow">
                        <p className="text-2xl font-bold text-[var(--mahfal-primary)]">{toArabicNumber(countdown.days)}</p>
                        <p className="text-xs text-muted-foreground">يوم</p>
                      </div>
                      <div className="bg-white rounded-lg px-4 py-2 shadow">
                        <p className="text-2xl font-bold text-[var(--mahfal-primary)]">{toArabicNumber(countdown.hours)}</p>
                        <p className="text-xs text-muted-foreground">ساعة</p>
                      </div>
                      <div className="bg-white rounded-lg px-4 py-2 shadow">
                        <p className="text-2xl font-bold text-[var(--mahfal-primary)]">{toArabicNumber(countdown.minutes)}</p>
                        <p className="text-xs text-muted-foreground">دقيقة</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* تفاصيل الخدمة */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  تفاصيل الخدمة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--mahfal-primary)]/5 rounded-xl flex-shrink-0 overflow-hidden">
                    {(booking.service as any)?.images?.[0]?.imageUrl ? (
                      <img 
                        src={(booking.service as any).images[0].imageUrl} 
                        alt={booking.service?.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Calendar className="w-8 h-8 text-[var(--mahfal-primary)]/40" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-xl mb-2">{booking.service?.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {booking.service?.city}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {booking.service?.supplierName}
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">تاريخ البداية</p>
                    <p className="font-medium">{format(new Date(booking.startDate), 'dd MMMM yyyy', { locale: ar })}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">تاريخ النهاية</p>
                    <p className="font-medium">{format(new Date(booking.endDate), 'dd MMMM yyyy', { locale: ar })}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">عدد الأيام</p>
                    <p className="font-medium">{toArabicNumber(Math.ceil((booking.endDate - booking.startDate) / (1000 * 60 * 60 * 24)) + 1)} يوم</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">تاريخ الحجز</p>
                    <p className="font-medium">{format(new Date(booking.createdAt), 'dd MMMM yyyy', { locale: ar })}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline المهام */}
            {booking.tasks && booking.tasks.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ListTodo className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    مهام الحجز
                  </CardTitle>
                  <CardDescription>تتبع تقدم المهام المرتبطة بهذا الحجز</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {booking.tasks.map((task: any, index: number) => {
                      const isCompleted = task.status === 'completed';
                      const isOverdue = task.dueDate < Date.now() && !isCompleted;
                      
                      return (
                        <div key={task.id} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isCompleted 
                                ? 'bg-green-100 text-green-600' 
                                : isOverdue 
                                  ? 'bg-red-100 text-red-600'
                                  : 'bg-gray-100 text-gray-400'
                            }`}>
                              {isCompleted ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : isOverdue ? (
                                <AlertTriangle className="w-5 h-5" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </div>
                            {index < booking.tasks.length - 1 && (
                              <div className={`w-0.5 h-full min-h-[40px] ${
                                isCompleted ? 'bg-green-200' : 'bg-gray-200'
                              }`} />
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center justify-between">
                              <h4 className={`font-medium ${isCompleted ? 'text-green-700' : ''}`}>
                                {task.title}
                              </h4>
                              <Badge variant={isCompleted ? "default" : isOverdue ? "destructive" : "secondary"}>
                                {isCompleted ? 'مكتمل' : isOverdue ? 'متأخر' : 'قيد التنفيذ'}
                              </Badge>
                            </div>
                            {task.description && (
                              <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                            )}
                            <p className="text-xs text-muted-foreground mt-2">
                              الاستحقاق: {format(new Date(task.dueDate), 'dd MMMM yyyy', { locale: ar })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* الإضافات المختارة */}
            {(booking as any).addons && (booking as any).addons.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    الإضافات المختارة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(booking as any).addons.map((addon: any) => (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                            <Gift className="w-5 h-5 text-[var(--mahfal-primary)]" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{addon.nameAr || addon.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {toArabicNumber(Number(addon.price))} ر.س × {toArabicNumber(addon.quantity || 1)}
                            </p>
                          </div>
                        </div>
                        <p className="font-bold text-[var(--mahfal-primary)]">
                          {toArabicNumber(Number(addon.price) * (addon.quantity || 1))} ر.س
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* الأسئلة المخصصة */}
            {(booking as any).customFieldAnswers && (booking as any).customFieldAnswers.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    المعلومات الإضافية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(booking as any).customFieldAnswers.map((answer: any) => (
                      <div
                        key={answer.id}
                        className="flex items-start justify-between p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{answer.fieldLabel}</p>
                          <p className="text-gray-600 mt-1">
                            {answer.textValue || answer.numberValue || 
                             (answer.selectedOptions ? JSON.parse(answer.selectedOptions).join('، ') : '-')}
                          </p>
                        </div>
                        {answer.calculatedPrice && Number(answer.calculatedPrice) > 0 && (
                          <p className="font-bold text-[var(--mahfal-primary)] mr-4">
                            +{toArabicNumber(Number(answer.calculatedPrice))} ر.س
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* سجل التعديلات */}
            {(booking as any).history && (booking as any).history.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    سجل التعديلات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(booking as any).history.map((entry: any, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-2 h-2 rounded-full bg-[var(--mahfal-primary)] mt-2" />
                        <div className="flex-1">
                          <p className="text-sm">{entry.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(entry.timestamp), 'dd MMMM yyyy - HH:mm', { locale: ar })}
                            {entry.changedBy && ` • بواسطة ${entry.changedBy}`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* العمود الجانبي */}
          <div className="space-y-6">
            {/* ملخص الدفع */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[#6B1028] text-white rounded-t-xl">
                <CardTitle className="text-white">ملخص الدفع</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">السعر الأساسي</span>
                  <span>{toArabicNumber(Number(booking.totalPrice))} ر.س</span>
                </div>
                {booking.discountAmount && Number(booking.discountAmount) > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>الخصم</span>
                    <span>- {toArabicNumber(Number(booking.discountAmount))} ر.س</span>
                  </div>
                )}
                {booking.deposit && Number(booking.deposit) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">التأمين (مسترد)</span>
                    <span>{toArabicNumber(Number(booking.deposit))} ر.س</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>الإجمالي</span>
                  <span className="text-[var(--mahfal-primary)]">{toArabicNumber(Number(booking.totalPrice))} ر.س</span>
                </div>

                <div className={`flex items-center gap-2 p-3 rounded-lg ${
                  booking.paymentStatus === 'paid' 
                    ? 'bg-green-50 text-green-700' 
                    : 'bg-yellow-50 text-yellow-700'
                }`}>
                  {booking.paymentStatus === 'paid' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Clock className="w-5 h-5" />
                  )}
                  <span className="font-medium">
                    {booking.paymentStatus === 'paid' ? 'تم الدفع' : 'بانتظار الدفع'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* معلومات الاتصال */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>معلومات الاتصال</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">هاتف المورد</p>
                    <p className="font-medium">{booking.service?.supplierPhone}</p>
                  </div>
                </div>
                {booking.service?.supplierEmail && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                      <p className="font-medium">{booking.service.supplierEmail}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* الإجراءات */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>الإجراءات</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InvoicePdfButton bookingId={booking.id} />
                <QrCodeButton booking={booking} />
                <ShareButton booking={booking} />

                <Separator />

                {canConfirm && (
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={() => updateStatus.mutate({ bookingId: booking.id, status: 'confirmed' })}
                    disabled={updateStatus.isPending}
                  >
                    {updateStatus.isPending ? (
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4 ml-2" />
                    )}
                    تأكيد الحجز
                  </Button>
                )}

                {canComplete && (
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => updateStatus.mutate({ bookingId: booking.id, status: 'completed' })}
                    disabled={updateStatus.isPending}
                  >
                    {updateStatus.isPending ? (
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 ml-2" />
                    )}
                    إكمال الحجز
                  </Button>
                )}

                {canCancel && (
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={() => {
                      if (confirm('هل أنت متأكد من إلغاء هذا الحجز؟')) {
                        updateStatus.mutate({ 
                          bookingId: booking.id, 
                          status: 'cancelled',
                          reason: 'إلغاء بواسطة المستخدم'
                        });
                      }
                    }}
                    disabled={updateStatus.isPending}
                  >
                    {updateStatus.isPending ? (
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    ) : (
                      <Ban className="w-4 h-4 ml-2" />
                    )}
                    إلغاء الحجز
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* ملاحظات */}
            {booking.notes && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>ملاحظات</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{booking.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
