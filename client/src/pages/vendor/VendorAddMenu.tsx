import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, X, CalendarCheck, Video, RefreshCw,
  Package, Gift, Layers, PlusCircle, Flower2
} from "lucide-react";

// مكون التنقل السفلي
// أنواع العناصر التي يمكن إضافتها
const addMenuItems = [
  {
    id: 'booking',
    title: 'خدمة حجز',
    description: 'مثال: قص شعر، استشارة، .',
    icon: CalendarCheck,
    path: '/vendor/add/service',
    color: "var(--nasaq-primary)"
  },
  {
    id: 'online',
    title: 'جلسة عبر الإنترنت',
    description: 'مثال: تدريب عن بُعد، حجز استشارة.',
    icon: Video,
    path: '/vendor/add/online-session',
    color: 'var(--nasaq-primary)'
  },
  {
    id: 'subscription',
    title: 'اشتراك',
    description: 'مثال: اشتراك شهري.',
    icon: RefreshCw,
    path: '/vendor/add/subscription',
    color: 'var(--color-success-dark)'
  },
  {
    id: 'product',
    title: 'منتج',
    description: 'مثال: تيشيرت، مجموعة منتجات.',
    icon: Package,
    path: '/vendor/add/product',
    color: 'var(--color-warning-dark)'
  },
  {
    id: 'gift',
    title: 'هدية',
    description: 'أنشئ قسائم هدايا بمبالغ ثابتة.',
    icon: Gift,
    path: '/vendor/add/gift',
    color: 'var(--nasaq-danger)'
  },
  {
    id: 'package',
    title: 'باقة',
    description: 'مثال: باقة ٤ جلسات، باقة علاجية.',
    icon: Layers,
    path: '/vendor/add/package',
    color: "var(--nasaq-primary)"
  },
  {
    id: 'flowers',
    title: 'محل ورد',
    description: 'نظام متكامل لإدارة محل الورد: مخزون، باقات، فازات، هدايا، توصيل.',
    icon: Flower2,
    path: '/vendor/flowers',
    color: 'var(--nasaq-primary)'
  }
];

export default function VendorAddMenu() {
  const [, navigate] = useLocation();
  const [showMenu, setShowMenu] = useState(true);

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      {/* Header */}
      <header className="nasaq-bg-surface sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq/dashboard">
                <div className="w-10 h-10 rounded-full nasaq-bg-light flex items-center justify-center">
                  <ArrowLeft className="w-5 h-5 nasaq-text-sec rotate-180" />
                </div>
              </Link>
              <h1 className="text-xl font-bold nasaq-text-primary">قائمة الخدمات</h1>
            </div>
            <Link href="/vendor/add/service">
              <button className="flex items-center gap-2 px-4 py-2 nasaq-bg-light hover:nasaq-nasaq-bg-light rounded-xl transition-colors">
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">خدمة جديدة</span>
              </button>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-5 py-4">
        {/* وصف الصفحة */}
        <p className="nasaq-text-sec mb-6">يمكنك إنشاء خدماتك وإدارتها من هذه الصفحة</p>

        {/* شريط البحث */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="بحث عن خدمة"
            className="w-full px-4 py-3 pr-10 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--nasaq-primary)]/20"
          />
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 nasaq-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* قائمة الخدمات الحالية (فارغة) */}
        <div className="nasaq-bg-surface rounded-2xl p-6 text-center shadow-sm">
          <div className="w-16 h-14 rounded-full nasaq-bg-light flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-8 h-8 nasaq-text-muted" />
          </div>
          <h3 className="text-lg font-bold nasaq-text-primary mb-2">لا توجد خدمات</h3>
          <p className="nasaq-text-sec mb-4">ابدأ بإضافة خدمتك الأولى</p>
          <button 
            onClick={() => setShowMenu(true)}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--nasaq-primary)] text-white rounded-xl hover:bg-[var(--nasaq-primary-dark)] transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة خدمة</span>
          </button>
        </div>
      </main>

      {/* قائمة الإضافة المنبثقة */}
      {showMenu && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="nasaq-bg-surface w-full rounded-t-3xl p-5 animate-slide-up max-h-[80vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold nasaq-text-primary">خدمة جديدة</h3>
              <button 
                onClick={() => setShowMenu(false)}
                className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center"
              >
                <X className="w-5 h-5 nasaq-text-sec" />
              </button>
            </div>

            {/* قائمة الخيارات */}
            <div className="space-y-3">
              {addMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.id} href={item.path}>
                    <button 
                      className="w-full flex items-center gap-4 p-4 nasaq-bg-page hover:nasaq-bg-light rounded-xl transition-colors text-right"
                      onClick={() => setShowMenu(false)}
                    >
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${item.color}15` }}
                      >
                        <Icon className="w-6 h-6" style={{ color: item.color }} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold nasaq-text-primary">{item.title}</h4>
                        <p className="text-sm nasaq-text-sec">{item.description}</p>
                      </div>
                    </button>
                  </Link>
                );
              })}
            </div>

            {/* خط فاصل */}
            <div className="border-t nasaq-border-default my-4"></div>

            {/* إضافة خدمات حجز متعددة */}
            <Link href="/vendor/add/bulk-services">
              <button 
                className="w-full flex items-center justify-center gap-2 py-3 text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]/5 rounded-xl transition-colors"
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
