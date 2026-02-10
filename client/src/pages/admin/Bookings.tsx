import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Search,
  Filter,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminBookings() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"all" | "pending" | "confirmed" | "cancelled" | "completed">("all");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  // Queries
  const { data, isLoading, refetch } = trpc.booking.adminListAll.useQuery({
    page,
    limit: 20,
    status,
    search: search || undefined,
  });

  // Mutations
  const deleteMutation = trpc.booking.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الحجز بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف الحجز");
    },
  });

  const updateStatusMutation = trpc.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الحجز بنجاح");
      refetch();
      setDetailsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة الحجز");
    },
  });

  // Handlers
  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الحجز؟")) return;
    deleteMutation.mutate({ id });
  };

  const handleUpdateStatus = async (
    bookingId: number,
    newStatus: "pending" | "confirmed" | "cancelled" | "completed"
  ) => {
    updateStatusMutation.mutate({
      bookingId,
      status: newStatus,
    });
  };

  const handleViewDetails = (booking: any) => {
    setSelectedBooking(booking);
    setDetailsDialogOpen(true);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any; label: string }> = {
      pending: { variant: "outline", icon: Clock, label: "قيد الانتظار" },
      confirmed: { variant: "default", icon: CheckCircle2, label: "مؤكد" },
      cancelled: { variant: "destructive", icon: XCircle, label: "ملغي" },
      completed: { variant: "secondary", icon: CheckCircle2, label: "مكتمل" },
    };

    const config = variants[status] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  // Calculate stats
  const stats = {
    total: data?.pagination.total || 0,
    pending: data?.bookings.filter((b) => b.status === "pending").length || 0,
    confirmed: data?.bookings.filter((b) => b.status === "confirmed").length || 0,
    completed: data?.bookings.filter((b) => b.status === "completed").length || 0,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--admin-accent)] mx-auto mb-4"></div>
          <p className="text-[var(--admin-text-muted)]">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--admin-text)]">إدارة الحجوزات</h1>
        <p className="text-[var(--admin-text-muted)] mt-2">
          إدارة ومتابعة جميع الحجوزات في النظام
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              إجمالي الحجوزات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-text)]">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              قيد الانتظار
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              مؤكدة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.confirmed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              مكتملة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            تصفية الحجوزات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="البحث برقم الحجز أو اسم العميل..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
            </div>

            <Select value={status} onValueChange={(v: any) => setStatus(v)}>
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">قيد الانتظار</SelectItem>
                <SelectItem value="confirmed">مؤكد</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
                <SelectItem value="completed">مكتمل</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            قائمة الحجوزات
          </CardTitle>
          <CardDescription>
            {data?.pagination.total || 0} حجز إجمالاً
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.bookings.length === 0 ? (
            <div className="text-center py-12 text-[var(--admin-text-muted)]">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد حجوزات</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">رقم الحجز</TableHead>
                    <TableHead className="text-right">العميل</TableHead>
                    <TableHead className="text-right">الخدمة</TableHead>
                    <TableHead className="text-right">تاريخ البداية</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">السعر</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">#{booking.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{booking.customer?.name}</div>
                          <div className="text-sm text-[var(--admin-text-muted)]">
                            {booking.customer?.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{booking.serviceName || "—"}</TableCell>
                      <TableCell>{formatDate(booking.startDate)}</TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell className="font-medium">
                        {booking.totalPrice} ريال
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(booking)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(booking.id)}
                            className="text-[var(--admin-primary)] hover:text-[var(--admin-primary)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data && data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-[var(--admin-text-muted)]">
                    صفحة {data.pagination.page} من {data.pagination.totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      <ChevronRight className="w-4 h-4" />
                      السابق
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= data.pagination.totalPages}
                    >
                      التالي
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تفاصيل الحجز #{selectedBooking?.id}</DialogTitle>
            <DialogDescription>
              معلومات كاملة عن الحجز وإجراءات التحديث
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              {/* Customer Info */}
              <div>
                <h3 className="font-semibold mb-2">معلومات العميل</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الاسم:</span>{" "}
                    {selectedBooking.customer?.name}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الهاتف:</span>{" "}
                    {selectedBooking.customer?.phone}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">البريد:</span>{" "}
                    {selectedBooking.customer?.email || "—"}
                  </div>
                </div>
              </div>

              {/* Booking Info */}
              <div>
                <h3 className="font-semibold mb-2">معلومات الحجز</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الخدمة:</span>{" "}
                    {selectedBooking.serviceName}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">تاريخ البداية:</span>{" "}
                    {formatDate(selectedBooking.startDate)}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">تاريخ النهاية:</span>{" "}
                    {formatDate(selectedBooking.endDate)}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">السعر:</span>{" "}
                    {selectedBooking.totalPrice} ريال
                  </div>
                  <div className="col-span-2">
                    <span className="text-[var(--admin-text-muted)]">الحالة:</span>{" "}
                    {getStatusBadge(selectedBooking.status)}
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedBooking.notes && (
                <div>
                  <h3 className="font-semibold mb-2">ملاحظات</h3>
                  <p className="text-sm text-[var(--admin-text-muted)]">
                    {selectedBooking.notes}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div>
                <h3 className="font-semibold mb-2">تحديث الحالة</h3>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id, "confirmed")
                    }
                    disabled={selectedBooking.status === "confirmed"}
                  >
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                    تأكيد
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id, "completed")
                    }
                    disabled={selectedBooking.status === "completed"}
                  >
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                    إكمال
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id, "cancelled")
                    }
                    disabled={selectedBooking.status === "cancelled"}
                  >
                    <XCircle className="w-4 h-4 ml-2" />
                    إلغاء
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
