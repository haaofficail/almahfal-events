import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  Wallet, ArrowDownCircle, ArrowUpCircle, Clock, 
  CheckCircle, XCircle, Building2, CreditCard,
  TrendingUp, DollarSign, Banknote, AlertCircle,
  ArrowRight, Home, Users, Plus, Calendar, MoreHorizontal
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

// مكون التنقل السفلي
export default function VendorWallet() {
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isBankInfoOpen, setIsBankInfoOpen] = useState(false);
  const [bankInfo, setBankInfo] = useState({
    bankName: "",
    bankAccountName: "",
    bankAccountNumber: "",
    bankIban: ""
  });

  const { data: balance, isLoading: balanceLoading, refetch: refetchBalance } = trpc.vendorFinance.getBalance.useQuery();
  const { data: transactionsData, isLoading: transactionsLoading } = trpc.vendorFinance.getTransactions.useQuery({ page: 1, limit: 20 });

  const withdrawMutation = trpc.vendorFinance.requestWithdrawal.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال طلب السحب بنجاح");
      setIsWithdrawOpen(false);
      setWithdrawAmount("");
      refetchBalance();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء طلب السحب");
    }
  });

  const updateBankMutation = trpc.vendorFinance.updateBankInfo.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث معلومات البنك بنجاح");
      setIsBankInfoOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء تحديث المعلومات");
    }
  });

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("الرجاء إدخال مبلغ صحيح");
      return;
    }
    if (amount > parseFloat(balance?.availableBalance || "0")) {
      toast.error("المبلغ أكبر من الرصيد المتاح");
      return;
    }
    if (amount < 100) {
      toast.error("الحد الأدنى للسحب 100 ر.س");
      return;
    }
    withdrawMutation.mutate({ amount });
  };

  const handleUpdateBank = () => {
    if (!bankInfo.bankName || !bankInfo.bankAccountName || !bankInfo.bankAccountNumber) {
      toast.error("الرجاء إكمال جميع الحقول المطلوبة");
      return;
    }
    updateBankMutation.mutate(bankInfo);
  };

  const formatPrice = (price: string | null | undefined) => {
    if (!price) return "٠";
    return toArabicNumber(Math.round(parseFloat(price)).toLocaleString("ar-SA"));
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "booking_earning":
        return <ArrowDownCircle className="w-5 h-5 text-[var(--nasaq-primary)]" />;
      case "commission_deducted":
        return <ArrowUpCircle className="w-5 h-5 text-[var(--nasaq-primary)]" />;
      case "withdrawal":
        return <Banknote className="w-5 h-5 text-[color:var(--nasaq-primary)]" />;
      case "refund":
        return <ArrowUpCircle className="w-5 h-5 text-[var(--nasaq-primary)]" />;
      case "bonus":
        return <TrendingUp className="w-5 h-5 text-[var(--nasaq-primary)]" />;
      default:
        return <DollarSign className="w-5 h-5 nasaq-text-sec" />;
    }
  };

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case "booking_earning":
        return "إيراد حجز";
      case "commission_deducted":
        return "عمولة المنصة";
      case "withdrawal":
        return "سحب";
      case "refund":
        return "استرداد";
      case "bonus":
        return "مكافأة";
      case "adjustment":
        return "تعديل";
      default:
        return type;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]">مكتمل</Badge>;
      case "pending":
        return <Badge className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]">قيد المعالجة</Badge>;
      case "rejected":
        return <Badge className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]">مرفوض</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (balanceLoading) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 nasaq-bg-surface/80 backdrop-blur-sm border-b nasaq-border-subtle">
          <div className="container">
            <div className="flex items-center justify-between h-14">
              <Link href="/vendor/more">
                <button className="flex items-center gap-2 text-sm nasaq-text-sec hover:nasaq-text-primary transition-colors">
                  <ArrowRight className="w-4 h-4" />
                  رجوع
                </button>
              </Link>
              <span className="text-sm font-bold text-[var(--nasaq-primary)]">المحفظة</span>
              <div className="w-16" />
            </div>
          </div>
        </header>
        <div className="container pt-20 pb-24 px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-40 nasaq-nasaq-bg-light rounded-2xl" />
            <div className="h-16 nasaq-nasaq-bg-light rounded-xl" />
            <div className="h-16 nasaq-nasaq-bg-light rounded-xl" />
          </div>
        </div>
