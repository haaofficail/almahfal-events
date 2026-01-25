import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Calendar, MapPin, Users, DollarSign, CheckCircle, XCircle, Clock, ArrowRight, Phone, Mail } from "lucide-react";
import { useParams, Link } from "wouter";

export default function BookingDetails() {
  const params = useParams();
  const bookingId = params.id ? parseInt(params.id) : 0;
  
  const { data: booking, isLoading, error } = trpc.bookings.getById.useQuery({ id: bookingId });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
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
              عذراً، لم نتمكن من العثور على هذا الحجز. يرجى التحقق من رقم الحجز.
            </p>
            <Link href="/">
              <Button>
                <ArrowRight className="w-4 h-4 ml-2" />
                العودة للصفحة الرئيسية
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">مؤكد</span>
          </div>
        );
      case 'pending':
        return (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full">
            <Clock className="w-5 h-5" />
            <span className="font-medium">قيد الانتظار</span>
          </div>
        );
      case 'cancelled':
        return (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-800 rounded-full">
            <XCircle className="w-5 h-5" />
            <span className="font-medium">ملغي</span>
          </div>
        );
      default:
        return null;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>مدفوع</span>
          </div>
        );
      case 'pending':
        return (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
            <Clock className="w-4 h-4" />
            <span>قيد الانتظار</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">تفاصيل الحجز</h1>
              <p className="text-sm opacity-90 mt-1">رقم الحجز: #{booking.id}</p>
            </div>
            <Link href="/">
              <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                <ArrowRight className="w-4 h-4 ml-2" />
                الصفحة الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* حالة الحجز */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">حالة الحجز</CardTitle>
                  <CardDescription className="mt-2">
                    تم الإنشاء في {new Date(booking.createdAt).toLocaleDateString('ar-SA')}
                  </CardDescription>
                </div>
                {getStatusBadge(booking.status)}
              </div>
            </CardHeader>
          </Card>

          {/* معلومات الخدمة */}
          <Card>
            <CardHeader>
              <CardTitle>معلومات الخدمة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-1">{booking.serviceName}</h3>
                  <p className="text-muted-foreground text-sm">{booking.serviceDescription}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">الموقع</p>
                    <p className="font-medium">{booking.serviceCity}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">عدد الضيوف</p>
                    <p className="font-medium">{booking.guests} شخص</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* تفاصيل الحجز */}
          <Card>
            <CardHeader>
              <CardTitle>تفاصيل الحجز</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">تاريخ البداية</p>
                  <p className="font-bold text-lg">
                    {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">تاريخ النهاية</p>
                  <p className="font-bold text-lg">
                    {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>

              {booking.notes && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">ملاحظات إضافية</p>
                  <p className="text-muted-foreground">{booking.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* معلومات الدفع */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>معلومات الدفع</CardTitle>
                {getPaymentStatusBadge(booking.paymentStatus)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-6 bg-primary/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">المبلغ الإجمالي</p>
                    <p className="text-3xl font-bold text-primary">{Number(booking.totalPrice).toLocaleString()} ر.س</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* معلومات الاتصال */}
          <Card>
            <CardHeader>
              <CardTitle>معلومات الاتصال</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                  <p className="font-medium">{booking.customerPhone || 'غير متوفر'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                  <p className="font-medium">{booking.customerEmail || 'غير متوفر'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ملاحظة */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <p className="text-sm text-blue-900">
                <strong>ملاحظة:</strong> يرجى الاحتفاظ برقم الحجز لإظهاره عند الوصول. في حال وجود أي استفسارات، يمكنك التواصل معنا عبر البريد الإلكتروني أو الهاتف.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
