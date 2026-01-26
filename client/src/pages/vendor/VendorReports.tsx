import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, BarChart3, TrendingUp, TrendingDown,
  DollarSign, ShoppingCart, Star, Download
} from "lucide-react";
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
  color,
  prefix = '',
  suffix = ''
}: { 
  title: string; 
  value: number; 
  change: number; 
  icon: any; 
  color: string;
  prefix?: string;
  suffix?: string;
}) {
  const isPositive = change >= 0;
  
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className={`flex items-center gap-1 text-xs ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{toArabicNumber(Math.abs(change))}٪</span>
        </div>
      </div>
      <div className="text-2xl font-bold text-[#1A1A1A]">
        {prefix}{toArabicNumber(value)}{suffix}
      </div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون الرسم البياني البسيط
function SimpleChart({ data, label }: { data: number[]; label: string }) {
  const max = Math.max(...data);
  
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">{label}</h3>
      <div className="flex items-end justify-between h-40 gap-2">
        {data.map((value, i) => {
          const height = (value / max) * 100;
          const days = ['س', 'أ', 'ث', 'أ', 'خ', 'ج', 'س'];
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-xs text-gray-500">{toArabicNumber(value)}</span>
              <div 
                className="w-full bg-gradient-to-t from-[#8B1538] to-[#D4A574] rounded-t-lg transition-all hover:opacity-80"
                style={{ height: `${height}%` }}
              />
              <span className="text-xs text-gray-500">{days[i]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// مكون أفضل الخدمات
function TopServices({ services }: { services: any[] }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">أفضل الخدمات</h3>
      <div className="space-y-3">
        {services.map((service, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm
              ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-300'}`}>
              {toArabicNumber(i + 1)}
            </div>
            <div className="flex-1">
              <p className="font-medium text-[#1A1A1A]">{service.name}</p>
              <p className="text-sm text-gray-500">{toArabicNumber(service.bookings)} حجز</p>
            </div>
            <div className="text-left">
              <p className="font-bold text-[#8B1538]">{toArabicNumber(service.revenue)} ر.س</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function VendorReports() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  
  // بيانات تجريبية
  const stats = {
    revenue: 45600,
    revenueChange: 12,
    bookings: 156,
    bookingsChange: 8,
    avgRating: 4.8,
    ratingChange: 2,
    customers: 89,
    customersChange: 15,
  };

  const weeklyData = [12000, 8500, 15000, 9200, 18000, 22000, 14500];
  
  const topServices = [
    { name: 'تصوير حفل زفاف', bookings: 45, revenue: 157500 },
    { name: 'قاعة احتفالات VIP', bookings: 32, revenue: 160000 },
    { name: 'استقبال مواليد', bookings: 28, revenue: 22400 },
    { name: 'تنسيق زهور', bookings: 24, revenue: 28800 },
    { name: 'حفل تخرج', bookings: 18, revenue: 45000 },
  ];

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
              <h1 className="text-xl font-bold text-[#1A1A1A]">التقارير</h1>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl">
              <Download className="w-4 h-4 ml-1" />
              تصدير
            </Button>
          </div>
          
          {/* فلتر الفترة */}
          <div className="flex gap-2">
            {[
              { id: 'week', label: 'أسبوع' },
              { id: 'month', label: 'شهر' },
              { id: 'year', label: 'سنة' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id as any)}
                className={`flex-1 py-2 rounded-xl font-medium transition-all ${
                  period === p.id 
                    ? 'bg-[#8B1538] text-white' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* الإحصائيات الرئيسية */}
        <div className="grid grid-cols-2 gap-4">
          <StatCard 
            title="الإيرادات" 
            value={stats.revenue} 
            change={stats.revenueChange}
            icon={DollarSign} 
            color="bg-green-500"
            suffix=" ر.س"
          />
          <StatCard 
            title="الحجوزات" 
            value={stats.bookings} 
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
            title="العملاء الجدد" 
            value={stats.customers} 
            change={stats.customersChange}
            icon={Users} 
            color="bg-purple-500"
          />
        </div>

        {/* رسم بياني الإيرادات */}
        <SimpleChart data={weeklyData} label="إيرادات الأسبوع" />

        {/* أفضل الخدمات */}
        <TopServices services={topServices} />

        {/* ملخص سريع */}
        <div className="bg-gradient-to-l from-[#8B1538] to-[#6B0F2B] rounded-xl p-5 text-white">
          <h3 className="font-bold text-lg mb-4">ملخص الأداء</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-white/80">معدل إتمام الحجوزات</span>
              <span className="font-bold">{toArabicNumber(94)}٪</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80">معدل الإلغاء</span>
              <span className="font-bold">{toArabicNumber(6)}٪</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80">متوسط قيمة الحجز</span>
              <span className="font-bold">{toArabicNumber(1850)} ر.س</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/80">العملاء المتكررين</span>
              <span className="font-bold">{toArabicNumber(42)}٪</span>
            </div>
          </div>
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
