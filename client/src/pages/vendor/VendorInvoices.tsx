
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Search, FileText, Loader2 } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

// Define invoice status type for clarity
type InvoiceStatus = 'paid' | 'pending' | 'cancelled';

const statusTranslations: Record<InvoiceStatus, string> = {
  paid: 'مدفوعة',
  pending: 'قيد الانتظار',
  cancelled: 'ملغاة',
};

const statusColors: Record<InvoiceStatus, 'default' | 'secondary' | 'destructive' | 'outline' | null | undefined> = {
    paid: 'default',
    pending: 'secondary',
    cancelled: 'destructive',
};

export default function VendorInvoices() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');

  const { data: invoices, isLoading, error } = trpc.invoicePdf.getMyInvoices.useQuery({ limit: 100, offset: 0 });

  if (error) {
    toast({
      title: "خطأ في جلب الفواتير",
      description: "حدث خطأ ما أثناء محاولة جلب الفواتير. يرجى المحاولة مرة أخرى.",
      variant: "destructive",
    });
  }

  const filteredInvoices = invoices?.filter(invoice => {
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleViewPdf = (invoiceId: string) => {
    // This would ideally use a tRPC mutation or query to get a temporary URL
    // For now, we'll just open a placeholder URL.
    // Example using getInvoiceHTML:
    // const { data: html } = trpc.invoicePdf.getInvoiceHTML.useQuery({ invoiceId });
    // window.open(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    const pdfUrl = `/api/invoices/${invoiceId}/pdf`; // Placeholder URL
    window.open(pdfUrl, '_blank');
    toast({ title: "جاري فتح الفاتورة..." });
  };

  return (
    <div dir="rtl" className="space-y-4 p-4 md:p-6">
      <Card className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <CardHeader>
          <CardTitle className="text-[var(--nasaq-primary)]">فواتيري</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 nasaq-text-sec" />
              <Input
                placeholder="ابحث برقم الفاتورة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as InvoiceStatus | 'all')}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="فلتر بالحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الحالات</SelectItem>
                <SelectItem value="paid">مدفوعة</SelectItem>
                <SelectItem value="pending">قيد الانتظار</SelectItem>
                <SelectItem value="cancelled">ملغاة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-[var(--nasaq-primary)]" />
            </div>
          ) : filteredInvoices && filteredInvoices.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">رقم الفاتورة</TableHead>
                  <TableHead className="text-right">التاريخ</TableHead>
                  <TableHead className="text-right">المبلغ</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{new Date(invoice.createdAt).toLocaleDateString('ar-SA')}</TableCell>
                    <TableCell>{parseFloat(invoice.subtotal).toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}</TableCell>
                    <TableCell>
                      <Badge variant={statusColors[invoice.status as InvoiceStatus]}>
                        {statusTranslations[invoice.status as InvoiceStatus] || invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => handleViewPdf(String(invoice.id))}>
                        <FileText className="h-4 w-4 ml-2" />
                        عرض PDF
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-16">
              <FileText className="mx-auto h-12 w-12 nasaq-text-muted" />
              <h3 className="mt-2 text-sm font-medium nasaq-text-primary">لا توجد فواتير</h3>
              <p className="mt-1 text-sm nasaq-text-sec">لم يتم العثور على فواتير تطابق بحثك أو الفلتر الحالي.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
