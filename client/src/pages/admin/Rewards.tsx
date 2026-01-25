import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export default function Rewards() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<any>(null);

  const { data: rewards, isLoading, refetch } = trpc.loyalty.getAllRewards.useQuery();
  const { data: stats } = trpc.loyalty.getStatistics.useQuery();

  const createMutation = trpc.loyalty.createReward.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء المكافأة بنجاح");
      setCreateDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل إنشاء المكافأة");
    },
  });

  const updateMutation = trpc.loyalty.updateReward.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث المكافأة بنجاح");
      setEditDialogOpen(false);
      setSelectedReward(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث المكافأة");
    },
  });

  const deleteMutation = trpc.loyalty.deleteReward.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المكافأة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف المكافأة");
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createMutation.mutate({
      title: formData.get("title") as string,
      titleAr: formData.get("titleAr") as string,
      description: formData.get("description") as string || undefined,
      pointsCost: parseInt(formData.get("pointsCost") as string),
      rewardType: formData.get("rewardType") as any,
      rewardValue: formData.get("rewardValue") as string,
      minTierLevel: (formData.get("minTierLevel") as any) || undefined,
      expiryDays: formData.get("expiryDays") ? parseInt(formData.get("expiryDays") as string) : undefined,
      usageLimit: formData.get("usageLimit") ? parseInt(formData.get("usageLimit") as string) : undefined,
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedReward) return;
    
    const formData = new FormData(e.currentTarget);
    
    updateMutation.mutate({
      id: selectedReward.id,
      title: formData.get("title") as string,
      titleAr: formData.get("titleAr") as string,
      description: formData.get("description") as string || undefined,
      pointsCost: parseInt(formData.get("pointsCost") as string),
      rewardType: formData.get("rewardType") as any,
      rewardValue: formData.get("rewardValue") as string,
      minTierLevel: (formData.get("minTierLevel") as any) || undefined,
      isActive: formData.get("isActive") === "true",
      expiryDays: formData.get("expiryDays") ? parseInt(formData.get("expiryDays") as string) : undefined,
      usageLimit: formData.get("usageLimit") ? parseInt(formData.get("usageLimit") as string) : undefined,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه المكافأة؟")) {
      deleteMutation.mutate({ id });
    }
  };

  const getRewardTypeName = (type: string) => {
    switch (type) {
      case "discount_percentage": return "خصم نسبة مئوية";
      case "discount_fixed": return "خصم ثابت";
      case "free_service": return "خدمة مجانية";
      case "upgrade": return "ترقية";
      default: return type;
    }
  };

  const getTierName = (tier: string) => {
    switch (tier) {
      case "platinum": return "بلاتيني";
      case "gold": return "ذهبي";
      case "silver": return "فضي";
      default: return "برونزي";
    }
  };

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">إدارة المكافآت</h1>
          <p className="text-muted-foreground">إدارة مكافآت برنامج الولاء</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 ml-2" />
              إضافة مكافأة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة مكافأة جديدة</DialogTitle>
              <DialogDescription>أضف مكافأة جديدة لبرنامج الولاء</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">العنوان (English)</Label>
                  <Input id="title" name="title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="titleAr">العنوان (العربية)</Label>
                  <Input id="titleAr" name="titleAr" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">الوصف</Label>
                <Textarea id="description" name="description" rows={3} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pointsCost">تكلفة النقاط</Label>
                  <Input id="pointsCost" name="pointsCost" type="number" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rewardType">نوع المكافأة</Label>
                  <Select name="rewardType" required>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر النوع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discount_percentage">خصم نسبة مئوية</SelectItem>
                      <SelectItem value="discount_fixed">خصم ثابت</SelectItem>
                      <SelectItem value="free_service">خدمة مجانية</SelectItem>
                      <SelectItem value="upgrade">ترقية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rewardValue">قيمة المكافأة</Label>
                  <Input id="rewardValue" name="rewardValue" required placeholder="مثال: 10 أو 50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minTierLevel">الحد الأدنى للمستوى</Label>
                  <Select name="minTierLevel">
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المستوى" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bronze">برونزي</SelectItem>
                      <SelectItem value="silver">فضي</SelectItem>
                      <SelectItem value="gold">ذهبي</SelectItem>
                      <SelectItem value="platinum">بلاتيني</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiryDays">أيام الصلاحية (اختياري)</Label>
                  <Input id="expiryDays" name="expiryDays" type="number" placeholder="30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="usageLimit">حد الاستخدام (اختياري)</Label>
                  <Input id="usageLimit" name="usageLimit" type="number" placeholder="1" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "جاري الإنشاء..." : "إنشاء"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                إجمالي المستخدمين
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>النقاط الصادرة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.totalPointsIssued}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>النقاط النشطة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.totalPointsActive}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Rewards List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-8">جاري التحميل...</div>
        ) : rewards && rewards.length > 0 ? (
          rewards.map((reward) => (
            <Card key={reward.id} className="relative">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{reward.titleAr}</CardTitle>
                    <CardDescription className="mt-1">{reward.description}</CardDescription>
                  </div>
                  <Badge variant={reward.isActive ? "default" : "secondary"}>
                    {reward.isActive ? "نشط" : "غير نشط"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">النوع:</span>
                    <span className="font-medium">{getRewardTypeName(reward.rewardType)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">القيمة:</span>
                    <span className="font-medium">{reward.rewardValue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">التكلفة:</span>
                    <span className="font-bold text-primary">{reward.pointsCost} نقطة</span>
                  </div>
                  {reward.minTierLevel && reward.minTierLevel !== "bronze" && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المستوى:</span>
                      <span className="font-medium">{getTierName(reward.minTierLevel)}+</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-3 border-t">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setSelectedReward(reward);
                      setEditDialogOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4 ml-1" />
                    تعديل
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(reward.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            لا توجد مكافآت. أضف مكافأة جديدة للبدء.
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      {selectedReward && (
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تعديل المكافأة</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">العنوان (English)</Label>
                  <Input id="edit-title" name="title" defaultValue={selectedReward.title} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-titleAr">العنوان (العربية)</Label>
                  <Input id="edit-titleAr" name="titleAr" defaultValue={selectedReward.titleAr} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">الوصف</Label>
                <Textarea id="edit-description" name="description" defaultValue={selectedReward.description || ""} rows={3} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-pointsCost">تكلفة النقاط</Label>
                  <Input id="edit-pointsCost" name="pointsCost" type="number" defaultValue={selectedReward.pointsCost} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-rewardType">نوع المكافأة</Label>
                  <Select name="rewardType" defaultValue={selectedReward.rewardType} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discount_percentage">خصم نسبة مئوية</SelectItem>
                      <SelectItem value="discount_fixed">خصم ثابت</SelectItem>
                      <SelectItem value="free_service">خدمة مجانية</SelectItem>
                      <SelectItem value="upgrade">ترقية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-rewardValue">قيمة المكافأة</Label>
                  <Input id="edit-rewardValue" name="rewardValue" defaultValue={selectedReward.rewardValue} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-minTierLevel">الحد الأدنى للمستوى</Label>
                  <Select name="minTierLevel" defaultValue={selectedReward.minTierLevel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bronze">برونزي</SelectItem>
                      <SelectItem value="silver">فضي</SelectItem>
                      <SelectItem value="gold">ذهبي</SelectItem>
                      <SelectItem value="platinum">بلاتيني</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-isActive">الحالة</Label>
                  <Select name="isActive" defaultValue={selectedReward.isActive ? "true" : "false"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">نشط</SelectItem>
                      <SelectItem value="false">غير نشط</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-expiryDays">أيام الصلاحية</Label>
                  <Input id="edit-expiryDays" name="expiryDays" type="number" defaultValue={selectedReward.expiryDays || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-usageLimit">حد الاستخدام</Label>
                  <Input id="edit-usageLimit" name="usageLimit" type="number" defaultValue={selectedReward.usageLimit || ""} />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "جاري التحديث..." : "تحديث"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
