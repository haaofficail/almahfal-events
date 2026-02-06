/**
 * صفحة حجوزاتي - منصة محفل
 * تعرض جميع حجوزات العميل مع الفلترة والحالات
 * تعتمد على AutoAppShell للـ Header/Footer
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  Calendar, 
  Clock, 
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

// حالات الحجز — ألوان هوية محفل
const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  pending: { 
    label: "بانتظار التأكيد", 
    color: "text-amber-700",
    bgColor: "bg-amber-50 border-amber-200",
    icon: <Clock className="w-3.5 h-3.5" />
  },
  confirmed: { 
    label: "مؤكد", 
    color: "text-green-700",
    bgColor: "bg-green-50 border-green-200",
    icon: <CheckCircle className="w-3.5 h-3.5" />
  },
  rejected: { 
    label: "مرفوض", 
    color: "text-red-700",
    bgColor: "bg-red-50 border-red-200",
    icon: <XCircle className="w-3.5 h-3.5" />
  },
  completed: { 
    label: "مكتمل", 
    color: "text-blue-700",
    bgColor: "bg-blue-50 border-blue-200",
    icon: <CheckCircle className="w-3.5 h-3.5" />
  },
  cancelled: { 
    label: "ملغي", 
    color: "text-gray-600",
    bgColor: "bg-gray-100 border-gray-200",
    icon: <XCircle className="w-3.5 h-3.5" />
  },
};

export default function MyBookings() {
  const { user } = useAuth();
  
  const { data: bookings, isLoading } = trpc.booking.myBookings.useQuery(
    { status: "all" },
    { enabled: !!user }
  );
  
  const { data: stats } = trpc.booking.getStats.useQuery(
    undefined,
    { enabled: !!user }
  );

  if (!user) {
    return (
      <div className="bg-background flex items-center justify-center min-h-[60vh]" dir="rtl">
        <Card className="max-w-sm border-border">
          <CardContent className="p-8 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-[var(--mahfal-primary)]" />
            </div>
            <p className="text-base font-semibold text-foreground mb-2">يجب تسجيل الدخول</p>
            <p className="text-sm text-muted-foreground mb-4">سجل دخولك لعرض حجوزاتك</p>
            <a href={getLoginUrl()}>
              <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-white">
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
      <div className="bg-background flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[var(--mahfal-primary)]" />
          <p className="text-sm text-muted-foreground">جاري تحميل حجوزاتك...</p>
        </div>
      </div>
    );
  }

  const pendingBookings = bookings?.filter((b: any) => b.status === 'pending') || [];
  const confirmedBookings = bookings?.filter((b: any) => b.status === 'confirmed') || [];
  const completedBookings = bookings?.filter((b: any) => b.status === 'completed') || [];
  const cancelledBookings = bookings?.filter((b: any) => ['cancelled', 'rejected'].includes(b.status)) || [];

  return (
    <div className="bg-background" dir="rtl">
      {/* AutoAppShell يتولى Header/Footer */}

      <div className="container py-6 px-4">
        {/* عنوان الصفحة */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            حجوزاتي
            <Sparkles className="w-5 h-5 text-[var(--mahfal-gold)]" />
          </h1>
          <p className="text-sm text-muted-foreground mt-1">إدارة ومتابعة جميع حجوزاتك</p>
        </div>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Card className="border-border">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-amber-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats?.pending || 0}</div>
              <p className="text-xs text-muted-foreground">بانتظار التأكيد</p>
            </CardContent>
          </Card>
          
          <Card className="border-border">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats?.confirmed || 0}</div>
              <p className="text-xs text-muted-foreground">مؤكدة</p>
            </CardContent>
          </Card>
          
          <Card className="border-border">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-blue-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats?.completed || 0}</div>
              <p className="text-xs text-muted-foreground">مكتملة</p>
            </CardContent>
          </Card>
          
          <Card className="border-border">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-[var(--mahfal-gold)]/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-[var(--mahfal-gold)]" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats?.totalSpent || 0}</div>
              <p className="text-xs text-muted-foreground">إجمالي الإنفاق (ر.س)</p>
            </CardContent>
          </Card>
        </div>

        {/* تبويبات الحجوزات */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-muted p-1 rounded-xl border border-border">
            <TabsTrigger 
              value="all" 
              className="rounded-lg text-xs data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white"
            >
              الكل ({bookings?.length || 0})
            </TabsTrigger>
            <TabsTrigger 
              value="pending" 
              className="rounded-lg text-xs data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white"
            >
              بانتظار ({pendingBookings.length})
            </TabsTrigger>
            <TabsTrigger 
              value="confirmed" 
              className="rounded-lg text-xs data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white"
            >
              مؤكدة ({confirmedBookings.length})
            </TabsTrigger>
            <TabsTrigger 
              value="completed" 
              className="rounded-lg text-xs data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white"
            >
              مكتملة ({completedBookings.length})
            </TabsTrigger>
            <TabsTrigger 
              value="cancelled" 
              className="rounded-lg text-xs data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white"
            >
              ملغية ({cancelledBookings.length})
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
      <Card className="border-border">
        <CardContent className="p-10 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
            <Calendar className="w-8 h-8 text-[var(--mahfal-primary)]" />
          </div>
          <p className="text-base font-semibold text-foreground mb-1">{emptyMessage}</p>
          <p className="text-sm text-muted-foreground mb-4">ابدأ بتصفح الخدمات واحجز ما يناسبك</p>
          <Link href="/mahfal/marketplace">
            <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-white">
              تصفح الخدمات
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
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
  
  const timeUntil = isUpcoming 
    ? formatDistanceToNow(startDate, { locale: ar, addSuffix: true })
    : null;

  return (
    <Card className="border-border hover:border-[var(--mahfal-primary)]/20 hover:shadow-md transition-all">
      <CardContent className="p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* معلومات الحجز */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h3 className="font-bold text-base text-foreground">{booking.serviceName || 'خدمة'}</h3>
              <Badge className={`${statusConfig.bgColor} ${statusConfig.color} flex items-center gap-1 border text-[11px]`}>
                {statusConfig.icon}
                {statusConfig.label}
              </Badge>
            </div>
            
            {booking.supplierName && (
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--mahfal-gold)]" />
                مقدم الخدمة: <span className="font-medium text-foreground">{booking.supplierName}</span>
              </p>
            )}
            
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-[var(--mahfal-primary)]" />
                <span>
                  {format(startDate, 'dd MMMM yyyy', { locale: ar })}
                  {startDate.getTime() !== endDate.getTime() && (
                    <> - {format(endDate, 'dd MMMM yyyy', { locale: ar })}</>
                  )}
                </span>
              </div>
              
              {isUpcoming && timeUntil && (
                <div className="flex items-center gap-1.5 text-[var(--mahfal-gold)] font-medium">
                  <Timer className="w-3.5 h-3.5" />
                  <span>{timeUntil}</span>
                </div>
              )}
            </div>
          </div>

          {/* السعر والإجراءات */}
          <div className="flex flex-col items-end gap-3 flex-shrink-0">
            <div className="text-left">
              <p className="text-xl font-bold text-[var(--mahfal-primary)] flex items-center gap-1">
                {Number(booking.totalPrice).toLocaleString()} 
                <span className="text-xs text-muted-foreground font-normal">ر.س</span>
              </p>
              {booking.paymentStatus && (
                <Badge 
                  variant={booking.paymentStatus === 'paid' ? 'default' : 'secondary'} 
                  className={`text-[10px] mt-1 ${booking.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}
                >
                  {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                </Badge>
              )}
            </div>
            
            <div className="flex gap-2">
              <Link href={`/mahfal/booking-details/${booking.id}`}>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1.5 border-[var(--mahfal-primary)]/20 hover:bg-[var(--mahfal-primary)]/5 text-[var(--mahfal-primary)] text-xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  التفاصيل
                </Button>
              </Link>
              {booking.invoiceId && (
                <Link href={`/mahfal/invoice/${booking.invoiceId}`}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1.5 hover:bg-[var(--mahfal-gold)]/10 text-muted-foreground hover:text-[var(--mahfal-gold)] text-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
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
