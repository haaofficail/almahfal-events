import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  Calendar, CreditCard, Star, Bell, User, 
  CheckCircle, Clock, XCircle,
  Home, LogOut, Edit, Ban, ChevronLeft,
  Package, Heart, Gift, Settings, HelpCircle,
  Wallet, FileText, BarChart3
} from "lucide-react";
import { Link } from "wouter";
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

  // توجيه المستخدم لبوابة محفل للتسجيل
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FDF8F3] to-[#F5EDE4] flex items-center justify-center" dir="rtl">
        <Card className="max-w-md w-full mx-4 shadow-xl border-0">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-[var(--mahfal-primary)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-10 h-10 text-[var(--mahfal-primary)]" />
            </div>
            <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">مرحباً بك في محفل</h2>
            <p className="text-gray-600 mb-6">يجب تسجيل الدخول للوصول للوحة التحكم</p>
            <Link href="/auth/login">
              <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B] text-white py-6 text-lg">
                تسجيل الدخول
              </Button>
            </Link>
            <p className="text-sm text-gray-500 mt-4">
              ليس لديك حساب؟{" "}
              <Link href="/auth/register" className="text-[var(--mahfal-primary)] font-medium hover:underline">
                سجل الآن
              </Link>
            </p>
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

  const unreadNotifications = notifications.filter((n: any) => !n.isRead).length;

  return (
    <div dir="rtl">
      {/* عنوان الصفحة */}
      <div className="bg-gradient-to-br from-[#FDF8F3] to-[#F5EDE4] px-5 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">لوحة التحكم</h1>
            <p className="text-sm text-gray-500">مرحباً، {user.name}</p>
          </div>
          <Link href="/customer/profile">
            <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center text-white font-bold cursor-pointer">
              {user.name?.charAt(0) || 'م'}
            </div>
          </Link>
        </div>
      </div>

      <main className="px-5 py-6 space-y-6 bg-gradient-to-br from-[#FDF8F3] to-[#F5EDE4] min-h-screen">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">قيد الانتظار</span>
              </div>
              <p className="text-3xl font-bold text-[#1A1A1A]">{pendingBookings}</p>
              <p className="text-sm text-gray-500">حجز</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">مؤكدة</span>
              </div>
              <p className="text-3xl font-bold text-[#1A1A1A]">{confirmedBookings}</p>
              <p className="text-sm text-gray-500">حجز</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">مكتملة</span>
              </div>
              <p className="text-3xl font-bold text-[#1A1A1A]">{completedBookings}</p>
              <p className="text-sm text-gray-500">حجز</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-[var(--mahfal-primary)]/10 rounded-xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/10 px-2 py-1 rounded-full">المدفوعات</span>
              </div>
              <p className="text-2xl font-bold text-[#1A1A1A]">{totalSpent.toLocaleString()}</p>
              <p className="text-sm text-gray-500">ر.س</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-bold text-[#1A1A1A] mb-4">إجراءات سريعة</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Link href="/services">
                <div className="flex flex-col items-center gap-2 p-4 bg-[var(--mahfal-primary)]/5 rounded-xl hover:bg-[var(--mahfal-primary)]/10 transition-colors cursor-pointer">
                  <div className="w-12 h-12 bg-[var(--mahfal-primary)]/10 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-[var(--mahfal-primary)]" />
                  </div>
                  <span className="text-sm font-medium text-[#1A1A1A]">تصفح الخدمات</span>
                </div>
              </Link>
              <Link href="/mahfal/bookings">
                <div className="flex flex-col items-center gap-2 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors cursor-pointer">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-[#1A1A1A]">حجوزاتي</span>
                </div>
              </Link>
              <Link href="/loyalty">
                <div className="flex flex-col items-center gap-2 p-4 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors cursor-pointer">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Gift className="w-6 h-6 text-amber-600" />
                  </div>
                  <span className="text-sm font-medium text-[#1A1A1A]">برنامج الولاء</span>
                </div>
              </Link>
              <Link href="/customer/profile">
                <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
                  <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                    <Settings className="w-6 h-6 text-gray-600" />
                  </div>
                  <span className="text-sm font-medium text-[#1A1A1A]">الإعدادات</span>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList className="bg-white p-1 rounded-xl shadow-sm w-full max-w-md">
            <TabsTrigger 
              value="bookings" 
              className="flex-1 data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white rounded-lg py-3"
            >
              <Calendar className="w-4 h-4 ml-2" />
              حجوزاتي
            </TabsTrigger>
            <TabsTrigger 
              value="notifications"
              className="flex-1 data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white rounded-lg py-3"
            >
              <Bell className="w-4 h-4 ml-2" />
              الإشعارات ({unreadNotifications})
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            {bookings.length === 0 ? (
              <Card className="bg-white border-0 shadow-sm">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">لا توجد حجوزات</h3>
                  <p className="text-gray-500 mb-4">ابدأ بتصفح الخدمات واحجز مناسبتك الأولى</p>
                  <Link href="/services">
                    <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]">
                      تصفح الخدمات
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              bookings.slice(0, 5).map((booking: any) => (
                <Card key={booking.id} className="bg-white border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-[#1A1A1A]">{booking.serviceName || 'خدمة'}</h4>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            booking.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                            booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {booking.status === 'confirmed' ? 'مؤكد' :
                             booking.status === 'pending' ? 'قيد الانتظار' :
                             booking.status === 'completed' ? 'مكتمل' :
                             booking.status === 'cancelled' ? 'ملغي' : booking.status}
                          </span>
                          <span className="text-sm font-bold text-[var(--mahfal-primary)]">
                            {Number(booking.totalPrice).toLocaleString()} ر.س
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {booking.status === 'pending' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setModifyDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setCancelDialogOpen(true);
                              }}
                            >
                              <Ban className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Link href={`/booking-details/${booking.id}`}>
                          <Button variant="outline" size="sm">
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
            {bookings.length > 5 && (
              <Link href="/mahfal/bookings">
                <Button variant="outline" className="w-full">
                  عرض جميع الحجوزات ({bookings.length})
                </Button>
              </Link>
            )}
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            {notifications.length === 0 ? (
              <Card className="bg-white border-0 shadow-sm">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">لا توجد إشعارات</h3>
                  <p className="text-gray-500">ستظهر هنا الإشعارات الجديدة</p>
                </CardContent>
              </Card>
            ) : (
              notifications.slice(0, 5).map((notification: any) => (
                <Card key={notification.id} className={`bg-white border-0 shadow-sm ${!notification.isRead ? 'border-r-4 border-r-[var(--mahfal-primary)]' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${!notification.isRead ? 'bg-[var(--mahfal-primary)]/10' : 'bg-gray-100'}`}>
                        <Bell className={`w-5 h-5 ${!notification.isRead ? 'text-[var(--mahfal-primary)]' : 'text-gray-400'}`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-[#1A1A1A]">{notification.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(notification.createdAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
            {notifications.length > 5 && (
              <Link href="/notifications">
                <Button variant="outline" className="w-full">
                  عرض جميع الإشعارات ({notifications.length})
                </Button>
              </Link>
            )}
          </TabsContent>
        </Tabs>

        {/* Logout Button */}
        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-4">
            <Button
              variant="outline"
              className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() => logout()}
            >
              <LogOut className="w-4 h-4 ml-2" />
              تسجيل الخروج
            </Button>
          </CardContent>
        </Card>
      </main>

      {/* Dialogs */}
      {selectedBooking && (
        <>
          <CancelBookingDialog
            open={cancelDialogOpen}
            onOpenChange={setCancelDialogOpen}
            booking={{
              id: selectedBooking.id,
              serviceName: selectedBooking.serviceName || 'خدمة',
              startDate: selectedBooking.startDate,
              endDate: selectedBooking.endDate,
              totalPrice: Number(selectedBooking.totalPrice)
            }}
            onConfirm={handleCancelBooking}
          />

          <ModifyBookingDialog
            open={modifyDialogOpen}
            onOpenChange={setModifyDialogOpen}
            booking={{
              id: selectedBooking.id,
              serviceId: selectedBooking.serviceId || 0,
              serviceName: selectedBooking.serviceName || 'خدمة',
              startDate: selectedBooking.startDate,
              endDate: selectedBooking.endDate,
              totalPrice: Number(selectedBooking.totalPrice),
              pricePerDay: Number(selectedBooking.pricePerDay || selectedBooking.totalPrice)
            }}
            onConfirm={handleModifyBooking}
          />
        </>
      )}
    </div>
  );
}
