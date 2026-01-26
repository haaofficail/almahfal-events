import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, CheckCircle2, Clock,
  Download, DollarSign, TrendingUp, ArrowUpRight,
  ArrowDownRight, Wallet, Receipt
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

// أنواع المعاملات
const transactionTypes = [
  { id: 'all', label: 'الكل' },
  { id: 'payment', label: 'مدفوعات' },
  { id: 'commission', label: 'عمولات' },
  { id: 'withdrawal', label: 'سحب' },
  { id: 'refund', label: 'استرداد' },
];

export default function AdminPayments() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  
  const transactions = [
    { id: 'TXN001', type: 'payment', from: 'أحمد محمد', to: 'قاعة الفرح', amount: 15000, commission: 750, date: '٢٦ يناير ٢٠٢٦', status: 'completed' },
    { id: 'TXN002', type: 'commission', from: 'استوديو النجوم', to: 'محفل', amount: 175, commission: 0, date: '٢٥ يناير ٢٠٢٦', status: 'completed' },
    { id: 'TXN003', type: 'withdrawal', from: 'تنسيقات الورد', to: 'بنك الراجحي', amount: 5000, commission: 0, date: '٢٤ يناير ٢٠٢٦', status: 'pending' },
    { id: 'TXN004', type: 'payment', from: 'سارة علي', to: 'استوديو النجوم', amount: 3500, commission: 175, date: '٢٣ يناير ٢٠٢٦', status: 'completed' },
    { id: 'TXN005', type: 'refund', from: 'قاعة السعادة', to: 'محمد فهد', amount: 2000, commission: 0, date: '٢٢ يناير ٢٠٢٦', status: 'completed' },
    { id: 'TXN006', type: 'withdrawal', from: 'قاعة الفرح', to: 'بنك الأهلي', amount: 12000, commission: 0, date: '٢١ يناير ٢٠٢٦', status: 'completed' },
  ];

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.from.includes(searchQuery) || t.to.includes(searchQuery) || t.id.includes(searchQuery);
    const matchesType = selectedType === 'all' || t.type === selectedType;
    return matchesSearch && matchesType;
  });

  const stats = {
    totalRevenue: 1250000,
    totalCommissions: 62500,
    pendingWithdrawals: 25000,
    monthlyGrowth: 15,
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'payment': return <ArrowDownRight className="w-4 h-4 text-green-600" />;
      case 'commission': return <DollarSign className="w-4 h-4 text-[#8B1538]" />;
      case 'withdrawal': return <ArrowUpRight className="w-4 h-4 text-blue-600" />;
      case 'refund': return <ArrowUpRight className="w-4 h-4 text-red-600" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'payment': return 'دفع';
      case 'commission': return 'عمولة';
      case 'withdrawal': return 'سحب';
      case 'refund': return 'استرداد';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'payment': return 'bg-green-100 text-green-700';
      case 'commission': return 'bg-[#8B1538]/10 text-[#8B1538]';
      case 'withdrawal': return 'bg-blue-100 text-blue-700';
      case 'refund': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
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
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة المدفوعات</h1>
                  <p className="text-sm text-gray-500">تتبع جميع المعاملات المالية</p>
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
          {/* إحصائيات مالية */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-xl p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-green-100">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm">+{toArabicNumber(stats.monthlyGrowth)}٪</span>
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{toArabicNumber(stats.totalRevenue)}</div>
              <div className="text-green-100">إجمالي الإيرادات (ر.س)</div>
            </div>

            <div className="bg-gradient-to-l from-[#8B1538] to-[#6B0F2B] rounded-xl p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <Receipt className="w-6 h-6" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{toArabicNumber(stats.totalCommissions)}</div>
              <div className="text-white/80">إجمالي العمولات (ر.س)</div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-[#1A1A1A] mb-1">{toArabicNumber(stats.pendingWithdrawals)}</div>
              <div className="text-gray-500">طلبات سحب معلقة (ر.س)</div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-[#1A1A1A] mb-1">{toArabicNumber(5)}٪</div>
              <div className="text-gray-500">نسبة العمولة</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث برقم المعاملة أو الاسم..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {transactionTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedType === type.id 
                        ? 'bg-[#8B1538] text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول المعاملات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">رقم المعاملة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">النوع</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">من</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">إلى</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">المبلغ</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">العمولة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">التاريخ</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((txn) => (
                    <tr key={txn.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4 font-mono text-sm text-[#8B1538]">{txn.id}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`p-1.5 rounded-lg ${getTypeColor(txn.type)}`}>
                            {getTypeIcon(txn.type)}
                          </span>
                          <span className="text-[#1A1A1A]">{getTypeLabel(txn.type)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{txn.from}</td>
                      <td className="py-4 px-4 text-gray-600">{txn.to}</td>
                      <td className="py-4 px-4 font-medium text-[#1A1A1A]">{toArabicNumber(txn.amount)} ر.س</td>
                      <td className="py-4 px-4 text-[#8B1538]">
                        {txn.commission > 0 ? `${toArabicNumber(txn.commission)} ر.س` : '-'}
                      </td>
                      <td className="py-4 px-4 text-gray-500">{txn.date}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          txn.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {txn.status === 'completed' ? 'مكتمل' : 'معلق'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredTransactions.length === 0 && (
              <div className="text-center py-12">
                <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا توجد معاملات مطابقة للبحث</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
