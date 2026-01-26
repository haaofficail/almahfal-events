import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, Crown, Shield, Star,
  Zap, Download, TrendingUp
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

// الباقات
const plans = [
  { id: 'free', name: 'مجانية', icon: Star, color: 'from-gray-400 to-gray-500' },
  { id: 'silver', name: 'فضية', icon: Shield, color: 'from-gray-300 to-gray-400' },
  { id: 'gold', name: 'ذهبية', icon: Crown, color: 'from-amber-400 to-amber-600' },
  { id: 'platinum', name: 'بلاتينية', icon: Zap, color: 'from-[#8B1538] to-[#6B0F2B]' },
];

export default function AdminSubscriptions() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("all");
  
  const subscriptions = [
    { id: 1, vendor: 'قاعة الفرح للاحتفالات', plan: 'gold', startDate: '١ يناير ٢٠٢٦', endDate: '١ فبراير ٢٠٢٦', amount: 199, status: 'active' },
    { id: 2, vendor: 'استوديو النجوم للتصوير', plan: 'platinum', startDate: '١٥ يناير ٢٠٢٦', endDate: '١٥ فبراير ٢٠٢٦', amount: 399, status: 'active' },
    { id: 3, vendor: 'تنسيقات الورد', plan: 'silver', startDate: '١٠ يناير ٢٠٢٦', endDate: '١٠ فبراير ٢٠٢٦', amount: 99, status: 'active' },
    { id: 4, vendor: 'قاعة السعادة', plan: 'gold', startDate: '٥ ديسمبر ٢٠٢٥', endDate: '٥ يناير ٢٠٢٦', amount: 199, status: 'expired' },
    { id: 5, vendor: 'كيك الأحلام', plan: 'free', startDate: '١ يناير ٢٠٢٦', endDate: '-', amount: 0, status: 'active' },
    { id: 6, vendor: 'ديكورات الفخامة', plan: 'silver', startDate: '٢٠ ديسمبر ٢٠٢٥', endDate: '٢٠ يناير ٢٠٢٦', amount: 99, status: 'expired' },
  ];

  const filteredSubscriptions = subscriptions.filter(s => {
    const matchesSearch = s.vendor.includes(searchQuery);
    const matchesPlan = selectedPlan === 'all' || s.plan === selectedPlan;
    return matchesSearch && matchesPlan;
  });

  const stats = {
    totalRevenue: 45600,
    activeSubscriptions: subscriptions.filter(s => s.status === 'active').length,
    platinum: subscriptions.filter(s => s.plan === 'platinum' && s.status === 'active').length,
    gold: subscriptions.filter(s => s.plan === 'gold' && s.status === 'active').length,
    silver: subscriptions.filter(s => s.plan === 'silver' && s.status === 'active').length,
    free: subscriptions.filter(s => s.plan === 'free' && s.status === 'active').length,
  };

  const getPlanInfo = (planId: string) => plans.find(p => p.id === planId);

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
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة الاشتراكات</h1>
                  <p className="text-sm text-gray-500">إدارة باقات مقدمي الخدمة</p>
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-xl p-4 text-white col-span-2">
              <div className="flex items-center justify-between mb-2">
                <CreditCard className="w-8 h-8 opacity-80" />
                <div className="flex items-center gap-1 text-green-100">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm">+{toArabicNumber(18)}٪</span>
                </div>
              </div>
              <div className="text-3xl font-bold">{toArabicNumber(stats.totalRevenue)} ر.س</div>
              <div className="text-green-100">إيرادات الاشتراكات</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-l from-[#8B1538] to-[#6B0F2B] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.platinum)}</div>
              <div className="text-sm text-gray-500">بلاتينية</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-l from-amber-400 to-amber-600 flex items-center justify-center">
                  <Crown className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.gold)}</div>
              <div className="text-sm text-gray-500">ذهبية</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-l from-gray-300 to-gray-400 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.silver)}</div>
              <div className="text-sm text-gray-500">فضية</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-l from-gray-400 to-gray-500 flex items-center justify-center">
                  <Star className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.free)}</div>
              <div className="text-sm text-gray-500">مجانية</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث باسم المنشأة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                <button
                  onClick={() => setSelectedPlan('all')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    selectedPlan === 'all' ? 'bg-[#8B1538] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  الكل
                </button>
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedPlan === plan.id ? 'bg-[#8B1538] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {plan.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول الاشتراكات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">المنشأة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الباقة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">تاريخ البدء</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">تاريخ الانتهاء</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">المبلغ</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscriptions.map((sub) => {
                    const planInfo = getPlanInfo(sub.plan);
                    const PlanIcon = planInfo?.icon || Star;
                    
                    return (
                      <tr key={sub.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#8B1538]/10 flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-[#8B1538]" />
                            </div>
                            <span className="font-medium text-[#1A1A1A]">{sub.vendor}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-l ${planInfo?.color} flex items-center justify-center`}>
                              <PlanIcon className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-medium text-[#1A1A1A]">{planInfo?.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{sub.startDate}</td>
                        <td className="py-4 px-4 text-gray-600">{sub.endDate}</td>
                        <td className="py-4 px-4 font-medium text-[#1A1A1A]">
                          {sub.amount > 0 ? `${toArabicNumber(sub.amount)} ر.س` : 'مجاني'}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            sub.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {sub.status === 'active' ? 'نشط' : 'منتهي'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <Button variant="ghost" size="sm" className="rounded-lg">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredSubscriptions.length === 0 && (
              <div className="text-center py-12">
                <Crown className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا توجد اشتراكات مطابقة للبحث</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