</div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 nasaq-bg-surface/80 backdrop-blur-sm border-b nasaq-border-subtle">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/vendor/more">
              <button className="flex items-center gap-2 text-sm nasaq-text-sec hover:nasaq-text-primary transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>
            <span className="text-sm font-bold text-[var(--nasaq-primary)]">المحفظة</span>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 pb-24 px-4 space-y-4">
        {/* بطاقة الرصيد الرئيسية */}
        <Card className="bg-gradient-to-br from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] text-white border-0 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-4 left-4 w-32 h-32 rounded-full nasaq-bg-surface/20" />
            <div className="absolute bottom-4 right-4 w-24 h-24 rounded-full nasaq-bg-surface/20" />
          </div>
          <CardContent className="p-5 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl nasaq-bg-surface/20 flex items-center justify-center">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">الرصيد المتاح</p>
                  <p className="text-2xl font-bold">{formatPrice(balance?.availableBalance)} <span className="text-lg">ر.س</span></p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
              <div>
                <p className="text-white/70 text-xs mb-1">قيد المعالجة</p>
                <p className="font-bold">{formatPrice(balance?.pendingBalance)} ر.س</p>
              </div>
              <div>
                <p className="text-white/70 text-xs mb-1">إجمالي الأرباح</p>
                <p className="font-bold">{formatPrice(balance?.totalEarnings)} ر.س</p>
              </div>
              <div>
                <p className="text-white/70 text-xs mb-1">إجمالي السحوبات</p>
                <p className="font-bold">{formatPrice(balance?.totalWithdrawn)} ر.س</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* أزرار الإجراءات */}
        <div className="grid grid-cols-2 gap-4">
          <Dialog open={isWithdrawOpen} onOpenChange={setIsWithdrawOpen}>
            <DialogTrigger asChild>
              <Button className="h-14 bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] rounded-xl">
                <Banknote className="w-5 h-5 ml-2" />
                طلب سحب
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader>
                <DialogTitle>طلب سحب</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>المبلغ (ر.س)</Label>
                  <Input
                    type="number"
                    placeholder="أدخل المبلغ"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="mt-2"
                  />
                  <p className="text-xs nasaq-text-sec mt-1">
                    الحد الأدنى للسحب: ١٠٠ ر.س | المتاح: {formatPrice(balance?.availableBalance)} ر.س
                  </p>
                </div>
                <div className="flex items-center gap-2 p-3 bg-[var(--nasaq-primary)] rounded-lg">
                  <AlertCircle className="w-5 h-5 text-[var(--nasaq-primary)]" />
                  <p className="text-sm text-[var(--nasaq-primary)]">
                    سيتم تحويل المبلغ خلال ٣-٥ أيام عمل
                  </p>
                </div>
                <Button 
                  className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                  onClick={handleWithdraw}
                  disabled={withdrawMutation.isPending}
                >
                  {withdrawMutation.isPending ? "جاري الإرسال..." : "تأكيد طلب السحب"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isBankInfoOpen} onOpenChange={setIsBankInfoOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-14 rounded-xl border-2">
                <Building2 className="w-5 h-5 ml-2" />
                معلومات البنك
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader>
                <DialogTitle>معلومات الحساب البنكي</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>اسم البنك *</Label>
                  <Input
                    placeholder="مثال: بنك الراجحي"
                    value={bankInfo.bankName}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankName: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>اسم صاحب الحساب *</Label>
                  <Input
                    placeholder="الاسم كما يظهر في البنك"
                    value={bankInfo.bankAccountName}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankAccountName: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>رقم الحساب *</Label>
                  <Input
                    placeholder="رقم الحساب البنكي"
                    value={bankInfo.bankAccountNumber}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankAccountNumber: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>رقم الآيبان (اختياري)</Label>
                  <Input
                    placeholder="SA..."
                    value={bankInfo.bankIban}
                    onChange={(e) => setBankInfo({ ...bankInfo, bankIban: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <Button 
                  className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                  onClick={handleUpdateBank}
                  disabled={updateBankMutation.isPending}
                >
                  {updateBankMutation.isPending ? "جاري الحفظ..." : "حفظ المعلومات"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* المعاملات الأخيرة */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-[var(--nasaq-primary)]" />
              المعاملات الأخيرة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center gap-3">
                    <div className="w-10 h-10 nasaq-nasaq-bg-light rounded-full" />
                    <div className="flex-1">
                      <div className="h-4 nasaq-nasaq-bg-light rounded w-1/2 mb-2" />
                      <div className="h-3 nasaq-nasaq-bg-light rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : transactionsData?.transactions && transactionsData.transactions.length > 0 ? (
              <div className="space-y-3">
                {transactionsData.transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center gap-3 p-3 nasaq-bg-page rounded-xl">
                    <div className="w-10 h-10 rounded-full nasaq-bg-surface flex items-center justify-center shadow-sm">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium nasaq-text-primary">{getTransactionLabel(transaction.type)}</p>
                        <p className={`font-bold ${
                          transaction.type === "booking_earning" || transaction.type === "bonus" 
                            ? "text-[var(--nasaq-primary)]" 
                            : "text-[var(--nasaq-primary)]"
                        }`}>
                          {transaction.type === "booking_earning" || transaction.type === "bonus" ? "+" : "-"}
                          {formatPrice(transaction.amount)} ر.س
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs nasaq-text-sec">
                          {new Date(transaction.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                        {getStatusBadge(transaction.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-5">
                <Wallet className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
                <p className="nasaq-text-sec">لا توجد معاملات بعد</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
</div>
  );
}
