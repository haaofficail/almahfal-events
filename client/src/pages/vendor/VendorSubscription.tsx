import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Crown, Check, Star, Zap, Shield,
  Infinity, Clock, MessageSquare, BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";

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

// الباقات المتاحة
const plans = [
  {
    id: 'free',
    name: 'الباقة المجانية',
    price: 0,
    period: 'مجاناً',
    color: 'from-gray-400 to-gray-500',
    icon: Star,
    features: [
      { text: 'حتى ١٠ حجوزات شهرياً', included: true },
      { text: 'خدمة واحدة', included: true },
      { text: 'الدعم عبر البريد', included: true },
      { text: 'التقارير الأساسية', included: true },
      { text: 'العروض والخصومات', included: false },
      { text: 'الفواتير المخصصة', included: false },
      { text: 'الدعم الفوري', included: false },
      { text: 'التقارير المتقدمة', included: false },
    ],
    popular: false,
  },
  {
    id: 'silver',
    name: 'الباقة الفضية',
    price: 99,
    period: '/شهر',
    color: 'from-gray-300 to-gray-400',
    icon: Shield,
    features: [
      { text: 'حتى ٥٠ حجز شهرياً', included: true },
      { text: 'حتى ٥ خدمات', included: true },
      { text: 'الدعم عبر البريد والهاتف', included: true },
      { text: 'التقارير الأساسية', included: true },
      { text: 'العروض والخصومات', included: true },
      { text: 'الفواتير المخصصة', included: false },
      { text: 'الدعم الفوري', included: false },
      { text: 'التقارير المتقدمة', included: false },
    ],
    popular: false,
  },
  {
    id: 'gold',
    name: 'الباقة الذهبية',
    price: 199,
    period: '/شهر',
    color: 'from-amber-400 to-amber-600',
    icon: Crown,
    features: [
      { text: 'حتى ١٠٠ حجز شهرياً', included: true },
      { text: 'حتى ١٥ خدمة', included: true },
      { text: 'الدعم الفوري ٢٤/٧', included: true },
      { text: 'التقارير المتقدمة', included: true },
      { text: 'العروض والخصومات', included: true },
      { text: 'الفواتير المخصصة', included: true },
      { text: 'أولوية في نتائج البحث', included: true },
      { text: 'شارة التوثيق', included: false },
    ],
    popular: true,
  },
  {
    id: 'platinum',
    name: 'الباقة البلاتينية',
    price: 399,
    period: '/شهر',
    color: 'from-[#7B61FF] to-[#5B41DF]',
    icon: Zap,
    features: [
      { text: 'حجوزات غير محدودة', included: true },
      { text: 'خدمات غير محدودة', included: true },
      { text: 'مدير حساب مخصص', included: true },
      { text: 'التقارير المتقدمة + التصدير', included: true },
      { text: 'العروض والخصومات', included: true },
      { text: 'الفواتير المخصصة', included: true },
      { text: 'أولوية قصوى في البحث', included: true },
      { text: 'شارة التوثيق الذهبية', included: true },
    ],
    popular: false,
  },
];

