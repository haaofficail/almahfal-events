import { trpc } from "@/lib/trpc";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

interface CouponStatsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  couponId: number;
}

export function CouponStatsDialog({
  open,
  onOpenChange,
  couponId,
}: CouponStatsDialogProps) {
  const { data: coupon, isLoading: couponLoading } = trpc.coupons.getById.useQuery(
    { id: couponId },
    { enabled: open }
  );

  const { data: stats, isLoading: statsLoading } = trpc.coupons.getStats.useQuery(
    { couponId },
    { enabled: open }
  );

  const { data: history, isLoading: historyLoading } = trpc.coupons.getUsageHistory.useQuery(
    { couponId },
    { enabled: open }
  );

  const isLoading = couponLoading || statsLoading || historyLoading;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إحصائيات الكوبون: {coupon?.code}</DialogTitle>
          <DialogDescription>
            {coupon?.description || "عرض تفاصيل الاستخدام"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  إجمالي الاستخدامات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalUsage || 0}</div>
                {coupon?.usageLimit && (
                  <p className="text-xs text-muted-foreground mt-1">
                    من {coupon.usageLimit}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  إجمالي الخصم
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Number(stats?.totalDiscount || 0).toFixed(2)} ريال
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  عدد المستخدمين
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.uniqueUsers || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  مستخدم فريد
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Usage History */}
          <Card>
            <CardHeader>
              <CardTitle>سجل الاستخدام</CardTitle>
              <CardDescription>
                آخر {history?.length || 0} استخدام
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!history || history.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  لا يوجد سجل استخدام حتى الآن
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>معرف المستخدم</TableHead>
                        <TableHead>معرف الحجز</TableHead>
                        <TableHead>قيمة الخصم</TableHead>
                        <TableHead>التاريخ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.map((usage) => (
                        <TableRow key={usage.id}>
                          <TableCell>{usage.userId}</TableCell>
                          <TableCell>#{usage.bookingId}</TableCell>
                          <TableCell>
                            {Number(usage.discountAmount).toFixed(2)} ريال
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(new Date(usage.createdAt))}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
