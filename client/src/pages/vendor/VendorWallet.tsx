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
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-5">
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-gray-500 mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-1">
                <Icon className={`w-6 h-6 ${isActive ? "text-[#8B1538]" : "text-gray-400"}`} />
                <span className={`text-xs mt-1 ${isActive ? "text-[#8B1538] font-medium" : "text-gray-400"}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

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
        return <ArrowDownCircle className="w-5 h-5 text-green-500" />;
      case "commission_deducted":
        return <ArrowUpCircle className="w-5 h-5 text-orange-500" />;
      case "withdrawal":
        return <Banknote className="w-5 h-5 text-blue-500" />;
      case "refund":
        return <ArrowUpCircle className="w-5 h-5 text-red-500" />;
      case "bonus":
        return <TrendingUp className="w-5 h-5 text-purple-500" />;
      default:
        return <DollarSign className="w-5 h-5 text-gray-500" />;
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
        return <Badge className="bg-green-100 text-green-700">مكتمل</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700">قيد المعالجة</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-700">مرفوض</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (balanceLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
          <div className="container">
            <div className="flex items-center justify-between h-14">
              <Link href="/vendor/more">
                <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                  رجوع
                </button>
              </Link>
              <span className="text-sm font-bold text-[#8B1538]">المحفظة</span>
              <div className="w-16" />
            </div>
          </div>
        </header>
        <div className="container pt-20 pb-24 px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-40 bg-gray-200 rounded-2xl" />
            <div className="h-20 bg-gray-200 rounded-xl" />
            <div className="h-20 bg-gray-200 rounded-xl" />
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/vendor/more">
              <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>
            <span className="text-sm font-bold text-[#8B1538]">المحفظة</span>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 pb-24 px-4 space-y-6">
        {/* بطاقة الرصيد الرئيسية */}
        <Card className="bg-gradient-to-br from-[#8B1538] to-[#6B0F2B] text-white border-0 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-4 left-4 w-32 h-32 rounded-full bg-white/20" />
            <div className="absolute bottom-4 right-4 w-24 h-24 rounded-full bg-white/20" />
          </div>
          <CardContent className="p-6 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">الرصيد المتاح</p>
                  <p className="text-3xl font-bold">{formatPrice(balance?.availableBalance)} <span className="text-lg">ر.س</span></p>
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
              <Button className="h-14 bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl">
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
                  <p className="text-xs text-gray-500 mt-1">
                    الحد الأدنى للسحب: ١٠٠ ر.س | المتاح: {formatPrice(balance?.availableBalance)} ر.س
                  </p>
                </div>
                <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <p className="text-sm text-yellow-700">
                    سيتم تحويل المبلغ خلال ٣-٥ أيام عمل
                  </p>
                </div>
                <Button 
                  className="w-full bg-[#8B1538] hover:bg-[#6B0F2B]"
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
                  className="w-full bg-[#8B1538] hover:bg-[#6B0F2B]"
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
              <Clock className="w-5 h-5 text-[#8B1538]" />
              المعاملات الأخيرة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : transactionsData?.transactions && transactionsData.transactions.length > 0 ? (
              <div className="space-y-3">
                {transactionsData.transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900">{getTransactionLabel(transaction.type)}</p>
                        <p className={`font-bold ${
                          transaction.type === "booking_earning" || transaction.type === "bonus" 
                            ? "text-green-600" 
                            : "text-red-600"
                        }`}>
                          {transaction.type === "booking_earning" || transaction.type === "bonus" ? "+" : "-"}
                          {formatPrice(transaction.amount)} ر.س
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-gray-500">
                          {new Date(transaction.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                        {getStatusBadge(transaction.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Wallet className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد معاملات بعد</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
