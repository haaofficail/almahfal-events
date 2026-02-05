/**
 * صفحة حجوزاتي - منصة محفل (تصميم فاخر)
 * تعرض جميع حجوزات العميل مع الفلترة والحالات بأسلوب راقي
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
  Timer,
  Sparkles,
  TrendingUp,
  DollarSign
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

// حالات الحجز (تصميم فاخر)
const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  pending: { 
    label: "بانتظار التأكيد", 
    color: "text-amber-400",
    bgColor: "bg-amber-500/20 border-amber-500/30",
    icon: <Clock className="w-4 h-4" />
  },
  confirmed: { 
    label: "مؤكد", 
    color: "text-green-400",
    bgColor: "bg-green-500/20 border-green-500/30",
    icon: <CheckCircle className="w-4 h-4" />
  },
  rejected: { 
    label: "مرفوض", 
    color: "text-red-400",
    bgColor: "bg-red-500/20 border-red-500/30",
    icon: <XCircle className="w-4 h-4" />
  },
  completed: { 
    label: "مكتمل", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/20 border-blue-500/30",
    icon: <CheckCircle className="w-4 h-4" />
  },
  cancelled: { 
    label: "ملغي", 
    color: "text-gray-400",
    bgColor: "bg-gray-500/20 border-gray-500/30",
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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Card className="max-w-md bg-slate-800/50 border-[var(--yellow-500)]/20 backdrop-blur-xl">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#0891B2]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-[#0891B2]" />
            </div>
            <p className="text-lg text-white mb-4">يجب تسجيل الدخول لعرض حجوزاتك</p>
            <a href={getLoginUrl()}>
              <Button className="bg-gradient-to-r from-[#0891B2] to-[#0E7490] hover:from-[#0E7490] hover:to-[#0891B2] shadow-lg">
                تسجيل الدخول
              </Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-[#0891B2]" />
          <p className="text-slate-400">جاري تحميل حجوزاتك...</p>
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" dir="rtl">
      {/* Header فاخر */}
      <header className="bg-gradient-to-l from-slate-800/95 to-slate-900/95 backdrop-blur-xl border-b border-[var(--yellow-500)]/20 shadow-xl">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                حجوزاتي
                <Sparkles className="w-8 h-8 text-[var(--yellow-500)]" />
              </h1>
              <p className="text-slate-400 mt-2">إدارة ومتابعة جميع حجوزاتك بأناقة</p>
            </div>
            <Link href="/">
              <Button 
                variant="outline" 
                className="border-[#0891B2]/30 hover:bg-[#0891B2]/10 hover:border-[#0891B2] text-slate-300 hover:text-white transition-all"
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* إحصائيات سريعة فاخرة */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20 backdrop-blur-xl shadow-xl hover:shadow-amber-500/20 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-400" />
              </div>
              <div className="text-4xl font-bold text-amber-400 mb-1">
                {toArabicNumber(stats?.pending || 0)}
              </div>
              <p className="text-sm text-slate-400">بانتظار التأكيد</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20 backdrop-blur-xl shadow-xl hover:shadow-green-500/20 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-400" />
              </div>
              <div className="text-4xl font-bold text-green-400 mb-1">
                {toArabicNumber(stats?.confirmed || 0)}
              </div>
              <p className="text-sm text-slate-400">مؤكدة</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20 backdrop-blur-xl shadow-xl hover:shadow-blue-500/20 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-400" />
              </div>
              <div className="text-4xl font-bold text-blue-400 mb-1">
                {toArabicNumber(stats?.completed || 0)}
              </div>
              <p className="text-sm text-slate-400">مكتملة</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-[var(--yellow-500)]/10 to-[var(--yellow-500)]/5 border-[var(--yellow-500)]/20 backdrop-blur-xl shadow-xl hover:shadow-[var(--yellow-500)]/20 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-[var(--yellow-500)]/20 to-[var(--yellow-500)]/10 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-[var(--yellow-500)]" />
              </div>
              <div className="text-4xl font-bold text-[var(--yellow-500)] mb-1">
                {toArabicNumber(stats?.totalSpent || 0)}
              </div>
              <p className="text-sm text-slate-400">إجمالي الإنفاق (ر.س)</p>
            </CardContent>
          </Card>
        </div>

        {/* تبويبات الحجوزات فاخرة */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-slate-800/50 p-1.5 rounded-xl border border-[#0891B2]/20 backdrop-blur-xl">
            <TabsTrigger 
              value="all" 
              className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#0891B2] data-[state=active]:to-[#0E7490] data-[state=active]:text-white"
            >
              الكل ({toArabicNumber(bookings?.length || 0)})
            </TabsTrigger>
            <TabsTrigger 
              value="pending" 
              className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#0891B2] data-[state=active]:to-[#0E7490] data-[state=active]:text-white"
            >
              بانتظار ({toArabicNumber(pendingBookings.length)})
            </TabsTrigger>
            <TabsTrigger 
              value="confirmed" 
              className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#0891B2] data-[state=active]:to-[#0E7490] data-[state=active]:text-white"
            >
              مؤكدة ({toArabicNumber(confirmedBookings.length)})
            </TabsTrigger>
            <TabsTrigger 
              value="completed" 
              className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#0891B2] data-[state=active]:to-[#0E7490] data-[state=active]:text-white"
            >
              مكتملة ({toArabicNumber(completedBookings.length)})
            </TabsTrigger>
            <TabsTrigger 
              value="cancelled" 
              className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#0891B2] data-[state=active]:to-[#0E7490] data-[state=active]:text-white"
            >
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

// مكون قائمة الحجوزات فاخر
function BookingsList({ bookings, emptyMessage = "لا توجد حجوزات" }: { bookings: any[]; emptyMessage?: string }) {
  if (bookings.length === 0) {
    return (
      <Card className="bg-slate-800/50 border-[var(--yellow-500)]/20 backdrop-blur-xl shadow-xl">
        <CardContent className="p-16 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#0891B2]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
            <Calendar className="w-12 h-12 text-[#0891B2]" />
          </div>
          <p className="text-xl text-white mb-2">{emptyMessage}</p>
          <p className="text-slate-400 mb-6">ابدأ بتصفح الخدمات واحجز ما يناسبك</p>
          <Link href="/services">
            <Button className="bg-gradient-to-r from-[#0891B2] to-[#0E7490] hover:from-[#0E7490] hover:to-[#0891B2] shadow-lg">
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

// مكون بطاقة الحجز فاخر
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
    <Card className="bg-slate-800/50 border-[var(--yellow-500)]/20 hover:border-[#0891B2]/50 hover:shadow-xl hover:shadow-[#0891B2]/20 transition-all backdrop-blur-xl">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* معلومات الحجز */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-bold text-xl text-white">{booking.serviceName || 'خدمة'}</h3>
              <Badge className={`${statusConfig.bgColor} ${statusConfig.color} flex items-center gap-1 border`}>
                {statusConfig.icon}
                {statusConfig.label}
              </Badge>
            </div>
            
            {booking.supplierName && (
              <p className="text-sm text-slate-400 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--yellow-500)]" />
                مقدم الخدمة: {booking.supplierName}
              </p>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Calendar className="w-4 h-4 text-[#0891B2]" />
                <span>
                  {format(startDate, 'dd MMMM yyyy', { locale: ar })}
                  {startDate.getTime() !== endDate.getTime() && (
                    <> - {format(endDate, 'dd MMMM yyyy', { locale: ar })}</>
                  )}
                </span>
              </div>
              
              {isUpcoming && timeUntil && (
                <div className="flex items-center gap-2 text-[var(--yellow-500)] font-medium">
                  <Timer className="w-4 h-4" />
                  <span>{timeUntil}</span>
                </div>
              )}
            </div>
          </div>

          {/* السعر والإجراءات */}
          <div className="flex flex-col items-end gap-4">
            <div className="text-left">
              <p className="text-3xl font-bold text-[var(--yellow-500)] flex items-center gap-2">
                {toArabicNumber(Number(booking.totalPrice))} 
                <span className="text-sm text-slate-400">ر.س</span>
              </p>
              {booking.paymentStatus && (
                <Badge 
                  variant={booking.paymentStatus === 'paid' ? 'default' : 'secondary'} 
                  className={booking.paymentStatus === 'paid' ? 'bg-green-500/20 text-green-400 border-green-500/30 mt-2' : 'bg-amber-500/20 text-amber-400 border-amber-500/30 mt-2'}
                >
                  {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                </Badge>
              )}
            </div>
            
            <div className="flex gap-2">
              <Link href={`/booking-details/${booking.id}`}>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 border-[#0891B2]/30 hover:bg-[#0891B2]/10 hover:border-[#0891B2] text-slate-300 hover:text-white transition-all"
                >
                  <Eye className="w-4 h-4" />
                  التفاصيل
                </Button>
              </Link>
              {booking.invoiceId && (
                <Link href={`/invoice/${booking.invoiceId}`}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-2 hover:bg-[var(--yellow-500)]/10 text-slate-400 hover:text-[var(--yellow-500)] transition-all"
                  >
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
