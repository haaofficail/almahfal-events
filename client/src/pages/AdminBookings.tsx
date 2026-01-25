import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Calendar, Check, X, ArrowRight, AlertCircle } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";

export default function AdminBookings() {
  const { user, loading } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data: bookings, refetch } = trpc.bookings.listAll.useQuery();
  
  const updateBookingStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الحجز بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في تحديث حالة الحجز");
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Redirect to="/" />;
  }

  const handleStatusChange = (bookingId: number, newStatus: string) => {
    if (confirm(`هل أنت متأكد من تغيير حالة الحجز إلى "${newStatus === 'confirmed' ? 'مؤكد' : newStatus === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}"؟`)) {
      updateBookingStatus.mutate({
        id: bookingId,
        status: newStatus as 'pending' | 'confirmed' | 'cancelled' | 'completed',
      });
    }
  };

  const filteredBookings = bookings?.filter((booking: any) => {
    if (statusFilter === "all") return true;
    return booking.status === statusFilter;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'مؤكد';
      case 'cancelled':
        return 'ملغي';
      case 'pending':
        return 'قيد الانتظار';
      default:
        return status;
    }
  };

  const getPaymentStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'مدفوع';
      case 'pending':
        return 'قيد الانتظار';
      case 'failed':
        return 'فشل';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">إدارة الحجوزات</h1>
                <p className="text-sm opacity-90">تأكيد وإلغاء وتعديل الحجوزات</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة للوحة الإدارة
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* الفلترة */}
        <div className="mb-6 flex items-center gap-4">
          <label className="text-sm font-medium">تصفية حسب الحالة:</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحجوزات</SelectItem>
              <SelectItem value="pending">قيد الانتظار</SelectItem>
              <SelectItem value="confirmed">مؤكدة</SelectItem>
              <SelectItem value="cancelled">ملغية</SelectItem>
            </SelectContent>
          </Select>
          <div className="mr-auto text-sm text-muted-foreground">
            عدد الحجوزات: {filteredBookings?.length || 0}
          </div>
        </div>

        {/* قائمة الحجوزات */}
        <div className="grid grid-cols-1 gap-6">
          {filteredBookings && filteredBookings.length > 0 ? (
            filteredBookings.map((booking: any) => (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-3">
                        <span>حجز #{booking.id}</span>
                        <span className={`px-3 py-1 rounded-full text-sm ${getStatusBadgeClass(booking.status)}`}>
                          {getStatusText(booking.status)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm ${getPaymentStatusBadgeClass(booking.paymentStatus)}`}>
                          {getPaymentStatusText(booking.paymentStatus)}
                        </span>
                      </CardTitle>
                      <CardDescription className="mt-2">
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div>
                            <p className="text-sm font-medium">الخدمة:</p>
                            <p className="text-sm text-muted-foreground">{booking.serviceName}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">العميل:</p>
                            <p className="text-sm text-muted-foreground">{booking.customerName}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">تاريخ البداية:</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">تاريخ النهاية:</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">عدد الضيوف:</p>
                            <p className="text-sm text-muted-foreground">{booking.guests} شخص</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">السعر الإجمالي:</p>
                            <p className="text-sm font-bold text-primary">{booking.totalPrice} ر.س</p>
                          </div>
                          {booking.notes && (
                            <div className="col-span-2">
                              <p className="text-sm font-medium">ملاحظات:</p>
                              <p className="text-sm text-muted-foreground">{booking.notes}</p>
                            </div>
                          )}
                        </div>
                      </CardDescription>
                    </div>
                    <div className="flex flex-col gap-2 mr-4">
                      {booking.status === 'pending' && (
                        <>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                            disabled={updateBookingStatus.isPending}
                          >
                            <Check className="w-4 h-4 ml-2" />
                            تأكيد
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                            disabled={updateBookingStatus.isPending}
                          >
                            <X className="w-4 h-4 ml-2" />
                            إلغاء
                          </Button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, 'cancelled')}
                          disabled={updateBookingStatus.isPending}
                        >
                          <X className="w-4 h-4 ml-2" />
                          إلغاء الحجز
                        </Button>
                      )}
                      {booking.status === 'cancelled' && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, 'confirmed')}
                          disabled={updateBookingStatus.isPending}
                        >
                          <Check className="w-4 h-4 ml-2" />
                          إعادة تأكيد
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {statusFilter === "all" ? "لا توجد حجوزات حالياً" : `لا توجد حجوزات ${getStatusText(statusFilter)}`}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
