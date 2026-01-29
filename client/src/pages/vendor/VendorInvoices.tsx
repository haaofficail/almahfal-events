import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Receipt, Download, Eye, Search,
  Filter, CheckCircle2, Clock, XCircle, FileText
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-[#7B61FF] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#7B61FF] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#7B61FF]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#7B61FF] font-medium' : 'text-gray-400'}`}>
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

// حالات الفاتورة
const invoiceStatuses = [
  { id: 'all', label: 'الكل' },
  { id: 'paid', label: 'مدفوعة', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  { id: 'pending', label: 'معلقة', color: 'bg-amber-100 text-amber-700', icon: Clock },
  { id: 'cancelled', label: 'ملغاة', color: 'bg-red-100 text-red-700', icon: XCircle },
];

// مكون بطاقة الفاتورة
function InvoiceCard({ invoice }: { invoice: any }) {
  const status = invoiceStatuses.find(s => s.id === invoice.status);
  
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Receipt className="w-5 h-5 text-[#7B61FF]" />
              <span className="font-bold text-[#1A1A1A]">فاتورة #{toArabicNumber(invoice.id)}</span>
            </div>
            <p className="text-sm text-gray-500">{invoice.customerName}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${status?.color}`}>
            {status?.label}
          </span>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">الخدمة</span>
            <span className="font-medium text-[#1A1A1A]">{invoice.serviceName}</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">التاريخ</span>
            <span className="font-medium text-[#1A1A1A]">{invoice.date}</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <span className="text-sm text-gray-500">المبلغ الإجمالي</span>
            <span className="font-bold text-lg text-[#7B61FF]">{toArabicNumber(invoice.amount)} ر.س</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="flex-1 rounded-lg">
            <Eye className="w-4 h-4 ml-1" />
            عرض
          </Button>
          <Button variant="outline" size="sm" className="flex-1 rounded-lg">
            <Download className="w-4 h-4 ml-1" />
            تحميل PDF
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function VendorInvoices() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showCreateInvoice, setShowCreateInvoice] = useState(false);
  
  // بيانات تجريبية للفواتير
  const invoices = [
    { id: 10001, customerName: 'أحمد محمد العمري', serviceName: 'استقبال مواليد', date: '٢٦ يناير ٢٠٢٦', amount: 800, status: 'paid' },
    { id: 10002, customerName: 'سارة علي السعيد', serviceName: 'تصوير حفل زفاف', date: '٢٨ يناير ٢٠٢٦', amount: 3500, status: 'pending' },
    { id: 10003, customerName: 'خالد عبدالله الفهد', serviceName: 'قاعة احتفالات VIP', date: '٢٥ يناير ٢٠٢٦', amount: 5000, status: 'paid' },
    { id: 10004, customerName: 'نورة سعد القحطاني', serviceName: 'تنسيق زهور', date: '٢٠ يناير ٢٠٢٦', amount: 1200, status: 'paid' },
    { id: 10005, customerName: 'محمد فهد الدوسري', serviceName: 'حفل تخرج', date: '١٥ يناير ٢٠٢٦', amount: 2500, status: 'cancelled' },
  ];

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.customerName.includes(searchQuery) || 
      inv.id.toString().includes(searchQuery);
    const matchesStatus = selectedStatus === 'all' || inv.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // إحصائيات
  const stats = {
    total: invoices.reduce((sum, inv) => sum + (inv.status === 'paid' ? inv.amount : 0), 0),
    pending: invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0),
    count: invoices.length,
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Link href="/vendor/more">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
                </div>
              </Link>
              <h1 className="text-xl font-bold text-[#1A1A1A]">الفواتير</h1>
            </div>
            <Button 
              onClick={() => setShowCreateInvoice(true)}
              size="sm" 
              className="bg-[#7B61FF] hover:bg-[#5B41DF] rounded-xl"
            >
              <Plus className="w-4 h-4 ml-1" />
              فاتورة جديدة
            </Button>
          </div>
          
          {/* البحث */}
          <div className="relative mb-4">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="بحث برقم الفاتورة أو اسم العميل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-50 border-0 rounded-xl"
            />
          </div>

          {/* فلاتر الحالة */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5">
            {invoiceStatuses.map((status) => (
              <button
                key={status.id}
                onClick={() => setSelectedStatus(status.id)}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all
                  ${selectedStatus === status.id 
                    ? 'bg-[#7B61FF] text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                `}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        {/* إحصائيات */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-xl font-bold text-green-600">{toArabicNumber(stats.total)}</div>
            <div className="text-xs text-gray-500">إجمالي المدفوع</div>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-xl font-bold text-amber-600">{toArabicNumber(stats.pending)}</div>
            <div className="text-xs text-gray-500">معلق</div>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-xl font-bold text-[#7B61FF]">{toArabicNumber(stats.count)}</div>
            <div className="text-xs text-gray-500">عدد الفواتير</div>
          </div>
        </div>

        {/* قائمة الفواتير */}
        <div className="space-y-4">
          {filteredInvoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">لا توجد فواتير</p>
            </div>
          ) : (
            filteredInvoices.map((invoice) => (
              <InvoiceCard key={invoice.id} invoice={invoice} />
            ))
          )}
        </div>
      </main>

      {/* نافذة إنشاء فاتورة */}
      {showCreateInvoice && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-[#1A1A1A]">إنشاء فاتورة جديدة</h3>
              <button onClick={() => setShowCreateInvoice(false)} className="text-gray-500">✕</button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">العميل</label>
                <Input placeholder="اختر العميل أو أدخل اسمه" className="rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الخدمة</label>
                <Input placeholder="اختر الخدمة" className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">المبلغ</label>
                  <Input type="number" placeholder="0.00" className="rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الضريبة ٪</label>
                  <Input type="number" placeholder="15" className="rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات</label>
                <Input placeholder="ملاحظات إضافية (اختياري)" className="rounded-xl" />
              </div>
              
              <Button className="w-full bg-[#7B61FF] hover:bg-[#5B41DF] rounded-xl py-6 mt-4">
                إنشاء الفاتورة
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
