import { useState } from "react";
import { ArrowLeft, DollarSign, Plus, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

// Dummy data
const dummyBudgetItems = [
  { id: 1, category: "قاعة الحفل", item: "قاعة الماسة", estimated: 50000, actual: 48000, paid: 48000, status: "paid" },
  { id: 2, category: "الضيافة", item: "بوفيه مفتوح", estimated: 30000, actual: 32000, paid: 16000, status: "partial" },
  { id: 3, category: "التصوير", item: "استوديو الأحلام", estimated: 15000, actual: 15000, paid: 0, status: "pending" },
  { id: 4, category: "الديكور", item: "ورشة الديكور", estimated: 20000, actual: 18000, paid: 18000, status: "paid" },
  { id: 5, category: "الموسيقى", item: "فرقة النجوم", estimated: 10000, actual: 0, paid: 0, status: "pending" },
];

export default function EventBudget() {
  const [, setLocation] = useLocation();
  const { eventId } = useParams<{ eventId: string }>();
  const { toast } = useToast();
  const [budgetItems, setBudgetItems] = useState(dummyBudgetItems);
  const [totalBudget, setTotalBudget] = useState(150000);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    category: "",
    item: "",
    estimated: 0,
  });

  const stats = {
    estimated: budgetItems.reduce((sum, item) => sum + item.estimated, 0),
    actual: budgetItems.reduce((sum, item) => sum + item.actual, 0),
    paid: budgetItems.reduce((sum, item) => sum + item.paid, 0),
    remaining: totalBudget - budgetItems.reduce((sum, item) => sum + item.actual, 0),
  };

  const handleAddItem = () => {
    if (!newItem.category || !newItem.item || newItem.estimated <= 0) {
      toast({
        title: "خطأ",
        description: "الرجاء إدخال جميع البيانات المطلوبة",
        variant: "destructive",
      });
      return;
    }

    const item = {
      id: budgetItems.length + 1,
      ...newItem,
      actual: 0,
      paid: 0,
      status: "pending" as const,
    };

    setBudgetItems([...budgetItems, item]);
    setNewItem({ category: "", item: "", estimated: 0 });
    setDialogOpen(false);
    
    toast({
      title: "تم الإضافة",
      description: `تمت إضافة ${newItem.item} إلى الميزانية`,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">مدفوع</Badge>;
      case "partial":
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">جزئي</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">قيد الانتظار</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/mahfal/events")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                الميزانية
              </h1>
              <p className="text-gray-600">تتبع المصروفات والميزانية</p>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-[var(--mahfal-primary)]">
                <Plus className="w-4 h-4" />
                إضافة بند
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة بند جديد</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="category">الفئة *</Label>
                  <Input
                    id="category"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    placeholder="قاعة الحفل"
                  />
                </div>
                <div>
                  <Label htmlFor="item">البند *</Label>
                  <Input
                    id="item"
                    value={newItem.item}
                    onChange={(e) => setNewItem({ ...newItem, item: e.target.value })}
                    placeholder="قاعة الماسة"
                  />
                </div>
                <div>
                  <Label htmlFor="estimated">المبلغ المقدر (ريال) *</Label>
                  <Input
                    id="estimated"
                    type="number"
                    value={newItem.estimated || ""}
                    onChange={(e) => setNewItem({ ...newItem, estimated: Number(e.target.value) })}
                    placeholder="50000"
                  />
                </div>
                <Button onClick={handleAddItem} className="w-full bg-[var(--mahfal-primary)]">
                  إضافة
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Budget Overview */}
      <div className="max-w-7xl mx-auto mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">نظرة عامة</h2>
            <div className="flex items-center gap-2">
              <Label htmlFor="totalBudget">الميزانية الإجمالية:</Label>
              <Input
                id="totalBudget"
                type="number"
                value={totalBudget}
                onChange={(e) => setTotalBudget(Number(e.target.value))}
                className="w-32"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-[var(--mahfal-primary)]/5 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">المبلغ المقدر</div>
              <div className="text-2xl font-bold text-[var(--mahfal-primary)]">{formatCurrency(stats.estimated)}</div>
            </div>
            <div className="p-4 bg-amber-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">المبلغ الفعلي</div>
              <div className="text-2xl font-bold text-amber-700">{formatCurrency(stats.actual)}</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">المدفوع</div>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.paid)}</div>
            </div>
            <div className={`p-4 rounded-lg ${stats.remaining >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className="text-sm text-gray-600 mb-1">المتبقي</div>
              <div className={`text-2xl font-bold flex items-center gap-2 ${stats.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats.remaining >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                {formatCurrency(Math.abs(stats.remaining))}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">التقدم</span>
              <span className="text-sm font-medium">{Math.round((stats.actual / totalBudget) * 100)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${stats.actual > totalBudget ? 'bg-red-500' : 'bg-[var(--mahfal-primary)]'}`}
                style={{ width: `${Math.min((stats.actual / totalBudget) * 100, 100)}%` }}
              />
            </div>
          </div>

          {stats.actual > totalBudget && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">
                <strong>تحذير:</strong> تجاوزت المصروفات الميزانية المحددة بمقدار {formatCurrency(stats.actual - totalBudget)}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Budget Items */}
      <div className="max-w-7xl mx-auto">
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الفئة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">البند</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المقدر</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الفعلي</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المدفوع</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المتبقي</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {budgetItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant="outline">{item.category}</Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {item.item}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {formatCurrency(item.estimated)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={item.actual > item.estimated ? 'text-red-600 font-medium' : 'text-gray-900'}>
                        {formatCurrency(item.actual)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-green-600 font-medium">
                      {formatCurrency(item.paid)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {formatCurrency(item.actual - item.paid)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
