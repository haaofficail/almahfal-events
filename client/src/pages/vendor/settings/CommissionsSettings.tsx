import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const CommissionsSettings = () => {
  const { data: balanceData, isLoading: isBalanceLoading, error: balanceError } = trpc.vendorFinance.getBalance.useQuery();
  const { data: transactionsData, isLoading: isTransactionsLoading, error: transactionsError } = trpc.vendorFinance.getTransactions.useQuery({
    page: 1,
    limit: 20,
    type: 'commission_deducted',
  });

  const isLoading = isBalanceLoading || isTransactionsLoading;
  const error = balanceError || transactionsError;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--nasaq-primary)]" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>خطأ</AlertTitle>
        <AlertDescription>حدث خطأ أثناء جلب البيانات. يرجى المحاولة مرة أخرى.</AlertDescription>
      </Alert>
    );
  }

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }).format(num || 0);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>ملخص العمولة</CardTitle>
          <CardDescription>نظرة عامة على عمولاتك ورصيدك الحالي.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 nasaq-bg-page rounded-lg">
              <p className="text-sm font-medium nasaq-text-sec">نسبة العمولة</p>
              <p className="text-2xl font-bold text-[var(--nasaq-primary)]">{balanceData?.commissionRate ?? 0}%</p>
            </div>
            <div className="p-4 nasaq-bg-page rounded-lg">
              <p className="text-sm font-medium nasaq-text-sec">إجمالي العمولات</p>
              <p className="text-2xl font-bold text-[var(--nasaq-primary)]">{formatCurrency(balanceData?.totalCommission ?? 0)}</p>
            </div>
            <div className="p-4 nasaq-bg-page rounded-lg">
              <p className="text-sm font-medium nasaq-text-sec">الرصيد المتاح</p>
              <p className="text-2xl font-bold text-[var(--nasaq-primary)]">{formatCurrency(balanceData?.availableBalance ?? 0)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>سجل العمولات</CardTitle>
          <CardDescription>قائمة بالعمولات التي تم خصمها من حسابك.</CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsData?.transactions && transactionsData.transactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">التاريخ</TableHead>
                  <TableHead className="text-right">الوصف</TableHead>
                  <TableHead className="text-right">المبلغ</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactionsData.transactions.map((transaction: any) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{formatDate(new Date(transaction.createdAt))}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(transaction.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                        {transaction.status === 'completed' ? 'مكتمل' : 'قيد المعالجة'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <p className="nasaq-text-sec">لا يوجد سجل عمولات لعرضه حتى الآن.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CommissionsSettings;
