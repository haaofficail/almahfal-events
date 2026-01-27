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
      <div className="min-h-screen bg-gradient-to-br from-[#FDF8F3] to-[#F5EDE4] flex items-center justify-center" dir="rtl">
        <Card className="max-w-md w-full mx-4 shadow-xl border-0">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-[#8B1538]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-10 h-10 text-[#8B1538]" />
            </div>
            <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">مرحباً بك في محفل</h2>
            <p className="text-gray-600 mb-6">يجب تسجيل الدخول للوصول للوحة التحكم</p>
            <a href={getLoginUrl()}>
              <Button className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] text-white py-6 text-lg">
                تسجيل الدخول
              </Button>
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

  const unreadNotifications = notifications.filter((n: any) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDF8F3] to-[#F5EDE4]" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <div className="w-10 h-10 rounded-full bg-[#8B1538]/10 flex items-center justify-center hover:bg-[#8B1538]/20 transition-colors cursor-pointer">
                  <Home className="w-5 h-5 text-[#8B1538]" />
                </div>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-[#1A1A1A]">لوحة التحكم</h1>
                <p className="text-sm text-gray-500">مرحباً، {user.name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Link href="/notifications">
                <div className="relative w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer">
                  <Bell className="w-5 h-5 text-gray-600" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B1538] text-white text-xs rounded-full flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </div>
              </Link>
              <Link href="/customer/profile">
                <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center text-white font-bold cursor-pointer">
                  {user.name?.charAt(0) || 'م'}
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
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
                <div className="w-12 h-12 bg-[#8B1538]/10 rounded-xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#8B1538] bg-[#8B1538]/10 px-2 py-1 rounded-full">المدفوعات</span>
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
                <div className="flex flex-col items-center gap-2 p-4 bg-[#8B1538]/5 rounded-xl hover:bg-[#8B1538]/10 transition-colors cursor-pointer">
                  <div className="w-12 h-12 bg-[#8B1538]/10 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-[#8B1538]" />
                  </div>
                  <span className="text-sm font-medium text-[#1A1A1A]">تصفح الخدمات</span>
                </div>
              </Link>
              <Link href="/my-bookings">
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
              className="flex-1 data-[state=active]:bg-[#8B1538] data-[state=active]:text-white rounded-lg py-3"
            >
              <Calendar className="w-4 h-4 ml-2" />
              حجوزاتي
            </TabsTrigger>
            <TabsTrigger 
              value="notifications"
              className="flex-1 data-[state=active]:bg-[#8B1538] data-[state=active]:text-white rounded-lg py-3"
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
                  <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">لا توجد حجوزات بعد</h3>
                  <p className="text-gray-500 mb-6">ابدأ بتصفح الخدمات المتاحة واحجز مناسبتك القادمة</p>
                  <Link href="/services">
                    <Button className="bg-[#8B1538] hover:bg-[#6B0F2B] text-white px-8">
                      تصفح الخدمات
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              bookings.map((booking: any) => (
                <Card key={booking.id} className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="font-bold text-lg text-[#1A1A1A]">حجز #{booking.id}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            booking.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                            booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {booking.status === 'confirmed' ? 'مؤكد' :
                             booking.status === 'pending' ? 'قيد الانتظار' :
                             booking.status === 'completed' ? 'مكتمل' : 'ملغي'}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-gray-500 mb-1">تاريخ البداية</p>
                            <p className="font-medium text-[#1A1A1A]">
                              {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-gray-500 mb-1">تاريخ النهاية</p>
                            <p className="font-medium text-[#1A1A1A]">
                              {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div className="bg-[#8B1538]/5 rounded-lg p-3">
                            <p className="text-gray-500 mb-1">المبلغ الإجمالي</p>
                            <p className="font-bold text-[#8B1538]">{booking.totalPrice} ر.س</p>
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                            <p className="text-sm text-amber-800"><span className="font-medium">ملاحظات:</span> {booking.notes}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <Link href={`/booking-details/${booking.id}`}>
                          <Button variant="outline" size="sm" className="w-full border-[#8B1538] text-[#8B1538] hover:bg-[#8B1538] hover:text-white">
                            التفاصيل
                            <ChevronLeft className="w-4 h-4 mr-1" />
                          </Button>
                        </Link>
                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setModifyDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4 ml-2" />
                              تعديل
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setCancelDialogOpen(true);
                              }}
                            >
                              <Ban className="w-4 h-4 ml-2" />
                              إلغاء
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
              <Card className="bg-white border-0 shadow-sm">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">لا توجد إشعارات</h3>
                  <p className="text-gray-500">ستظهر هنا جميع الإشعارات المتعلقة بحجوزاتك</p>
                </CardContent>
              </Card>
            ) : (
              notifications.map((notification: any) => (
                <Card key={notification.id} className={`bg-white border-0 shadow-sm ${!notification.isRead ? 'ring-2 ring-[#8B1538]/20' : ''}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        notification.type === 'booking' ? 'bg-blue-100' :
                        notification.type === 'payment' ? 'bg-green-100' :
                        'bg-gray-100'
                      }`}>
                        {notification.type === 'booking' ? (
                          <Calendar className="w-6 h-6 text-blue-600" />
                        ) : notification.type === 'payment' ? (
                          <CreditCard className="w-6 h-6 text-green-600" />
                        ) : (
                          <Bell className="w-6 h-6 text-gray-600" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-[#1A1A1A]">{notification.title}</h4>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-[#8B1538] rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                        <p className="text-xs text-gray-400">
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

        {/* Footer Actions */}
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link href="/faq">
            <Button variant="ghost" className="text-gray-500 hover:text-[#8B1538]">
              <HelpCircle className="w-4 h-4 ml-2" />
              المساعدة
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
            onClick={() => logout()}
          >
            <LogOut className="w-4 h-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </main>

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
