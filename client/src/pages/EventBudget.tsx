import { ArrowLeft, DollarSign, TrendingUp, TrendingDown, AlertCircle, Wallet } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";

export default function EventBudget() {
  const [, setLocation] = useLocation();
  const { eventId } = useParams<{ eventId: string }>();
  const numericEventId = parseInt(eventId || "0");

  const { data: budget, isLoading } = trpc.events.getEventBudget.useQuery(
    { eventId: numericEventId },
    { enabled: numericEventId > 0 }
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getPaymentBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">مدفوع</Badge>;
      case "partial":
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">جزئي</Badge>;
      case "completed":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">مكتمل</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">قيد الانتظار</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--mahfal-primary)]"></div>
      </div>
    );
  }

  const totalBudget = budget?.totalBudget || 0;
  const totalEstimated = budget?.totalEstimated || 0;
  const totalPaid = budget?.totalPaid || 0;
  const remaining = budget?.remaining || 0;
  const categories = budget?.categories || [];
  const items = budget?.items || [];

  const usagePercent = totalBudget > 0 ? Math.round((totalEstimated / totalBudget) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <Button variant="ghost" onClick={() => setLocation(`/mahfal/events/${eventId}`)} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبة
        </Button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">الميزانية</h1>
            <p className="text-gray-600">تتبع المصروفات والميزانية</p>
          </div>
        </div>
      </div>

      {/* Budget Overview */}
      <div className="max-w-7xl mx-auto mb-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">نظرة عامة</h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-[var(--mahfal-primary)]/5 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">الميزانية الإجمالية</div>
              <div className="text-2xl font-bold text-[var(--mahfal-primary)]">{formatCurrency(totalBudget)}</div>
            </div>
            <div className="p-4 bg-amber-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">المبلغ المقدر</div>
              <div className="text-2xl font-bold text-amber-700">{formatCurrency(totalEstimated)}</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">المدفوع</div>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</div>
            </div>
            <div className={`p-4 rounded-lg ${remaining >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className="text-sm text-gray-600 mb-1">المتبقي من الميزانية</div>
              <div className={`text-2xl font-bold flex items-center gap-2 ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {remaining >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                {formatCurrency(Math.abs(remaining))}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {totalBudget > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">استهلاك الميزانية</span>
                <span className="text-sm font-medium">{usagePercent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${usagePercent > 100 ? 'bg-red-500' : usagePercent > 80 ? 'bg-amber-500' : 'bg-[var(--mahfal-primary)]'}`}
                  style={{ width: `${Math.min(usagePercent, 100)}%` }}
                />
              </div>
            </div>
          )}

          {totalEstimated > totalBudget && totalBudget > 0 && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">
                <strong>تحذير:</strong> التكاليف المقدرة تتجاوز الميزانية بمقدار {formatCurrency(totalEstimated - totalBudget)}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Budget by Category */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto mb-6">
          <h2 className="text-lg font-bold mb-3">التوزيع حسب التصنيف</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat: any) => (
              <Card key={cat.name} className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                  <Badge variant="outline">{cat.items.length} بند</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">المقدر:</span>
                    <span className="font-medium">{formatCurrency(cat.estimated)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">المدفوع:</span>
                    <span className="font-medium text-green-600">{formatCurrency(cat.paid)}</span>
                  </div>
                  {totalBudget > 0 && (
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-[var(--mahfal-primary)] transition-all"
                        style={{ width: `${Math.min((cat.estimated / totalBudget) * 100, 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Budget Items Table */}
      <div className="max-w-7xl mx-auto">
        {items.length === 0 ? (
          <Card className="p-12 text-center">
            <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">لا توجد بنود ميزانية بعد</h3>
            <p className="text-gray-500">أضف مهام مع تكاليف لتظهر هنا تلقائياً</p>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h2 className="font-bold">تفاصيل البنود ({items.length} بند)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التصنيف</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">البند</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المورد</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المقدر</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المدفوع</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((item: any) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="outline">{item.category || "أخرى"}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {item.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {item.vendorName || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {formatCurrency(parseFloat(item.estimatedCost || "0"))}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-green-600 font-medium">
                        {formatCurrency(parseFloat(item.paidAmount || "0"))}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getPaymentBadge(item.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
