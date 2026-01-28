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
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Calendar, Check, X, ArrowRight, AlertCircle, Search, Clock, DollarSign, Users } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function AdminBookings() {
  const { user, loading } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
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
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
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
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    const matchesSearch = !searchQuery || 
      booking.serviceName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.id.toString().includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">مؤكد</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">ملغي</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">قيد الانتظار</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">مكتمل</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">مدفوع</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">قيد الانتظار</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">فشل</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Calculate stats
  const stats = {
    total: bookings?.length || 0,
    pending: bookings?.filter((b: any) => b.status === 'pending').length || 0,
    confirmed: bookings?.filter((b: any) => b.status === 'confirmed').length || 0,
    cancelled: bookings?.filter((b: any) => b.status === 'cancelled').length || 0,
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">إدارة الحجوزات</h1>
                <p className="text-sm text-muted-foreground">تأكيد وإلغاء وتعديل الحجوزات</p>
              </div>
            </div>
            <Link href="/admin">
              <Button variant="ghost" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                العودة للوحة الإدارة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter("all")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">إجمالي الحجوزات</p>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter("pending")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">قيد الانتظار</p>
              <p className="text-2xl font-bold text-foreground">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter("confirmed")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">مؤكدة</p>
              <p className="text-2xl font-bold text-foreground">{stats.confirmed}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter("cancelled")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <X className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">ملغية</p>
              <p className="text-2xl font-bold text-foreground">{stats.cancelled}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="البحث في الحجوزات..." 
              className="pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="تصفية حسب الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحجوزات</SelectItem>
              <SelectItem value="pending">قيد الانتظار</SelectItem>
              <SelectItem value="confirmed">مؤكدة</SelectItem>
              <SelectItem value="cancelled">ملغية</SelectItem>
              <SelectItem value="completed">مكتملة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bookings List */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">قائمة الحجوزات</CardTitle>
            <CardDescription>عرض {filteredBookings?.length || 0} حجز</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredBookings && filteredBookings.length > 0 ? (
              <div className="space-y-4">
                {filteredBookings.map((booking: any) => (
                  <div 
                    key={booking.id} 
                    className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="font-medium text-foreground">حجز #{booking.id}</span>
                          {getStatusBadge(booking.status)}
                          {getPaymentStatusBadge(booking.paymentStatus)}
                        </div>
                        
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground mb-1">الخدمة</p>
                            <p className="font-medium text-foreground">{booking.serviceName}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">العميل</p>
                            <p className="font-medium text-foreground">{booking.customerName}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">التاريخ</p>
                            <p className="font-medium text-foreground">
                              {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">المبلغ</p>
                            <p className="font-bold text-primary">{booking.totalPrice} ر.س</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {booking.guests} ضيف
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(booking.startDate).toLocaleDateString('ar-SA')} - {new Date(booking.endDate).toLocaleDateString('ar-SA')}
                          </span>
                        </div>

                        {booking.notes && (
                          <p className="mt-3 text-sm text-muted-foreground bg-background p-2 rounded-lg">
                            <span className="font-medium">ملاحظات:</span> {booking.notes}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex flex-row lg:flex-col gap-2">
                        {booking.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(booking.id, 'confirmed')}
                              disabled={updateBookingStatus.isPending}
                              className="gap-1 bg-[#7c1d47] hover:bg-[#5c1535]"
                            >
                              <Check className="w-4 h-4" />
                              تأكيد
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange(booking.id, 'cancelled')}
                              disabled={updateBookingStatus.isPending}
                              className="gap-1 text-destructive hover:text-destructive"
                            >
                              <X className="w-4 h-4" />
                              إلغاء
                            </Button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                            disabled={updateBookingStatus.isPending}
                            className="gap-1 text-destructive hover:text-destructive"
                          >
                            <X className="w-4 h-4" />
                            إلغاء الحجز
                          </Button>
                        )}
                        {booking.status === 'cancelled' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                            disabled={updateBookingStatus.isPending}
                            className="gap-1 bg-[#7c1d47] hover:bg-[#5c1535]"
                          >
                            <Check className="w-4 h-4" />
                            إعادة تأكيد
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">
                  {statusFilter === "all" && !searchQuery 
                    ? "لا توجد حجوزات حالياً" 
                    : "لا توجد نتائج مطابقة للبحث"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
