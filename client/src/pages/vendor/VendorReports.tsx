import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, BarChart3, TrendingUp, TrendingDown,
  DollarSign, ShoppingCart, Star, Download, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { trpc } from "@/lib/trpc";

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
  suffix = '',
  isLoading = false
}: { 
  title: string; 
  value: number; 
  change: number; 
  icon: any; 
  color: string;
  prefix?: string;
  suffix?: string;
  isLoading?: boolean;
}) {
  const isPositive = change >= 0;
  
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {!isLoading && (
          <div className={`flex items-center gap-1 text-xs ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{toArabicNumber(Math.abs(change).toFixed(1))}٪</span>
          </div>
        )}
      </div>
      {isLoading ? (
        <div className="h-8 bg-gray-100 rounded animate-pulse mb-1" />
      ) : (
        <div className="text-2xl font-bold text-[#1A1A1A]">
          {prefix}{toArabicNumber(typeof value === 'number' ? value.toLocaleString() : value)}{suffix}
        </div>
      )}
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون الرسم البياني البسيط
function SimpleChart({ data, label, isLoading }: { data: { date: string; revenue: number }[]; label: string; isLoading: boolean }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return Array(7).fill(0);
    }
    return data.slice(-7).map(d => d.revenue);
  }, [data]);
  
  const max = Math.max(...chartData, 1);
  const days = ['س', 'أ', 'ث', 'أ', 'خ', 'ج', 'س'];
  
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">{label}</h3>
      {isLoading ? (
        <div className="flex items-end justify-between h-40 gap-2">
          {Array(7).fill(0).map((_, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full h-20 bg-gray-100 rounded-t-lg animate-pulse" />
              <span className="text-xs text-gray-500">{days[i]}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-end justify-between h-40 gap-2">
          {chartData.map((value, i) => {
            const height = max > 0 ? (value / max) * 100 : 0;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-gray-500">{toArabicNumber(Math.round(value / 1000))}k</span>
                <div 
                  className="w-full bg-gradient-to-t from-[#8B1538] to-[#D4A574] rounded-t-lg transition-all hover:opacity-80"
                  style={{ height: `${Math.max(height, 5)}%` }}
                />
                <span className="text-xs text-gray-500">{days[i % 7]}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// مكون أفضل الخدمات
function TopServices({ services, isLoading }: { services: any[]; isLoading: boolean }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">أفضل الخدمات</h3>
      {isLoading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" />
              <div className="flex-1">
                <div className="h-4 bg-gray-100 rounded animate-pulse mb-1 w-3/4" />
                <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <p className="text-gray-500 text-center py-8">لا توجد بيانات متاحة</p>
      ) : (
        <div className="space-y-3">
          {services.map((service, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm
                ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-300'}`}>
                {toArabicNumber(i + 1)}
              </div>
              <div className="flex-1">
                <p className="font-medium text-[#1A1A1A]">{service.name || service.serviceName}</p>
                <p className="text-sm text-gray-500">{toArabicNumber(service.bookings)} حجز</p>
              </div>
              <div className="text-left">
                <p className="font-bold text-[#8B1538]">{toArabicNumber(Math.round(service.revenue).toLocaleString())} ر.س</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function VendorReports() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  
  // جلب الإحصائيات الحقيقية
  const { data: stats, isLoading: statsLoading } = trpc.vendor.getStats.useQuery({
    period: period === 'week' ? 'week' : period === 'month' ? 'month' : 'year',
  });
  
  // جلب بيانات الرسم البياني
  const { data: chartData, isLoading: chartLoading } = trpc.vendor.getRevenueChart.useQuery({
    period,
  });
  
  // جلب أفضل الخدمات من الحجوزات
  const { data: bookingsData, isLoading: bookingsLoading } = trpc.vendor.getBookings.useQuery({
    status: 'all',
    page: 1,
    limit: 100,
  });
  
  // حساب أفضل الخدمات من الحجوزات
  const topServices = useMemo(() => {
    if (!bookingsData?.bookings) return [];
    
    const serviceMap = new Map<string, { name: string; bookings: number; revenue: number }>();
    
    bookingsData.bookings.forEach(booking => {
      const serviceName = booking.serviceName || 'خدمة غير معروفة';
      const existing = serviceMap.get(serviceName);
      
      if (existing) {
        existing.bookings += 1;
        existing.revenue += parseFloat(booking.totalPrice || '0');
      } else {
        serviceMap.set(serviceName, {
          name: serviceName,
          bookings: 1,
          revenue: parseFloat(booking.totalPrice || '0'),
        });
      }
    });
    
    return Array.from(serviceMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [bookingsData]);
  
  // حساب الإحصائيات الإضافية
  const additionalStats = useMemo(() => {
    if (!bookingsData?.bookings) {
      return {
        completionRate: 0,
        cancellationRate: 0,
        avgBookingValue: 0,
        repeatCustomerRate: 0,
      };
    }
    
    const total = bookingsData.bookings.length;
    const completed = bookingsData.bookings.filter(b => b.status === 'completed').length;
    const cancelled = bookingsData.bookings.filter(b => b.status === 'cancelled').length;
    
    const totalRevenue = bookingsData.bookings.reduce((sum, b) => sum + parseFloat(b.totalPrice || '0'), 0);
    const avgValue = total > 0 ? totalRevenue / total : 0;
    
    // حساب العملاء المتكررين
    const customerCounts = new Map<string, number>();
    bookingsData.bookings.forEach(b => {
      const phone = b.customerPhone || '';
      customerCounts.set(phone, (customerCounts.get(phone) || 0) + 1);
    });
    const repeatCustomers = Array.from(customerCounts.values()).filter(c => c > 1).length;
    const totalCustomers = customerCounts.size;
    
    return {
      completionRate: total > 0 ? (completed / total) * 100 : 0,
      cancellationRate: total > 0 ? (cancelled / total) * 100 : 0,
      avgBookingValue: avgValue,
      repeatCustomerRate: totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0,
    };
  }, [bookingsData]);
  
  const isLoading = statsLoading || chartLoading || bookingsLoading;

  // وظيفة تصدير التقرير
  const handleExport = useCallback(() => {
    if (isLoading) {
      toast.error("يرجى الانتظار حتى اكتمال تحميل البيانات");
      return;
    }

    try {
      // إعداد بيانات التقرير
      const periodLabel = period === 'week' ? 'الأسبوع' : period === 'month' ? 'الشهر' : 'السنة';
      const reportDate = new Date().toLocaleDateString('ar-SA');
      
      // إنشاء محتوى CSV
      let csvContent = "\uFEFF"; // BOM for Arabic support
      csvContent += `تقرير أداء ${periodLabel}\n`;
      csvContent += `تاريخ التقرير: ${reportDate}\n\n`;
      
      // الإحصائيات الرئيسية
      csvContent += "الإحصائيات الرئيسية\n";
      csvContent += "البند,القيمة\n";
      csvContent += `الإيرادات,${stats?.totalRevenue || 0} ر.س\n`;
      csvContent += `الحجوزات,${stats?.totalBookings || 0}\n`;
      csvContent += `متوسط التقييم,${stats?.averageRating || 0}\n`;
      csvContent += `العملاء,${stats?.totalCustomers || 0}\n\n`;
      
      // ملخص الأداء
      csvContent += "ملخص الأداء\n";
      csvContent += "البند,النسبة\n";
      csvContent += `معدل إتمام الحجوزات,${additionalStats.completionRate.toFixed(1)}%\n`;
      csvContent += `معدل الإلغاء,${additionalStats.cancellationRate.toFixed(1)}%\n`;
      csvContent += `متوسط قيمة الحجز,${Math.round(additionalStats.avgBookingValue)} ر.س\n`;
      csvContent += `العملاء المتكررين,${additionalStats.repeatCustomerRate.toFixed(1)}%\n\n`;
      
      // أفضل الخدمات
      if (topServices.length > 0) {
        csvContent += "أفضل الخدمات\n";
        csvContent += "الخدمة,عدد الحجوزات,الإيرادات\n";
        topServices.forEach(service => {
          csvContent += `${service.name},${service.bookings},${Math.round(service.revenue)} ر.س\n`;
        });
      }
      
      // إنشاء وتحميل الملف
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `تقرير_الأداء_${periodLabel}_${reportDate.replace(/\//g, '-')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("تم تصدير التقرير بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء تصدير التقرير");
    }
  }, [stats, additionalStats, topServices, period, isLoading]);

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
<Button 
              variant="outline" 
              size="sm" 
              className="rounded-xl"
              onClick={handleExport}
              disabled={isLoading}
            >
              <Download className="w-4 h-4 ml-2" />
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
            value={stats?.totalRevenue || 0} 
            change={stats?.revenueGrowth || 0}
            icon={DollarSign} 
            color="bg-green-500"
            suffix=" ر.س"
            isLoading={statsLoading}
          />
          <StatCard 
            title="الحجوزات" 
            value={stats?.totalBookings || 0} 
            change={stats?.bookingsGrowth || 0}
            icon={ShoppingCart} 
            color="bg-blue-500"
            isLoading={statsLoading}
          />
          <StatCard 
            title="متوسط التقييم" 
            value={stats?.averageRating || 0} 
            change={0}
            icon={Star} 
            color="bg-amber-500"
            isLoading={statsLoading}
          />
          <StatCard 
            title="العملاء" 
            value={stats?.totalCustomers || 0} 
            change={0}
            icon={Users} 
            color="bg-purple-500"
            isLoading={statsLoading}
          />
        </div>

        {/* رسم بياني الإيرادات */}
        <SimpleChart 
          data={chartData || []} 
          label={`إيرادات ${period === 'week' ? 'الأسبوع' : period === 'month' ? 'الشهر' : 'السنة'}`} 
          isLoading={chartLoading}
        />

        {/* أفضل الخدمات */}
        <TopServices services={topServices} isLoading={bookingsLoading} />

        {/* ملخص سريع */}
        <div className="bg-gradient-to-l from-[#8B1538] to-[#6B0F2B] rounded-xl p-5 text-white">
          <h3 className="font-bold text-lg mb-4">ملخص الأداء</h3>
          {isLoading ? (
            <div className="space-y-3">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="h-4 bg-white/20 rounded animate-pulse w-1/3" />
                  <div className="h-4 bg-white/20 rounded animate-pulse w-16" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/80">معدل إتمام الحجوزات</span>
                <span className="font-bold">{toArabicNumber(additionalStats.completionRate.toFixed(0))}٪</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">معدل الإلغاء</span>
                <span className="font-bold">{toArabicNumber(additionalStats.cancellationRate.toFixed(0))}٪</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">متوسط قيمة الحجز</span>
                <span className="font-bold">{toArabicNumber(Math.round(additionalStats.avgBookingValue).toLocaleString())} ر.س</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">العملاء المتكررين</span>
                <span className="font-bold">{toArabicNumber(additionalStats.repeatCustomerRate.toFixed(0))}٪</span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
