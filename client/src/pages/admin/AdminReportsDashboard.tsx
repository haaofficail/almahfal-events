import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Download, TrendingUp,
  TrendingDown, DollarSign, ShoppingCart, Star,
  PieChart
} from "lucide-react";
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

// مكون بطاقة الإحصائية
function StatCard({ title, value, change, icon: Icon, color, suffix = '' }: any) {
  const isPositive = change >= 0;
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{toArabicNumber(Math.abs(change))}٪</span>
        </div>
      </div>
      <div className="text-3xl font-bold text-[#1A1A1A] mb-1">{toArabicNumber(value)}{suffix}</div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون الرسم البياني
function BarChart({ data, title }: { data: number[]; title: string }) {
  const max = Math.max(...data);
  const months = ['ي', 'ف', 'م', 'أ', 'م', 'ي', 'ي', 'أ', 'س', 'أ', 'ن', 'د'];
  
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-6">{title}</h3>
      <div className="h-48 flex items-end justify-between gap-2">
        {data.map((value, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2">
            <span className="text-xs text-gray-500">{toArabicNumber(Math.round(value / 1000))}k</span>
            <div 
              className="w-full bg-gradient-to-t from-[#8B1538] to-[#D4A574] rounded-t-lg transition-all hover:opacity-80"
              style={{ height: `${(value / max) * 100}%` }}
            />
            <span className="text-xs text-gray-500">{months[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// مكون أفضل المنشآت
function TopFacilities({ facilities }: { facilities: any[] }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">أفضل المنشآت</h3>
      <div className="space-y-4">
        {facilities.map((facility, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm
              ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-300'}`}>
              {toArabicNumber(i + 1)}
            </div>
            <div className="flex-1">
              <p className="font-medium text-[#1A1A1A]">{facility.name}</p>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Star className="w-3 h-3 text-amber-500" />
                <span>{toArabicNumber(facility.rating)}</span>
                <span>•</span>
                <span>{toArabicNumber(facility.bookings)} حجز</span>
              </div>
            </div>
            <div className="text-left">
              <p className="font-bold text-[#8B1538]">{toArabicNumber(facility.revenue)} ر.س</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// مكون توزيع الفئات
function CategoryDistribution({ categories }: { categories: any[] }) {
  const total = categories.reduce((sum, c) => sum + c.count, 0);
  
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">توزيع الفئات</h3>
      <div className="space-y-3">
        {categories.map((category, i) => {
          const percentage = Math.round((category.count / total) * 100);
          const colors = ['bg-[#8B1538]', 'bg-amber-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500'];
          
          return (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-[#1A1A1A]">{category.name}</span>
                <span className="text-sm text-gray-500">{toArabicNumber(percentage)}٪</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${colors[i % colors.length]} rounded-full transition-all`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminReportsDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  
  const stats = {
    totalRevenue: 1250000,
    revenueChange: 15,
    totalBookings: 3456,
    bookingsChange: 8,
    avgRating: 4.7,
    ratingChange: 2,
    newUsers: 1250,
    usersChange: 22,
  };

  const monthlyRevenue = [85000, 92000, 78000, 95000, 110000, 125000, 98000, 115000, 130000, 145000, 138000, 150000];
  
  const topFacilities = [
    { name: 'قاعة الفرح للاحتفالات', rating: 4.9, bookings: 156, revenue: 780000 },
    { name: 'استوديو النجوم للتصوير', rating: 4.8, bookings: 234, revenue: 585000 },
    { name: 'قاعة السعادة', rating: 4.7, bookings: 189, revenue: 472500 },
    { name: 'تنسيقات الورد', rating: 4.6, bookings: 312, revenue: 374400 },
    { name: 'كيك الأحلام', rating: 4.5, bookings: 445, revenue: 222500 },
  ];

  const categories = [
    { name: 'قاعات أفراح', count: 156 },
    { name: 'تصوير', count: 89 },
    { name: 'تنسيق زهور', count: 67 },
    { name: 'حلويات', count: 45 },
    { name: 'ديكور', count: 34 },
  ];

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
                  <h1 className="text-xl font-bold text-[#1A1A1A]">التقارير والإحصائيات</h1>
                  <p className="text-sm text-gray-500">نظرة شاملة على أداء المنصة</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                  {[
                    { id: 'week', label: 'أسبوع' },
                    { id: 'month', label: 'شهر' },
                    { id: 'year', label: 'سنة' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPeriod(p.id as any)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        period === p.id ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <Button variant="outline" className="rounded-xl">
                  <Download className="w-4 h-4 ml-1" />
                  تصدير
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* الإحصائيات الرئيسية */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="إجمالي الإيرادات" 
              value={stats.totalRevenue} 
              change={stats.revenueChange}
              icon={DollarSign} 
              color="bg-green-500"
              suffix=" ر.س"
            />
            <StatCard 
              title="إجمالي الحجوزات" 
              value={stats.totalBookings} 
              change={stats.bookingsChange}
              icon={ShoppingCart} 
              color="bg-blue-500"
            />
            <StatCard 
              title="متوسط التقييم" 
              value={stats.avgRating} 
              change={stats.ratingChange}
              icon={Star} 
              color="bg-amber-500"
            />
            <StatCard 
              title="المستخدمين الجدد" 
              value={stats.newUsers} 
              change={stats.usersChange}
              icon={Users} 
              color="bg-purple-500"
            />
          </div>

          {/* الرسم البياني */}
          <BarChart data={monthlyRevenue} title="إيرادات السنة" />

          {/* صفين */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopFacilities facilities={topFacilities} />
            <CategoryDistribution categories={categories} />
          </div>

          {/* ملخص */}
          <div className="bg-gradient-to-l from-[#8B1538] to-[#6B0F2B] rounded-xl p-6 text-white">
            <h3 className="font-bold text-xl mb-6">ملخص الأداء</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-white/60 text-sm mb-1">معدل إتمام الحجوزات</div>
                <div className="text-3xl font-bold">{toArabicNumber(94)}٪</div>
              </div>
              <div>
                <div className="text-white/60 text-sm mb-1">معدل الإلغاء</div>
                <div className="text-3xl font-bold">{toArabicNumber(6)}٪</div>
              </div>
              <div>
                <div className="text-white/60 text-sm mb-1">متوسط قيمة الحجز</div>
                <div className="text-3xl font-bold">{toArabicNumber(1850)} ر.س</div>
              </div>
              <div>
                <div className="text-white/60 text-sm mb-1">العملاء المتكررين</div>
                <div className="text-3xl font-bold">{toArabicNumber(42)}٪</div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
