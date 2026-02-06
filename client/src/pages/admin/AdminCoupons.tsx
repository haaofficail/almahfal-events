import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2, TrendingUp, Users, Calendar, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type CouponFormData = {
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  minOrderAmount: string;
  maxDiscountAmount: string;
  usageLimit: string;
  perUserLimit: string;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
};

const initialFormData: CouponFormData = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "0",
  maxDiscountAmount: "",
  usageLimit: "",
  perUserLimit: "1",
  validFrom: "",
  validUntil: "",
  isActive: true,
};

export default function AdminCoupons() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<number | null>(null);
  const [formData, setFormData] = useState<CouponFormData>(initialFormData);

  const utils = trpc.useUtils();

  // Queries
  const { data: coupons, isLoading } = trpc.coupons.getAll.useQuery();
  const { data: stats } = trpc.coupons.getAllStats.useQuery();

  // Mutations
  const createMutation = trpc.coupons.create.useMutation({
    onSuccess: () => {
      toast({ title: "✅ تم إنشاء الكوبون بنجاح" });
      utils.coupons.getAll.invalidate();
      utils.coupons.getAllStats.invalidate();
      handleCloseDialog();
    },
    onError: (error) => {
      toast({ title: "❌ فشل إنشاء الكوبون", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = trpc.coupons.update.useMutation({
    onSuccess: () => {
      toast({ title: "✅ تم تحديث الكوبون بنجاح" });
      utils.coupons.getAll.invalidate();
      utils.coupons.getAllStats.invalidate();
      handleCloseDialog();
    },
    onError: (error) => {
      toast({ title: "❌ فشل تحديث الكوبون", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = trpc.coupons.delete.useMutation({
    onSuccess: () => {
      toast({ title: "✅ تم حذف الكوبون بنجاح" });
      utils.coupons.getAll.invalidate();
      utils.coupons.getAllStats.invalidate();
    },
    onError: (error) => {
      toast({ title: "❌ فشل حذف الكوبون", description: error.message, variant: "destructive" });
    },
  });

  const toggleStatusMutation = trpc.coupons.toggleStatus.useMutation({
    onSuccess: () => {
      toast({ title: "✅ تم تغيير حالة الكوبون" });
      utils.coupons.getAll.invalidate();
    },
    onError: (error) => {
      toast({ title: "❌ فشل تغيير الحالة", description: error.message, variant: "destructive" });
    },
  });

  const handleOpenDialog = (coupon?: any) => {
    if (coupon) {
      setEditingCoupon(coupon.id);
      setFormData({
        code: coupon.code,
        description: coupon.description || "",
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minOrderAmount: coupon.minOrderAmount || "0",
        maxDiscountAmount: coupon.maxDiscountAmount || "",
        usageLimit: coupon.usageLimit?.toString() || "",
        perUserLimit: coupon.perUserLimit?.toString() || "1",
        validFrom: coupon.validFrom ? new Date(coupon.validFrom).toISOString().slice(0, 16) : "",
        validUntil: coupon.validUntil ? new Date(coupon.validUntil).toISOString().slice(0, 16) : "",
        isActive: coupon.isActive,
      });
    } else {
      setEditingCoupon(null);
      setFormData(initialFormData);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingCoupon(null);
    setFormData(initialFormData);
  };

  const handleSubmit = () => {
    const payload = {
      code: formData.code.toUpperCase(),
      description: formData.description || undefined,
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      minOrderAmount: parseFloat(formData.minOrderAmount),
      maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : undefined,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
      perUserLimit: parseInt(formData.perUserLimit),
      validFrom: new Date(formData.validFrom),
      validUntil: new Date(formData.validUntil),
      isActive: formData.isActive,
    };

    if (editingCoupon) {
      updateMutation.mutate({ id: editingCoupon, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا الكوبون؟")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleToggleStatus = (id: number, currentStatus: boolean) => {
    toggleStatusMutation.mutate({ id, isActive: !currentStatus });
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">إدارة الكوبونات</h1>
          <p className="text-slate-600 mt-1">إنشاء وإدارة كوبونات الخصم</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 ml-2" />
          إضافة كوبون جديد
        </Button>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي الكوبونات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.length}</p>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">الكوبونات النشطة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-green-600">{stats.filter((c: any) => c.isActive).length}</p>
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي الاستخدامات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.reduce((sum: number, c: any) => sum + c.usageCount, 0)}</p>
                <Users className="w-5 h-5 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي الخصومات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.reduce((sum: number, c: any) => sum + Number(c.totalDiscount), 0).toFixed(2)} ر.س</p>
                <DollarSign className="w-5 h-5 text-amber-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Coupons Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الكوبونات</CardTitle>
          <CardDescription>جميع كوبونات الخصم المتاحة</CardDescription>
        </CardHeader>
        <CardContent>
          {!coupons || coupons.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">لا توجد كوبونات حالياً</p>
              <Button onClick={() => handleOpenDialog()} variant="outline" className="mt-4">
                <Plus className="w-4 h-4 ml-2" />
                إضافة أول كوبون
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الكود</TableHead>
                    <TableHead>الوصف</TableHead>
                    <TableHead>نوع الخصم</TableHead>
                    <TableHead>القيمة</TableHead>
                    <TableHead>الاستخدامات</TableHead>
                    <TableHead>الصلاحية</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.map((coupon: any) => (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-mono font-bold text-blue-600">{coupon.code}</TableCell>
                      <TableCell className="max-w-xs truncate">{coupon.description || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {coupon.discountType === "percentage" ? "نسبة مئوية" : "مبلغ ثابت"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {coupon.discountType === "percentage"
                          ? `${coupon.discountValue}%`
                          : `${coupon.discountValue} ر.س`}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {coupon.usageCount} / {coupon.usageLimit || "∞"}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>من: {new Date(coupon.validFrom).toLocaleDateString("ar-SA")}</div>
                        <div>إلى: {new Date(coupon.validUntil).toLocaleDateString("ar-SA")}</div>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={coupon.isActive}
                          onCheckedChange={() => handleToggleStatus(coupon.id, coupon.isActive)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(coupon)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(coupon.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCoupon ? "تعديل الكوبون" : "إضافة كوبون جديد"}</DialogTitle>
            <DialogDescription>
              {editingCoupon
                ? "قم بتعديل معلومات الكوبون"
                : "أدخل معلومات الكوبون الجديد"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Code */}
            <div className="space-y-2">
              <Label htmlFor="code">كود الكوبون *</Label>
              <Input
                id="code"
                placeholder="SUMMER2024"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                placeholder="وصف الكوبون..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>

            {/* Discount Type & Value */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountType">نوع الخصم *</Label>
                <Select
                  value={formData.discountType}
                  onValueChange={(value: "percentage" | "fixed") =>
                    setFormData({ ...formData, discountType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">نسبة مئوية (%)</SelectItem>
                    <SelectItem value="fixed">مبلغ ثابت (ر.س)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountValue">قيمة الخصم *</Label>
                <Input
                  id="discountValue"
                  type="number"
                  step="0.01"
                  placeholder={formData.discountType === "percentage" ? "10" : "50"}
                  value={formData.discountValue}
                  onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                />
              </div>
            </div>

            {/* Min Order & Max Discount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minOrderAmount">الحد الأدنى للطلب (ر.س)</Label>
                <Input
                  id="minOrderAmount"
                  type="number"
                  step="0.01"
                  placeholder="0"
                  value={formData.minOrderAmount}
                  onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                />
              </div>

              {formData.discountType === "percentage" && (
                <div className="space-y-2">
                  <Label htmlFor="maxDiscountAmount">الحد الأقصى للخصم (ر.س)</Label>
                  <Input
                    id="maxDiscountAmount"
                    type="number"
                    step="0.01"
                    placeholder="اختياري"
                    value={formData.maxDiscountAmount}
                    onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                  />
                </div>
              )}
            </div>

            {/* Usage Limits */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="usageLimit">عدد الاستخدامات الكلي</Label>
                <Input
                  id="usageLimit"
                  type="number"
                  placeholder="غير محدود"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="perUserLimit">عدد الاستخدامات لكل مستخدم</Label>
                <Input
                  id="perUserLimit"
                  type="number"
                  placeholder="1"
                  value={formData.perUserLimit}
                  onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })}
                />
              </div>
            </div>

            {/* Validity Period */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="validFrom">صالح من *</Label>
                <Input
                  id="validFrom"
                  type="datetime-local"
                  value={formData.validFrom}
                  onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="validUntil">صالح حتى *</Label>
                <Input
                  id="validUntil"
                  type="datetime-local"
                  value={formData.validUntil}
                  onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                />
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center space-x-2 space-x-reverse">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <Label htmlFor="isActive">الكوبون نشط</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={
                !formData.code ||
                !formData.discountValue ||
                !formData.validFrom ||
                !formData.validUntil ||
                createMutation.isPending ||
                updateMutation.isPending
              }
              className="bg-blue-600 hover:bg-blue-700"
            >
              {editingCoupon ? "تحديث" : "إنشاء"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
