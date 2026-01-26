import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Bell, User, TrendingUp, DollarSign, Star,
  ArrowUp, ArrowDown, Clock, CheckCircle2,
  Package, ChevronLeft
} from "lucide-react";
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
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#8B1538] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#8B1538]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#8B1538] font-medium' : 'text-gray-400'}`}>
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

// مكون بطاقة الإحصائية
function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  color 
}: { 
  title: string; 
  value: string | number; 
  change?: number; 
  icon: any; 
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            <span>{toArabicNumber(Math.abs(change))}٪</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-[#1A1A1A] mb-1">
        {typeof value === 'number' ? toArabicNumber(value) : value}
      </div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون بطاقة الحجز
function BookingCard({ booking }: { booking: any }) {
  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  
  const statusLabels: Record<string, string> = {
    pending: 'جديد',
    confirmed: 'مؤكد',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتمل',
    cancelled: 'ملغي',
  };
  
  return (
    <Link href={`/vendor/bookings/${booking.id}`}>
      <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-[#1A1A1A]">{booking.serviceName}</h4>
            <p className="text-sm text-gray-500">{booking.customerName}</p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] || 'bg-gray-100 text-gray-700'}`}>
            {statusLabels[booking.status] || booking.status}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{booking.date}</span>
          </div>
          <div className="font-bold text-[#8B1538]">
            {toArabicNumber(booking.amount)} ر.س
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function VendorDashboard() {
  const { user } = useAuth();
  const { data: myFacilities } = trpc.facilities.getMyFacilities.useQuery();
  
  // بيانات تجريبية للإحصائيات
  const stats = {
    totalBookings: 156,
    monthlyRevenue: 45600,
    averageRating: 4.8,
    pendingBookings: 12,
  };
  
  // بيانات تجريبية للحجوزات الأخيرة
  const recentBookings = [
    { id: 1, serviceName: 'استقبال مواليد', customerName: 'أحمد محمد', status: 'pending', date: '٢٦ يناير', amount: 800 },
    { id: 2, serviceName: 'تصوير حفل زفاف', customerName: 'سارة علي', status: 'confirmed', date: '٢٨ يناير', amount: 3500 },
    { id: 3, serviceName: 'قاعة احتفالات', customerName: 'خالد العمري', status: 'in_progress', date: '٢٥ يناير', amount: 5000 },
    { id: 4, serviceName: 'تنسيق زهور', customerName: 'نورة السعيد', status: 'completed', date: '٢٠ يناير', amount: 1200 },
  ];

  const facilities = myFacilities ? [...(myFacilities.owned || []), ...(myFacilities.employed || [])] : [];
  const currentFacility = facilities[0];

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center">
                <span className="text-white font-bold">
                  {currentFacility?.name?.charAt(0) || user?.name?.charAt(0) || 'م'}
                </span>
              </div>
              <div>
                <h1 className="font-bold text-[#1A1A1A]">
                  {currentFacility?.name || 'منشأتي'}
                </h1>
                <p className="text-xs text-gray-500">مرحباً، {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/vendor/notifications">
                <div className="relative w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-gray-600" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B1538] rounded-full text-white text-xs flex items-center justify-center">
                    {toArabicNumber(3)}
                  </span>
                </div>
              </Link>
              <Link href="/vendor/profile">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* الإحصائيات */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-4">نظرة عامة</h2>
          <div className="grid grid-cols-2 gap-4">
            <StatCard 
              title="إجمالي الحجوزات" 
              value={stats.totalBookings} 
              change={12}
              icon={Calendar} 
              color="bg-blue-500" 
            />
            <StatCard 
              title="الإيرادات الشهرية" 
              value={`${toArabicNumber(stats.monthlyRevenue)} ر.س`} 
              change={8}
              icon={DollarSign} 
              color="bg-green-500" 
            />
            <StatCard 
              title="متوسط التقييم" 
              value={toArabicNumber(stats.averageRating)} 
              icon={Star} 
              color="bg-amber-500" 
            />
            <StatCard 
              title="حجوزات معلقة" 
              value={stats.pendingBookings} 
              icon={Clock} 
              color="bg-purple-500" 
            />
          </div>
        </section>

        {/* رسم بياني بسيط */}
        <section className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#1A1A1A]">أداء الأسبوع</h3>
            <span className="text-sm text-[#8B1538]">عرض التفاصيل</span>
          </div>
          <div className="flex items-end justify-between h-32 gap-2">
            {['س', 'أ', 'ث', 'أ', 'خ', 'ج', 'س'].map((day, i) => {
              const heights = [40, 65, 55, 80, 70, 90, 60];
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-[#8B1538]/20 rounded-t-lg transition-all hover:bg-[#8B1538]/40"
                    style={{ height: `${heights[i]}%` }}
                  />
                  <span className="text-xs text-gray-500">{day}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* آخر الحجوزات */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1A1A1A]">آخر الحجوزات</h2>
            <Link href="/vendor/bookings">
              <span className="text-sm text-[#8B1538] flex items-center gap-1">
                عرض الكل
                <ChevronLeft className="w-4 h-4" />
              </span>
            </Link>
          </div>
          <div className="space-y-3">
            {recentBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        </section>

        {/* إجراءات سريعة */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-4">إجراءات سريعة</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/vendor/add">
              <div className="bg-[#8B1538] rounded-xl p-4 text-white">
                <Plus className="w-6 h-6 mb-2" />
                <span className="font-medium">إضافة خدمة</span>
              </div>
            </Link>
            <Link href="/vendor/offers">
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <Package className="w-6 h-6 mb-2 text-[#8B1538]" />
                <span className="font-medium text-[#1A1A1A]">إنشاء عرض</span>
              </div>
            </Link>
          </div>
        </section>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
