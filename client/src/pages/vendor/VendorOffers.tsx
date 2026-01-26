import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Percent, Tag, Clock, Trash2, Edit2,
  ToggleLeft, ToggleRight, Copy, CheckCircle2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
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

// مكون بطاقة العرض
function OfferCard({ offer, onToggle, onDelete }: { offer: any; onToggle: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl ${offer.active ? 'bg-green-100' : 'bg-gray-100'} flex items-center justify-center`}>
              <Percent className={`w-6 h-6 ${offer.active ? 'text-green-600' : 'text-gray-400'}`} />
            </div>
            <div>
              <h4 className="font-bold text-[#1A1A1A]">{offer.name}</h4>
              <p className="text-sm text-gray-500">{offer.description}</p>
            </div>
          </div>
          <Switch checked={offer.active} onCheckedChange={onToggle} />
        </div>
        
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="bg-gray-50 rounded-lg p-2 text-center">
            <span className="text-xs text-gray-500">نسبة الخصم</span>
            <p className="font-bold text-[#8B1538]">{toArabicNumber(offer.discount)}٪</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2 text-center">
            <span className="text-xs text-gray-500">الاستخدام</span>
            <p className="font-bold text-[#1A1A1A]">{toArabicNumber(offer.used)} / {toArabicNumber(offer.limit)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2 text-center">
            <span className="text-xs text-gray-500">ينتهي في</span>
            <p className="font-bold text-[#1A1A1A]">{offer.endDate}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="flex-1 rounded-lg">
            <Edit2 className="w-4 h-4 ml-1" />
            تعديل
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete} className="text-red-600 border-red-200 hover:bg-red-50 rounded-lg">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// مكون بطاقة الكوبون
function CouponCard({ coupon, onCopy }: { coupon: any; onCopy: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <Tag className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h4 className="font-bold text-[#1A1A1A]">{coupon.name}</h4>
              <div className="flex items-center gap-2">
                <code className="bg-gray-100 px-2 py-0.5 rounded text-sm font-mono">{coupon.code}</code>
                <button onClick={onCopy} className="text-[#8B1538]">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${coupon.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            {coupon.active ? 'نشط' : 'غير نشط'}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 rounded-lg p-2 text-center">
            <span className="text-xs text-gray-500">الخصم</span>
            <p className="font-bold text-[#8B1538]">
              {coupon.type === 'percentage' ? `${toArabicNumber(coupon.value)}٪` : `${toArabicNumber(coupon.value)} ر.س`}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2 text-center">
            <span className="text-xs text-gray-500">الاستخدام</span>
            <p className="font-bold text-[#1A1A1A]">{toArabicNumber(coupon.used)} مرة</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VendorOffers() {
  const [activeTab, setActiveTab] = useState<'offers' | 'coupons'>('offers');
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  
  // بيانات تجريبية للعروض
  const [offers, setOffers] = useState([
    { id: 1, name: 'عرض الشتاء', description: 'خصم على جميع الخدمات', discount: 20, used: 45, limit: 100, endDate: '٣٠ يناير', active: true },
    { id: 2, name: 'عرض العملاء الجدد', description: 'خصم للحجز الأول', discount: 15, used: 23, limit: 50, endDate: '١٥ فبراير', active: true },
    { id: 3, name: 'عرض نهاية الأسبوع', description: 'خصم الجمعة والسبت', discount: 10, used: 12, limit: 30, endDate: '٢٨ يناير', active: false },
  ]);
  
  // بيانات تجريبية للكوبونات
  const [coupons, setCoupons] = useState([
    { id: 1, name: 'كوبون VIP', code: 'VIP2026', type: 'percentage', value: 25, used: 8, active: true },
    { id: 2, name: 'كوبون الافتتاح', code: 'OPEN100', type: 'fixed', value: 100, used: 34, active: true },
    { id: 3, name: 'كوبون الأصدقاء', code: 'FRIEND15', type: 'percentage', value: 15, used: 56, active: false },
  ]);

  const toggleOffer = (id: number) => {
    setOffers(prev => prev.map(o => o.id === id ? { ...o, active: !o.active } : o));
  };

  const deleteOffer = (id: number) => {
    setOffers(prev => prev.filter(o => o.id !== id));
    toast.success('تم حذف العرض بنجاح');
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('تم نسخ الكوبون');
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
            <h1 className="text-xl font-bold text-[#1A1A1A]">العروض والخصومات</h1>
          </div>
          
          {/* التبويبات */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('offers')}
              className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'offers' 
                  ? 'bg-[#8B1538] text-white' 
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              العروض الموسمية
            </button>
            <button
              onClick={() => setActiveTab('coupons')}
              className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'coupons' 
                  ? 'bg-[#8B1538] text-white' 
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              كوبونات الخصم
            </button>
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        {activeTab === 'offers' ? (
          <div className="space-y-4">
            {/* زر إضافة عرض */}
            <Button 
              onClick={() => setShowAddOffer(true)}
              className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
            >
              <Plus className="w-5 h-5 ml-2" />
              إنشاء عرض جديد
            </Button>
            
            {/* قائمة العروض */}
            {offers.map((offer) => (
              <OfferCard 
                key={offer.id} 
                offer={offer}
                onToggle={() => toggleOffer(offer.id)}
                onDelete={() => deleteOffer(offer.id)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {/* زر إضافة كوبون */}
            <Button 
              onClick={() => setShowAddCoupon(true)}
              className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
            >
              <Plus className="w-5 h-5 ml-2" />
              إنشاء كوبون جديد
            </Button>
            
            {/* قائمة الكوبونات */}
            {coupons.map((coupon) => (
              <CouponCard 
                key={coupon.id} 
                coupon={coupon}
                onCopy={() => copyCoupon(coupon.code)}
              />
            ))}
          </div>
        )}
      </main>

      {/* نافذة إضافة عرض */}
      {showAddOffer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-[#1A1A1A]">إنشاء عرض جديد</h3>
              <button onClick={() => setShowAddOffer(false)} className="text-gray-500">✕</button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">اسم العرض</label>
                <Input placeholder="مثال: عرض الشتاء" className="rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">وصف العرض</label>
                <Input placeholder="مثال: خصم على جميع الخدمات" className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">نسبة الخصم ٪</label>
                  <Input type="number" placeholder="20" className="rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الحد الأقصى</label>
                  <Input type="number" placeholder="100" className="rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">تاريخ الانتهاء</label>
                <Input type="date" className="rounded-xl" />
              </div>
              
              <Button className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6 mt-4">
                إنشاء العرض
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة إضافة كوبون */}
      {showAddCoupon && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-[#1A1A1A]">إنشاء كوبون جديد</h3>
              <button onClick={() => setShowAddCoupon(false)} className="text-gray-500">✕</button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">اسم الكوبون</label>
                <Input placeholder="مثال: كوبون VIP" className="rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">كود الكوبون</label>
                <Input placeholder="مثال: VIP2026" className="rounded-xl font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">نوع الخصم</label>
                <div className="grid grid-cols-2 gap-3">
                  <button className="p-3 border-2 border-[#8B1538] rounded-xl text-[#8B1538] font-medium">
                    نسبة مئوية ٪
                  </button>
                  <button className="p-3 border-2 border-gray-200 rounded-xl text-gray-600 font-medium">
                    مبلغ ثابت
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">قيمة الخصم</label>
                <Input type="number" placeholder="25" className="rounded-xl" />
              </div>
              
              <Button className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6 mt-4">
                إنشاء الكوبون
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
