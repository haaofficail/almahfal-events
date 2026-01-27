/**
 * صفحة إدارة الاشتراكات المتقدمة
 * Advanced Subscriptions Management Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { 
  Package, Search, Plus, Edit, Trash2, Users, DollarSign,
  TrendingUp, Calendar, Star, CheckCircle, Clock, AlertTriangle,
  ChevronLeft, ChevronRight, RefreshCw, MoreVertical, Eye,
  CreditCard, Zap, Crown, Shield
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

// مكون بطاقة الخطة
function PlanCard({ plan, onEdit, onToggle }: {
  plan: any;
  onEdit: () => void;
  onToggle: () => void;
}) {
  const iconMap: Record<string, any> = {
    basic: Package,
    professional: Star,
    enterprise: Crown,
  };
  const Icon = iconMap[plan.name?.toLowerCase()] || Package;

  return (
    <Card className={`relative ${!plan.is_active ? 'opacity-60' : ''} ${plan.is_popular ? 'border-primary border-2' : ''}`}>
      {plan.is_popular && (
        <div className="absolute -top-3 right-4">
          <Badge className="bg-primary">الأكثر شعبية</Badge>
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{plan.name_ar || plan.name}</CardTitle>
              <CardDescription>{plan.description_ar || plan.description}</CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="h-4 w-4 ml-2" />
                تعديل
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onToggle}>
                {plan.is_active ? (
                  <>
                    <AlertTriangle className="h-4 w-4 ml-2" />
                    تعطيل
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 ml-2" />
                    تفعيل
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold">{plan.price}</span>
            <span className="text-muted-foreground">ر.س / شهر</span>
          </div>
          {plan.yearly_price && (
            <p className="text-sm text-muted-foreground">
              أو {plan.yearly_price} ر.س / سنة
            </p>
          )}
        </div>

        <div className="space-y-2 mb-4">
          {plan.features && JSON.parse(plan.features || '[]').slice(0, 5).map((feature: string, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{plan.subscribers_count || 0} مشترك</span>
          </div>
          <Badge variant={plan.is_active ? "default" : "secondary"}>
            {plan.is_active ? "نشط" : "معطل"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون بطاقة الاشتراك
function SubscriptionCard({ subscription, onView, onCancel, onExtend }: {
  subscription: any;
  onView: () => void;
  onCancel: () => void;
  onExtend: () => void;
}) {
  const statusColors: Record<string, string> = {
    active: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    expired: "bg-gray-100 text-gray-700",
    trial: "bg-blue-100 text-blue-700",
    past_due: "bg-orange-100 text-orange-700",
  };

  const statusLabels: Record<string, string> = {
    active: "نشط",
    cancelled: "ملغي",
    expired: "منتهي",
    trial: "تجريبي",
    past_due: "متأخر",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">{subscription.user_name}</h4>
              <p className="text-sm text-muted-foreground">{subscription.user_email}</p>
            </div>
          </div>
          <Badge className={statusColors[subscription.status] || statusColors.active}>
            {statusLabels[subscription.status] || subscription.status}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
          <div>
            <span className="text-muted-foreground">الخطة: </span>
            <span className="font-medium">{subscription.plan_name_ar || subscription.plan_name}</span>
          </div>
          <div>
            <span className="text-muted-foreground">السعر: </span>
            <span className="font-medium">{subscription.plan_price} ر.س</span>
          </div>
          <div>
            <span className="text-muted-foreground">البداية: </span>
            <span>{new Date(subscription.start_date).toLocaleDateString('ar-SA')}</span>
          </div>
          <div>
            <span className="text-muted-foreground">الانتهاء: </span>
            <span>{new Date(subscription.end_date).toLocaleDateString('ar-SA')}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={onView}>
            <Eye className="h-4 w-4 ml-1" />
            عرض
          </Button>
          {subscription.status === 'active' && (
            <>
              <Button variant="outline" size="sm" onClick={onExtend}>
                <Calendar className="h-4 w-4 ml-1" />
                تمديد
              </Button>
              <Button variant="outline" size="sm" className="text-red-600" onClick={onCancel}>
                إلغاء
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// نافذة إنشاء/تعديل خطة
function PlanDialog({ plan, open, onClose, onSave }: {
  plan?: any;
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: plan?.name || '',
    nameAr: plan?.name_ar || '',
    description: plan?.description || '',
    descriptionAr: plan?.description_ar || '',
    price: plan?.price || 0,
    yearlyPrice: plan?.yearly_price || 0,
    features: plan?.features ? JSON.parse(plan.features).join('\n') : '',
    trialDays: plan?.trial_days || 0,
    isPopular: plan?.is_popular || false,
    isActive: plan?.is_active ?? true,
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{plan ? 'تعديل الخطة' : 'إنشاء خطة جديدة'}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>اسم الخطة (إنجليزي)</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>اسم الخطة (عربي)</Label>
            <Input 
              value={formData.nameAr}
              onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
            />
          </div>
          <div className="space-y-2 col-span-2">
            <Label>الوصف (عربي)</Label>
            <Textarea 
              value={formData.descriptionAr}
              onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>السعر الشهري (ر.س)</Label>
            <Input 
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>السعر السنوي (ر.س)</Label>
            <Input 
              type="number"
              value={formData.yearlyPrice}
              onChange={(e) => setFormData({ ...formData, yearlyPrice: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2 col-span-2">
            <Label>المميزات (سطر لكل ميزة)</Label>
            <Textarea 
              rows={5}
              value={formData.features}
              onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              placeholder="ميزة 1&#10;ميزة 2&#10;ميزة 3"
            />
          </div>
          <div className="space-y-2">
            <Label>أيام التجربة المجانية</Label>
            <Input 
              type="number"
              value={formData.trialDays}
              onChange={(e) => setFormData({ ...formData, trialDays: Number(e.target.value) })}
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label>الأكثر شعبية</Label>
              <p className="text-sm text-muted-foreground">عرض شارة "الأكثر شعبية"</p>
            </div>
            <Switch 
              checked={formData.isPopular}
              onCheckedChange={(checked) => setFormData({ ...formData, isPopular: checked })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button onClick={() => onSave(formData)}>
            {plan ? 'حفظ التغييرات' : 'إنشاء الخطة'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminSubscriptionsAdvanced() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("plans");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  // جلب البيانات
  const { data: plans, refetch: refetchPlans } = trpc.adminSubscriptions.listPlans.useQuery();
  const { data: subscriptionsData, refetch: refetchSubs } = trpc.adminSubscriptions.listSubscriptions.useQuery({
    page,
    limit: 12,
    status: status === 'all' ? undefined : status as any,
    search: search || undefined,
  });
  const { data: stats } = trpc.adminSubscriptions.getStats.useQuery();

  // Mutations
  const createPlanMutation = trpc.adminSubscriptions.createPlan.useMutation({
    onSuccess: () => {
      toast({ title: "تم إنشاء الخطة بنجاح" });
      refetchPlans();
      setShowPlanDialog(false);
      setSelectedPlan(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const updatePlanMutation = trpc.adminSubscriptions.updatePlan.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث الخطة بنجاح" });
      refetchPlans();
      setShowPlanDialog(false);
      setSelectedPlan(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const togglePlanMutation = trpc.adminSubscriptions.updatePlan.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث حالة الخطة" });
      refetchPlans();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const cancelSubMutation = trpc.adminSubscriptions.cancelSubscription.useMutation({
    onSuccess: () => {
      toast({ title: "تم إلغاء الاشتراك" });
      refetchSubs();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const handleSavePlan = (data: any) => {
    const payload = {
      name: data.name,
      nameAr: data.nameAr,
      description: data.description,
      descriptionAr: data.descriptionAr,
      price: data.price,
      yearlyPrice: data.yearlyPrice,
      features: data.features.split('\n').filter((f: string) => f.trim()),
      trialDays: data.trialDays,
      isPopular: data.isPopular,
    };

    if (selectedPlan) {
      updatePlanMutation.mutate({ id: selectedPlan.id, ...payload });
    } else {
      createPlanMutation.mutate(payload);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">إدارة الاشتراكات</h1>
          <p className="text-muted-foreground">إدارة خطط الاشتراك والمشتركين</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إجمالي المشتركين</p>
                <p className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</p>
              </div>
              <Users className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">اشتراكات نشطة</p>
                <p className="text-2xl font-bold text-green-700">{stats?.activeSubscriptions || 0}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">الإيرادات الشهرية</p>
                <p className="text-2xl font-bold text-blue-700">{(stats?.newThisMonth || 0).toLocaleString()} ر.س</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">معدل التجديد</p>
                <p className="text-2xl font-bold text-purple-700">{((stats?.activeSubscriptions || 0) / Math.max(1, (stats?.activeSubscriptions || 0) + (stats?.cancelledSubscriptions || 0)) * 100).toFixed(1) || 0}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="plans">
            <Package className="h-4 w-4 ml-2" />
            خطط الاشتراك
          </TabsTrigger>
          <TabsTrigger value="subscriptions">
            <Users className="h-4 w-4 ml-2" />
            المشتركين
          </TabsTrigger>
        </TabsList>

        {/* Plans Tab */}
        <TabsContent value="plans">
          <div className="flex justify-end mb-4">
            <Button onClick={() => {
              setSelectedPlan(null);
              setShowPlanDialog(true);
            }}>
              <Plus className="h-4 w-4 ml-2" />
              إضافة خطة جديدة
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans && plans.length > 0 ? plans.map((plan: any) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onEdit={() => {
                  setSelectedPlan(plan);
                  setShowPlanDialog(true);
                }}
                onToggle={() => togglePlanMutation.mutate({ id: plan.id })}
              />
            )) : (
              <Card className="col-span-full">
                <CardContent className="p-12 text-center">
                  <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">لا توجد خطط</h3>
                  <p className="text-muted-foreground mb-4">قم بإنشاء خطة اشتراك جديدة</p>
                  <Button onClick={() => setShowPlanDialog(true)}>
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة خطة
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Subscriptions Tab */}
        <TabsContent value="subscriptions">
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="بحث بالاسم أو البريد..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="cancelled">ملغي</SelectItem>
                    <SelectItem value="expired">منتهي</SelectItem>
                    <SelectItem value="trial">تجريبي</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => refetchSubs()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Subscriptions Grid */}
          {subscriptionsData?.subscriptions && subscriptionsData.subscriptions.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {subscriptionsData.subscriptions.map((sub: any) => (
                  <SubscriptionCard
                    key={sub.id}
                    subscription={sub}
                    onView={() => {}}
                    onCancel={() => cancelSubMutation.mutate({ id: sub.id, reason: 'إلغاء من الأدمن' })}
                    onExtend={() => {}}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, subscriptionsData.pagination.total)} من {subscriptionsData.pagination.total}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    <ChevronRight className="h-4 w-4" />
                    السابق
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= subscriptionsData.pagination.totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    التالي
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">لا يوجد مشتركين</h3>
                <p className="text-muted-foreground">لم يتم العثور على اشتراكات بالمعايير المحددة</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Plan Dialog */}
      <PlanDialog
        plan={selectedPlan}
        open={showPlanDialog}
        onClose={() => {
          setShowPlanDialog(false);
          setSelectedPlan(null);
        }}
        onSave={handleSavePlan}
      />
    </div>
  );
}
