import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { 
  CreditCard, Smartphone, CheckCircle, 
  ArrowRight, Download, Printer,
  Calendar, MapPin, User, Mail,
  Receipt, Building2, MessageCircle,
  Sparkles, QrCode, Loader2
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toFixed(2).toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// تنسيق التاريخ بالهجري
function formatHijriDate(date: Date | number): string {
  const d = new Date(date);
  return d.toLocaleDateString('ar-SA-u-ca-islamic', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export default function Payment() {
  const { id } = useParams(); // booking ID
  const { user } = useAuth();
  const invoiceRef = useRef<HTMLDivElement>(null);
  
  const [paymentMethod, setPaymentMethod] = useState<string>("mada");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [transactionId, setTransactionId] = useState<string>("");
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const { data: booking, isLoading } = trpc.bookings.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  const { data: service } = trpc.services.getById.useQuery(
    { id: booking?.serviceId || 0 },
    { enabled: !!booking }
  );

  const createPayment = trpc.payments.create.useMutation({
    onSuccess: (data) => {
      setTransactionId(data.transactionId);
      setPaymentComplete(true);
      toast.success("تم الدفع بنجاح!");
      // توليد QR Code
      generateQRCode(data.transactionId);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء معالجة الدفع");
      setIsProcessing(false);
    },
  });

  // توليد QR Code
  const generateQRCode = async (txnId: string) => {
    const qrData = JSON.stringify({
      inv: `INV-${booking?.id}`,
      txn: txnId,
      amt: booking?.totalPrice,
      date: new Date().toISOString()
    });
    
    // استخدام API خارجي لتوليد QR
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}&color=8B1538`;
    setQrCodeUrl(qrUrl);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!booking || !user || booking.userId !== user.id) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground">الحجز غير موجود أو ليس لديك صلاحية الوصول</p>
            <Link href="/dashboard">
              <Button className="mt-4">العودة للوحة التحكم</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    createPayment.mutate({
      bookingId: booking.id,
      amount: booking.totalPrice,
      paymentMethod: paymentMethod === "credit_card" ? "بطاقة ائتمان" : 
                     paymentMethod === "mada" ? "مدى" : "Apple Pay",
    });
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    
    try {
      // فتح نافذة طباعة للحفظ كـ PDF
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(generateInvoiceHTML());
        printWindow.document.close();
        
        // انتظار تحميل الصور
        setTimeout(() => {
          printWindow.print();
          setIsGeneratingPDF(false);
        }, 1000);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء PDF");
      setIsGeneratingPDF(false);
    }
  };

  const handleSendWhatsApp = () => {
    if (!user.phone) {
      toast.error("لا يوجد رقم هاتف مسجل");
      return;
    }

    const message = `
مرحباً ${user.name} 👋

تم تأكيد حجزك بنجاح! ✅

📋 رقم الحجز: #${booking.id}
🏛️ الخدمة: ${service?.title || "خدمة"}
📍 الموقع: ${service?.city || ""}
📅 من: ${formatHijriDate(booking.startDate)}
📅 إلى: ${formatHijriDate(booking.endDate)}
💰 المبلغ المدفوع: ${Number(booking.totalPrice).toLocaleString('ar-SA')} ر.س

رقم المعاملة: ${transactionId}

شكراً لاختياركم منصة محفل 🎉
    `.trim();

    let phone = user.phone.replace(/\s+/g, '').replace(/[^0-9+]/g, '');
    if (phone.startsWith('0')) {
      phone = '966' + phone.substring(1);
    } else if (phone.startsWith('+')) {
      phone = phone.substring(1);
    }

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    toast.success("جاري فتح واتساب...");
  };

  // توليد HTML للفاتورة
  const generateInvoiceHTML = () => {
    const days = Math.ceil((booking.endDate - booking.startDate) / (1000 * 60 * 60 * 24)) + 1;
    
    return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>فاتورة #${booking.id}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap');
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body {
      font-family: 'Tajawal', sans-serif;
      background: #f5f5f5;
      padding: 20px;
    }
    
    .invoice {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    }
    
    .header {
      background: linear-gradient(135deg, var(--mahfal-primary) 0%, #5c0f26 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    
    .logo { width: 100px; margin-bottom: 15px; }
    .header h1 { font-size: 24px; margin-bottom: 5px; }
    .header p { opacity: 0.9; font-size: 14px; }
    
    .invoice-number {
      background: rgba(255,255,255,0.2);
      padding: 8px 20px;
      border-radius: 20px;
      display: inline-block;
      margin-top: 15px;
    }
    
    .success-badge {
      background: var(--green-500);
      color: white;
      padding: 15px;
      text-align: center;
      font-weight: 700;
      font-size: 18px;
    }
    
    .content { padding: 25px; }
    
    .section {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 15px;
    }
    
    .section-title {
      color: var(--mahfal-primary);
      font-weight: 700;
      font-size: 16px;
      margin-bottom: 15px;
      padding-right: 12px;
      border-right: 4px solid var(--mahfal-primary);
    }
    
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;
    }
    
    .info-row:last-child { border-bottom: none; }
    .info-label { color: #666; font-size: 14px; }
    .info-value { font-weight: 600; font-size: 14px; }
    .info-value.highlight { color: var(--mahfal-primary); }
    
    .dates-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    
    .date-box {
      background: white;
      padding: 12px;
      border-radius: 8px;
      text-align: center;
    }
    
    .date-box .label { font-size: 11px; color: #888; margin-bottom: 5px; }
    .date-box .value { font-weight: 700; color: var(--mahfal-primary); font-size: 12px; }
    
    .total-section {
      background: linear-gradient(135deg, rgba(139,21,56,0.1) 0%, rgba(139,21,56,0.05) 100%);
      border: 2px solid var(--mahfal-primary);
    }
    
    .total-amount { text-align: center; padding: 15px 0; }
    .total-label { font-size: 14px; color: #666; margin-bottom: 5px; }
    .total-value { font-size: 32px; font-weight: 800; color: var(--mahfal-primary); }
    
    .qr-section {
      text-align: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 12px;
      margin-top: 15px;
    }
    
    .qr-code {
      width: 120px;
      height: 120px;
      margin: 0 auto 10px;
      background: white;
      padding: 10px;
      border-radius: 10px;
    }
    
    .qr-code img { width: 100%; height: 100%; }
    .qr-text { font-size: 12px; color: #888; }
    
    .footer {
      background: #1a1a1a;
      color: white;
      padding: 20px;
      text-align: center;
    }
    
    .footer p { font-size: 13px; margin-bottom: 5px; }
    .footer .contact { opacity: 0.7; font-size: 12px; }
    
    @media print {
      body { background: white; padding: 0; }
      .invoice { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <img src="/mahfal-logo-white.png" alt="محفل" class="logo" onerror="this.style.display='none'">
      <h1>فاتورة الحجز</h1>
      <p>منصة حجوزات الفعاليات والمناسبات</p>
      <div class="invoice-number">رقم الحجز: #${booking.id}</div>
    </div>
    
    <div class="success-badge">✓ تم الدفع بنجاح</div>
    
    <div class="content">
      <div class="section">
        <div class="info-row">
          <span class="info-label">رقم المعاملة</span>
          <span class="info-value" style="font-family: monospace; font-size: 11px;">${transactionId}</span>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">معلومات العميل</div>
        <div class="info-row">
          <span class="info-label">الاسم</span>
          <span class="info-value">${user.name}</span>
        </div>
        <div class="info-row">
          <span class="info-label">البريد</span>
          <span class="info-value">${user.email}</span>
        </div>
        <div class="info-row">
          <span class="info-label">التاريخ</span>
          <span class="info-value">${formatHijriDate(new Date())}</span>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">تفاصيل الخدمة</div>
        <div class="info-row">
          <span class="info-label">الخدمة</span>
          <span class="info-value highlight">${service?.title || "خدمة"}</span>
        </div>
        <div class="info-row">
          <span class="info-label">المورّد</span>
          <span class="info-value">${service?.supplierName || ""}</span>
        </div>
        <div class="info-row">
          <span class="info-label">الموقع</span>
          <span class="info-value">${service?.city || ""}</span>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">تفاصيل الحجز</div>
        <div class="dates-grid">
          <div class="date-box">
            <div class="label">من</div>
            <div class="value">${formatHijriDate(booking.startDate)}</div>
          </div>
          <div class="date-box">
            <div class="label">إلى</div>
            <div class="value">${formatHijriDate(booking.endDate)}</div>
          </div>
          <div class="date-box">
            <div class="label">عدد الأيام</div>
            <div class="value">${days} يوم</div>
          </div>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">تفاصيل الدفع</div>
        <div class="info-row">
          <span class="info-label">المبلغ الإجمالي</span>
          <span class="info-value">${Number(booking.totalPrice).toLocaleString('ar-SA')} ر.س</span>
        </div>
        ${booking.deposit ? `
        <div class="info-row">
          <span class="info-label">التأمين</span>
          <span class="info-value">${Number(booking.deposit).toLocaleString('ar-SA')} ر.س</span>
        </div>
        ` : ''}
        <div class="info-row">
          <span class="info-label">طريقة الدفع</span>
          <span class="info-value">${paymentMethod === "credit_card" ? "بطاقة ائتمان" : paymentMethod === "mada" ? "مدى" : "Apple Pay"}</span>
        </div>
        <div class="info-row">
          <span class="info-label">حالة الدفع</span>
          <span class="info-value" style="color: var(--green-500);">✓ مدفوع</span>
        </div>
      </div>
      
      <div class="section total-section">
        <div class="total-amount">
          <div class="total-label">المبلغ المدفوع</div>
          <div class="total-value">${Number(booking.totalPrice).toLocaleString('ar-SA')} ر.س</div>
        </div>
      </div>
      
      <div class="qr-section">
        <div class="qr-code">
          <img src="${qrCodeUrl}" alt="QR Code">
        </div>
        <p class="qr-text">امسح للتحقق من صحة الفاتورة</p>
      </div>
    </div>
    
    <div class="footer">
      <p>شكراً لاستخدامكم منصة المحفل</p>
      <p class="contact">للاستفسارات: info@almahfal.com | +966 50 123 4567</p>
    </div>
  </div>
</body>
</html>
    `;
  };

  // حساب عدد الأيام
  const days = Math.ceil((booking.endDate - booking.startDate) / (1000 * 60 * 60 * 24)) + 1;

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white print:bg-white">
        {/* Header */}
        <header className="bg-[var(--mahfal-primary)] text-white shadow-lg print:hidden">
          <div className="container py-4">
            <div className="flex items-center justify-between">
              <Link href="/">
                <Button variant="ghost" className="text-white hover:bg-white/10">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة للرئيسية
                </Button>
              </Link>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handlePrintInvoice}
                  className="text-white hover:bg-white/10"
                >
                  <Printer className="w-4 h-4 ml-2" />
                  طباعة
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                  className="text-white hover:bg-white/10"
                >
                  {isGeneratingPDF ? (
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 ml-2" />
                  )}
                  PDF
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleSendWhatsApp}
                  className="text-white hover:bg-white/10 bg-green-600 hover:bg-green-700"
                >
                  <MessageCircle className="w-4 h-4 ml-2" />
                  واتساب
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container py-6 md:py-10 max-w-2xl mx-auto px-4" ref={invoiceRef}>
          {/* رسالة النجاح */}
          <div className="text-center mb-8 print:mb-6">
            <div className="relative inline-block mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-xl print:shadow-none">
                <CheckCircle className="w-14 h-14 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center print:hidden">
                <Sparkles className="w-5 h-5 text-yellow-800" />
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">تم الدفع بنجاح!</h1>
            <p className="text-gray-600">
              تم استلام دفعتك وتأكيد حجزك. ستصلك رسالة تأكيد على بريدك الإلكتروني.
            </p>
            <div className="mt-3 inline-flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-sm">
              <span className="text-gray-500">رقم المعاملة:</span>
              <span className="font-mono font-bold text-[var(--mahfal-primary)]">{transactionId}</span>
            </div>
          </div>

          {/* الفاتورة */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden print:shadow-none print:rounded-none">
            {/* رأس الفاتورة مع الشعار */}
            <div className="bg-gradient-to-l from-[var(--mahfal-primary)] to-[#6d1029] text-white p-6 print:bg-[var(--mahfal-primary)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img 
                    src="/mahfal-logo-white.png" 
                    alt="محفل" 
                    className="h-12 w-auto"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                  <div>
                    <h2 className="text-xl font-bold">فاتورة الحجز</h2>
                    <p className="text-white/80 text-sm">رقم الحجز: #{booking.id}</p>
                  </div>
                </div>
                <div className="text-left">
                  <Receipt className="w-10 h-10 opacity-50" />
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* معلومات العميل */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <User className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  معلومات العميل
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">الاسم:</span>
                    <span className="font-medium">{user.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500">البريد:</span>
                    <span className="font-medium text-xs md:text-sm">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 md:col-span-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500">التاريخ:</span>
                    <span className="font-medium">{formatHijriDate(new Date())}</span>
                  </div>
                </div>
              </div>

              {/* تفاصيل الخدمة */}
              {service && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    تفاصيل الخدمة
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500 shrink-0">الخدمة:</span>
                      <span className="font-bold text-[var(--mahfal-primary)]">{service.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">المورّد:</span>
                      <span className="font-medium">{service.supplierName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500">الموقع:</span>
                      <span className="font-medium">{service.city}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* تفاصيل الحجز */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  تفاصيل الحجز
                </h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">من</p>
                    <p className="font-bold text-[var(--mahfal-primary)] text-sm">
                      {formatHijriDate(booking.startDate)}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">إلى</p>
                    <p className="font-bold text-[var(--mahfal-primary)] text-sm">
                      {formatHijriDate(booking.endDate)}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">عدد الأيام</p>
                    <p className="font-bold text-[var(--mahfal-primary)]">{days} يوم</p>
                  </div>
                </div>
              </div>

              {/* تفاصيل الدفع */}
              <div className="border-t-2 border-dashed pt-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  تفاصيل الدفع
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">المبلغ الإجمالي</span>
                    <span className="font-medium">{toArabicNumber(Number(booking.totalPrice))} ر.س</span>
                  </div>
                  {booking.deposit && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">التأمين</span>
                      <span className="font-medium">{toArabicNumber(Number(booking.deposit || 0))} ر.س</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">طريقة الدفع</span>
                    <span className="font-medium">
                      {paymentMethod === "credit_card" ? "بطاقة ائتمان" : 
                       paymentMethod === "mada" ? "مدى" : "Apple Pay"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">حالة الدفع</span>
                    <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                      <CheckCircle className="w-4 h-4" />
                      مدفوع
                    </span>
                  </div>
                </div>
              </div>

              {/* المبلغ المدفوع */}
              <div className="bg-gradient-to-l from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5 rounded-xl p-5 border-2 border-[var(--mahfal-primary)]">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-gray-900">المبلغ المدفوع</span>
                  <div className="text-left">
                    <span className="text-3xl font-bold text-[var(--mahfal-primary)]">{toArabicNumber(Number(booking.totalPrice))}</span>
                    <span className="text-gray-500 mr-2">ر.س</span>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="bg-gray-50 rounded-xl p-6 text-center">
                <div className="w-32 h-32 mx-auto mb-3 bg-white rounded-lg p-2 shadow-sm">
                  {qrCodeUrl ? (
                    <img src={qrCodeUrl} alt="QR Code" className="w-full h-full" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <QrCode className="w-16 h-16 text-[var(--mahfal-primary)]/30" />
                    </div>
                  )}
                </div>
                <p className="text-gray-500 text-sm">امسح للتحقق من صحة الفاتورة</p>
              </div>

              {/* تذييل الفاتورة */}
              <div className="text-center pt-4 border-t">
                <p className="text-gray-600 text-sm mb-1">شكراً لاستخدامكم منصة المحفل</p>
                <p className="text-gray-400 text-xs">
                  للاستفسارات: info@almahfal.com | +966 50 123 4567
                </p>
              </div>
            </div>
          </div>

          {/* أزرار الإجراءات */}
          <div className="mt-6 space-y-3 print:hidden">
            {/* زر واتساب كبير */}
            <Button 
              onClick={handleSendWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
            >
              <MessageCircle className="w-6 h-6 ml-2" />
              إرسال الفاتورة عبر واتساب
            </Button>
            
            <div className="grid grid-cols-2 gap-3">
              <Link href="/mahfal/bookings" className="block">
                <Button variant="outline" className="w-full">
                  حجوزاتي
                </Button>
              </Link>
              <Link href="/" className="block">
                <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[#6d1029]">
                  الرئيسية
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <Link href={`/booking/${booking.serviceId}`}>
            <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </Link>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">إتمام الدفع</h1>
          <p className="text-muted-foreground mb-8">اختر طريقة الدفع المناسبة لإتمام حجزك</p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Payment Methods */}
            <Card>
              <CardHeader>
                <CardTitle>طريقة الدفع</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                  <div className={`flex items-center space-x-4 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'credit_card' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <RadioGroupItem value="credit_card" id="credit_card" />
                    <Label htmlFor="credit_card" className="flex items-center gap-3 cursor-pointer flex-1">
                      <CreditCard className="w-6 h-6 text-primary" />
                      <div>
                        <p className="font-medium">بطاقة ائتمان</p>
                        <p className="text-sm text-muted-foreground">Visa, Mastercard</p>
                      </div>
                    </Label>
                  </div>
                  
                  <div className={`flex items-center space-x-4 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'mada' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <RadioGroupItem value="mada" id="mada" />
                    <Label htmlFor="mada" className="flex items-center gap-3 cursor-pointer flex-1">
                      <CreditCard className="w-6 h-6 text-green-600" />
                      <div>
                        <p className="font-medium">مدى</p>
                        <p className="text-sm text-muted-foreground">البطاقات المصرفية السعودية</p>
                      </div>
                    </Label>
                  </div>

                  <div className={`flex items-center space-x-4 space-x-reverse p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'apple_pay' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                    <RadioGroupItem value="apple_pay" id="apple_pay" />
                    <Label htmlFor="apple_pay" className="flex items-center gap-3 cursor-pointer flex-1">
                      <Smartphone className="w-6 h-6" />
                      <div>
                        <p className="font-medium">Apple Pay</p>
                        <p className="text-sm text-muted-foreground">الدفع السريع</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>ملخص الطلب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الخدمة</span>
                  <span className="font-medium">{service?.title || "خدمة"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المدة</span>
                  <span className="font-medium">{days} يوم</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المجموع الفرعي</span>
                  <span>{booking.totalPrice} ر.س</span>
                </div>
                {booking.deposit && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">التأمين (مسترد)</span>
                    <span>{booking.deposit} ر.س</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>الإجمالي</span>
                  <span className="text-primary">{booking.totalPrice} ر.س</span>
                </div>

                <Button 
                  className="w-full mt-4" 
                  size="lg"
                  onClick={handlePayment}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full ml-2" />
                      جاري المعالجة...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 ml-2" />
                      ادفع الآن
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  بالضغط على "ادفع الآن" فإنك توافق على الشروط والأحكام
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
