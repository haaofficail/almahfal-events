import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Plus, Edit, Trash2, Eye, EyeOff,
  Star, Shield, Crown, Zap, Loader2, Package
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
  { path: "/admin/plans", icon: Package, label: "الباقات" },
  { path: "/admin/subscriptions", icon: Building2, label: "الاشتراكات" },
  { path: "/admin/reports-dashboard", icon: BarChart3, label: "التقارير" },
  { path: "/admin/settings", icon: Settings, label: "الإعدادات" },
];

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}
      
      <aside className={`fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
                <span className="text-white font-bold">ن</span>
              </div>
              <div>
                <h1 className="text-white font-bold">نسق</h1>
                <p className="text-white/50 text-xs">لوحة الإدارة</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden text-white/50"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive ? 'bg-[var(--mahfal-primary)] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center">
              <span className="text-white font-bold">{user?.name?.charAt(0) || 'أ'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'المدير'}</p>
              <p className="text-white/50 text-xs">مدير النظام</p>
            </div>
          </div>
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg">
            <LogOut className="w-4 h-4" /><span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// أيقونات الباقات
const planIcons: Record<string, any> = {
  'free': Star,
  'silver': Shield,
  'gold': Crown,
  'platinum': Zap,
  'مجانية': Star,
  'فضية': Shield,
  'ذهبية': Crown,
  'بلاتينية': Zap,
};

const getPlanIcon = (planName: string) => {
  const lowerName = planName?.toLowerCase() || '';
  if (lowerName.includes('platinum') || lowerName.includes('بلاتين')) return Zap;
  if (lowerName.includes('gold') || lowerName.includes('ذهب')) return Crown;
  if (lowerName.includes('silver') || lowerName.includes('فض')) return Shield;
  return Star;
};

const getPlanColor = (planName: string) => {
  const lowerName = planName?.toLowerCase() || '';
  if (lowerName.includes('platinum') || lowerName.includes('بلاتين')) return 'from-[var(--mahfal-primary)] to-[#6B0F2B]';
  if (lowerName.includes('gold') || lowerName.includes('ذهب')) return 'from-amber-400 to-amber-600';
  if (lowerName.includes('silver') || lowerName.includes('فض')) return 'from-gray-300 to-gray-400';
  return 'from-gray-400 to-gray-500';
};

export default function AdminPlans() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [includeInactive, setIncludeInactive] = useState(true);
  
  // Form state
  const [formData, setFormData] = useState({
    nameAr: "",
    nameEn: "",
    descriptionAr: "",
    descriptionEn: "",
    price: "",
    yearlyPrice: "",
    trialDays: 0,
    targetRole: "provider" as "provider" | "user" | "all",
    maxFacilities: 1,
    maxServices: 10,
    maxEmployees: 5,
    maxOffersPerMonth: 3,
    marketplaceAccess: false,
    hasAdvancedReports: false,
    hasApiAccess: false,
    features: [] as string[],
    displayOrder: 0,
  });
  
  // جلب جميع الباقات
  const { data: plans, isLoading, refetch } = trpc.plans.getAllPlans.useQuery({
    includeInactive,
  });
  
  // جلب إحصائيات الباقات
  const { data: stats } = trpc.plans.getPlansStats.useQuery();
  
  // Mutations
  const createPlanMutation = trpc.plans.createPlan.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الباقة بنجاح");
      refetch();
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || "فشل إنشاء الباقة");
    },
  });
  
  const updatePlanMutation = trpc.plans.updatePlan.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الباقة بنجاح");
      refetch();
      setShowEditDialog(false);
      setSelectedPlan(null);
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث الباقة");
    },
  });
  
  const toggleStatusMutation = trpc.plans.togglePlanStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الباقة");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث الحالة");
    },
  });
  
  const deletePlanMutation = trpc.plans.deletePlan.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الباقة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف الباقة");
    },
  });

  const filteredPlans = useMemo(() => {
    if (!plans) return [];
    
    return plans.filter((p: any) => {
      const matchesSearch = 
        p.nameAr?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [plans, searchQuery]);

  const resetForm = () => {
    setFormData({
      nameAr: "",
      nameEn: "",
      descriptionAr: "",
      descriptionEn: "",
      price: "",
      yearlyPrice: "",
      trialDays: 0,
      targetRole: "provider",
      maxFacilities: 1,
      maxServices: 10,
      maxEmployees: 5,
      maxOffersPerMonth: 3,
      marketplaceAccess: false,
      hasAdvancedReports: false,
      hasApiAccess: false,
      features: [],
      displayOrder: 0,
    });
  };

  const handleCreate = () => {
    createPlanMutation.mutate(formData);
  };

  const handleEdit = (plan: any) => {
    setSelectedPlan(plan);
    setFormData({
      nameAr: plan.nameAr || "",
      nameEn: plan.name || "",
      descriptionAr: plan.descriptionAr || "",
      descriptionEn: plan.description || "",
      price: plan.price || "",
      yearlyPrice: plan.yearlyPrice || "",
      trialDays: plan.trialDays || 0,
      targetRole: plan.targetRole || "provider",
      maxFacilities: plan.maxFacilities || 1,
      maxServices: plan.maxServices || 10,
      maxEmployees: plan.maxEmployees || 5,
      maxOffersPerMonth: plan.maxOffersPerMonth || 3,
      marketplaceAccess: plan.marketplaceAccess || false,
      hasAdvancedReports: plan.hasAdvancedReports || false,
      hasApiAccess: plan.hasApiAccess || false,
      features: plan.features || [],
      displayOrder: plan.displayOrder || 0,
    });
    setShowEditDialog(true);
  };

  const handleUpdate = () => {
    if (!selectedPlan) return;
    updatePlanMutation.mutate({
      planId: selectedPlan.id,
      ...formData,
    });
  };

  const handleToggleStatus = (planId: number, isActive: boolean) => {
    toggleStatusMutation.mutate({ planId, isActive: !isActive });
  };

  const handleDelete = (planId: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الباقة؟")) {
      deletePlanMutation.mutate({ planId });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:mr-64">
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة الباقات</h1>
                  <p className="text-sm text-gray-500">إنشاء وتعديل باقات الاشتراك</p>
                </div>
              </div>
              <Button onClick={() => setShowCreateDialog(true)} className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B] rounded-xl">
                <Plus className="w-4 h-4 ml-1" />
                إضافة باقة
              </Button>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gradient-to-l from-blue-500 to-blue-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Package className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats?.totalPlans || 0)}
              </div>
              <div className="text-blue-100 text-sm">إجمالي الباقات</div>
            </div>

            <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Eye className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats?.activePlans || 0)}
              </div>
              <div className="text-green-100 text-sm">باقات نشطة</div>
            </div>

            <div className="bg-gradient-to-l from-gray-500 to-gray-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <EyeOff className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats?.inactivePlans || 0)}
              </div>
              <div className="text-gray-100 text-sm">باقات معطلة</div>
            </div>
          </div>

          {/* البحث والفلترة */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن باقة..."
                  className="pr-10 rounded-xl"
                />
              </div>
              <Button
                variant={includeInactive ? "default" : "outline"}
                onClick={() => setIncludeInactive(!includeInactive)}
                className="rounded-xl"
              >
                {includeInactive ? "الكل" : "النشطة فقط"}
              </Button>
            </div>
          </div>

          {/* قائمة الباقات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
              </div>
            ) : filteredPlans.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">لا توجد باقات</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الباقة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">السعر</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الفئة المستهدفة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحدود</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredPlans.map((plan: any) => {
                      const Icon = getPlanIcon(plan.nameAr);
                      const colorClass = getPlanColor(plan.nameAr);
                      
                      return (
                        <tr key={plan.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center`}>
                                <Icon className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{plan.nameAr}</div>
                                <div className="text-sm text-gray-500">{plan.name}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm">
                              <div className="font-medium text-gray-900">{toArabicNumber(plan.price)} ر.س / شهر</div>
                              {plan.yearlyPrice && (
                                <div className="text-gray-500">{toArabicNumber(plan.yearlyPrice)} ر.س / سنة</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-700">
                              {plan.targetRole === 'provider' ? 'مقدمو الخدمة' : 
                               plan.targetRole === 'user' ? 'المستخدمون' : 'الجميع'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs text-gray-600 space-y-1">
                              <div>منشآت: {toArabicNumber(plan.maxFacilities)}</div>
                              <div>خدمات: {toArabicNumber(plan.maxServices)}</div>
                              <div>موظفين: {toArabicNumber(plan.maxEmployees)}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleToggleStatus(plan.id, plan.isActive)}
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                plan.isActive
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {plan.isActive ? 'نشط' : 'معطل'}
                            </button>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(plan)}
                                className="rounded-lg"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(plan.id)}
                                className="rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Dialog: إنشاء باقة */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء باقة جديدة</DialogTitle>
            <DialogDescription>أدخل تفاصيل الباقة الجديدة</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>الاسم بالعربية *</Label>
                <Input
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  placeholder="مثال: الباقة الذهبية"
                />
              </div>
              <div>
                <Label>الاسم بالإنجليزية *</Label>
                <Input
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  placeholder="Example: Gold Plan"
                />
              </div>
            </div>

            <div>
              <Label>الوصف بالعربية</Label>
              <Textarea
                value={formData.descriptionAr}
                onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                placeholder="وصف الباقة..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>السعر الشهري (ر.س) *</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="299"
                />
              </div>
              <div>
                <Label>السعر السنوي (ر.س)</Label>
                <Input
                  type="number"
                  value={formData.yearlyPrice}
                  onChange={(e) => setFormData({ ...formData, yearlyPrice: e.target.value })}
                  placeholder="2999"
                />
              </div>
              <div>
                <Label>أيام التجربة</Label>
                <Input
                  type="number"
                  value={formData.trialDays}
                  onChange={(e) => setFormData({ ...formData, trialDays: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <Label>الفئة المستهدفة</Label>
              <Select
                value={formData.targetRole}
                onValueChange={(value: any) => setFormData({ ...formData, targetRole: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="provider">مقدمو الخدمة</SelectItem>
                  <SelectItem value="user">المستخدمون</SelectItem>
                  <SelectItem value="all">الجميع</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>عدد المنشآت</Label>
                <Input
                  type="number"
                  value={formData.maxFacilities}
                  onChange={(e) => setFormData({ ...formData, maxFacilities: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div>
                <Label>عدد الخدمات</Label>
                <Input
                  type="number"
                  value={formData.maxServices}
                  onChange={(e) => setFormData({ ...formData, maxServices: parseInt(e.target.value) || 10 })}
                />
              </div>
              <div>
                <Label>عدد الموظفين</Label>
                <Input
                  type="number"
                  value={formData.maxEmployees}
                  onChange={(e) => setFormData({ ...formData, maxEmployees: parseInt(e.target.value) || 5 })}
                />
              </div>
              <div>
                <Label>العروض الشهرية</Label>
                <Input
                  type="number"
                  value={formData.maxOffersPerMonth}
                  onChange={(e) => setFormData({ ...formData, maxOffersPerMonth: parseInt(e.target.value) || 3 })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.marketplaceAccess}
                  onChange={(e) => setFormData({ ...formData, marketplaceAccess: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">الوصول إلى السوق</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasAdvancedReports}
                  onChange={(e) => setFormData({ ...formData, hasAdvancedReports: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">التقارير المتقدمة</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasApiAccess}
                  onChange={(e) => setFormData({ ...formData, hasApiAccess: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">الوصول للـ API</span>
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>إلغاء</Button>
            <Button
              onClick={handleCreate}
              disabled={createPlanMutation.isPending}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]"
            >
              {createPlanMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إنشاء"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: تعديل باقة */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل الباقة</DialogTitle>
            <DialogDescription>تحديث تفاصيل الباقة</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>الاسم بالعربية *</Label>
                <Input
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                />
              </div>
              <div>
                <Label>الاسم بالإنجليزية *</Label>
                <Input
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>الوصف بالعربية</Label>
              <Textarea
                value={formData.descriptionAr}
                onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>السعر الشهري (ر.س) *</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              <div>
                <Label>السعر السنوي (ر.س)</Label>
                <Input
                  type="number"
                  value={formData.yearlyPrice}
                  onChange={(e) => setFormData({ ...formData, yearlyPrice: e.target.value })}
                />
              </div>
              <div>
                <Label>أيام التجربة</Label>
                <Input
                  type="number"
                  value={formData.trialDays}
                  onChange={(e) => setFormData({ ...formData, trialDays: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>عدد المنشآت</Label>
                <Input
                  type="number"
                  value={formData.maxFacilities}
                  onChange={(e) => setFormData({ ...formData, maxFacilities: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div>
                <Label>عدد الخدمات</Label>
                <Input
                  type="number"
                  value={formData.maxServices}
                  onChange={(e) => setFormData({ ...formData, maxServices: parseInt(e.target.value) || 10 })}
                />
              </div>
              <div>
                <Label>عدد الموظفين</Label>
                <Input
                  type="number"
                  value={formData.maxEmployees}
                  onChange={(e) => setFormData({ ...formData, maxEmployees: parseInt(e.target.value) || 5 })}
                />
              </div>
              <div>
                <Label>العروض الشهرية</Label>
                <Input
                  type="number"
                  value={formData.maxOffersPerMonth}
                  onChange={(e) => setFormData({ ...formData, maxOffersPerMonth: parseInt(e.target.value) || 3 })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.marketplaceAccess}
                  onChange={(e) => setFormData({ ...formData, marketplaceAccess: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">الوصول إلى السوق</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasAdvancedReports}
                  onChange={(e) => setFormData({ ...formData, hasAdvancedReports: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">التقارير المتقدمة</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.hasApiAccess}
                  onChange={(e) => setFormData({ ...formData, hasApiAccess: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">الوصول للـ API</span>
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>إلغاء</Button>
            <Button
              onClick={handleUpdate}
              disabled={updatePlanMutation.isPending}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]"
            >
              {updatePlanMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
