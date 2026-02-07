import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Wallet, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Clock, 
  CheckCircle, 
  XCircle,
  Building2,
  CreditCard,
  TrendingUp,
  History
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

export default function VendorFinance() {
  const { toast } = useToast();
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [isBankDialogOpen, setIsBankDialogOpen] = useState(false);
  const [bankInfo, setBankInfo] = useState({
    bankName: "",
    bankAccountName: "",
    bankAccountNumber: "",
    bankIban: "",
  });

  // جلب الرصيد
  const { data: balance, isLoading: balanceLoading, refetch: refetchBalance } = trpc.vendorFinance.getBalance.useQuery();
  
  // جلب الإحصائيات
  const { data: stats } = trpc.vendorFinance.getFinancialStats.useQuery();
  
  // جلب المعاملات
  const { data: transactionsData, isLoading: transactionsLoading } = trpc.vendorFinance.getTransactions.useQuery({ page: 1, limit: 20 });
  
  // جلب طلبات السحب
  const { data: withdrawalRequests } = trpc.vendorFinance.getWithdrawalRequests.useQuery({ page: 1, limit: 10 });

  // طلب سحب
  const withdrawMutation = trpc.vendorFinance.requestWithdrawal.useMutation({
    onSuccess: () => {
      toast({ title: "تم إرسال طلب السحب", description: "سيتم مراجعة طلبك خلال 24-48 ساعة" });
      setIsWithdrawDialogOpen(false);
      setWithdrawAmount("");
      refetchBalance();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  // تحديث معلومات البنك
  const updateBankMutation = trpc.vendorFinance.updateBankInfo.useMutation({
    onSuccess: () => {
      toast({ title: "تم التحديث", description: "تم حفظ معلومات الحساب البنكي" });
      setIsBankDialogOpen(false);
      refetchBalance();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "خطأ", description: "يرجى إدخال مبلغ صحيح", variant: "destructive" });
      return;
    }
    withdrawMutation.mutate({ amount });
  };

  const handleUpdateBank = () => {
    if (!bankInfo.bankName || !bankInfo.bankAccountName || !bankInfo.bankAccountNumber) {
      toast({ title: "خطأ", description: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }
    updateBankMutation.mutate(bankInfo);
  };

  const getTransactionTypeLabel = (type: string) => {
    const labels: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
      booking_earning: { label: "أرباح حجز", color: "bg-green-100 text-green-800", icon: <ArrowDownCircle className="h-4 w-4" /> },
      commission_deducted: { label: "خصم عمولة", color: "bg-orange-100 text-orange-800", icon: <ArrowUpCircle className="h-4 w-4" /> },
      withdrawal: { label: "سحب", color: "bg-blue-100 text-blue-800", icon: <ArrowUpCircle className="h-4 w-4" /> },
      refund: { label: "استرداد", color: "bg-red-100 text-red-800", icon: <ArrowUpCircle className="h-4 w-4" /> },
      adjustment: { label: "تعديل", color: "bg-gray-100 text-gray-800", icon: <History className="h-4 w-4" /> },
      bonus: { label: "مكافأة", color: "bg-[var(--nasaq-bg-light)] text-purple-800", icon: <ArrowDownCircle className="h-4 w-4" /> },
    };
    return labels[type] || { label: type, color: "bg-gray-100 text-gray-800", icon: null };
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "قيد الانتظار", variant: "secondary" },
      processing: { label: "قيد المعالجة", variant: "default" },
      completed: { label: "مكتمل", variant: "default" },
      rejected: { label: "مرفوض", variant: "destructive" },
      cancelled: { label: "ملغي", variant: "outline" },
      failed: { label: "فشل", variant: "destructive" },
    };
    return badges[status] || { label: status, variant: "outline" as const };
  };

  if (balanceLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">المحفظة المالية</h1>
          <p className="text-muted-foreground">إدارة أرباحك وطلبات السحب</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isBankDialogOpen} onOpenChange={setIsBankDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={() => {
                if (balance) {
                  setBankInfo({
                    bankName: balance.bankName || "",
                    bankAccountName: balance.bankAccountName || "",
                    bankAccountNumber: balance.bankAccountNumber || "",
                    bankIban: balance.bankIban || "",
                  });
                }
              }}>
                <Building2 className="h-4 w-4 ml-2" />
                الحساب البنكي
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader>
                <DialogTitle>معلومات الحساب البنكي</DialogTitle>
                <DialogDescription>أدخل معلومات حسابك البنكي لاستلام المدفوعات</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>اسم البنك *</Label>
                  <Input 
                    value={bankInfo.bankName} 
                    onChange={(e) => setBankInfo({ ...bankInfo, bankName: e.target.value })}
                    placeholder="مثال: البنك الأهلي"
                  />
                </div>
                <div className="space-y-2">
                  <Label>اسم صاحب الحساب *</Label>
                  <Input 
                    value={bankInfo.bankAccountName} 
                    onChange={(e) => setBankInfo({ ...bankInfo, bankAccountName: e.target.value })}
                    placeholder="الاسم كما يظهر في الحساب"
                  />
                </div>
                <div className="space-y-2">
                  <Label>رقم الحساب *</Label>
                  <Input 
                    value={bankInfo.bankAccountNumber} 
                    onChange={(e) => setBankInfo({ ...bankInfo, bankAccountNumber: e.target.value })}
                    placeholder="رقم الحساب البنكي"
                  />
                </div>
                <div className="space-y-2">
                  <Label>رقم الآيبان (اختياري)</Label>
                  <Input 
                    value={bankInfo.bankIban} 
                    onChange={(e) => setBankInfo({ ...bankInfo, bankIban: e.target.value })}
                    placeholder="SA..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsBankDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleUpdateBank} disabled={updateBankMutation.isPending}>
                  {updateBankMutation.isPending ? "جاري الحفظ..." : "حفظ"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Wallet className="h-4 w-4 ml-2" />
                طلب سحب
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader>
                <DialogTitle>طلب سحب</DialogTitle>
                <DialogDescription>
                  الرصيد المتاح: {toArabicNumber(stats?.availableBalance || 0)} ر.س
                  <br />
                  الحد الأدنى للسحب: {toArabicNumber(parseFloat(balance?.minimumWithdrawal as string || "100"))} ر.س
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>المبلغ المراد سحبه (ر.س)</Label>
                  <Input 
                    type="number"
                    value={withdrawAmount} 
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="أدخل المبلغ"
                  />
                </div>
                {!balance?.bankName && (
                  <p className="text-sm text-destructive">
                    يرجى إضافة معلومات الحساب البنكي أولاً
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsWithdrawDialogOpen(false)}>إلغاء</Button>
                <Button 
                  onClick={handleWithdraw} 
                  disabled={withdrawMutation.isPending || !balance?.bankName}
                >
                  {withdrawMutation.isPending ? "جاري الإرسال..." : "إرسال الطلب"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">الرصيد المتاح</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {toArabicNumber(stats?.availableBalance || 0)} ر.س
            </div>
            <p className="text-xs text-muted-foreground">متاح للسحب</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">رصيد معلق</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {toArabicNumber(stats?.pendingBalance || 0)} ر.س
            </div>
            <p className="text-xs text-muted-foreground">حجوزات قيد التنفيذ</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الأرباح</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {toArabicNumber(stats?.totalEarnings || 0)} ر.س
            </div>
            <p className="text-xs text-muted-foreground">منذ البداية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">أرباح الشهر</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {toArabicNumber(stats?.monthlyEarnings || 0)} ر.س
            </div>
            <p className="text-xs text-muted-foreground">هذا الشهر</p>
          </CardContent>
        </Card>
      </div>

      {/* التبويبات */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="transactions">المعاملات</TabsTrigger>
          <TabsTrigger value="withdrawals">طلبات السحب</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>سجل المعاملات</CardTitle>
              <CardDescription>جميع المعاملات المالية على حسابك</CardDescription>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : transactionsData?.transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  لا توجد معاملات بعد
                </div>
              ) : (
                <div className="space-y-4">
                  {transactionsData?.transactions.map((transaction) => {
                    const typeInfo = getTransactionTypeLabel(transaction.type);
                    const statusInfo = getStatusBadge(transaction.status);
                    const amount = parseFloat(transaction.amount as string);
                    
                    return (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-full ${typeInfo.color}`}>
                            {typeInfo.icon}
                          </div>
                          <div>
                            <p className="font-medium">{typeInfo.label}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(transaction.createdAt).toLocaleDateString("ar-SA")}
                            </p>
                            {transaction.description && (
                              <p className="text-xs text-muted-foreground">{transaction.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-left">
                          <p className={`font-bold ${amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {amount >= 0 ? "+" : ""}{toArabicNumber(amount)} ر.س
                          </p>
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdrawals">
          <Card>
            <CardHeader>
              <CardTitle>طلبات السحب</CardTitle>
              <CardDescription>حالة طلبات السحب الخاصة بك</CardDescription>
            </CardHeader>
            <CardContent>
              {!withdrawalRequests || withdrawalRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  لا توجد طلبات سحب بعد
                </div>
              ) : (
                <div className="space-y-4">
                  {withdrawalRequests.map((request) => {
                    const statusInfo = getStatusBadge(request.status);
                    
                    return (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-blue-100">
                            {request.status === "completed" ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : request.status === "rejected" ? (
                              <XCircle className="h-4 w-4 text-red-600" />
                            ) : (
                              <Clock className="h-4 w-4 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">طلب سحب #{request.id}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(request.createdAt).toLocaleDateString("ar-SA")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {request.bankName} - {request.bankAccountNumber}
                            </p>
                            {request.rejectionReason && (
                              <p className="text-xs text-destructive mt-1">
                                سبب الرفض: {request.rejectionReason}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-left">
                          <p className="font-bold">{toArabicNumber(parseFloat(request.amount as string))} ر.س</p>
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
