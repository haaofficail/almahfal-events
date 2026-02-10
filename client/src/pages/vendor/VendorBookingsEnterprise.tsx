import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Loader2, Frown, ChevronLeft, ChevronRight, Calendar, User, DollarSign, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BOOKING_STATUSES = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "قيد الانتظار" },
  { value: "confirmed", label: "مؤكد" },
  { value: "cancelled", label: "ملغي" },
  { value: "completed", label: "مكتمل" },
];

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

const VendorBookingsEnterprise = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("all");
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const { toast } = useToast();

  const { data, isLoading, isError, refetch } = trpc.vendorBooking.listMyBookings.useQuery({
    page,
    limit: 20,
    status: status as "all" | "pending" | "confirmed" | "cancelled" | "completed",
  });

  const { data: bookingDetails, isLoading: isLoadingDetails } = trpc.vendorBooking.getBookingDetails.useQuery(
    { bookingId: selectedBookingId! },
    { enabled: !!selectedBookingId }
  );

  const confirmMutation = trpc.vendorBooking.confirmBooking.useMutation({
    onSuccess: () => {
      toast({ title: "تم تأكيد الحجز بنجاح" });
      refetch();
      setSelectedBookingId(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const completeMutation = trpc.vendorBooking.completeBooking.useMutation({
    onSuccess: () => {
      toast({ title: "تم إكمال الحجز بنجاح" });
      refetch();
      setSelectedBookingId(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const rejectMutation = trpc.vendorBooking.rejectBooking.useMutation({
    onSuccess: () => {
      toast({ title: "تم إلغاء الحجز" });
      refetch();
      setSelectedBookingId(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus);
    setPage(1);
  };

  const handleConfirm = (bookingId: number) => {
    confirmMutation.mutate({ bookingId });
  };

  const handleComplete = (bookingId: number) => {
    completeMutation.mutate({ bookingId });
  };

  const handleReject = (bookingId: number) => {
    rejectMutation.mutate({ bookingId, reason: "تم الإلغاء من قبل المورد" });
  };

  const bookingsList = data?.bookings || [];
  const totalPages = data?.pagination?.totalPages || 1;

  const filteredBookings = searchTerm
    ? bookingsList.filter((b: typeof bookingsList[number]) =>
        // @ts-expect-error auto-fix
        b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.id.toString().includes(searchTerm)
      )
    : bookingsList;

  // Calculate stats
  const stats = {
    total: bookingsList.length,
    pending: bookingsList.filter((b) => b.status === "pending").length,
    confirmed: bookingsList.filter((b) => b.status === "confirmed").length,
    completed: bookingsList.filter((b) => b.status === "completed").length,
    cancelled: bookingsList.filter((b) => b.status === "cancelled").length,
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-[var(--nasaq-primary)] text-white";
      case "completed":
        return "bg-[var(--nasaq-primary)] text-white";
      case "pending":
        return "bg-[var(--nasaq-primary)] text-white";
      case "cancelled":
        return "bg-[var(--nasaq-primary)] text-white";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6 rtl">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium nasaq-text-sec">إجمالي الحجوزات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--nasaq-primary)]">قيد الانتظار</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--nasaq-primary)]">مؤكد</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.confirmed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--nasaq-primary)]">مكتمل</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--nasaq-primary)]">ملغي</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.cancelled}</div>
          </CardContent>
        </Card>
      </div>

      {/* Bookings Table */}
      <Card>
        <CardHeader>
          <CardTitle>إدارة الحجوزات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Input
                placeholder="ابحث برقم الحجز أو اسم العميل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
              <Search className="absolute top-1/2 right-3 -translate-y-1/2 h-4 w-4 nasaq-text-muted" />
            </div>
            <Select value={status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="فلتر بالحالة" />
              </SelectTrigger>
              <SelectContent>
                {BOOKING_STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-[var(--nasaq-primary)]" />
            </div>
          ) : isError || filteredBookings.length === 0 ? (
            <div className="flex flex-col justify-center items-center h-64 text-center">
              <Frown className="h-14 w-16 nasaq-text-muted mb-4" />
              <h3 className="text-xl font-semibold">لا توجد حجوزات</h3>
              <p className="nasaq-text-sec">لم يتم العثور على حجوزات تطابق معايير البحث.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الحجز</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>الخدمة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking: typeof bookingsList[number]) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">#{booking.id}</TableCell>
                      <TableCell>{booking.customerName}</TableCell>
                      <TableCell>{booking.serviceName}</TableCell>
                      <TableCell>{new Date(booking.startDate).toLocaleDateString("ar-SA")}</TableCell>
                      <TableCell>{parseFloat(booking.totalPrice).toLocaleString('ar-SA')} ر.س</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeClass(booking.status)}>
                          {BOOKING_STATUSES.find(s => s.value === booking.status)?.label || booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedBookingId(booking.id)}
                          >
                            التفاصيل
                          </Button>
                          {booking.status === "pending" && (
                            <>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handleConfirm(booking.id)}
                                disabled={confirmMutation.isPending}
                                className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                              >
                                تأكيد
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleReject(booking.id)}
                                disabled={rejectMutation.isPending}
                              >
                                إلغاء
                              </Button>
                            </>
                          )}
                          {booking.status === "confirmed" && (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleComplete(booking.id)}
                              disabled={completeMutation.isPending}
                              className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                            >
                              إكمال
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <Button variant="outline" size="icon" onClick={() => setPage(p => p - 1)} disabled={page <= 1}>
                <ChevronRight className="h-5 w-5" />
              </Button>
              <span className="text-sm font-medium">صفحة {page} من {totalPages}</span>
              <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking Details Dialog */}
      <Dialog open={!!selectedBookingId} onOpenChange={(open) => !open && setSelectedBookingId(null)}>
        <DialogContent className="max-w-2xl rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل الحجز #{selectedBookingId}</DialogTitle>
          </DialogHeader>
          {isLoadingDetails ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-[var(--nasaq-primary)]" />
            </div>
          ) : bookingDetails ? (
            <div className="space-y-6">
              {/* Customer Info */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <User className="h-5 w-5" />
                  معلومات العميل
                </h3>
                <div className="grid grid-cols-2 gap-4 nasaq-bg-page p-4 rounded-lg">
                  <div>
                    <p className="text-sm nasaq-text-sec">الاسم</p>
                    <p className="font-medium">{bookingDetails.customer.name}</p>
                  </div>
                  <div>
                    <p className="text-sm nasaq-text-sec">البريد الإلكتروني</p>
                    <p className="font-medium">{bookingDetails.customer.email}</p>
                  </div>
                  <div>
                    <p className="text-sm nasaq-text-sec">الهاتف</p>
                    <p className="font-medium">{bookingDetails.customer.phone || "غير متوفر"}</p>
                  </div>
                </div>
              </div>

              {/* Service Info */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  معلومات الخدمة
                </h3>
                <div className="nasaq-bg-page p-4 rounded-lg">
                  <p className="text-sm nasaq-text-sec">الخدمة</p>
                  <p className="font-medium">{bookingDetails.service.title}</p>
                </div>
              </div>

              {/* Booking Info */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  معلومات الحجز
                </h3>
                <div className="grid grid-cols-2 gap-4 nasaq-bg-page p-4 rounded-lg">
                  <div>
                    <p className="text-sm nasaq-text-sec">تاريخ البداية</p>
                    // @ts-expect-error auto-fix
                    <p className="font-medium">{new Date(bookingDetails.startDate).toLocaleDateString("ar-SA")}</p>
                  </div>
                  <div>
                    <p className="text-sm nasaq-text-sec">تاريخ النهاية</p>
                    // @ts-expect-error auto-fix
                    <p className="font-medium">{new Date(bookingDetails.endDate).toLocaleDateString("ar-SA")}</p>
                  </div>
                  <div>
                    <p className="text-sm nasaq-text-sec">الحالة</p>
                    // @ts-expect-error auto-fix
                    <Badge className={getStatusBadgeClass(bookingDetails.status)}>
                      // @ts-expect-error auto-fix
                      // @ts-expect-error auto-fix
                      {BOOKING_STATUSES.find(s => s.value === bookingDetails.status)?.label || bookingDetails.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm nasaq-text-sec">المبلغ الإجمالي</p>
                    // @ts-expect-error auto-fix
                    <p className="font-medium text-lg">{parseFloat(bookingDetails.totalPrice).toLocaleString('ar-SA')} ر.س</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end pt-4 border-t">
                {bookingDetails.status === "pending" && (
                  <>
                    <Button
                      onClick={() => handleConfirm(bookingDetails.id)}
                      disabled={confirmMutation.isPending}
                      className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                    >
                      {confirmMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "تأكيد الحجز"}
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(bookingDetails.id)}
                      disabled={rejectMutation.isPending}
                    >
                      {rejectMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "إلغاء الحجز"}
                    </Button>
                  </>
                )}
                {bookingDetails.status === "confirmed" && (
                  <Button
                    onClick={() => handleComplete(bookingDetails.id)}
                    disabled={completeMutation.isPending}
                    className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                  >
                    {completeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "إكمال الحجز"}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setSelectedBookingId(null)}>
                  إغلاق
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 nasaq-text-sec">
              لم يتم العثور على تفاصيل الحجز
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VendorBookingsEnterprise;
