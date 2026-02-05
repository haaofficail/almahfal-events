import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, X, CalendarCheck, Video, RefreshCw,
  Package, Gift, Layers, PlusCircle
} from "lucide-react";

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
                  <div className="w-14 h-14 rounded-full bg-[#7B61FF] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#7B61FF] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#7B61FF]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#7B61FF] font-medium' : 'text-gray-400'}`}>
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

// أنواع العناصر التي يمكن إضافتها
const addMenuItems = [
  {
    id: 'booking',
    title: 'خدمة حجز',
    description: 'مثال: قص شعر، استشارة، .',
    icon: CalendarCheck,
    path: '/vendor/add/service',
    color: '#7B61FF'
  },
  {
    id: 'online',
    title: 'جلسة عبر الإنترنت',
    description: 'مثال: تدريب عن بُعد، حجز استشارة.',
    icon: Video,
    path: '/vendor/add/online-session',
    color: '#4F46E5'
  },
  {
    id: 'subscription',
    title: 'اشتراك',
    description: 'مثال: اشتراك شهري.',
    icon: RefreshCw,
    path: '/vendor/add/subscription',
    color: '#059669'
  },
  {
    id: 'product',
    title: 'منتج',
    description: 'مثال: تيشيرت، مجموعة منتجات.',
    icon: Package,
    path: '/vendor/add/product',
    color: '#D97706'
  },
  {
    id: 'gift',
    title: 'هدية',
    description: 'أنشئ قسائم هدايا بمبالغ ثابتة.',
    icon: Gift,
    path: '/vendor/add/gift',
    color: '#EC4899'
  },
  {
    id: 'package',
    title: 'باقة',
    description: 'مثال: باقة ٤ جلسات، باقة علاجية.',
    icon: Layers,
    path: '/vendor/add/package',
    color: "var(--souq-primary)"
  }
];

export default function VendorAddMenu() {
  const [, navigate] = useLocation();
  const [showMenu, setShowMenu] = useState(true);

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq/dashboard">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
                </div>
              </Link>
              <h1 className="text-xl font-bold text-[#1A1A1A]">قائمة الخدمات</h1>
            </div>
            <Link href="/vendor/add/service">
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">خدمة جديدة</span>
              </button>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        {/* وصف الصفحة */}
        <p className="text-gray-600 mb-6">يمكنك إنشاء خدماتك وإدارتها من هذه الصفحة</p>

        {/* شريط البحث */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="بحث عن خدمة"
            className="w-full px-4 py-3 pr-10 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B61FF]/20"
          />
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* قائمة الخدمات الحالية (فارغة) */}
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">لا توجد خدمات</h3>
          <p className="text-gray-500 mb-4">ابدأ بإضافة خدمتك الأولى</p>
          <button 
            onClick={() => setShowMenu(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#7B61FF] text-white rounded-xl hover:bg-[#5B41DF] transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة خدمة</span>
          </button>
        </div>
      </main>

      {/* قائمة الإضافة المنبثقة */}
      {showMenu && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 animate-slide-up max-h-[80vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-[#1A1A1A]">خدمة جديدة</h3>
              <button 
                onClick={() => setShowMenu(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* قائمة الخيارات */}
            <div className="space-y-3">
              {addMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.id} href={item.path}>
                    <button 
                      className="w-full flex items-center gap-4 p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors text-right"
                      onClick={() => setShowMenu(false)}
                    >
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${item.color}15` }}
                      >
                        <Icon className="w-6 h-6" style={{ color: item.color }} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-[#1A1A1A]">{item.title}</h4>
                        <p className="text-sm text-gray-500">{item.description}</p>
                      </div>
                    </button>
                  </Link>
                );
              })}
            </div>

            {/* خط فاصل */}
            <div className="border-t border-gray-200 my-4"></div>

            {/* إضافة خدمات حجز متعددة */}
            <Link href="/vendor/add/bulk-services">
              <button 
                className="w-full flex items-center justify-center gap-2 py-3 text-[#7B61FF] hover:bg-[#7B61FF]/5 rounded-xl transition-colors"
                onClick={() => setShowMenu(false)}
              >
                <PlusCircle className="w-5 h-5" />
                <span className="font-medium">إضافة خدمات حجز متعددة</span>
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* التنقل السفلي */}
      <BottomNav />

      <style>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
