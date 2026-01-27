import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, Crown, Shield, Star,
  Zap, Download, TrendingUp, Loader2, CheckCircle2, XCircle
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

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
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
              <div className="w-10 h-10 rounded-xl bg-[#8B1538] flex items-center justify-center">
                <span className="text-white font-bold">م</span>
              </div>
              <div>
                <h1 className="text-white font-bold">محفل</h1>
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
                  ${isActive ? 'bg-[#8B1538] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center">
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

// الباقات
const plans = [
  { id: 'free', name: 'مجانية', icon: Star, color: 'from-gray-400 to-gray-500' },
  { id: 'silver', name: 'فضية', icon: Shield, color: 'from-gray-300 to-gray-400' },
  { id: 'gold', name: 'ذهبية', icon: Crown, color: 'from-amber-400 to-amber-600' },
  { id: 'platinum', name: 'بلاتينية', icon: Zap, color: 'from-[#8B1538] to-[#6B0F2B]' },
];

// حالات الاشتراك
const statusOptions = [
  { id: 'all', label: 'الكل' },
  { id: 'active', label: 'نشط', color: 'bg-green-100 text-green-700' },
  { id: 'trial', label: 'تجريبي', color: 'bg-blue-100 text-blue-700' },
  { id: 'pending', label: 'معلق', color: 'bg-amber-100 text-amber-700' },
  { id: 'expired', label: 'منتهي', color: 'bg-gray-100 text-gray-700' },
  { id: 'cancelled', label: 'ملغي', color: 'bg-red-100 text-red-700' },
];

export default function AdminSubscriptions() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState<string>("");
  
  // جلب جميع الاشتراكات من قاعدة البيانات
  const { data: subscriptions, isLoading, refetch } = trpc.subscriptions.getAllSubscriptions.useQuery({
    status: selectedStatus === 'all' ? undefined : selectedStatus as any,
    page: 1,
    limit: 100,
  });
  
  // جلب الخطط المتاحة
  const { data: availablePlans } = trpc.subscriptions.getPlans.useQuery();
  
  // mutation لتحديث حالة الاشتراك
  const updateStatusMutation = trpc.subscriptions.updateSubscriptionStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الاشتراك بنجاح");
      refetch();
      setShowStatusDialog(false);
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة الاشتراك");
    },
  });

  const filteredSubscriptions = useMemo(() => {
    if (!subscriptions) return [];
    
    return subscriptions.filter((s: any) => {
      const matchesSearch = 
        s.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.plan?.nameAr?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id?.toString().includes(searchQuery);
      return matchesSearch;
    });
  }, [subscriptions, searchQuery]);

  const stats = useMemo(() => {
    if (!subscriptions) return { total: 0, active: 0, trial: 0, expired: 0, totalRevenue: 0 };
    
    const total = subscriptions.length;
    const active = subscriptions.filter((s: any) => s.status === 'active').length;
    const trial = subscriptions.filter((s: any) => s.status === 'trial').length;
    const expired = subscriptions.filter((s: any) => s.status === 'expired').length;
    const totalRevenue = subscriptions
      .filter((s: any) => s.status === 'active' || s.status === 'expired')
      .reduce((sum: number, s: any) => sum + parseFloat(s.amountPaid || '0'), 0);
    
    return { total, active, trial, expired, totalRevenue };
  }, [subscriptions]);

  const getStatusStyle = (status: string) => {
    const s = statusOptions.find(opt => opt.id === status);
    return s?.color || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const s = statusOptions.find(opt => opt.id === status);
    return s?.label || status;
  };
  
  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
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
    if (lowerName.includes('platinum') || lowerName.includes('بلاتين')) return 'from-[#8B1538] to-[#6B0F2B]';
    if (lowerName.includes('gold') || lowerName.includes('ذهب')) return 'from-amber-400 to-amber-600';
    if (lowerName.includes('silver') || lowerName.includes('فض')) return 'from-gray-300 to-gray-400';
    return 'from-gray-400 to-gray-500';
  };
  
  const handleUpdateStatus = () => {
    if (!selectedSubscription || !newStatus) return;
    
    updateStatusMutation.mutate({
      subscriptionId: selectedSubscription.id,
      status: newStatus as any,
    });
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
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة الاشتراكات</h1>
                  <p className="text-sm text-gray-500">إدارة باقات مقدمي الخدمة</p>
                </div>
              </div>
              <Button variant="outline" className="rounded-xl">
                <Download className="w-4 h-4 ml-1" />
                تصدير
              </Button>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-xl p-4 text-white col-span-2 md:col-span-1">
              <div className="flex items-center justify-between mb-2">
                <CreditCard className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(Math.round(stats.totalRevenue).toLocaleString())}
              </div>
              <div className="text-green-100 text-sm">إيرادات (ر.س)</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#1A1A1A]">
                {isLoading ? '...' : toArabicNumber(stats.total)}
              </div>
              <div className="text-sm text-gray-500">إجمالي الاشتراكات</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">
                {isLoading ? '...' : toArabicNumber(stats.active)}
              </div>
              <div className="text-sm text-gray-500">نشط</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">
                {isLoading ? '...' : toArabicNumber(stats.trial)}
              </div>
              <div className="text-sm text-gray-500">تجريبي</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-gray-600">
                {isLoading ? '...' : toArabicNumber(stats.expired)}
              </div>
              <div className="text-sm text-gray-500">منتهي</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث باسم المنشأة أو الباقة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {statusOptions.map((status) => (
                  <button
                    key={status.id}
                    onClick={() => setSelectedStatus(status.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedStatus === status.id ? 'bg-[#8B1538] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول الاشتراكات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">المنشأة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">الباقة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">تاريخ البدء</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">تاريخ الانتهاء</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">المبلغ</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubscriptions.map((subscription: any) => {
                      const PlanIcon = getPlanIcon(subscription.plan?.nameAr || '');
                      const planColor = getPlanColor(subscription.plan?.nameAr || '');
                      
                      return (
                        <tr key={subscription.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <div className="font-medium text-[#1A1A1A]">{subscription.user?.name || 'غير معروف'}</div>
                            <div className="text-xs text-gray-500">{subscription.user?.phone || ''}</div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-8 h-8 rounded-lg bg-gradient-to-l ${planColor} flex items-center justify-center`}>
                                <PlanIcon className="w-4 h-4 text-white" />
                              </div>
                              <span className="font-medium">{subscription.plan?.nameAr || 'غير معروف'}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-600">{formatDate(subscription.startDate)}</td>
                          <td className="py-4 px-4 text-gray-600">{formatDate(subscription.endDate)}</td>
                          <td className="py-4 px-4 font-medium text-[#1A1A1A]">
                            {toArabicNumber(Math.round(parseFloat(subscription.amountPaid || '0')))} ر.س
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(subscription.status)}`}>
                              {getStatusLabel(subscription.status)}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="rounded-lg"
                              onClick={() => {
                                setSelectedSubscription(subscription);
                                setNewStatus(subscription.status);
                                setShowStatusDialog(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!isLoading && filteredSubscriptions.length === 0 && (
              <div className="text-center py-12">
                <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا توجد اشتراكات</p>
              </div>
            )}
          </div>
        </main>
      </div>
      
      {/* Dialog لتحديث حالة الاشتراك */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل الاشتراك</DialogTitle>
            <DialogDescription>
              يمكنك تحديث حالة الاشتراك من هنا
            </DialogDescription>
          </DialogHeader>
          
          {selectedSubscription && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-xl">
                <div>
                  <span className="text-gray-500">المنشأة:</span>
                  <p className="font-medium">{selectedSubscription.user?.name || 'غير معروف'}</p>
                </div>
                <div>
                  <span className="text-gray-500">الباقة:</span>
                  <p className="font-medium">{selectedSubscription.plan?.nameAr || 'غير معروف'}</p>
                </div>
                <div>
                  <span className="text-gray-500">تاريخ البدء:</span>
                  <p className="font-medium">{formatDate(selectedSubscription.startDate)}</p>
                </div>
                <div>
                  <span className="text-gray-500">تاريخ الانتهاء:</span>
                  <p className="font-medium">{formatDate(selectedSubscription.endDate)}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm text-gray-500 mb-2 block">تحديث الحالة:</label>
                <div className="flex gap-2 flex-wrap">
                  {statusOptions.filter(s => s.id !== 'all').map((status) => (
                    <button
                      key={status.id}
                      onClick={() => setNewStatus(status.id)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        newStatus === status.id 
                          ? 'bg-[#8B1538] text-white' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending || newStatus === selectedSubscription?.status}
              className="bg-[#8B1538] hover:bg-[#6B0F2B]"
            >
              {updateStatusMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : null}
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
