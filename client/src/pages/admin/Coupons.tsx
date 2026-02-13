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
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, BarChart3, Power, PowerOff } from "lucide-react";
import { toast } from "sonner";
import { CreateCouponDialog } from "@/components/admin/CreateCouponDialog";
import { EditCouponDialog } from "@/components/admin/EditCouponDialog";
import { CouponStatsDialog } from "@/components/admin/CouponStatsDialog";

export default function CouponsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [statsDialogOpen, setStatsDialogOpen] = useState(false);
  const [selectedCouponId, setSelectedCouponId] = useState<number | null>(null);

  const { data: coupons, isLoading, refetch } = trpc.coupons.getAll.useQuery();
  const deleteMutation = trpc.coupons.delete.useMutation();
  const toggleStatusMutation = trpc.coupons.toggleStatus.useMutation();

  const handleDelete = async (id: number, code: string) => {
    if (!confirm(`هل أنت متأكد من حذف الكوبون "${code}"؟`)) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("تم حذف الكوبون بنجاح");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف الكوبون");
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      await toggleStatusMutation.mutateAsync({
        id,
        isActive: !currentStatus,
      });
      toast.success(`تم ${!currentStatus ? "تفعيل" : "إيقاف"} الكوبون`);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل تحديث حالة الكوبون");
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDiscountDisplay = (coupon: any) => {
    if (coupon.discountType === "percentage") {
      return `${coupon.discountValue}%`;
    }
    return `${coupon.discountValue} ريال`;
  };

  const getStatusBadge = (coupon: any) => {
    const now = new Date();
    const validFrom = new Date(coupon.validFrom);
    const validUntil = new Date(coupon.validUntil);

    if (!coupon.isActive) {
      return <Badge variant="secondary">موقوف</Badge>;
    }
    if (now < validFrom) {
      return <Badge variant="outline">لم يبدأ</Badge>;
    }
    if (now > validUntil) {
      return <Badge variant="destructive">منتهي</Badge>;
    }
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return <Badge variant="destructive">مستنفد</Badge>;
    }
    return <Badge className="bg-[var(--admin-primary)]">نشط</Badge>;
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
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة الكوبونات</h1>
          <p className="text-[var(--admin-text-muted)] mt-1">
            إنشاء وإدارة كوبونات الخصم
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="ml-2 h-4 w-4" />
          إنشاء كوبون جديد
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الكوبونات</CardTitle>
          <CardDescription>
            {coupons?.length || 0} كوبون
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!coupons || coupons.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[var(--admin-text-muted)] mb-4">
                لا توجد كوبونات حالياً
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="ml-2 h-4 w-4" />
                إنشاء أول كوبون
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الكود</TableHead>
                    <TableHead>الوصف</TableHead>
                    <TableHead>الخصم</TableHead>
                    <TableHead>الاستخدام</TableHead>
                    <TableHead>الصلاحية</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-mono font-bold">
                        {coupon.code}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {coupon.description || "-"}
                      </TableCell>
                      <TableCell>{getDiscountDisplay(coupon)}</TableCell>
                      <TableCell>
                        {coupon.usageCount}
                        {coupon.usageLimit && ` / ${coupon.usageLimit}`}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>{formatDate(new Date(coupon.validFrom))}</div>
                        <div className="text-[var(--admin-text-muted)]">
                          {formatDate(new Date(coupon.validUntil))}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(coupon)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedCouponId(coupon.id);
                              setStatsDialogOpen(true);
                            }}
                            title="الإحصائيات"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              handleToggleStatus(coupon.id, coupon.isActive)
                            }
                            title={coupon.isActive ? "إيقاف" : "تفعيل"}
                          >
                            {coupon.isActive ? (
                              <PowerOff className="h-4 w-4 text-[var(--admin-primary)]" />
                            ) : (
                              <Power className="h-4 w-4 text-[var(--admin-primary)]" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedCouponId(coupon.id);
                              setEditDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(coupon.id, coupon.code)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <CreateCouponDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          refetch();
          setCreateDialogOpen(false);
        }}
      />

      {selectedCouponId && (
        <>
          <EditCouponDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            couponId={selectedCouponId}
            onSuccess={() => {
              refetch();
              setEditDialogOpen(false);
            }}
          />
          <CouponStatsDialog
            open={statsDialogOpen}
            onOpenChange={setStatsDialogOpen}
            couponId={selectedCouponId}
          />
        </>
      )}
    </div>
  );
}
