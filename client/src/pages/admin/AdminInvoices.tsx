import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileText, Download, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminInvoices() {
  const { toast } = useToast();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Query for invoice data
  const { data: invoiceData } = trpc.invoicePdf.getInvoiceData.useQuery(
    { invoiceId: selectedInvoiceId! },
    { enabled: !!selectedInvoiceId }
  );

  // Query for invoice HTML
  const { data: invoiceHTML } = trpc.invoicePdf.getInvoiceHTML.useQuery(
    { invoiceId: selectedInvoiceId! },
    { enabled: !!selectedInvoiceId && isPreviewOpen }
  );

  const handlePreview = (invoiceId: number) => {
    setSelectedInvoiceId(invoiceId);
    setIsPreviewOpen(true);
  };

  const handleDownload = async (invoiceId: number) => {
    try {
      // In a real implementation, this would call a backend endpoint that generates PDF
      toast({ title: "⚠️ ميزة التحميل قيد التطوير", description: "سيتم إضافة تحميل PDF قريباً" });
    } catch (error: any) {
      toast({ title: "❌ فشل التحميل", description: error.message, variant: "destructive" });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; label: string }> = {
      pending: { color: "bg-yellow-500", label: "معلقة" },
      confirmed: { color: "bg-blue-600", label: "مؤكدة" },
      completed: { color: "bg-green-600", label: "مكتملة" },
      cancelled: { color: "bg-red-600", label: "ملغاة" },
    };
    const variant = variants[status] || { color: "bg-gray-500", label: status };
    return <Badge className={variant.color}>{variant.label}</Badge>;
  };

  // Mock data for demonstration - in real app, this would come from a query
  const mockInvoices = [
    {
      id: 1,
      bookingId: 1,
      invoiceNumber: "INV-2024-001",
      customerName: "أحمد محمد",
      facilityName: "قاعة الفرح الكبرى",
      totalAmount: 5000,
      status: "completed",
      createdAt: new Date("2024-01-15"),
    },
    {
      id: 2,
      bookingId: 2,
      invoiceNumber: "INV-2024-002",
      customerName: "فاطمة علي",
      facilityName: "استراحة النخيل",
      totalAmount: 3500,
      status: "confirmed",
      createdAt: new Date("2024-01-18"),
    },
    {
      id: 3,
      bookingId: 3,
      invoiceNumber: "INV-2024-003",
      customerName: "خالد سعيد",
      facilityName: "مزرعة الورود",
      totalAmount: 7200,
      status: "pending",
      createdAt: new Date("2024-01-20"),
    },
  ];

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">إدارة الفواتير</h1>
        <p className="text-slate-600 mt-1">عرض وإدارة فواتير الحجوزات</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">إجمالي الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-slate-800">{mockInvoices.length}</p>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">الفواتير المكتملة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-green-600">
                {mockInvoices.filter((i) => i.status === "completed").length}
              </p>
              <FileText className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">الفواتير المعلقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-yellow-600">
                {mockInvoices.filter((i) => i.status === "pending").length}
              </p>
              <FileText className="w-5 h-5 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">إجمالي المبالغ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-slate-800">
                {mockInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0).toLocaleString()} ر.س
              </p>
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>جميع الفواتير</CardTitle>
          <CardDescription>سجل كامل بجميع فواتير الحجوزات</CardDescription>
        </CardHeader>
        <CardContent>
          {mockInvoices.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">لا توجد فواتير حالياً</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>المنشأة</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono font-semibold text-blue-600">
                        {invoice.invoiceNumber}
                      </TableCell>
                      <TableCell className="font-medium">{invoice.customerName}</TableCell>
                      <TableCell>{invoice.facilityName}</TableCell>
                      <TableCell className="font-semibold">
                        {invoice.totalAmount.toLocaleString()} ر.س
                      </TableCell>
                      <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {invoice.createdAt.toLocaleDateString("ar-SA")}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePreview(invoice.id)}
                          >
                            <Eye className="w-4 h-4 ml-1" />
                            معاينة
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(invoice.id)}
                          >
                            <Download className="w-4 h-4 ml-1" />
                            تحميل
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>معاينة الفاتورة</DialogTitle>
            <DialogDescription>
              {invoiceData
                ? `فاتورة رقم: ${invoiceData.invoiceNumber || "N/A"}`
                : "جاري التحميل..."}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {invoiceHTML ? (
              <div
                className="border rounded-lg p-6 bg-white"
                dangerouslySetInnerHTML={{ __html: invoiceHTML.html }}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-500">جاري تحميل الفاتورة...</p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              إغلاق
            </Button>
            {selectedInvoiceId && (
              <Button onClick={() => handleDownload(selectedInvoiceId)} className="bg-blue-600">
                <Download className="w-4 h-4 ml-1" />
                تحميل PDF
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
