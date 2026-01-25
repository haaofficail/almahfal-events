import { useState } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, FileText, Plus, Search, Loader2, DollarSign, Send, Download, Eye } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function FacilityInvoices() {
  const params = useParams();
  const facilityId = parseInt(params.id || "0");
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateQuoteOpen, setIsCreateQuoteOpen] = useState(false);
  const [newQuote, setNewQuote] = useState({
    customerName: "",
    customerPhone: "",
    title: "",
    description: "",
    items: [{ description: "", quantity: 1, unitPrice: "" }],
  });

  // Get facility details
  const { data: facility } = trpc.facilities.getById.useQuery({ facilityId });

  // Placeholder data - will be connected to API
  const invoices: any[] = [];
  const quotes: any[] = [];
  const isLoading = false;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">مسودة</Badge>;
      case "sent":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">مُرسل</Badge>;
      case "paid":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">مدفوع</Badge>;
      case "overdue":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">متأخر</Badge>;
      case "accepted":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">مقبول</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">مرفوض</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const addItem = () => {
    setNewQuote({
      ...newQuote,
      items: [...newQuote.items, { description: "", quantity: 1, unitPrice: "" }],
    });
  };

  const removeItem = (index: number) => {
    setNewQuote({
      ...newQuote,
      items: newQuote.items.filter((_, i) => i !== index),
    });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...newQuote.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setNewQuote({ ...newQuote, items: updatedItems });
  };

  const calculateTotal = () => {
    return newQuote.items.reduce((sum, item) => {
      return sum + (parseFloat(item.unitPrice) || 0) * item.quantity;
    }, 0);
  };

  const handleCreateQuote = () => {
    showToast({ title: "هذه الميزة قيد التطوير", type: "info" });
    setIsCreateQuoteOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/facility/${facilityId}/dashboard`}>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">الفواتير وعروض الأسعار</h1>
                <p className="text-white/80">{facility?.name}</p>
              </div>
            </div>
            <Dialog open={isCreateQuoteOpen} onOpenChange={setIsCreateQuoteOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[#7F011A] hover:bg-white/90">
                  <Plus className="h-4 w-4 ml-2" />
                  إنشاء عرض سعر
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>إنشاء عرض سعر جديد</DialogTitle>
                  <DialogDescription>
                    أنشئ عرض سعر للعميل
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>اسم العميل *</Label>
                      <Input
                        value={newQuote.customerName}
                        onChange={(e) => setNewQuote({ ...newQuote, customerName: e.target.value })}
                        placeholder="اسم العميل"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>رقم الجوال</Label>
                      <Input
                        value={newQuote.customerPhone}
                        onChange={(e) => setNewQuote({ ...newQuote, customerPhone: e.target.value })}
                        placeholder="05xxxxxxxx"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>عنوان العرض</Label>
                    <Input
                      value={newQuote.title}
                      onChange={(e) => setNewQuote({ ...newQuote, title: e.target.value })}
                      placeholder="مثال: عرض سعر حفل زفاف"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الوصف</Label>
                    <Textarea
                      value={newQuote.description}
                      onChange={(e) => setNewQuote({ ...newQuote, description: e.target.value })}
                      placeholder="تفاصيل إضافية..."
                      rows={2}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>البنود</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addItem}>
                        <Plus className="h-4 w-4 ml-1" />
                        إضافة بند
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {newQuote.items.map((item, index) => (
                        <div key={index} className="flex gap-2 items-start">
                          <Input
                            value={item.description}
                            onChange={(e) => updateItem(index, "description", e.target.value)}
                            placeholder="وصف البند"
                            className="flex-1"
                          />
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                            placeholder="الكمية"
                            className="w-20"
                            min="1"
                          />
                          <Input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => updateItem(index, "unitPrice", e.target.value)}
                            placeholder="السعر"
                            className="w-28"
                          />
                          {newQuote.items.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="text-red-600"
                              onClick={() => removeItem(index)}
                            >
                              ×
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end pt-2 border-t">
                      <p className="text-lg font-bold">
                        الإجمالي: <span className="text-[#7F011A]">{calculateTotal().toFixed(2)} ر.س</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleCreateQuote}
                    className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
                  >
                    إنشاء العرض
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreateQuoteOpen(false)}>
                    إلغاء
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-sm text-gray-600">إجمالي المدفوع</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-sm text-gray-600">قيد الانتظار</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Send className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-sm text-gray-600">عروض مُرسلة</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-sm text-gray-600">متأخرة</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="invoices" className="space-y-4">
          <TabsList>
            <TabsTrigger value="invoices">الفواتير</TabsTrigger>
            <TabsTrigger value="quotes">عروض الأسعار</TabsTrigger>
          </TabsList>

          <TabsContent value="invoices">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      الفواتير
                    </CardTitle>
                    <CardDescription>
                      جميع الفواتير الصادرة من منشأتك
                    </CardDescription>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث عن فاتورة..."
                      className="pr-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
                  </div>
                ) : invoices.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">لا توجد فواتير حالياً</p>
                    <p className="text-sm text-gray-500">ستظهر الفواتير هنا عند إتمام الحجوزات</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Invoice list will go here */}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="quotes">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      عروض الأسعار
                    </CardTitle>
                    <CardDescription>
                      عروض الأسعار المُرسلة للعملاء
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
                  </div>
                ) : quotes.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">لا توجد عروض أسعار حالياً</p>
                    <p className="text-sm text-gray-500">ابدأ بإنشاء عرض سعر جديد</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Quotes list will go here */}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