// مكون بطاقة الباقة
function PlanCard({ plan, isCurrentPlan, onSelect }: { plan: any; isCurrentPlan: boolean; onSelect: () => void }) {
  const Icon = plan.icon;
  
  return (
    <div className={`relative bg-white rounded-2xl shadow-sm overflow-hidden ${plan.popular ? 'ring-2 ring-[#7B61FF]' : ''}`}>
      {plan.popular && (
        <div className="absolute top-0 right-0 bg-[#7B61FF] text-white text-xs font-medium px-3 py-1 rounded-bl-xl">
          الأكثر طلباً
        </div>
      )}
      
      {/* Header */}
      <div className={`bg-gradient-to-l ${plan.color} p-5 text-white`}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">{plan.name}</h3>
            {isCurrentPlan && (
              <span className="text-xs bg-white/30 px-2 py-0.5 rounded-full">باقتك الحالية</span>
            )}
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold">{toArabicNumber(plan.price)}</span>
          <span className="text-white/80">ر.س {plan.period}</span>
        </div>
      </div>
      
      {/* Features */}
      <div className="p-5">
        <ul className="space-y-3 mb-5">
          {plan.features.map((feature: any, i: number) => (
            <li key={i} className="flex items-center gap-2">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                feature.included ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
              }`}>
                {feature.included ? <Check className="w-3 h-3" /> : '−'}
              </div>
              <span className={feature.included ? 'text-[#1A1A1A]' : 'text-gray-400'}>
                {feature.text}
              </span>
            </li>
          ))}
        </ul>
        
        <Button 
          onClick={onSelect}
          disabled={isCurrentPlan}
          className={`w-full rounded-xl py-6 ${
            isCurrentPlan 
              ? 'bg-gray-100 text-gray-500' 
              : plan.popular 
                ? 'bg-[#7B61FF] hover:bg-[#5B41DF]' 
                : 'bg-gray-900 hover:bg-gray-800'
          }`}
        >
          {isCurrentPlan ? 'باقتك الحالية' : 'اختر هذه الباقة'}
        </Button>
      </div>
    </div>
  );
}

export default function VendorSubscription() {
  const [currentPlan] = useState('gold'); // الباقة الحالية
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const handleSelectPlan = (planId: string) => {
    if (planId === currentPlan) return;
    toast.info('سيتم توجيهك لصفحة الدفع...');
    // هنا يتم التوجيه لصفحة الدفع
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/vendor/more">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </div>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A]">الاشتراكات والباقات</h1>
          </div>
          
          {/* تبديل الفترة */}
          <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                billingPeriod === 'monthly' 
                  ? 'bg-white text-[#1A1A1A] shadow-sm' 
                  : 'text-gray-500'
              }`}
            >
              شهري
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                billingPeriod === 'yearly' 
                  ? 'bg-white text-[#1A1A1A] shadow-sm' 
                  : 'text-gray-500'
              }`}
            >
              سنوي (وفر ٢٠٪)
            </button>
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* معلومات الاشتراك الحالي */}
        <div className="bg-gradient-to-l from-amber-400 to-amber-600 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-bold text-lg">الباقة الذهبية</h3>
              <p className="text-white/80 text-sm">اشتراكك الحالي</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/20 rounded-xl p-3 text-center">
              <Clock className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs">ينتهي في</span>
              <p className="font-bold">١٥ فبراير</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3 text-center">
              <Calendar className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs">الحجوزات</span>
              <p className="font-bold">{toArabicNumber(45)}/{toArabicNumber(100)}</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3 text-center">
              <BarChart3 className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs">الخدمات</span>
              <p className="font-bold">{toArabicNumber(8)}/{toArabicNumber(15)}</p>
            </div>
          </div>
        </div>

        {/* قائمة الباقات */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#1A1A1A]">اختر باقتك</h2>
          {plans.map((plan) => (
            <PlanCard 
              key={plan.id} 
              plan={plan}
              isCurrentPlan={plan.id === currentPlan}
              onSelect={() => handleSelectPlan(plan.id)}
            />
          ))}
        </div>

        {/* مميزات إضافية */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-[#1A1A1A] mb-4">لماذا تختار محفل؟</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-medium text-[#1A1A1A]">دفع آمن</h4>
                <p className="text-sm text-gray-500">جميع المعاملات مشفرة ومحمية</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-[#1A1A1A]">دعم فني متميز</h4>
                <p className="text-sm text-gray-500">فريق دعم متاح على مدار الساعة</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Infinity className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-medium text-[#1A1A1A]">إلغاء في أي وقت</h4>
                <p className="text-sm text-gray-500">بدون رسوم إلغاء أو التزامات</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
