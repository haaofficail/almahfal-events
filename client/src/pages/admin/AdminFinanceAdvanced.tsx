/**
 * صفحة الإدارة المالية المتقدمة
 * Advanced Finance Management Page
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
import { Textarea } from "@/components/ui/textarea";
import { 
  DollarSign, Wallet, TrendingUp, TrendingDown, CreditCard,
  ArrowUpRight, ArrowDownRight, Search, Filter, Download,
  CheckCircle, Clock, AlertTriangle, XCircle, Eye,
  ChevronLeft, ChevronRight, RefreshCw, MoreVertical,
  Building2, Calendar, Receipt, PieChart, BarChart3
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

// مكون بطاقة طلب السحب
function WithdrawalCard({ withdrawal, onApprove, onReject, onView }: {
  withdrawal: any;
  onApprove: () => void;
  onReject: () => void;
  onView: () => void;
}) {
  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  const statusLabels: Record<string, string> = {
    pending: "معلق",
    approved: "موافق عليه",
    completed: "مكتمل",
    rejected: "مرفوض",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">{withdrawal.vendor_name}</h4>
              <p className="text-sm text-muted-foreground">{withdrawal.vendor_email}</p>
            </div>
          </div>
          <Badge className={statusColors[withdrawal.status] || statusColors.pending}>
            {statusLabels[withdrawal.status] || withdrawal.status}
          </Badge>
        </div>

        <div className="bg-muted/50 rounded-lg p-3 mb-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">المبلغ المطلوب</span>
            <span className="text-xl font-bold text-primary">{withdrawal.amount?.toLocaleString()} ر.س</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
          <div>
            <span className="text-muted-foreground">طريقة الدفع: </span>
            <span className="font-medium">{withdrawal.payment_method === 'bank_transfer' ? 'تحويل بنكي' : withdrawal.payment_method}</span>
          </div>
          <div>
            <span className="text-muted-foreground">التاريخ: </span>
            <span>{new Date(withdrawal.created_at).toLocaleDateString('ar-SA')}</span>
          </div>
        </div>

        {withdrawal.status === 'pending' && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onView}>
              <Eye className="h-4 w-4 ml-1" />
              عرض
            </Button>
            <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={onApprove}>
              <CheckCircle className="h-4 w-4 ml-1" />
              موافقة
            </Button>
            <Button variant="destructive" size="sm" onClick={onReject}>
              <XCircle className="h-4 w-4" />
            </Button>
          </div>
        )}

        {withdrawal.status !== 'pending' && (
          <Button variant="outline" size="sm" className="w-full" onClick={onView}>
            <Eye className="h-4 w-4 ml-1" />
            عرض التفاصيل
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// مكون بطاقة المعاملة
function TransactionCard({ transaction }: { transaction: any }) {
  const typeColors: Record<string, string> = {
    booking_payment: "bg-green-100 text-green-700",
    commission: "bg-blue-100 text-blue-700",
    withdrawal: "bg-orange-100 text-orange-700",
    refund: "bg-red-100 text-red-700",
    subscription: "bg-purple-100 text-purple-700",
  };

  const typeLabels: Record<string, string> = {
    booking_payment: "دفع حجز",
    commission: "عمولة",
    withdrawal: "سحب",
    refund: "استرداد",
    subscription: "اشتراك",
  };

  return (
    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-full ${
          transaction.type === 'booking_payment' || transaction.type === 'subscription' 
            ? 'bg-green-100' 
            : transaction.type === 'withdrawal' || transaction.type === 'refund'
            ? 'bg-red-100'
            : 'bg-blue-100'
        }`}>
          {transaction.type === 'booking_payment' || transaction.type === 'subscription' ? (
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          ) : transaction.type === 'withdrawal' || transaction.type === 'refund' ? (
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          ) : (
            <DollarSign className="h-4 w-4 text-blue-600" />
          )}
        </div>
        <div>
          <p className="font-medium text-sm">{transaction.description || typeLabels[transaction.type] || transaction.type}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(transaction.created_at).toLocaleString('ar-SA')}
          </p>
        </div>
      </div>
      <div className="text-left">
        <p className={`font-bold ${
          transaction.type === 'booking_payment' || transaction.type === 'subscription' || transaction.type === 'commission'
            ? 'text-green-600'
            : 'text-red-600'
        }`}>
          {transaction.type === 'booking_payment' || transaction.type === 'subscription' || transaction.type === 'commission' ? '+' : '-'}
          {transaction.amount?.toLocaleString()} ر.س
        </p>
        <Badge variant="outline" className="text-xs">
          {typeLabels[transaction.type] || transaction.type}
        </Badge>
      </div>
    </div>
  );
}

// نافذة تفاصيل طلب السحب
function WithdrawalDetailsDialog({ withdrawal, open, onClose, onApprove, onReject }: {
  withdrawal: any;
  open: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
}) {
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  if (!withdrawal) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>تفاصيل طلب السحب</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-primary/5 rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground mb-1">المبلغ المطلوب</p>
            <p className="text-3xl font-bold text-primary">{withdrawal.amount?.toLocaleString()} ر.س</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-muted-foreground">المورد</Label>
              <p className="font-medium">{withdrawal.vendor_name}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground">البريد الإلكتروني</Label>
              <p className="font-medium">{withdrawal.vendor_email}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground">طريقة الدفع</Label>
              <p className="font-medium">{withdrawal.payment_method === 'bank_transfer' ? 'تحويل بنكي' : withdrawal.payment_method}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground">تاريخ الطلب</Label>
              <p className="font-medium">{new Date(withdrawal.created_at).toLocaleDateString('ar-SA')}</p>
            </div>
          </div>

          {withdrawal.bank_details && (
            <div className="border rounded-lg p-4">
              <Label className="text-muted-foreground mb-2 block">تفاصيل الحساب البنكي</Label>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">اسم البنك:</span>
                  <span>{withdrawal.bank_details.bank_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">رقم الحساب:</span>
                  <span>{withdrawal.bank_details.account_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">IBAN:</span>
                  <span>{withdrawal.bank_details.iban}</span>
                </div>
              </div>
            </div>
          )}

          {showRejectForm && (
            <div className="space-y-2">
              <Label>سبب الرفض</Label>
              <Textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="أدخل سبب رفض الطلب..."
              />
            </div>
          )}
        </div>

        {withdrawal.status === 'pending' && (
          <DialogFooter className="gap-2">
            {!showRejectForm ? (
              <>
                <Button variant="outline" onClick={() => setShowRejectForm(true)}>
                  رفض
                </Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={onApprove}>
                  <CheckCircle className="h-4 w-4 ml-2" />
                  موافقة وتنفيذ
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setShowRejectForm(false)}>
                  إلغاء
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={() => {
                    onReject(rejectReason);
                    setRejectReason("");
                    setShowRejectForm(false);
                  }}
                  disabled={!rejectReason.trim()}
                >
                  تأكيد الرفض
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminFinanceAdvanced() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [withdrawalStatus, setWithdrawalStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [showWithdrawalDetails, setShowWithdrawalDetails] = useState(false);

  // جلب البيانات
  const { data: stats } = trpc.adminFinanceAdvanced.getDashboard.useQuery();
  const { data: withdrawalsData, refetch: refetchWithdrawals } = trpc.adminFinanceAdvanced.listWithdrawals.useQuery({
    status: withdrawalStatus as any,
    page,
    limit: 12,
  });
  const { data: transactions } = trpc.adminFinanceAdvanced.listPayments.useQuery({ page: 1, limit: 20 });
  // commissionSettings متاحة من getDashboard

  // Mutations
  const approveWithdrawalMutation = trpc.adminFinanceAdvanced.approveWithdrawal.useMutation({
    onSuccess: () => {
      toast({ title: "تمت الموافقة على طلب السحب" });
      refetchWithdrawals();
      setShowWithdrawalDetails(false);
      setSelectedWithdrawal(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const rejectWithdrawalMutation = trpc.adminFinanceAdvanced.rejectWithdrawal.useMutation({
    onSuccess: () => {
      toast({ title: "تم رفض طلب السحب" });
      refetchWithdrawals();
      setShowWithdrawalDetails(false);
      setSelectedWithdrawal(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">الإدارة المالية</h1>
          <p className="text-muted-foreground">إدارة المعاملات المالية وطلبات السحب</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            // تصدير التقرير المالي
            const data = {
              revenue: stats?.revenue?.total || 0,
              commissions: stats?.commissions?.total || 0,
              pendingWithdrawals: stats?.withdrawals?.pendingCount || 0,
              vendorEarnings: stats?.vendorEarnings?.total || 0,
              transactions: transactions?.payments || [],
            };
            
            // إنشاء CSV
            const headers = ["التاريخ", "النوع", "الوصف", "المبلغ", "الحالة"];
            const rows = (data.transactions as any[]).map((t: any) => [
              new Date(t.created_at).toLocaleString('ar-SA'),
              t.type || '',
              t.description || '',
              t.amount?.toString() || '0',
              t.status || ''
            ]);
            
            // إضافة ملخص
            const summary = [
              [""],
              ["=== ملخص التقرير ==="],
              ["إجمالي الإيرادات", data.revenue.toLocaleString() + " ر.س"],
              ["العمولات المحصلة", data.commissions.toLocaleString() + " ر.س"],
              ["طلبات السحب المعلقة", data.pendingWithdrawals.toString()],
              ["أرصدة الموردين", data.vendorEarnings.toLocaleString() + " ر.س"],
            ];
            
            const csvContent = [
              headers.join(","),
              ...rows.map((row: string[]) => row.map(cell => `"${cell}"`).join(",")),
              ...summary.map(row => row.join(","))
            ].join("\n");
            
            // تحميل الملف
            const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = `financial_report_${new Date().toISOString().split('T')[0]}.csv`;
            link.click();
            
            toast({ title: "تم التصدير", description: "تم تحميل التقرير المالي بنجاح" });
          }}>
            <Download className="h-4 w-4 ml-2" />
            تصدير التقرير
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">إجمالي الإيرادات</p>
                <p className="text-2xl font-bold text-green-700">{(stats?.revenue?.total || 0).toLocaleString()} ر.س</p>
                <p className="text-xs text-green-500 mt-1">
                  {0}% من الشهر الماضي
                </p>
              </div>
              <TrendingUp className="h-10 w-10 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">العمولات المحصلة</p>
                <p className="text-2xl font-bold text-blue-700">{(stats?.commissions?.total || 0).toLocaleString()} ر.س</p>
                <p className="text-xs text-blue-500 mt-1">
                  نسبة العمولة: 10%
                </p>
              </div>
              <Receipt className="h-10 w-10 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">طلبات السحب المعلقة</p>
                <p className="text-2xl font-bold text-orange-700">{stats?.withdrawals?.pendingCount || 0}</p>
                <p className="text-xs text-orange-500 mt-1">
                  بقيمة {(0 || 0).toLocaleString()} ر.س
                </p>
              </div>
              <Wallet className="h-10 w-10 text-orange-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">أرصدة الموردين</p>
                <p className="text-2xl font-bold text-purple-700">{(stats?.vendorEarnings?.total || 0).toLocaleString()} ر.س</p>
                <p className="text-xs text-purple-500 mt-1">
                  0 مورد لديه رصيد
                </p>
              </div>
              <Building2 className="h-10 w-10 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">
            <PieChart className="h-4 w-4 ml-2" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="withdrawals">
            <Wallet className="h-4 w-4 ml-2" />
            طلبات السحب
          </TabsTrigger>
          <TabsTrigger value="transactions">
            <Receipt className="h-4 w-4 ml-2" />
            المعاملات
          </TabsTrigger>
          <TabsTrigger value="commissions">
            <DollarSign className="h-4 w-4 ml-2" />
            العمولات
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">آخر المعاملات</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {transactions?.payments && transactions.payments.length > 0 ? (
                  transactions.payments.slice(0, 8).map((tx: any, index: number) => (
                    <TransactionCard key={index} transaction={tx} />
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">لا توجد معاملات</p>
                )}
              </CardContent>
            </Card>

            {/* Pending Withdrawals */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">طلبات السحب المعلقة</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab("withdrawals")}>
                  عرض الكل
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {withdrawalsData?.withdrawals && withdrawalsData.withdrawals.length > 0 ? (
                  withdrawalsData.withdrawals.slice(0, 5).map((w: any) => (
                    <div key={w.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100">
                      <div className="flex items-center gap-3">
                        <Wallet className="h-5 w-5 text-orange-500" />
                        <div>
                          <p className="font-medium text-sm">{w.vendor_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(w.created_at).toLocaleDateString('ar-SA')}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-orange-600">{w.amount?.toLocaleString()} ر.س</span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">لا توجد طلبات معلقة</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Withdrawals Tab */}
        <TabsContent value="withdrawals">
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <Select value={withdrawalStatus} onValueChange={setWithdrawalStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">معلق</SelectItem>
                    <SelectItem value="approved">موافق عليه</SelectItem>
                    <SelectItem value="completed">مكتمل</SelectItem>
                    <SelectItem value="rejected">مرفوض</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => refetchWithdrawals()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Withdrawals Grid */}
          {withdrawalsData?.withdrawals && withdrawalsData.withdrawals.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {withdrawalsData.withdrawals.map((w: any) => (
                  <WithdrawalCard
                    key={w.id}
                    withdrawal={w}
                    onView={() => {
                      setSelectedWithdrawal(w);
                      setShowWithdrawalDetails(true);
                    }}
                    onApprove={() => approveWithdrawalMutation.mutate({ id: w.id })}
                    onReject={() => {
                      setSelectedWithdrawal(w);
                      setShowWithdrawalDetails(true);
                    }}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, withdrawalsData.pagination?.total || 0)} من {withdrawalsData.pagination?.total || 0}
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
                    disabled={page >= (withdrawalsData.pagination?.totalPages || 1)}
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
                <Wallet className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">لا توجد طلبات سحب</h3>
                <p className="text-muted-foreground">لم يتم العثور على طلبات بالحالة المحددة</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>سجل المعاملات</CardTitle>
              <CardDescription>جميع المعاملات المالية على المنصة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {transactions?.payments && transactions.payments.length > 0 ? (
                transactions.payments.map((tx: any, index: number) => (
                  <TransactionCard key={index} transaction={tx} />
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">لا توجد معاملات</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Commissions Tab */}
        <TabsContent value="commissions">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات العمولات</CardTitle>
              <CardDescription>تكوين نسب العمولات على المعاملات</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <Label className="text-muted-foreground">نسبة العمولة الافتراضية</Label>
                    <p className="text-3xl font-bold mt-2">10%</p>
                    <p className="text-sm text-muted-foreground mt-1">تطبق على جميع الحجوزات</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <Label className="text-muted-foreground">الحد الأدنى للسحب</Label>
                    <p className="text-3xl font-bold mt-2">100 ر.س</p>
                    <p className="text-sm text-muted-foreground mt-1">الحد الأدنى لطلب السحب</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <Label className="text-muted-foreground">رسوم التحويل البنكي</Label>
                    <p className="text-3xl font-bold mt-2">0 ر.س</p>
                    <p className="text-sm text-muted-foreground mt-1">لكل عملية تحويل</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <Label className="text-muted-foreground">فترة الانتظار</Label>
                    <p className="text-3xl font-bold mt-2">7 أيام</p>
                    <p className="text-sm text-muted-foreground mt-1">قبل إتاحة السحب</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Withdrawal Details Dialog */}
      <WithdrawalDetailsDialog
        withdrawal={selectedWithdrawal}
        open={showWithdrawalDetails}
        onClose={() => {
          setShowWithdrawalDetails(false);
          setSelectedWithdrawal(null);
        }}
        onApprove={() => {
          if (selectedWithdrawal) {
            approveWithdrawalMutation.mutate({ id: selectedWithdrawal.id });
          }
        }}
        onReject={(reason) => {
          if (selectedWithdrawal) {
            rejectWithdrawalMutation.mutate({ id: selectedWithdrawal.id, reason });
          }
        }}
      />
    </div>
  );
}
