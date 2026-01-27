import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Tag, FileText, BarChart3, Settings,
  CreditCard, Star, MessageSquare, HelpCircle,
  LogOut, ChevronLeft, Crown, Bell, Building2,
  Wallet, Receipt, Gift, Percent, RefreshCw, Globe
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

// مكون عنصر القائمة
function MenuItem({ 
  icon: Icon, 
  label, 
  description, 
  href, 
  badge,
  color = "text-gray-600"
}: { 
  icon: any; 
  label: string; 
  description?: string;
  href: string;
  badge?: string;
  color?: string;
}) {
  return (
    <Link href={href}>
      <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
        <div className={`w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#1A1A1A]">{label}</span>
            {badge && (
              <span className="px-2 py-0.5 bg-[#8B1538] text-white text-xs rounded-full">{badge}</span>
            )}
          </div>
          {description && (
            <p className="text-sm text-gray-500">{description}</p>
          )}
        </div>
        <ChevronLeft className="w-5 h-5 text-gray-400" />
      </div>
    </Link>
  );
}

export default function VendorMore() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <Link href="/vendor">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </div>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A]">المزيد</h1>
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* بطاقة الاشتراك */}
        <section className="bg-gradient-to-l from-[#8B1538] to-[#6B0F2B] rounded-2xl p-5 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">الباقة الذهبية</h3>
              <p className="text-white/80 text-sm">صالحة حتى ١٥ فبراير ٢٠٢٦</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-white/60 text-sm">الحجوزات المتبقية</span>
              <p className="text-2xl font-bold">{toArabicNumber(45)} / {toArabicNumber(100)}</p>
            </div>
            <Link href="/vendor/subscription">
              <button className="px-4 py-2 bg-white text-[#8B1538] rounded-xl font-medium text-sm">
                ترقية الباقة
              </button>
            </Link>
          </div>
        </section>

        {/* العروض والخصومات */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-3">العروض والخصومات</h2>
          <div className="space-y-3">
            <MenuItem 
              icon={Percent} 
              label="العروض الموسمية" 
              description="إنشاء وإدارة العروض"
              href="/vendor/offers"
              color="text-orange-600"
            />
            <MenuItem 
              icon={Gift} 
              label="كوبونات الخصم" 
              description="إنشاء كوبونات للعملاء"
              href="/vendor/coupons"
              badge="جديد"
              color="text-purple-600"
            />
          </div>
        </section>

        {/* المالية */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-3">المالية</h2>
          <div className="space-y-3">
            <MenuItem 
              icon={Receipt} 
              label="الفواتير" 
              description="إنشاء وإدارة الفواتير"
              href="/vendor/invoices"
              color="text-blue-600"
            />
            <MenuItem 
              icon={Wallet} 
              label="المحفظة والرصيد" 
              description="إدارة الرصيد وطلبات السحب"
              href="/vendor/finance"
              color="text-green-600"
            />
            <MenuItem 
              icon={CreditCard} 
              label="الحساب البنكي" 
              description="إدارة بيانات التحويل"
              href="/vendor/bank"
              color="text-cyan-600"
            />
          </div>
        </section>

        {/* التقارير */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-3">التقارير</h2>
          <div className="space-y-3">
            <MenuItem 
              icon={BarChart3} 
              label="تقرير المبيعات" 
              description="إحصائيات الإيرادات والحجوزات"
              href="/vendor/reports/sales"
              color="text-indigo-600"
            />
            <MenuItem 
              icon={Star} 
              label="تقرير التقييمات" 
              description="تقييمات العملاء وردودهم"
              href="/vendor/reports/reviews"
              color="text-amber-600"
            />
            <MenuItem 
              icon={FileText} 
              label="سجل العمليات" 
              description="جميع التغييرات والأنشطة"
              href="/vendor/reports/activity"
              color="text-gray-600"
            />
          </div>
        </section>

        {/* التواصل */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-3">التواصل</h2>
          <div className="space-y-3">
            <MenuItem 
              icon={MessageSquare} 
              label="المحادثات" 
              description="التواصل مع العملاء"
              href="/vendor/messages"
              badge={toArabicNumber(3)}
              color="text-teal-600"
            />
            <MenuItem 
              icon={Star} 
              label="التقييمات" 
              description="عرض والرد على التقييمات"
              href="/vendor/reviews"
              color="text-yellow-600"
            />
          </div>
        </section>

        {/* الإعدادات */}
        <section>
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-3">الإعدادات</h2>
          <div className="space-y-3">
            <MenuItem 
              icon={Building2} 
              label="بروفايل المنشأة" 
              description="البيانات، الضريبة، التكاملات"
              href="/vendor/profile"
              badge="جديد"
              color="text-rose-600"
            />
            <MenuItem 
              icon={Globe} 
              label="صفحتي الخارجية" 
              description="موقعك للعملاء مع QR Code"
              href="/vendor/microsite"
              badge="جديد"
              color="text-amber-600"
            />
            <MenuItem 
              icon={Calendar} 
              label="الحجوزات الخارجية" 
              description="حجوزات من خارج المنصة"
              href="/vendor/external-bookings"
              badge="جديد"
              color="text-cyan-600"
            />
            <MenuItem 
              icon={CreditCard} 
              label="إعدادات العربون" 
              description="الدفع الجزئي والأقساط"
              href="/vendor/deposit-settings"
              badge="جديد"
              color="text-emerald-600"
            />
            <MenuItem 
              icon={Bell} 
              label="الإشعارات" 
              description="إعدادات التنبيهات"
              href="/vendor/settings/notifications"
              color="text-pink-600"
            />
            <MenuItem 
              icon={RefreshCw} 
              label="مزامنة التقويم" 
              description="ربط Airbnb وقذرن"
              href="/vendor/calendar-sync"
              badge="جديد"
              color="text-emerald-600"
            />
            <MenuItem 
              icon={HelpCircle} 
              label="المساعدة والدعم" 
              description="الأسئلة الشائعة والتواصل"
              href="/vendor/help"
              color="text-sky-600"
            />
          </div>
        </section>

        {/* تسجيل الخروج */}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 p-4 bg-red-50 rounded-xl text-red-600 hover:bg-red-100 transition-colors"
        >
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
            <LogOut className="w-6 h-6" />
          </div>
          <span className="font-medium">تسجيل الخروج</span>
        </button>

        {/* معلومات التطبيق */}
        <div className="text-center text-sm text-gray-400 pt-4">
          <p>محفل® للمناسبات</p>
          <p>الإصدار ٢.٠.٠</p>
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
