import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, User, Building2, CreditCard, Bell,
  Shield, HelpCircle, LogOut, ChevronLeft,
  Camera, Phone, Mail, MapPin, Clock, Globe
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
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

// مكون عنصر الإعداد
function SettingItem({ icon: Icon, title, description, onClick, hasArrow = true }: any) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition-colors"
    >
      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
        <Icon className="w-6 h-6 text-[#8B1538]" />
      </div>
      <div className="flex-1 text-right">
        <p className="font-medium text-[#1A1A1A]">{title}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      {hasArrow && <ChevronLeft className="w-5 h-5 text-gray-400" />}
    </button>
  );
}

// مكون التبديل
function SettingToggle({ icon: Icon, title, description, checked, onChange }: any) {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
        <Icon className="w-6 h-6 text-[#8B1538]" />
      </div>
      <div className="flex-1 text-right">
        <p className="font-medium text-[#1A1A1A]">{title}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function VendorSettings() {
  const [, navigate] = useLocation();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  // إعدادات الإشعارات
  const [notifications, setNotifications] = useState({
    newBookings: true,
    bookingReminders: true,
    payments: true,
    reviews: true,
    marketing: false,
  });

  // بيانات الملف الشخصي
  const [profile, setProfile] = useState({
    name: 'قاعة الفرح للاحتفالات',
    phone: '+966 50 123 4567',
    email: 'info@alfarah.com',
    address: 'الرياض - حي النخيل',
    workingHours: '٩:٠٠ ص - ١١:٠٠ م',
    website: 'www.alfarah.com',
  });

  // بيانات الحساب البنكي
  const [bankInfo, setBankInfo] = useState({
    bankName: 'بنك الراجحي',
    accountName: 'مؤسسة الفرح للاحتفالات',
    iban: 'SA0380000000608010167519',
  });

  if (activeSection === 'profile') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">بيانات المنشأة</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          {/* صورة المنشأة */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-xl bg-[#8B1538]/10 flex items-center justify-center">
                  <Building2 className="w-10 h-10 text-[#8B1538]" />
                </div>
                <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#8B1538] flex items-center justify-center">
                  <Camera className="w-4 h-4 text-white" />
                </button>
              </div>
              <div>
                <p className="font-medium text-[#1A1A1A]">صورة المنشأة</p>
                <p className="text-sm text-gray-500">اضغط لتغيير الصورة</p>
              </div>
            </div>
          </div>

          {/* بيانات المنشأة */}
          <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم المنشأة</label>
              <Input 
                value={profile.name} 
                onChange={(e) => setProfile({...profile, name: e.target.value})}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">رقم الجوال</label>
              <Input 
                value={profile.phone} 
                onChange={(e) => setProfile({...profile, phone: e.target.value})}
                className="rounded-xl"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
              <Input 
                value={profile.email} 
                onChange={(e) => setProfile({...profile, email: e.target.value})}
                className="rounded-xl"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">العنوان</label>
              <Input 
                value={profile.address} 
                onChange={(e) => setProfile({...profile, address: e.target.value})}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ساعات العمل</label>
              <Input 
                value={profile.workingHours} 
                onChange={(e) => setProfile({...profile, workingHours: e.target.value})}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">الموقع الإلكتروني</label>
              <Input 
                value={profile.website} 
                onChange={(e) => setProfile({...profile, website: e.target.value})}
                className="rounded-xl"
                dir="ltr"
              />
            </div>
          </div>

          <Button 
            onClick={() => {
              toast.success('تم حفظ التغييرات بنجاح');
              setActiveSection(null);
            }}
            className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
          >
            حفظ التغييرات
          </Button>
        </main>

        <BottomNav />
      </div>
    );
  }

  if (activeSection === 'bank') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">الحساب البنكي</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-800">
              تأكد من صحة بيانات الحساب البنكي لاستلام المدفوعات بشكل صحيح
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم البنك</label>
              <Input 
                value={bankInfo.bankName} 
                onChange={(e) => setBankInfo({...bankInfo, bankName: e.target.value})}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم صاحب الحساب</label>
              <Input 
                value={bankInfo.accountName} 
                onChange={(e) => setBankInfo({...bankInfo, accountName: e.target.value})}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">رقم الآيبان (IBAN)</label>
              <Input 
                value={bankInfo.iban} 
                onChange={(e) => setBankInfo({...bankInfo, iban: e.target.value})}
                className="rounded-xl font-mono"
                dir="ltr"
              />
            </div>
          </div>

          <Button 
            onClick={() => {
              toast.success('تم حفظ بيانات الحساب البنكي');
              setActiveSection(null);
            }}
            className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
          >
            حفظ التغييرات
          </Button>
        </main>

        <BottomNav />
      </div>
    );
  }

  if (activeSection === 'notifications') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">إعدادات الإشعارات</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <SettingToggle 
            icon={Calendar}
            title="الحجوزات الجديدة"
            description="إشعار عند استلام حجز جديد"
            checked={notifications.newBookings}
            onChange={(checked: boolean) => setNotifications({...notifications, newBookings: checked})}
          />
          <SettingToggle 
            icon={Clock}
            title="تذكيرات الحجوزات"
            description="تذكير قبل موعد الحجز"
            checked={notifications.bookingReminders}
            onChange={(checked: boolean) => setNotifications({...notifications, bookingReminders: checked})}
          />
          <SettingToggle 
            icon={CreditCard}
            title="المدفوعات"
            description="إشعار عند استلام دفعة"
            checked={notifications.payments}
            onChange={(checked: boolean) => setNotifications({...notifications, payments: checked})}
          />
          <SettingToggle 
            icon={Users}
            title="التقييمات"
            description="إشعار عند استلام تقييم جديد"
            checked={notifications.reviews}
            onChange={(checked: boolean) => setNotifications({...notifications, reviews: checked})}
          />
          <SettingToggle 
            icon={Bell}
            title="العروض والتسويق"
            description="إشعارات عن العروض والتحديثات"
            checked={notifications.marketing}
            onChange={(checked: boolean) => setNotifications({...notifications, marketing: checked})}
          />
        </main>

        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <Link href="/vendor/more">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </div>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A]">الإعدادات</h1>
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* الحساب */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 mb-3">الحساب</h2>
          <div className="space-y-3">
            <SettingItem 
              icon={Building2}
              title="بيانات المنشأة"
              description="الاسم، العنوان، ساعات العمل"
              onClick={() => setActiveSection('profile')}
            />
            <SettingItem 
              icon={CreditCard}
              title="الحساب البنكي"
              description="بيانات استلام المدفوعات"
              onClick={() => setActiveSection('bank')}
            />
            <SettingItem 
              icon={Bell}
              title="الإشعارات"
              description="إدارة تفضيلات الإشعارات"
              onClick={() => setActiveSection('notifications')}
            />
          </div>
        </div>

        {/* الأمان */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 mb-3">الأمان</h2>
          <div className="space-y-3">
            <SettingItem 
              icon={Shield}
              title="الأمان والخصوصية"
              description="كلمة المرور، التحقق بخطوتين"
              onClick={() => toast.info('قريباً...')}
            />
          </div>
        </div>

        {/* المساعدة */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 mb-3">المساعدة</h2>
          <div className="space-y-3">
            <SettingItem 
              icon={HelpCircle}
              title="مركز المساعدة"
              description="الأسئلة الشائعة والدعم"
              onClick={() => toast.info('قريباً...')}
            />
          </div>
        </div>

        {/* تسجيل الخروج */}
        <button 
          onClick={() => {
            toast.info('جاري تسجيل الخروج...');
            navigate('/');
          }}
          className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl font-medium"
        >
          <LogOut className="w-5 h-5" />
          تسجيل الخروج
        </button>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
