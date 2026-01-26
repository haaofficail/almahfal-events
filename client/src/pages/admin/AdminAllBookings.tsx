import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, CheckCircle2, XCircle,
  Clock, AlertCircle, Download
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
  { path: "/admin/subscriptions", icon: Building2, label: "الاشتراكات" },
  { path: "/admin/reports-dashboard", icon: BarChart3, label: "التقارير" },
  { path: "/admin/settings", icon: Settings, label: "الإعدادات" },
];

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}
      
      <aside className={`fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#8B1538] flex items-center justify-center">
                <span className="text-white font-bold">م</span>
              </div>
              <div>
                <h1 className="text-white font-bold">محفل</h1>
                <p className="text-white/50 text-xs">لوحة الإدارة</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden text-white/50"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive ? 'bg-[#8B1538] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center">
              <span className="text-white font-bold">{user?.name?.charAt(0) || 'أ'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'المدير'}</p>
              <p className="text-white/50 text-xs">مدير النظام</p>
            </div>
          </div>
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg">
            <LogOut className="w-4 h-4" /><span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// حالات الحجوزات
const bookingStatuses = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'معلق', color: 'bg-amber-100 text-amber-700' },
  { id: 'confirmed', label: 'مؤكد', color: 'bg-blue-100 text-blue-700' },
  { id: 'completed', label: 'مكتمل', color: 'bg-green-100 text-green-700' },
  { id: 'cancelled', label: 'ملغي', color: 'bg-red-100 text-red-700' },
];

export default function AdminAllBookings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  
  const bookings = [
    { id: 10001, customer: 'أحمد محمد', facility: 'قاعة الفرح', service: 'حفل زفاف', date: '٢٨ يناير ٢٠٢٦', time: '٦:٠٠ م', amount: 15000, status: 'pending' },
    { id: 10002, customer: 'سارة علي', facility: 'استوديو النجوم', service: 'تصوير', date: '٣٠ يناير ٢٠٢٦', time: '١٠:٠٠ ص', amount: 3500, status: 'confirmed' },
    { id: 10003, customer: 'خالد عبدالله', facility: 'تنسيقات الورد', service: 'تنسيق زهور', date: '٢٥ يناير ٢٠٢٦', time: '٢:٠٠ م', amount: 1200, status: 'completed' },
    { id: 10004, customer: 'نورة سعد', facility: 'قاعة السعادة', service: 'حفل تخرج', date: '١ فبراير ٢٠٢٦', time: '٤:٠٠ م', amount: 8000, status: 'confirmed' },
    { id: 10005, customer: 'محمد فهد', facility: 'كيك الأحلام', service: 'كيك مناسبات', date: '٢٠ يناير ٢٠٢٦', time: '١٢:٠٠ م', amount: 500, status: 'cancelled' },
    { id: 10006, customer: 'فاطمة أحمد', facility: 'ديكورات الفخامة', service: 'ديكور حفل', date: '٢٦ يناير ٢٠٢٦', time: '٩:٠٠ ص', amount: 4500, status: 'completed' },
  ];

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.customer.includes(searchQuery) || b.facility.includes(searchQuery) || b.id.toString().includes(searchQuery);
    const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    totalAmount: bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + b.amount, 0),
  };

  const getStatusStyle = (status: string) => {
    const s = bookingStatuses.find(bs => bs.id === status);
    return s?.color || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const s = bookingStatuses.find(bs => bs.id === status);
    return s?.label || status;
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:mr-64">
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة الحجوزات</h1>
                  <p className="text-sm text-gray-500">{toArabicNumber(stats.total)} حجز</p>
                </div>
              </div>
              <Button variant="outline" className="rounded-xl">
                <Download className="w-4 h-4 ml-1" />
                تصدير
              </Button>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.total)}</div>
              <div className="text-sm text-gray-500">إجمالي الحجوزات</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-amber-600">{toArabicNumber(stats.pending)}</div>
              <div className="text-sm text-gray-500">معلق</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">{toArabicNumber(stats.confirmed)}</div>
              <div className="text-sm text-gray-500">مؤكد</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.completed)}</div>
              <div className="text-sm text-gray-500">مكتمل</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#8B1538]">{toArabicNumber(stats.totalAmount)}</div>
              <div className="text-sm text-gray-500">إجمالي المبالغ (ر.س)</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث برقم الحجز أو اسم العميل أو المنشأة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {bookingStatuses.map((status) => (
                  <button
                    key={status.id}
                    onClick={() => setSelectedStatus(status.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedStatus === status.id 
                        ? 'bg-[#8B1538] text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول الحجوزات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">رقم الحجز</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">العميل</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">المنشأة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الخدمة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">التاريخ</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">المبلغ</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4 font-medium text-[#8B1538]">#{toArabicNumber(booking.id)}</td>
                      <td className="py-4 px-4 text-[#1A1A1A]">{booking.customer}</td>
                      <td className="py-4 px-4 text-gray-600">{booking.facility}</td>
                      <td className="py-4 px-4 text-gray-600">{booking.service}</td>
                      <td className="py-4 px-4 text-gray-500">
                        <div>{booking.date}</div>
                        <div className="text-xs">{booking.time}</div>
                      </td>
                      <td className="py-4 px-4 font-medium text-[#1A1A1A]">{toArabicNumber(booking.amount)} ر.س</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(booking.status)}`}>
                          {getStatusLabel(booking.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <Button variant="ghost" size="sm" className="rounded-lg">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredBookings.length === 0 && (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا توجد حجوزات مطابقة للبحث</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
