import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, CheckCircle2, Clock,
  Download, DollarSign, TrendingUp, ArrowUpRight,
  ArrowDownRight, Wallet, Receipt, Loader2, XCircle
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
import { Textarea } from "@/components/ui/textarea";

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
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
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

// أنواع المعاملات
const transactionTypes = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'معلق', color: 'bg-amber-100 text-amber-700' },
  { id: 'processing', label: 'قيد المعالجة', color: 'bg-blue-100 text-blue-700' },
  { id: 'completed', label: 'مكتمل', color: 'bg-green-100 text-green-700' },
  { id: 'rejected', label: 'مرفوض', color: 'bg-red-100 text-red-700' },
];

export default function AdminPayments() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  
  // جلب الإحصائيات المالية العامة
  const { data: financialStats, isLoading: statsLoading } = trpc.adminFinance.getOverallFinancialStats.useQuery();
  
  // جلب طلبات السحب
  const { data: withdrawalRequests, isLoading: requestsLoading, refetch } = trpc.adminFinance.getAllWithdrawalRequests.useQuery({
    page: 1,
    limit: 50,
    status: selectedType === 'all' ? undefined : selectedType as any,
  });
  
  // معالجة طلب السحب
  const processWithdrawalMutation = trpc.adminFinance.processWithdrawal.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
      setShowProcessDialog(false);
      setTransactionRef("");
      setRejectionReason("");
    },
    onError: (error) => {
      toast.error(error.message || "فشل معالجة الطلب");
    },
  });

  const filteredRequests = useMemo(() => {
    if (!withdrawalRequests) return [];
    
    return withdrawalRequests.filter((r: any) => {
      const matchesSearch = 
        r.vendor?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        r.bankAccountNumber?.includes(searchQuery) ||
        r.id?.toString().includes(searchQuery);
      return matchesSearch;
    });
  }, [withdrawalRequests, searchQuery]);

  const stats = {
    totalRevenue: financialStats?.totalEarnings || 0,
    totalCommissions: financialStats?.totalCommissions || 0,
    pendingWithdrawals: financialStats?.pendingWithdrawalsAmount || 0,
    pendingCount: financialStats?.pendingWithdrawalsCount || 0,
    totalWithdrawn: financialStats?.totalWithdrawn || 0,
    activeVendors: financialStats?.activeVendorsCount || 0,
  };

  const getStatusStyle = (status: string) => {
    const s = transactionTypes.find(t => t.id === status);
    return s?.color || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const s = transactionTypes.find(t => t.id === status);
    return s?.label || status;
  };
  
  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const handleApprove = () => {
    if (!selectedRequest) return;
    
    processWithdrawalMutation.mutate({
      requestId: selectedRequest.id,
      action: 'approve',
      transactionReference: transactionRef || undefined,
    });
  };
  
  const handleReject = () => {
    if (!selectedRequest) return;
    
    processWithdrawalMutation.mutate({
      requestId: selectedRequest.id,
      action: 'reject',
      rejectionReason: rejectionReason || undefined,
    });
  };

  const isLoading = statsLoading || requestsLoading;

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
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة المدفوعات</h1>
                  <p className="text-sm text-gray-500">تتبع جميع المعاملات المالية وطلبات السحب</p>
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
          {/* إحصائيات مالية */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-xl p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-green-100">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">
                {statsLoading ? '...' : toArabicNumber(Math.round(stats.totalRevenue).toLocaleString())}
              </div>
              <div className="text-green-100">إجمالي الإيرادات (ر.س)</div>
            </div>

            <div className="bg-gradient-to-l from-[var(--mahfal-primary)] to-[#6B0F2B] rounded-xl p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <Receipt className="w-6 h-6" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">
                {statsLoading ? '...' : toArabicNumber(Math.round(stats.totalCommissions).toLocaleString())}
              </div>
              <div className="text-white/80">إجمالي العمولات (ر.س)</div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                  {toArabicNumber(stats.pendingCount)} طلب
                </span>
              </div>
              <div className="text-3xl font-bold text-[#1A1A1A] mb-1">
                {statsLoading ? '...' : toArabicNumber(Math.round(stats.pendingWithdrawals).toLocaleString())}
              </div>
              <div className="text-gray-500">طلبات سحب معلقة (ر.س)</div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-[#1A1A1A] mb-1">
                {statsLoading ? '...' : toArabicNumber(Math.round(stats.totalWithdrawn).toLocaleString())}
              </div>
              <div className="text-gray-500">إجمالي المسحوبات (ر.س)</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث برقم الطلب أو اسم المورد..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {transactionTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedType === type.id 
                        ? 'bg-[var(--mahfal-primary)] text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول طلبات السحب */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-[#1A1A1A]">طلبات السحب</h2>
            </div>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">رقم الطلب</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">المورد</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">البنك</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">رقم الحساب</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">المبلغ</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">التاريخ</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((request: any) => (
                      <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4 font-medium text-[var(--mahfal-primary)]">#{toArabicNumber(request.id)}</td>
                        <td className="py-4 px-4 text-[#1A1A1A]">{request.vendor?.name || 'غير معروف'}</td>
                        <td className="py-4 px-4 text-gray-600">{request.bankName || '-'}</td>
                        <td className="py-4 px-4 text-gray-500 font-mono text-sm">{request.bankAccountNumber || '-'}</td>
                        <td className="py-4 px-4 font-bold text-[#1A1A1A]">
                          {toArabicNumber(Math.round(parseFloat(request.amount || '0')).toLocaleString())} ر.س
                        </td>
                        <td className="py-4 px-4 text-gray-500 text-sm">{formatDate(request.createdAt)}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(request.status)}`}>
                            {getStatusLabel(request.status)}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {(request.status === 'pending' || request.status === 'processing') && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="rounded-lg"
                              onClick={() => {
                                setSelectedRequest(request);
                                setShowProcessDialog(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!isLoading && filteredRequests.length === 0 && (
              <div className="text-center py-12">
                <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا توجد طلبات سحب</p>
              </div>
            )}
          </div>
        </main>
      </div>
      
      {/* Dialog لمعالجة طلب السحب */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>معالجة طلب السحب #{selectedRequest?.id}</DialogTitle>
            <DialogDescription>
              مراجعة وتأكيد أو رفض طلب السحب
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-xl">
                <div>
                  <span className="text-gray-500">المورد:</span>
                  <p className="font-medium">{selectedRequest.vendor?.name || 'غير معروف'}</p>
                </div>
                <div>
                  <span className="text-gray-500">المبلغ:</span>
                  <p className="font-bold text-[var(--mahfal-primary)]">
                    {toArabicNumber(Math.round(parseFloat(selectedRequest.amount || '0')))} ر.س
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">البنك:</span>
                  <p className="font-medium">{selectedRequest.bankName || '-'}</p>
                </div>
                <div>
                  <span className="text-gray-500">صاحب الحساب:</span>
                  <p className="font-medium">{selectedRequest.bankAccountName || '-'}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">رقم الحساب / IBAN:</span>
                  <p className="font-mono text-sm">{selectedRequest.bankIban || selectedRequest.bankAccountNumber || '-'}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm text-gray-500 mb-2 block">رقم مرجع التحويل (اختياري):</label>
                <Input
                  placeholder="أدخل رقم مرجع التحويل البنكي"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-500 mb-2 block">سبب الرفض (في حالة الرفض):</label>
                <Textarea
                  placeholder="أدخل سبب رفض الطلب..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="rounded-xl"
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowProcessDialog(false)}
              className="flex-1"
            >
              إلغاء
            </Button>
            <Button 
              variant="destructive"
              onClick={handleReject}
              disabled={processWithdrawalMutation.isPending}
              className="flex-1"
            >
              {processWithdrawalMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <XCircle className="w-4 h-4 ml-2" />
              )}
              رفض
            </Button>
            <Button 
              onClick={handleApprove}
              disabled={processWithdrawalMutation.isPending}
              className="flex-1 bg-[#7c1d47] hover:bg-[#5c1535]"
            >
              {processWithdrawalMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <CheckCircle2 className="w-4 h-4 ml-2" />
              )}
              موافقة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
