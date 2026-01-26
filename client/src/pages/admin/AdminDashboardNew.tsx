import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Bell, Search,
  TrendingUp, TrendingDown, DollarSign, ShoppingCart,
  UserPlus, Store, AlertCircle, CheckCircle2,
  ChevronLeft, LogOut, Menu, X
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
  { path: "/admin/subscriptions", icon: Store, label: "الاشتراكات" },
  { path: "/admin/reports-dashboard", icon: BarChart3, label: "التقارير" },
  { path: "/admin/settings", icon: Settings, label: "الإعدادات" },
];

// مكون القائمة الجانبية
function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Overlay للموبايل */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* القائمة الجانبية */}
      <aside className={`
        fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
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
            <button onClick={onClose} className="lg:hidden text-white/50">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            
            return (
              <Link key={item.path} href={item.path}>
                <div className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive 
                    ? 'bg-[#8B1538] text-white' 
                    : 'text-white/60 hover:bg-white/5 hover:text-white'}
                `}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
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
          <button 
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// مكون بطاقة الإحصائية
function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  color,
  suffix = ''
}: { 
  title: string; 
  value: number; 
  change: number; 
  icon: any; 
  color: string;
  suffix?: string;
}) {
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
      <div className="text-3xl font-bold text-[#1A1A1A] mb-1">
        {toArabicNumber(value)}{suffix}
      </div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون النشاط الأخير
function RecentActivity({ activities }: { activities: any[] }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">النشاط الأخير</h3>
      <div className="space-y-4">
        {activities.map((activity, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              activity.type === 'booking' ? 'bg-blue-100 text-blue-600' :
              activity.type === 'user' ? 'bg-green-100 text-green-600' :
              activity.type === 'facility' ? 'bg-purple-100 text-purple-600' :
              'bg-amber-100 text-amber-600'
            }`}>
              {activity.type === 'booking' ? <Calendar className="w-5 h-5" /> :
               activity.type === 'user' ? <UserPlus className="w-5 h-5" /> :
               activity.type === 'facility' ? <Building2 className="w-5 h-5" /> :
               <DollarSign className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#1A1A1A] font-medium">{activity.title}</p>
              <p className="text-sm text-gray-500">{activity.description}</p>
            </div>
            <span className="text-xs text-gray-400 whitespace-nowrap">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// مكون المنشآت المعلقة
function PendingFacilities({ facilities }: { facilities: any[] }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-[#1A1A1A]">منشآت بانتظار الموافقة</h3>
        <Link href="/admin/facilities?status=pending">
          <span className="text-sm text-[#8B1538]">عرض الكل</span>
        </Link>
      </div>
      <div className="space-y-3">
        {facilities.map((facility, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <div className="w-12 h-12 rounded-xl bg-[#8B1538]/10 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-[#8B1538]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-[#1A1A1A] truncate">{facility.name}</p>
              <p className="text-sm text-gray-500">{facility.category}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="bg-green-600 hover:bg-green-700 rounded-lg">
                <CheckCircle2 className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" className="text-red-600 border-red-200 rounded-lg">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardNew() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // بيانات تجريبية
  const stats = {
    totalRevenue: 1250000,
    revenueChange: 15,
    totalBookings: 3456,
    bookingsChange: 8,
    totalUsers: 12500,
    usersChange: 22,
    totalFacilities: 450,
    facilitiesChange: 12,
  };

  const recentActivities = [
    { type: 'booking', title: 'حجز جديد', description: 'أحمد محمد حجز قاعة VIP', time: 'منذ ٥ دقائق' },
    { type: 'user', title: 'مستخدم جديد', description: 'سارة علي انضمت للمنصة', time: 'منذ ١٥ دقيقة' },
    { type: 'facility', title: 'منشأة جديدة', description: 'قاعة الفرح طلبت التسجيل', time: 'منذ ساعة' },
    { type: 'payment', title: 'دفعة جديدة', description: 'تم استلام ٥,٠٠٠ ر.س', time: 'منذ ساعتين' },
    { type: 'booking', title: 'حجز مكتمل', description: 'تم إتمام حجز #١٢٣٤', time: 'منذ ٣ ساعات' },
  ];

  const pendingFacilities = [
    { name: 'قاعة الفرح للاحتفالات', category: 'قاعات أفراح' },
    { name: 'استوديو النجوم للتصوير', category: 'تصوير' },
    { name: 'تنسيقات الورد', category: 'تنسيق زهور' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      {/* القائمة الجانبية */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* المحتوى الرئيسي */}
      <div className="lg:mr-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center"
                >
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">لوحة التحكم</h1>
                  <p className="text-sm text-gray-500">مرحباً بك في لوحة إدارة محفل</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative hidden md:block">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="بحث..."
                    className="pr-10 w-64 bg-gray-50 border-0 rounded-xl"
                  />
                </div>
                <button className="relative w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-gray-600" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B1538] rounded-full text-white text-xs flex items-center justify-center">
                    {toArabicNumber(5)}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-5 space-y-6">
          {/* الإحصائيات */}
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
              title="المستخدمين" 
              value={stats.totalUsers} 
              change={stats.usersChange}
              icon={Users} 
              color="bg-purple-500"
            />
            <StatCard 
              title="المنشآت" 
              value={stats.totalFacilities} 
              change={stats.facilitiesChange}
              icon={Building2} 
              color="bg-amber-500"
            />
          </div>

          {/* رسم بياني */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-[#1A1A1A]">إحصائيات الإيرادات</h3>
              <div className="flex gap-2">
                {['أسبوع', 'شهر', 'سنة'].map((period) => (
                  <button 
                    key={period}
                    className="px-3 py-1 text-sm rounded-lg bg-gray-100 text-gray-600 hover:bg-[#8B1538] hover:text-white transition-colors"
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-64 flex items-end justify-between gap-2">
              {[65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88, 72].map((value, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-gradient-to-t from-[#8B1538] to-[#D4A574] rounded-t-lg transition-all hover:opacity-80"
                    style={{ height: `${value}%` }}
                  />
                  <span className="text-xs text-gray-500">
                    {['ي', 'ف', 'م', 'أ', 'م', 'ي', 'ي', 'أ', 'س', 'أ', 'ن', 'د'][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* صفين */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* النشاط الأخير */}
            <RecentActivity activities={recentActivities} />
            
            {/* المنشآت المعلقة */}
            <PendingFacilities facilities={pendingFacilities} />
          </div>

          {/* تنبيهات */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-amber-800">تنبيهات تحتاج انتباهك</h4>
                <ul className="mt-2 space-y-1 text-sm text-amber-700">
                  <li>• {toArabicNumber(3)} منشآت بانتظار الموافقة</li>
                  <li>• {toArabicNumber(5)} شكاوى جديدة من العملاء</li>
                  <li>• {toArabicNumber(2)} طلبات سحب معلقة</li>
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
