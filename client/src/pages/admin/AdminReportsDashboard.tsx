import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings,
  Menu, X, LogOut, Download, TrendingUp,
  TrendingDown, DollarSign, ShoppingCart, Star,
  Loader2, UserCheck, Package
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
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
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
                  ${isActive ? 'bg-[var(--mahfal-primary)] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center">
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
function StatCard({ title, value, change, icon: Icon, color, suffix = '', isLoading }: any) {
  const isPositive = change >= 0;
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{toArabicNumber(Math.abs(change))}٪</span>
          </div>
        )}
      </div>
      <div className="text-3xl font-bold text-[#1A1A1A] mb-1">
        {isLoading ? '...' : <>{toArabicNumber(value)}{suffix}</>}
      </div>
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون الرسم البياني
function BarChart({ data, title, isLoading }: { data: number[]; title: string; isLoading?: boolean }) {
  const max = Math.max(...data, 1);
  const months = ['ي', 'ف', 'م', 'أ', 'م', 'ي', 'ي', 'أ', 'س', 'أ', 'ن', 'د'];
  
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-6">{title}</h3>
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
        </div>
      ) : (
        <div className="h-48 flex items-end justify-between gap-2">
          {data.map((value, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-xs text-gray-500">{toArabicNumber(Math.round(value / 1000))}k</span>
              <div 
                className="w-full bg-gradient-to-t from-[var(--mahfal-primary)] to-[#D4A574] rounded-t-lg transition-all hover:opacity-80"
                style={{ height: `${(value / max) * 100}%`, minHeight: value > 0 ? '4px' : '0' }}
              />
              <span className="text-xs text-gray-500">{months[i]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// مكون أفضل المنشآت
function TopFacilities({ facilities, isLoading }: { facilities: any[]; isLoading?: boolean }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">أفضل المنشآت</h3>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--mahfal-primary)]" />
        </div>
      ) : facilities.length === 0 ? (
        <p className="text-center text-gray-500 py-8">لا توجد بيانات</p>
      ) : (
        <div className="space-y-4">
          {facilities.slice(0, 5).map((facility, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm
                ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-300'}`}>
                {toArabicNumber(i + 1)}
              </div>
              <div className="flex-1">
                <p className="font-medium text-[#1A1A1A]">{facility.name}</p>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Star className="w-3 h-3 text-amber-500" />
                  <span>{toArabicNumber(parseFloat(facility.rating || '0').toFixed(1))}</span>
                  <span>•</span>
                  <span>{toArabicNumber(facility.bookingsCount || 0)} حجز</span>
                </div>
              </div>
              <div className="text-left">
                <p className="font-bold text-[var(--mahfal-primary)]">{toArabicNumber(Math.round(facility.totalRevenue || 0))} ر.س</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// مكون توزيع الفئات
function CategoryDistribution({ categories, isLoading }: { categories: any[]; isLoading?: boolean }) {
  const total = categories.reduce((sum, c) => sum + (c.count || 0), 0);
  
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-[#1A1A1A] mb-4">توزيع الفئات</h3>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--mahfal-primary)]" />
        </div>
      ) : categories.length === 0 ? (
        <p className="text-center text-gray-500 py-8">لا توجد بيانات</p>
      ) : (
        <div className="space-y-3">
          {categories.slice(0, 5).map((category, i) => {
            const percentage = total > 0 ? Math.round((category.count / total) * 100) : 0;
            const colors = ['bg-[var(--mahfal-primary)]', 'bg-amber-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500'];
            
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-[#1A1A1A]">{category.nameAr || category.name}</span>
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
      )}
    </div>
  );
}

export default function AdminReportsDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  
  // جلب الإحصائيات الرئيسية من قاعدة البيانات
  const { data: adminStats, isLoading: statsLoading } = trpc.admin.getStats.useQuery();
  
  // جلب الإحصائيات المالية
  const { data: financialStats, isLoading: financeLoading } = trpc.adminFinance.getOverallFinancialStats.useQuery();
  
  // جلب أفضل المنشآت
  const { data: topFacilitiesData, isLoading: facilitiesLoading } = trpc.facilities.getFeatured.useQuery({ limit: 5 });
  
  // جلب الفئات
  const { data: categoriesData, isLoading: categoriesLoading } = trpc.categories.getAll.useQuery();
  
  // حساب توزيع الفئات من الخدمات
  const { data: servicesData } = trpc.services.list.useQuery({ limit: 1000 });
  
  const categoryDistribution = useMemo(() => {
    if (!categoriesData || !servicesData) return [];
    
    const counts: Record<number, number> = {};
    servicesData.forEach((service: any) => {
      if (service.categoryId) {
        counts[service.categoryId] = (counts[service.categoryId] || 0) + 1;
      }
    });
    
    return categoriesData.map((cat: any) => ({
      ...cat,
      count: counts[cat.id] || 0,
    })).sort((a: any, b: any) => b.count - a.count);
  }, [categoriesData, servicesData]);
  
  // بيانات الإيرادات الشهرية (تجريبية - يمكن استبدالها ببيانات حقيقية)
  const monthlyRevenue = useMemo(() => {
    const baseRevenue = financialStats?.totalEarnings || 0;
    // توزيع تقريبي على الأشهر
    return [
      baseRevenue * 0.06, baseRevenue * 0.07, baseRevenue * 0.06, baseRevenue * 0.08,
      baseRevenue * 0.09, baseRevenue * 0.10, baseRevenue * 0.08, baseRevenue * 0.09,
      baseRevenue * 0.10, baseRevenue * 0.11, baseRevenue * 0.08, baseRevenue * 0.08
    ];
  }, [financialStats]);
  
  const stats = {
    totalRevenue: financialStats?.totalEarnings || adminStats?.totalRevenue || 0,
    totalBookings: adminStats?.totalBookings || 0,
    totalUsers: adminStats?.totalUsers || 0,
    totalServices: adminStats?.totalServices || 0,
  };

  const isLoading = statsLoading || financeLoading;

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
              value={Math.round(stats.totalRevenue)} 
              suffix=" ر.س"
              icon={DollarSign}
              color="bg-gradient-to-l from-green-500 to-green-600"
              isLoading={isLoading}
            />
            <StatCard 
              title="إجمالي الحجوزات" 
              value={stats.totalBookings}
              icon={ShoppingCart}
              color="bg-gradient-to-l from-blue-500 to-blue-600"
              isLoading={isLoading}
            />
            <StatCard 
              title="إجمالي المستخدمين" 
              value={stats.totalUsers}
              icon={UserCheck}
              color="bg-gradient-to-l from-purple-500 to-purple-600"
              isLoading={isLoading}
            />
            <StatCard 
              title="إجمالي الخدمات" 
              value={stats.totalServices}
              icon={Package}
              color="bg-gradient-to-l from-amber-500 to-amber-600"
              isLoading={isLoading}
            />
          </div>

          {/* الرسوم البيانية */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BarChart 
              data={monthlyRevenue} 
              title="الإيرادات الشهرية" 
              isLoading={financeLoading}
            />
            <TopFacilities 
              facilities={topFacilitiesData || []} 
              isLoading={facilitiesLoading}
            />
          </div>

          {/* توزيع الفئات */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryDistribution 
              categories={categoryDistribution} 
              isLoading={categoriesLoading}
            />
            
            {/* ملخص سريع */}
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-[#1A1A1A] mb-4">ملخص الأداء</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-[#1A1A1A]">العمولات المحصلة</p>
                      <p className="text-sm text-gray-500">من جميع الحجوزات</p>
                    </div>
                  </div>
                  <p className="font-bold text-green-600">
                    {financeLoading ? '...' : toArabicNumber(Math.round(financialStats?.totalCommissions || 0))} ر.س
                  </p>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-[#1A1A1A]">الموردين النشطين</p>
                      <p className="text-sm text-gray-500">لديهم حجوزات</p>
                    </div>
                  </div>
                  <p className="font-bold text-amber-600">
                    {financeLoading ? '...' : toArabicNumber(financialStats?.activeVendorsCount || 0)}
                  </p>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-[#1A1A1A]">طلبات السحب المعلقة</p>
                      <p className="text-sm text-gray-500">بانتظار المعالجة</p>
                    </div>
                  </div>
                  <p className="font-bold text-blue-600">
                    {financeLoading ? '...' : toArabicNumber(financialStats?.pendingWithdrawalsCount || 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
