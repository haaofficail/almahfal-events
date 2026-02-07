import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { DollarSign, RefreshCw, CheckCircle, XCircle, Eye, FileText } from "lucide-react";

/**
 * لوحة Admin - المعاملات المالية
 * 
 * يعرض جميع المعاملات المالية ويمكن:
 * - عرض تفاصيل المعاملات
 * - معالجة المرتجعات
 * - توليد الفواتير
 * - عرض الإحصائيات
 */

export default function AdminFinancialTransactions() {
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const { data: transactions, isLoading, refetch } = trpc.financial.getAllTransactions.useQuery();
  
  const refundMutation = trpc.financial.processRefund.useMutation({
    onSuccess: () => {
      toast.success("تم معالجة المرتجع بنجاح");
      refetch();
      setShowRefundDialog(false);
      setRefundAmount("");
      setRefundReason("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleRefund = () => {
    if (!refundAmount || !refundReason.trim()) {
      toast.error("يرجى إدخال المبلغ وسبب المرتجع");
      return;
    }
    if (selectedTransaction) {
      refundMutation.mutate({
        transactionId: selectedTransaction.id,
        refundAmount: parseFloat(refundAmount),
        refundReason,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> مكتملة</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500">قيد الانتظار</Badge>;
      case "refunded":
        return <Badge className="bg-blue-500"><RefreshCw className="w-3 h-3 mr-1" /> مرتجعة</Badge>;
      case "failed":
        return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" /> فشلت</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      card: "بطاقة",
      tabby: "تابي",
      tamara: "تمارا",
      cash: "نقداً",
      bank_transfer: "حوالة بنكية",
    };
    return labels[method] || method;
  };

  const getPaymentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      deposit: "عربون",
      remaining: "المتبقي",
      full: "كامل",
    };
    return labels[type] || type;
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  const totalRevenue = transactions?.reduce((sum: number, t: any) => sum + t.totalAmount, 0) || 0;
  const completedTransactions = transactions?.filter((t: any) => t.status === "completed") || [];
  const pendingTransactions = transactions?.filter((t: any) => t.status === "pending") || [];
  const refundedTransactions = transactions?.filter((t: any) => t.status === "refunded") || [];

  return (
    <div className="container py-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">المعاملات المالية</h1>
        <p className="text-gray-600 mt-2">عرض وإدارة جميع المعاملات المالية</p>
      </div>

      {/* إحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="p-6 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">إجمالي الإيرادات</p>
              <p className="text-2xl font-bold text-green-900">{totalRevenue.toFixed(2)} ر.س</p>
            </div>
            <DollarSign className="w-10 h-10 text-green-500" />
          </div>
        </Card>

        <Card className="p-6 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-700">مكتملة</p>
              <p className="text-2xl font-bold text-blue-900">{completedTransactions.length}</p>
            </div>
            <CheckCircle className="w-10 h-10 text-blue-500" />
          </div>
        </Card>

        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700">قيد الانتظار</p>
              <p className="text-2xl font-bold text-yellow-900">{pendingTransactions.length}</p>
            </div>
            <DollarSign className="w-10 h-10 text-yellow-500" />
          </div>
        </Card>

        <Card className="p-6 bg-purple-50 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-700">مرتجعة</p>
              <p className="text-2xl font-bold text-purple-900">{refundedTransactions.length}</p>
            </div>
            <RefreshCw className="w-10 h-10 text-purple-500" />
          </div>
        </Card>
      </div>

      {/* جدول المعاملات */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">جميع المعاملات</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">رقم المعاملة</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">طريقة الدفع</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">نوع الدفع</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">المبلغ</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">الضريبة</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإجمالي</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions?.map((transaction: any) => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-mono">{transaction.referenceNumber}</td>
                  <td className="px-4 py-3 text-sm">
                    {new Date(transaction.transactionDate).toLocaleDateString("ar-SA")}
                  </td>
                  <td className="px-4 py-3 text-sm">{getPaymentMethodLabel(transaction.paymentMethod)}</td>
                  <td className="px-4 py-3 text-sm">{getPaymentTypeLabel(transaction.paymentType)}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{transaction.amount.toFixed(2)} ر.س</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{transaction.vatAmount.toFixed(2)} ر.س</td>
                  <td className="px-4 py-3 text-sm font-bold">{transaction.totalAmount.toFixed(2)} ر.س</td>
                  <td className="px-4 py-3">{getStatusBadge(transaction.status)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {transaction.status === "completed" && (
                        <Button
                          onClick={() => {
                            setSelectedTransaction(transaction);
                            setShowRefundDialog(true);
                          }}
                          size="sm"
                          variant="outline"
                          className="text-xs"
                        >
                          <RefreshCw className="w-3 h-3 mr-1" />
                          مرتجع
                        </Button>
                      )}
                      {transaction.receiptUrl && (
                        <a href={transaction.receiptUrl} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="outline" className="text-xs">
                            <Eye className="w-3 h-3 mr-1" />
                            إيصال
                          </Button>
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {transactions?.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>لا توجد معاملات مالية</p>
            </div>
          )}
        </div>
      </Card>

      {/* نافذة المرتجع */}
      <Dialog open={showRefundDialog} onOpenChange={setShowRefundDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>معالجة مرتجع</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              معاملة رقم: <strong>{selectedTransaction?.referenceNumber}</strong>
            </p>
            <p className="text-sm text-gray-600">
              المبلغ الأصلي: <strong>{selectedTransaction?.totalAmount.toFixed(2)} ر.س</strong>
            </p>
            <div>
              <label className="block text-sm font-medium mb-2">مبلغ المرتجع</label>
              <Input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                max={selectedTransaction?.totalAmount}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">سبب المرتجع</label>
              <Textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="مثال: إلغاء الحجز بطلب العميل"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleRefund}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
                disabled={refundMutation.isPending}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                تأكيد المرتجع
              </Button>
              <Button
                onClick={() => {
                  setShowRefundDialog(false);
                  setRefundAmount("");
                  setRefundReason("");
                }}
                variant="outline"
                className="flex-1"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
