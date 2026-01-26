/**
 * صفحة حجوزاتي - منصة محفل
 * تعرض جميع حجوزات العميل مع الفلترة والحالات
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  FileText,
  Eye,
  Timer
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { format, formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// حالات الحجز
const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { 
    label: "بانتظار التأكيد", 
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: <Clock className="w-4 h-4" />
  },
  confirmed: { 
    label: "مؤكد", 
    color: "bg-green-100 text-green-800 border-green-200",
    icon: <CheckCircle className="w-4 h-4" />
  },
  rejected: { 
    label: "مرفوض", 
    color: "bg-red-100 text-red-800 border-red-200",
    icon: <XCircle className="w-4 h-4" />
  },
  completed: { 
    label: "مكتمل", 
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: <CheckCircle className="w-4 h-4" />
  },
  cancelled: { 
    label: "ملغي", 
    color: "bg-gray-100 text-gray-800 border-gray-200",
    icon: <XCircle className="w-4 h-4" />
  },
};

export default function MyBookings() {
  const { user } = useAuth();
  
  // جلب الحجوزات من booking router الجديد
  const { data: bookings, isLoading, error } = trpc.booking.myBookings.useQuery(
    { status: "all" },
    { enabled: !!user }
  );
  
  // جلب إحصائيات الحجوزات
  const { data: stats } = trpc.booking.getStats.useQuery(
    undefined,
    { enabled: !!user }
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg text-muted-foreground mb-4">يجب تسجيل الدخول لعرض حجوزاتك</p>
            <a href={getLoginUrl()}>
              <Button className="bg-[#8B1538] hover:bg-[#6d1029]">تسجيل الدخول</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-[#8B1538]" />
          <p className="text-muted-foreground">جاري تحميل حجوزاتك...</p>
        </div>
      </div>
    );
  }

  // فلترة الحجوزات حسب الحالة
  const pendingBookings = bookings?.filter((b: any) => b.status === 'pending') || [];
  const confirmedBookings = bookings?.filter((b: any) => b.status === 'confirmed') || [];
  const completedBookings = bookings?.filter((b: any) => b.status === 'completed') || [];
  const cancelledBookings = bookings?.filter((b: any) => ['cancelled', 'rejected'].includes(b.status)) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-[#8B1538] text-white shadow-lg">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">حجوزاتي</h1>
              <p className="text-white/80 mt-1">إدارة ومتابعة جميع حجوزاتك</p>
            </div>
            <Link href="/">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 ml-2" />
                الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-[#8B1538]">
                {toArabicNumber(stats?.pending || 0)}
              </div>
              <p className="text-sm text-muted-foreground">بانتظار التأكيد</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-green-600">
                {toArabicNumber(stats?.confirmed || 0)}
              </div>
              <p className="text-sm text-muted-foreground">مؤكدة</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-blue-600">
                {toArabicNumber(stats?.completed || 0)}
              </div>
              <p className="text-sm text-muted-foreground">مكتملة</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-[#8B1538]">
                {toArabicNumber(stats?.totalSpent || 0)}
              </div>
              <p className="text-sm text-muted-foreground">إجمالي الإنفاق (ر.س)</p>
            </CardContent>
          </Card>
        </div>

        {/* تبويبات الحجوزات */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="all" className="rounded-lg">
              الكل ({toArabicNumber(bookings?.length || 0)})
            </TabsTrigger>
            <TabsTrigger value="pending" className="rounded-lg">
              بانتظار ({toArabicNumber(pendingBookings.length)})
            </TabsTrigger>
            <TabsTrigger value="confirmed" className="rounded-lg">
              مؤكدة ({toArabicNumber(confirmedBookings.length)})
            </TabsTrigger>
            <TabsTrigger value="completed" className="rounded-lg">
              مكتملة ({toArabicNumber(completedBookings.length)})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="rounded-lg">
              ملغية ({toArabicNumber(cancelledBookings.length)})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <BookingsList bookings={bookings || []} />
          </TabsContent>
          <TabsContent value="pending">
            <BookingsList bookings={pendingBookings} emptyMessage="لا توجد حجوزات بانتظار التأكيد" />
          </TabsContent>
          <TabsContent value="confirmed">
            <BookingsList bookings={confirmedBookings} emptyMessage="لا توجد حجوزات مؤكدة" />
          </TabsContent>
          <TabsContent value="completed">
            <BookingsList bookings={completedBookings} emptyMessage="لا توجد حجوزات مكتملة" />
          </TabsContent>
          <TabsContent value="cancelled">
            <BookingsList bookings={cancelledBookings} emptyMessage="لا توجد حجوزات ملغية" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// مكون قائمة الحجوزات
function BookingsList({ bookings, emptyMessage = "لا توجد حجوزات" }: { bookings: any[]; emptyMessage?: string }) {
  if (bookings.length === 0) {
    return (
      <Card className="border-0 shadow-md">
        <CardContent className="p-12 text-center">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <p className="text-lg text-muted-foreground">{emptyMessage}</p>
          <Link href="/services">
            <Button className="mt-4 bg-[#8B1538] hover:bg-[#6d1029]">
              تصفح الخدمات
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking: any) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  );
}

// مكون بطاقة الحجز
function BookingCard({ booking }: { booking: any }) {
  const statusConfig = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
  const startDate = new Date(booking.startDate);
  const endDate = new Date(booking.endDate);
  const now = new Date();
  const isUpcoming = startDate > now && booking.status === 'confirmed';
  
  // حساب الوقت المتبقي
  const timeUntil = isUpcoming 
    ? formatDistanceToNow(startDate, { locale: ar, addSuffix: true })
    : null;

  return (
    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* معلومات الحجز */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-bold text-lg">{booking.serviceName || 'خدمة'}</h3>
              <Badge className={`${statusConfig.color} flex items-center gap-1`}>
                {statusConfig.icon}
                {statusConfig.label}
              </Badge>
            </div>
            
            {booking.supplierName && (
              <p className="text-sm text-muted-foreground mb-2">
                مقدم الخدمة: {booking.supplierName}
              </p>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>
                  {format(startDate, 'dd MMMM yyyy', { locale: ar })}
                  {startDate.getTime() !== endDate.getTime() && (
                    <> - {format(endDate, 'dd MMMM yyyy', { locale: ar })}</>
                  )}
                </span>
              </div>
              
              {isUpcoming && timeUntil && (
                <div className="flex items-center gap-1 text-[#8B1538] font-medium">
                  <Timer className="w-4 h-4" />
                  <span>{timeUntil}</span>
                </div>
              )}
            </div>
          </div>

          {/* السعر والإجراءات */}
          <div className="flex flex-col items-end gap-3">
            <div className="text-left">
              <p className="text-2xl font-bold text-[#8B1538]">
                {toArabicNumber(Number(booking.totalPrice))} <span className="text-sm">ر.س</span>
              </p>
              {booking.paymentStatus && (
                <Badge variant={booking.paymentStatus === 'paid' ? 'default' : 'secondary'} className="mt-1">
                  {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                </Badge>
              )}
            </div>
            
            <div className="flex gap-2">
              <Link href={`/booking-details/${booking.id}`}>
                <Button variant="outline" size="sm" className="gap-1">
                  <Eye className="w-4 h-4" />
                  التفاصيل
                </Button>
              </Link>
              {booking.invoiceId && (
                <Link href={`/invoice/${booking.invoiceId}`}>
                  <Button variant="ghost" size="sm" className="gap-1">
                    <FileText className="w-4 h-4" />
                    الفاتورة
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
