import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  Calendar, CreditCard, Star, Bell, User, 
  ArrowRight, CheckCircle, Clock, XCircle,
  Home, LogOut, Edit, Ban
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { CancelBookingDialog } from "@/components/CancelBookingDialog";
import { ModifyBookingDialog } from "@/components/ModifyBookingDialog";
import { useState } from "react";
import { toast } from "sonner";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [modifyDialogOpen, setModifyDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  const { data: bookings = [] } = trpc.bookings.myBookings.useQuery(undefined, {
    enabled: !!user
  });

  const { data: notifications = [] } = trpc.notifications.getMyNotifications.useQuery(undefined, {
    enabled: !!user
  });

  const utils = trpc.useUtils();
  const cancelMutation = trpc.bookings.cancel.useMutation({
    onSuccess: () => {
      toast.success("تم إلغاء الحجز بنجاح");
      utils.bookings.myBookings.invalidate();
    },
    onError: (error) => {
      toast.error("فشل إلغاء الحجز: " + error.message);
    }
  });

  const modifyMutation = trpc.bookings.modify.useMutation({
    onSuccess: () => {
      toast.success("تم تعديل الحجز بنجاح");
      utils.bookings.myBookings.invalidate();
    },
    onError: (error) => {
      toast.error("فشل تعديل الحجز: " + error.message);
    }
  });

  const handleCancelBooking = async (reason: string) => {
    if (!selectedBooking) return;
    await cancelMutation.mutateAsync({
      id: selectedBooking.id,
      reason
    });
  };

  const handleModifyBooking = async (newStartDate: number, newEndDate: number) => {
    if (!selectedBooking) return;
    await modifyMutation.mutateAsync({
      id: selectedBooking.id,
      startDate: newStartDate,
      endDate: newEndDate
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">يجب تسجيل الدخول للوصول للوحة التحكم</p>
            <a href={getLoginUrl()}>
              <Button>تسجيل الدخول</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingBookings = bookings.filter((b: any) => b.status === 'pending').length;
  const confirmedBookings = bookings.filter((b: any) => b.status === 'confirmed').length;
  const completedBookings = bookings.filter((b: any) => b.status === 'completed').length;
  const totalSpent = bookings
    .filter((b: any) => b.paymentStatus === 'paid')
    .reduce((sum: number, b: any) => sum + Number(b.totalPrice), 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                  <Home className="w-4 h-4 ml-2" />
                  الرئيسية
                </Button>
              </Link>
              <h1 className="text-2xl font-bold">لوحة التحكم</h1>
            </div>
            
            <Link href="/customer/profile">
              <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                <User className="w-4 h-4 ml-2" />
                البروفايل
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              className="text-primary-foreground hover:bg-primary-foreground/10"
              onClick={() => logout()}
            >
              <LogOut className="w-4 h-4 ml-2" />
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">مرحباً، {user.name}</h2>
          <p className="text-muted-foreground">إليك نظرة عامة على حجوزاتك ومدفوعاتك</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">قيد الانتظار</p>
                  <p className="text-3xl font-bold">{pendingBookings}</p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">مؤكدة</p>
                  <p className="text-3xl font-bold">{confirmedBookings}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">مكتملة</p>
                  <p className="text-3xl font-bold">{completedBookings}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">إجمالي المدفوعات</p>
                  <p className="text-2xl font-bold">{totalSpent.toLocaleString()} ر.س</p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="bookings">
              <Calendar className="w-4 h-4 ml-2" />
              حجوزاتي
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="w-4 h-4 ml-2" />
              الإشعارات ({notifications.filter((n: any) => !n.isRead).length})
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            {bookings.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="w-16 h-16 text-muted mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground mb-4">لا توجد حجوزات بعد</p>
                  <Link href="/services">
                    <Button>تصفح الخدمات</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              bookings.map((booking: any) => (
                <Card key={booking.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="font-bold text-lg">حجز #{booking.id}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            booking.status === 'confirmed' ? 'bg-primary/10 text-primary' :
                            booking.status === 'pending' ? 'bg-secondary/10 text-secondary' :
                            booking.status === 'completed' ? 'bg-primary/10 text-primary' :
                            'bg-destructive/10 text-destructive'
                          }`}>
                            {booking.status === 'confirmed' ? 'مؤكد' :
                             booking.status === 'pending' ? 'قيد الانتظار' :
                             booking.status === 'completed' ? 'مكتمل' : 'ملغي'}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            booking.paymentStatus === 'paid' ? 'bg-primary/10 text-primary' :
                            'bg-secondary/10 text-secondary'
                          }`}>
                            {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground mb-1">تاريخ البداية</p>
                            <p className="font-medium">
                              {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">تاريخ النهاية</p>
                            <p className="font-medium">
                              {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">المبلغ الإجمالي</p>
                            <p className="font-bold text-primary">{booking.totalPrice} ر.س</p>
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                            <p className="text-sm"><span className="font-medium">ملاحظات:</span> {booking.notes}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <Link href={`/service/${booking.serviceId}`}>
                          <Button variant="outline" size="sm">
                            عرض الخدمة
                          </Button>
                        </Link>
                        {booking.paymentStatus === 'paid' && (
                          <Link href={`/payment/${booking.id}`}>
                            <Button variant="outline" size="sm">
                              عرض الفاتورة
                            </Button>
                          </Link>
                        )}
                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setModifyDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4 ml-2" />
                              تعديل التواريخ
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setCancelDialogOpen(true);
                              }}
                            >
                              <Ban className="w-4 h-4 ml-2" />
                              إلغاء الحجز
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            {notifications.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Bell className="w-16 h-16 text-muted mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground">لا توجد إشعارات</p>
                </CardContent>
              </Card>
            ) : (
              notifications.map((notification: any) => (
                <Card key={notification.id} className={!notification.isRead ? 'border-primary' : ''}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        notification.type === 'booking' ? 'bg-primary/10' :
                        notification.type === 'payment' ? 'bg-secondary/10' :
                        'bg-muted'
                      }`}>
                        {notification.type === 'booking' ? (
                          <Calendar className="w-5 h-5 text-primary" />
                        ) : notification.type === 'payment' ? (
                          <CreditCard className="w-5 h-5 text-secondary" />
                        ) : (
                          <Bell className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold">{notification.title}</h4>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-primary rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(notification.createdAt).toLocaleString('ar-SA')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Cancel Dialog */}
      {selectedBooking && (
        <CancelBookingDialog
          open={cancelDialogOpen}
          onOpenChange={setCancelDialogOpen}
          booking={selectedBooking}
          onConfirm={handleCancelBooking}
        />
      )}

      {/* Modify Dialog */}
      {selectedBooking && (
        <ModifyBookingDialog
          open={modifyDialogOpen}
          onOpenChange={setModifyDialogOpen}
          booking={selectedBooking}
          onConfirm={handleModifyBooking}
        />
      )}
    </div>
  );
}
