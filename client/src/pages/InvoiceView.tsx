/**
 * صفحة عرض الفاتورة للعميل - منصة محفل
 * تعرض تفاصيل الفاتورة مع حالتها وسجل التعديلات
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { 
  ArrowLeft,
  Receipt,
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  CreditCard,
  User,
  MapPin,
  Phone,
  Mail,
  FileText,
  History,
  Loader2,
  QrCode
} from "lucide-react";
import { Link, useParams } from "wouter";
import { getLoginUrl } from "@/const";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { toast } from "sonner";
import { useState } from "react";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// حالات الفاتورة
const invoiceStatuses: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "معلقة", color: "bg-amber-100 text-amber-700", icon: Clock },
  paid: { label: "مدفوعة", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  partial: { label: "مدفوعة جزئياً", color: "bg-blue-100 text-blue-700", icon: AlertTriangle },
  cancelled: { label: "ملغاة", color: "bg-red-100 text-red-700", icon: XCircle },
  refunded: { label: "مستردة", color: "bg-[var(--nasaq-bg-light)] text-purple-700", icon: CreditCard },
};

export default function InvoiceView() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const invoiceId = parseInt(params.id || "0");
  const [showQR, setShowQR] = useState(false);

  // جلب تفاصيل الفاتورة
  const { data: invoiceData, isLoading, error } = trpc.invoicePdf.getInvoiceData.useQuery(
    { invoiceId },
    { enabled: !!user && invoiceId > 0 }
  );

  // جلب HTML الفاتورة للطباعة
  const { data: invoiceHtml } = trpc.invoicePdf.getInvoiceHTML.useQuery(
    { invoiceId },
    { enabled: !!user && invoiceId > 0 }
  );

  // فتح الفاتورة للطباعة
  const handlePrint = () => {
    if (invoiceHtml?.html) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(invoiceHtml.html);
        printWindow.document.close();
        printWindow.print();
      }
    } else {
      toast.error("لا يمكن طباعة الفاتورة");
    }
  };

  // تحويل البيانات للعرض
  const invoice = invoiceData ? {
    id: invoiceId,
    invoiceNumber: invoiceData.invoiceNumber,
    status: invoiceData.paymentStatus,
    totalAmount: invoiceData.total,
    subtotal: invoiceData.subtotal,
    taxAmount: invoiceData.taxAmount,
    discountAmount: invoiceData.discount,
    paidAmount: invoiceData.paidAmount,
    createdAt: invoiceData.issueDate,
    dueDate: invoiceData.dueDate,
    bookingId: 0, // سيتم جلبه من المعاملات
    serviceName: invoiceData.serviceName,
    description: invoiceData.serviceDescription,
  } : null;

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <Receipt className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg text-muted-foreground mb-4">يجب تسجيل الدخول لعرض الفاتورة</p>
            <a href={getLoginUrl()}>
              <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]">تسجيل الدخول</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <p className="text-lg text-muted-foreground mb-4">لم يتم العثور على الفاتورة</p>
            <Link href="/mahfal/bookings">
              <Button variant="outline">العودة لحجوزاتي</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = invoiceStatuses[invoice.status] || invoiceStatuses.pending;
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-[var(--mahfal-primary)] text-white sticky top-0 z-40">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href={`/booking-details/${invoice.bookingId}`}>
                <Button variant="ghost" className="text-white hover:bg-white/10 p-2">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">فاتورة #{toArabicNumber(invoice.id)}</h1>
                <p className="text-white/80 text-sm">{invoice.invoiceNumber}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={() => setShowQR(!showQR)}
              >
                <QrCode className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={handlePrint}
              >
                <Download className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-6 space-y-6">
        {/* QR Code */}
        {showQR && (
          <Card className="border-0 shadow-md">
            <CardContent className="p-6 text-center">
              <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                <QrCode className="w-32 h-32 text-gray-400" />
              </div>
              <p className="text-sm text-muted-foreground">
                امسح الكود للتحقق من صحة الفاتورة
              </p>
            </CardContent>
          </Card>
        )}

        {/* حالة الفاتورة */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${status.color} flex items-center justify-center`}>
                  <StatusIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">حالة الفاتورة</h3>
                  <Badge className={status.color}>{status.label}</Badge>
                </div>
              </div>
              <div className="text-left">
                <p className="text-sm text-muted-foreground">المبلغ الإجمالي</p>
                <p className="text-2xl font-bold text-[var(--mahfal-primary)]">
                  {toArabicNumber(invoice.totalAmount)} ر.س
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* تفاصيل الفاتورة */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--mahfal-primary)]" />
              تفاصيل الفاتورة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">تاريخ الإصدار</p>
                <p className="font-medium">
                  {format(new Date(invoice.createdAt), "dd MMMM yyyy", { locale: ar })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تاريخ الاستحقاق</p>
                <p className="font-medium">
                  {invoice.dueDate 
                    ? format(new Date(invoice.dueDate), "dd MMMM yyyy", { locale: ar })
                    : "غير محدد"
                  }
                </p>
              </div>
            </div>

            <Separator />

            {/* بنود الفاتورة */}
            <div>
              <h4 className="font-bold mb-3">البنود</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{invoice.serviceName || "الخدمة"}</p>
                    <p className="text-sm text-muted-foreground">
                      {invoice.description || "حجز خدمة"}
                    </p>
                  </div>
                  <p className="font-bold">{toArabicNumber(invoice.subtotal || invoice.totalAmount)} ر.س</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* الملخص المالي */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">المجموع الفرعي</span>
                <span>{toArabicNumber(invoice.subtotal || invoice.totalAmount)} ر.س</span>
              </div>
              {invoice.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الضريبة (15%)</span>
                  <span>{toArabicNumber(invoice.taxAmount)} ر.س</span>
                </div>
              )}
              {invoice.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>الخصم</span>
                  <span>-{toArabicNumber(invoice.discountAmount)} ر.س</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>الإجمالي</span>
                <span className="text-[var(--mahfal-primary)]">{toArabicNumber(invoice.totalAmount)} ر.س</span>
              </div>
              {invoice.paidAmount > 0 && invoice.paidAmount < invoice.totalAmount && (
                <>
                  <div className="flex justify-between text-green-600">
                    <span>المدفوع</span>
                    <span>{toArabicNumber(invoice.paidAmount)} ر.س</span>
                  </div>
                  <div className="flex justify-between font-bold text-amber-600">
                    <span>المتبقي</span>
                    <span>{toArabicNumber(invoice.totalAmount - invoice.paidAmount)} ر.س</span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* سجل التعديلات */}
        {/* سجل التعديلات - سيتم إضافته لاحقاً */}

        {/* زر الدفع */}
        {invoice.status === 'pending' && (
          <Card className="border-0 shadow-md bg-[var(--mahfal-primary)]/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">المبلغ المستحق</h3>
                  <p className="text-2xl font-bold text-[var(--mahfal-primary)]">
                    {toArabicNumber(invoice.totalAmount - (invoice.paidAmount || 0))} ر.س
                  </p>
                </div>
                <Link href={`/payment/${invoice.bookingId}`}>
                  <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]">
                    <CreditCard className="w-4 h-4 ml-2" />
                    ادفع الآن
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
