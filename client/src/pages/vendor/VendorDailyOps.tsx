/**
 * لوحة التشغيل اليومي للمورد - منصة محفل
 * تعرض: اليوم/غداً/الأسبوع + Checklist المهام + التسليم/الاستلام
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle,
  AlertTriangle,
  ArrowLeft,
  Timer,
  Package,
  Truck,
  User,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { format, isToday, isTomorrow, addDays, startOfDay, endOfDay } from "date-fns";
import { ar } from "date-fns/locale";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// مكون بطاقة الحجز اليومي
function DailyBookingCard({ booking, onUpdateTask, onDelivery }: { 
  booking: any; 
  onUpdateTask: (taskId: number, completed: boolean) => void;
  onDelivery: (bookingId: number, type: 'start' | 'complete') => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const startDate = new Date(booking.startDate);
  const isStartingToday = isToday(startDate);
  const isStartingTomorrow = isTomorrow(startDate);
  
  // حساب الوقت المتبقي
  const now = Date.now();
  const timeUntil = booking.startDate - now;
  const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
  const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));

  return (
    <Card className="border-0 shadow-md overflow-hidden">
      <div 
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-bold text-lg">{booking.serviceName}</h3>
              {isStartingToday && (
                <Badge className="bg-red-100 text-red-800 border-red-200">اليوم</Badge>
              )}
              {isStartingTomorrow && (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">غداً</Badge>
              )}
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {booking.customerName}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {format(startDate, 'hh:mm a', { locale: ar })}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {timeUntil > 0 && timeUntil < 24 * 60 * 60 * 1000 && (
              <div className="flex items-center gap-1 text-[var(--nasaq-primary)] font-medium text-sm">
                <Timer className="w-4 h-4" />
                <span>
                  {hoursUntil > 0 ? `${toArabicNumber(hoursUntil)} ساعة` : ''} 
                  {minutesUntil > 0 ? ` ${toArabicNumber(minutesUntil)} دقيقة` : ''}
                </span>
              </div>
            )}
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t bg-gray-50 p-4 space-y-4">
          {/* معلومات العميل */}
          <div className="bg-white rounded-lg p-3 space-y-2">
            <h4 className="font-medium text-sm text-muted-foreground">معلومات العميل</h4>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[var(--nasaq-primary)]" />
              <a href={`tel:${booking.customerPhone}`} className="text-[var(--nasaq-primary)] font-medium">
                {booking.customerPhone}
              </a>
            </div>
            {booking.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{booking.location}</span>
              </div>
            )}
          </div>

          {/* قائمة المهام */}
          {booking.tasks && booking.tasks.length > 0 && (
            <div className="bg-white rounded-lg p-3">
              <h4 className="font-medium text-sm text-muted-foreground mb-3">قائمة المهام</h4>
              <div className="space-y-2">
                {booking.tasks.map((task: any) => {
                  const isCompleted = task.status === 'completed';
                  const isOverdue = new Date(task.dueDate) < new Date() && !isCompleted;
                  
                  return (
                    <div 
                      key={task.id} 
                      className={`flex items-center gap-3 p-2 rounded-lg ${
                        isCompleted ? 'bg-green-50' : isOverdue ? 'bg-red-50' : 'bg-gray-50'
                      }`}
                    >
                      <Checkbox 
                        checked={isCompleted}
                        onCheckedChange={(checked) => onUpdateTask(task.id, !!checked)}
                        className="data-[state=checked]:bg-green-600"
                      />
                      <div className="flex-1">
                        <p className={`text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                          {task.name}
                        </p>
                        {task.dueDate && (
                          <p className="text-xs text-muted-foreground">
                            الاستحقاق: {format(new Date(task.dueDate), 'dd MMM', { locale: ar })}
                          </p>
                        )}
                      </div>
                      {isOverdue && !isCompleted && (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* أزرار التسليم */}
          <div className="flex gap-2">
            {booking.status === 'confirmed' && !booking.deliveryStarted && (
              <Button 
                className="flex-1 bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                onClick={() => onDelivery(booking.id, 'start')}
              >
                <Truck className="w-4 h-4 ml-2" />
                بدء التسليم
              </Button>
            )}
            {booking.deliveryStarted && !booking.deliveryCompleted && (
              <Button 
                className="flex-1 bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                onClick={() => onDelivery(booking.id, 'complete')}
              >
                <Package className="w-4 h-4 ml-2" />
                تأكيد الاستلام
              </Button>
            )}
            <Link href={`/booking-details/${booking.id}`} className="flex-1">
              <Button variant="outline" className="w-full">
                التفاصيل
              </Button>
            </Link>
          </div>
        </div>
      )}
    </Card>
  );
}

export default function VendorDailyOps() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow' | 'week'>('today');
  
  // جلب الحجوزات حسب الفترة
  const now = new Date();
  const todayStart = startOfDay(now).getTime();
  const todayEnd = endOfDay(now).getTime();
  const tomorrowStart = startOfDay(addDays(now, 1)).getTime();
  const tomorrowEnd = endOfDay(addDays(now, 1)).getTime();
  const weekEnd = endOfDay(addDays(now, 7)).getTime();

  const { data: todayBookings, isLoading: loadingToday, refetch: refetchToday } = 
    trpc.vendorBooking.getByDateRange.useQuery(
      { startDate: todayStart, endDate: todayEnd },
      { enabled: !!user }
    );

  const { data: tomorrowBookings, isLoading: loadingTomorrow, refetch: refetchTomorrow } = 
    trpc.vendorBooking.getByDateRange.useQuery(
      { startDate: tomorrowStart, endDate: tomorrowEnd },
      { enabled: !!user }
    );

  const { data: weekBookings, isLoading: loadingWeek, refetch: refetchWeek } = 
    trpc.vendorBooking.getByDateRange.useQuery(
      { startDate: todayStart, endDate: weekEnd },
      { enabled: !!user }
    );

  // تحديث حالة المهمة
  const updateTask = trpc.vendorBooking.updateTaskStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث المهمة");
      refetchToday();
      refetchTomorrow();
      refetchWeek();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  // تحديث حالة التسليم
  const updateDelivery = trpc.vendorBooking.updateDeliveryStatus.useMutation({
    onSuccess: (_, variables) => {
      toast.success(variables.type === 'start' ? "تم بدء التسليم" : "تم تأكيد الاستلام");
      refetchToday();
      refetchTomorrow();
      refetchWeek();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  const handleUpdateTask = (taskId: number, completed: boolean) => {
    updateTask.mutate({ taskId, status: completed ? 'completed' : 'pending' });
  };

  const handleDelivery = (bookingId: number, type: 'start' | 'complete') => {
    updateDelivery.mutate({ bookingId, type });
  };

  const getBookings = () => {
    switch (activeTab) {
      case 'today': return todayBookings || [];
      case 'tomorrow': return tomorrowBookings || [];
      case 'week': return weekBookings || [];
    }
  };

  const isLoading = activeTab === 'today' ? loadingToday : 
                    activeTab === 'tomorrow' ? loadingTomorrow : loadingWeek;

  const bookings = getBookings();

  // إحصائيات سريعة
  const todayCount = todayBookings?.length || 0;
  const tomorrowCount = tomorrowBookings?.length || 0;
  const weekCount = weekBookings?.length || 0;
  const pendingTasks = weekBookings?.reduce((acc: number, b: any) => 
    acc + (b.tasks?.filter((t: any) => t.status !== 'completed').length || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-[var(--nasaq-primary)] text-white sticky top-0 z-40">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">التشغيل اليومي</h1>
              <p className="text-white/80 text-sm">
                {format(now, 'EEEE، dd MMMM yyyy', { locale: ar })}
              </p>
            </div>
            <Link href="/nasaq/dashboard">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* إحصائيات سريعة */}
      <div className="container py-4">
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <p className="text-2xl font-bold text-[var(--nasaq-primary)]">{toArabicNumber(todayCount)}</p>
            <p className="text-xs text-muted-foreground">اليوم</p>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <p className="text-2xl font-bold text-yellow-600">{toArabicNumber(tomorrowCount)}</p>
            <p className="text-xs text-muted-foreground">غداً</p>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <p className="text-2xl font-bold text-blue-600">{toArabicNumber(weekCount)}</p>
            <p className="text-xs text-muted-foreground">الأسبوع</p>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <p className="text-2xl font-bold text-orange-600">{toArabicNumber(pendingTasks)}</p>
            <p className="text-xs text-muted-foreground">مهام معلقة</p>
          </div>
        </div>
      </div>

      {/* تبويبات الفترات */}
      <div className="container">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="w-full bg-white shadow-sm rounded-xl p-1">
            <TabsTrigger value="today" className="flex-1 rounded-lg">
              اليوم ({toArabicNumber(todayCount)})
            </TabsTrigger>
            <TabsTrigger value="tomorrow" className="flex-1 rounded-lg">
              غداً ({toArabicNumber(tomorrowCount)})
            </TabsTrigger>
            <TabsTrigger value="week" className="flex-1 rounded-lg">
              الأسبوع ({toArabicNumber(weekCount)})
            </TabsTrigger>
          </TabsList>

          <div className="mt-4 space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
              </div>
            ) : bookings.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="py-12 text-center">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-lg text-muted-foreground">
                    {activeTab === 'today' && 'لا توجد حجوزات اليوم'}
                    {activeTab === 'tomorrow' && 'لا توجد حجوزات غداً'}
                    {activeTab === 'week' && 'لا توجد حجوزات هذا الأسبوع'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              bookings.map((booking: any) => (
                <DailyBookingCard 
                  key={booking.id} 
                  booking={booking}
                  onUpdateTask={handleUpdateTask}
                  onDelivery={handleDelivery}
                />
              ))
            )}
          </div>
        </Tabs>
      </div>

      {/* زر التحديث */}
      <div className="fixed bottom-24 left-4">
        <Button 
          size="icon"
          className="w-12 h-12 rounded-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] shadow-lg"
          onClick={() => {
            refetchToday();
            refetchTomorrow();
            refetchWeek();
            toast.success("تم تحديث البيانات");
          }}
        >
          <RefreshCw className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
