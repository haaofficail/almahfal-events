import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Calendar, User, Phone, Mail, MapPin, DollarSign, Clock, CheckCircle, XCircle, AlertCircle, Package } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function NasaqBookingDetails() {
  const params = useParams() as { id: string };
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const bookingId = parseInt(params.id!);

  const { data: booking, isLoading, refetch } = trpc.vendor.getBookingDetails.useQuery({ id: bookingId });

  const updateStatusMutation = trpc.vendor.updateBookingStatus.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث حالة الحجز" });
      refetch();
    },
    onError: (error) => {
      toast({ title: "خطأ في تحديث الحالة", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[background-color:var(--nasaq-bg-light)] via-white to-indigo-50 p-5 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[color:var(--nasaq-primary)] mx-auto mb-4"></div>
          <p className="nasaq-text-sec">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[background-color:var(--nasaq-bg-light)] via-white to-indigo-50 p-5 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">الحجز غير موجود</h2>
            <Button onClick={() => setLocation("/nasaq/bookings")}>رجوع للحجوزات</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "قيد الانتظار", variant: "secondary" },
      confirmed: { label: "مؤكد", variant: "default" },
      cancelled: { label: "ملغي", variant: "destructive" },
      completed: { label: "مكتمل", variant: "outline" },
    };
    const { label, variant } = map[status] || { label: status, variant: "outline" };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === booking.status) return;
    updateStatusMutation.mutate({ bookingId: bookingId, status: newStatus as any });
  };

  const startDate = new Date(Number(booking.startDate));
  const endDate = new Date(Number(booking.endDate));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[background-color:var(--nasaq-bg-light)] via-white to-indigo-50 p-5">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => setLocation("/nasaq/bookings")} className="mb-4">
            <ArrowRight className="ml-2 h-4 w-4" />
            رجوع للحجوزات
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-nasaq-text-primary">تفاصيل الحجز #{booking.id}</h1>
            </div>
            <div>{getStatusBadge(booking.status)}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader><CardTitle>معلومات الخدمة</CardTitle></CardHeader>
              <CardContent>
                <h3 className="text-xl font-bold mb-2">{booking.service?.title}</h3>
                <p className="nasaq-text-sec mb-2">{booking.service?.description ?? ''}</p>
                <div className="flex items-center gap-2 nasaq-text-sec">
                  <MapPin className="h-4 w-4" />
                  {booking.service?.city} - {booking.service?.location}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>معلومات العميل</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 nasaq-text-muted" />
                  <div><p className="text-sm nasaq-text-sec">الاسم</p><p className="font-medium">{booking.customer?.name || "غير متوفر"}</p></div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 nasaq-text-muted" />
                  <div><p className="text-sm nasaq-text-sec">البريد</p><p className="font-medium">{booking.customer?.email || "غير متوفر"}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>التفاصيل المالية</CardTitle></CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="nasaq-text-sec">المبلغ الإجمالي</span>
                  <span className="text-2xl font-bold text-[color:var(--nasaq-primary)]">{booking.totalPrice} ريال</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>إدارة الحالة</CardTitle></CardHeader>
              <CardContent>
                <Select value={booking.status} onValueChange={handleStatusChange} disabled={updateStatusMutation.isPending}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">قيد الانتظار</SelectItem>
                    <SelectItem value="confirmed">مؤكد</SelectItem>
                    <SelectItem value="completed">مكتمل</SelectItem>
                    <SelectItem value="cancelled">ملغي</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[background-color:var(--nasaq-bg-light)] flex items-center justify-center"><Calendar className="h-4 w-4 text-[color:var(--nasaq-primary)]" /></div>
                  <div><p className="font-medium">تم إنشاء الحجز</p><p className="text-sm nasaq-text-sec">{new Date(booking.createdAt).toLocaleDateString("ar-SA")}</p></div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle className="h-4 w-4 text-green-600" /></div>
                  <div><p className="font-medium">تاريخ البداية</p><p className="text-sm nasaq-text-sec">{startDate.toLocaleDateString("ar-SA")}</p></div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center"><CheckCircle className="h-4 w-4 text-purple-600" /></div>
                  <div><p className="font-medium">تاريخ النهاية</p><p className="text-sm nasaq-text-sec">{endDate.toLocaleDateString("ar-SA")}</p></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
