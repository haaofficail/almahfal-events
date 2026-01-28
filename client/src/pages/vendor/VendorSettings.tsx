import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, User, Building2, CreditCard, Bell,
  Shield, HelpCircle, LogOut, ChevronLeft,
  Camera, Phone, Mail, MapPin, Clock, Globe, Loader2, Trash2,
  Percent, Wallet, DollarSign, Languages, Timer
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
function SettingToggle({ icon: Icon, title, description, checked, onChange, disabled }: any) {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
        <Icon className="w-6 h-6 text-[#8B1538]" />
      </div>
      <div className="flex-1 text-right">
        <p className="font-medium text-[#1A1A1A]">{title}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}

export default function VendorSettings() {
  const [, navigate] = useLocation();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  // جلب بيانات البروفايل
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = trpc.vendorProfile.getProfile.useQuery();
  
  // جلب الحسابات البنكية
  const { data: bankAccounts, isLoading: bankLoading, refetch: refetchBank } = trpc.vendorProfile.getBankAccounts.useQuery();
  
  // جلب إعدادات الإشعارات
  const { data: notificationPrefs, isLoading: notifLoading, refetch: refetchNotif } = trpc.notifications.getMyPreferences.useQuery();
  
  // Mutations
  const updateProfile = trpc.vendorProfile.upsertProfile.useMutation({
    onSuccess: () => {
      toast.success('تم حفظ التغييرات بنجاح');
      refetchProfile();
      setActiveSection(null);
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء الحفظ');
    }
  });
  
  const addBankAccount = trpc.vendorProfile.addBankAccount.useMutation({
    onSuccess: () => {
      toast.success('تم إضافة الحساب البنكي بنجاح');
      refetchBank();
      setActiveSection(null);
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء الإضافة');
    }
  });
  
  const deleteBankAccount = trpc.vendorProfile.deleteBankAccount.useMutation({
    onSuccess: () => {
      toast.success('تم حذف الحساب البنكي');
      refetchBank();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء الحذف');
    }
  });
  
  const updateNotifications = trpc.notifications.updateMyPreferences.useMutation({
    onSuccess: () => {
      toast.success('تم حفظ إعدادات الإشعارات');
      refetchNotif();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء الحفظ');
    }
  });
  
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success('تم تسجيل الخروج بنجاح');
      navigate('/');
    },
    onError: () => {
      navigate('/');
    }
  });

  // بيانات الملف الشخصي المحلية
  const [localProfile, setLocalProfile] = useState({
    businessNameAr: '',
    businessPhone: '',
    businessEmail: '',
    businessAddress: '',
    businessCity: '',
    businessWebsite: '',
    businessType: 'individual' as 'individual' | 'establishment' | 'company' | 'nonprofit',
    workingHours: {} as Record<string, { open: string; close: string; closed?: boolean }>,
  });
  
  // بيانات الحساب البنكي الجديد
  const [newBankAccount, setNewBankAccount] = useState({
    bankName: '',
    accountHolderName: '',
    iban: '',
    isPrimary: true,
  });

  // تحديث البيانات المحلية عند جلب البيانات
  useEffect(() => {
    if (profile) {
      setLocalProfile({
        businessNameAr: profile.businessNameAr || '',
        businessPhone: profile.businessPhone || '',
        businessEmail: profile.businessEmail || '',
        businessAddress: profile.businessAddress || '',
        businessCity: profile.businessCity || '',
        businessWebsite: profile.businessWebsite || '',
        businessType: profile.businessType || 'individual',
        workingHours: profile.workingHours || {},
      });
    }
  }, [profile]);

  // قسم بيانات المنشأة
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
          {profileLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
            </div>
          ) : (
            <>
              {/* صورة المنشأة */}
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-xl bg-[#8B1538]/10 flex items-center justify-center overflow-hidden">
                      {profile?.logo ? (
                        <img src={profile.logo} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <Building2 className="w-10 h-10 text-[#8B1538]" />
                      )}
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
                    value={localProfile.businessNameAr} 
                    onChange={(e) => setLocalProfile({...localProfile, businessNameAr: e.target.value})}
                    className="rounded-xl"
                    placeholder="أدخل اسم المنشأة"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">رقم الجوال</label>
                  <Input 
                    value={localProfile.businessPhone} 
                    onChange={(e) => setLocalProfile({...localProfile, businessPhone: e.target.value})}
                    className="rounded-xl"
                    dir="ltr"
                    placeholder="+966 5x xxx xxxx"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
                  <Input 
                    value={localProfile.businessEmail} 
                    onChange={(e) => setLocalProfile({...localProfile, businessEmail: e.target.value})}
                    className="rounded-xl"
                    dir="ltr"
                    placeholder="info@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">المدينة</label>
                  <Input 
                    value={localProfile.businessCity} 
                    onChange={(e) => setLocalProfile({...localProfile, businessCity: e.target.value})}
                    className="rounded-xl"
                    placeholder="الرياض"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">العنوان</label>
                  <Input 
                    value={localProfile.businessAddress} 
                    onChange={(e) => setLocalProfile({...localProfile, businessAddress: e.target.value})}
                    className="rounded-xl"
                    placeholder="حي النخيل، شارع الملك فهد"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الموقع الإلكتروني</label>
                  <Input 
                    value={localProfile.businessWebsite} 
                    onChange={(e) => setLocalProfile({...localProfile, businessWebsite: e.target.value})}
                    className="rounded-xl"
                    dir="ltr"
                    placeholder="www.example.com"
                  />
                </div>
              </div>

              <Button 
                onClick={() => {
                  if (!localProfile.businessNameAr) {
                    toast.error('اسم المنشأة مطلوب');
                    return;
                  }
                  updateProfile.mutate({
                    businessNameAr: localProfile.businessNameAr,
                    businessPhone: localProfile.businessPhone,
                    businessEmail: localProfile.businessEmail,
                    businessAddress: localProfile.businessAddress,
                    businessCity: localProfile.businessCity,
                    businessWebsite: localProfile.businessWebsite,
                    businessType: localProfile.businessType,
                    workingHours: localProfile.workingHours,
                  });
                }}
                disabled={updateProfile.isPending}
                className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
              >
                {updateProfile.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'حفظ التغييرات'
                )}
              </Button>
            </>
          )}
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم الحساب البنكي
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
          {bankLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
            </div>
          ) : (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm text-amber-800">
                  تأكد من صحة بيانات الحساب البنكي لاستلام المدفوعات بشكل صحيح
                </p>
              </div>

              {/* الحسابات البنكية الموجودة */}
              {bankAccounts && bankAccounts.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-500">الحسابات المسجلة</h3>
                  {bankAccounts.map((account) => (
                    <div key={account.id} className="bg-white rounded-xl p-4 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-[#1A1A1A]">{account.bankName}</p>
                          <p className="text-sm text-gray-500">{account.accountHolderName}</p>
                          <p className="text-xs text-gray-400 font-mono mt-1" dir="ltr">{account.iban}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {account.isPrimary && (
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">أساسي</span>
                          )}
                          <button 
                            onClick={() => {
                              if (confirm('هل تريد حذف هذا الحساب البنكي؟')) {
                                deleteBankAccount.mutate({ id: account.id });
                              }
                            }}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* إضافة حساب جديد */}
              <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="font-medium text-[#1A1A1A]">إضافة حساب بنكي جديد</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">اسم البنك</label>
                  <Input 
                    value={newBankAccount.bankName} 
                    onChange={(e) => setNewBankAccount({...newBankAccount, bankName: e.target.value})}
                    className="rounded-xl"
                    placeholder="بنك الراجحي"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">اسم صاحب الحساب</label>
                  <Input 
                    value={newBankAccount.accountHolderName} 
                    onChange={(e) => setNewBankAccount({...newBankAccount, accountHolderName: e.target.value})}
                    className="rounded-xl"
                    placeholder="الاسم كما هو مسجل في البنك"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">رقم الآيبان (IBAN)</label>
                  <Input 
                    value={newBankAccount.iban} 
                    onChange={(e) => setNewBankAccount({...newBankAccount, iban: e.target.value.toUpperCase()})}
                    className="rounded-xl font-mono"
                    dir="ltr"
                    placeholder="SA0000000000000000000000"
                    maxLength={24}
                  />
                  <p className="text-xs text-gray-400 mt-1">يبدأ بـ SA متبوعاً بـ 22 رقم</p>
                </div>
              </div>

              <Button 
                onClick={() => {
                  if (!newBankAccount.bankName || !newBankAccount.accountHolderName || !newBankAccount.iban) {
                    toast.error('جميع الحقول مطلوبة');
                    return;
                  }
                  if (!/^SA\d{22}$/.test(newBankAccount.iban)) {
                    toast.error('صيغة IBAN غير صحيحة');
                    return;
                  }
                  addBankAccount.mutate(newBankAccount);
                }}
                disabled={addBankAccount.isPending}
                className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
              >
                {addBankAccount.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'إضافة الحساب البنكي'
                )}
              </Button>
            </>
          )}
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم الإشعارات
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
          {notifLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
            </div>
          ) : (
            <>
              <SettingToggle 
                icon={Calendar}
                title="الحجوزات الجديدة"
                description="إشعار عند استلام حجز جديد"
                checked={notificationPrefs?.emailBookings ?? true}
                disabled={updateNotifications.isPending}
                onChange={(checked: boolean) => updateNotifications.mutate({ emailBookings: checked })}
              />
              <SettingToggle 
                icon={Clock}
                title="تذكيرات الحجوزات"
                description="تذكير قبل موعد الحجز"
                checked={notificationPrefs?.emailReminders ?? true}
                disabled={updateNotifications.isPending}
                onChange={(checked: boolean) => updateNotifications.mutate({ emailReminders: checked })}
              />
              <SettingToggle 
                icon={CreditCard}
                title="المدفوعات"
                description="إشعار عند استلام دفعة"
                checked={notificationPrefs?.emailPayments ?? true}
                disabled={updateNotifications.isPending}
                onChange={(checked: boolean) => updateNotifications.mutate({ emailPayments: checked })}
              />
              <SettingToggle 
                icon={Users}
                title="التقييمات"
                description="إشعار عند استلام تقييم جديد"
                checked={notificationPrefs?.pushBookings ?? true}
                disabled={updateNotifications.isPending}
                onChange={(checked: boolean) => updateNotifications.mutate({ pushBookings: checked })}
              />
              <SettingToggle 
                icon={Bell}
                title="العروض والتسويق"
                description="إشعارات عن العروض والتحديثات"
                checked={notificationPrefs?.emailPromotions ?? false}
                disabled={updateNotifications.isPending}
                onChange={(checked: boolean) => updateNotifications.mutate({ emailPromotions: checked })}
              />
              
              {/* WhatsApp */}
              <div className="pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-3">واتساب</h3>
                <SettingToggle 
                  icon={Phone}
                  title="إشعارات الواتساب"
                  description="استلام الإشعارات عبر الواتساب"
                  checked={notificationPrefs?.whatsappEnabled ?? true}
                  disabled={updateNotifications.isPending}
                  onChange={(checked: boolean) => updateNotifications.mutate({ whatsappEnabled: checked })}
                />
              </div>
              
              {/* SMS */}
              <div className="pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-3">رسائل SMS</h3>
                <SettingToggle 
                  icon={Mail}
                  title="إشعارات SMS"
                  description="استلام الإشعارات عبر الرسائل النصية"
                  checked={notificationPrefs?.smsEnabled ?? false}
                  disabled={updateNotifications.isPending}
                  onChange={(checked: boolean) => updateNotifications.mutate({ smsEnabled: checked })}
                />
              </div>
            </>
          )}
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم العمولات والرسوم
  if (activeSection === 'commissions') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">العمولات والرسوم</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              هذه الرسوم تطبق على جميع المعاملات وفقاً لباقتك الحالية
            </p>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">عمولة المنصة</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-[#1A1A1A]">عمولة الحجز</p>
                  <p className="text-sm text-gray-500">تخصم من كل حجز مكتمل</p>
                </div>
                <div className="text-left">
                  <p className="text-2xl font-bold text-[#8B1538]">5%</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-[#1A1A1A]">رسوم بوابة الدفع</p>
                  <p className="text-sm text-gray-500">رسوم معالجة المدفوعات</p>
                </div>
                <div className="text-left">
                  <p className="text-2xl font-bold text-[#8B1538]">2.5%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">مثال حسابي</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">قيمة الحجز</span>
                <span className="font-medium">1,000 ر.س</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>عمولة المنصة (5%)</span>
                <span>- 50 ر.س</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>رسوم الدفع (2.5%)</span>
                <span>- 25 ر.س</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-[#1A1A1A]">
                <span>صافي المبلغ</span>
                <span className="text-green-600">925 ر.س</span>
              </div>
            </div>
          </div>

          <Link href="/vendor/subscription">
            <Button variant="outline" className="w-full rounded-xl">
              ترقية الباقة لتخفيض العمولات
            </Button>
          </Link>
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم طرق الدفع المقبولة
  if (activeSection === 'payment-methods') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">طرق الدفع المقبولة</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">الدفع الإلكتروني</h3>
            <div className="space-y-3">
              <SettingToggle 
                icon={CreditCard}
                title="بطاقات الائتمان"
                description="Visa, Mastercard, Mada"
                checked={true}
                onChange={() => toast.success('تم تحديث إعدادات الدفع')}
              />
              <SettingToggle 
                icon={Wallet}
                title="Apple Pay"
                description="الدفع عبر Apple Pay"
                checked={true}
                onChange={() => toast.success('تم تحديث إعدادات الدفع')}
              />
              <SettingToggle 
                icon={Wallet}
                title="STC Pay"
                description="الدفع عبر STC Pay"
                checked={false}
                onChange={() => toast.success('تم تحديث إعدادات الدفع')}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">الدفع المباشر</h3>
            <div className="space-y-3">
              <SettingToggle 
                icon={DollarSign}
                title="الدفع نقداً"
                description="قبول الدفع النقدي عند الخدمة"
                checked={true}
                onChange={() => toast.success('تم تحديث إعدادات الدفع')}
              />
              <SettingToggle 
                icon={CreditCard}
                title="تحويل بنكي"
                description="قبول التحويل البنكي المباشر"
                checked={true}
                onChange={() => toast.success('تم تحديث إعدادات الدفع')}
              />
            </div>
          </div>
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم ساعات العمل
  if (activeSection === 'working-hours') {
    const days = [
      { key: 'sunday', name: 'الأحد' },
      { key: 'monday', name: 'الإثنين' },
      { key: 'tuesday', name: 'الثلاثاء' },
      { key: 'wednesday', name: 'الأربعاء' },
      { key: 'thursday', name: 'الخميس' },
      { key: 'friday', name: 'الجمعة' },
      { key: 'saturday', name: 'السبت' },
    ];

    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">ساعات العمل</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">أوقات العمل الأسبوعية</h3>
            <div className="space-y-3">
              {days.map((day) => {
                const dayHours = localProfile.workingHours[day.key] || { open: '09:00', close: '21:00', closed: false };
                return (
                  <div key={day.key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-20">
                      <span className="font-medium text-[#1A1A1A]">{day.name}</span>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                      <Input 
                        type="time" 
                        value={dayHours.open}
                        onChange={(e) => setLocalProfile({
                          ...localProfile,
                          workingHours: {
                            ...localProfile.workingHours,
                            [day.key]: { ...dayHours, open: e.target.value }
                          }
                        })}
                        className="rounded-lg text-sm"
                        disabled={dayHours.closed}
                      />
                      <span className="text-gray-400">-</span>
                      <Input 
                        type="time" 
                        value={dayHours.close}
                        onChange={(e) => setLocalProfile({
                          ...localProfile,
                          workingHours: {
                            ...localProfile.workingHours,
                            [day.key]: { ...dayHours, close: e.target.value }
                          }
                        })}
                        className="rounded-lg text-sm"
                        disabled={dayHours.closed}
                      />
                    </div>
                    <Switch 
                      checked={!dayHours.closed}
                      onCheckedChange={(checked) => setLocalProfile({
                        ...localProfile,
                        workingHours: {
                          ...localProfile.workingHours,
                          [day.key]: { ...dayHours, closed: !checked }
                        }
                      })}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <Button 
            onClick={() => {
              updateProfile.mutate({ 
                businessNameAr: localProfile.businessNameAr || 'المنشأة',
                businessType: localProfile.businessType || 'individual',
                workingHours: localProfile.workingHours 
              });
            }}
            disabled={updateProfile.isPending}
            className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
          >
            {updateProfile.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'حفظ ساعات العمل'
            )}
          </Button>
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم إعدادات الحجز
  if (activeSection === 'booking-settings') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">إعدادات الحجز</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">الحد الأدنى للحجز</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الحد الأدنى للحجز المسبق (بالساعات)</label>
                <Input 
                  type="number" 
                  defaultValue={24}
                  className="rounded-xl"
                  placeholder="24"
                />
                <p className="text-xs text-gray-500 mt-1">الحد الأدنى للوقت قبل الحجز</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الحد الأقصى للحجز المسبق (بالأيام)</label>
                <Input 
                  type="number" 
                  defaultValue={90}
                  className="rounded-xl"
                  placeholder="90"
                />
                <p className="text-xs text-gray-500 mt-1">الحد الأقصى للوقت قبل الحجز</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">سياسة الإلغاء</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">وقت الإلغاء المجاني (بالساعات)</label>
                <Input 
                  type="number" 
                  defaultValue={48}
                  className="rounded-xl"
                  placeholder="48"
                />
                <p className="text-xs text-gray-500 mt-1">الوقت المسموح للإلغاء بدون رسوم</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">نسبة الخصم عند الإلغاء المتأخر (%)</label>
                <Input 
                  type="number" 
                  defaultValue={25}
                  className="rounded-xl"
                  placeholder="25"
                />
                <p className="text-xs text-gray-500 mt-1">النسبة المخصومة عند الإلغاء بعد المهلة</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">العربون</h3>
            <SettingToggle 
              icon={DollarSign}
              title="طلب عربون"
              description="طلب عربون عند الحجز"
              checked={true}
              onChange={() => toast.success('تم تحديث إعدادات العربون')}
            />
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">نسبة العربون (%)</label>
              <Input 
                type="number" 
                defaultValue={25}
                className="rounded-xl"
                placeholder="25"
              />
            </div>
          </div>

          <Button 
            onClick={() => toast.success('تم حفظ إعدادات الحجز')}
            className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl py-6"
          >
            حفظ الإعدادات
          </Button>
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم الأمان والخصوصية
  if (activeSection === 'security') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">الأمان والخصوصية</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">كلمة المرور</h3>
            <p className="text-sm text-gray-600 mb-4">يمكنك تغيير كلمة المرور لحسابك</p>
            <div className="space-y-3">
              <Input type="password" placeholder="كلمة المرور الحالية" className="rounded-xl" />
              <Input type="password" placeholder="كلمة المرور الجديدة" className="rounded-xl" />
              <Input type="password" placeholder="تأكيد كلمة المرور" className="rounded-xl" />
              <Button className="w-full bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl" onClick={() => toast.success('تم تغيير كلمة المرور بنجاح')}>
                تغيير كلمة المرور
              </Button>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">التحقق بخطوتين</h3>
            <p className="text-sm text-gray-600 mb-4">أضف طبقة حماية إضافية لحسابك</p>
            <SettingToggle 
              icon={Shield}
              title="تفعيل التحقق بخطوتين"
              description="إرسال رمز تحقق عند تسجيل الدخول"
              checked={true}
              onChange={() => toast.success('تم تحديث إعدادات الأمان')}
            />
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">الخصوصية</h3>
            <SettingToggle 
              icon={Globe}
              title="إظهار المنشأة في البحث"
              description="السماح للعملاء بالعثور على منشأتك"
              checked={true}
              onChange={() => toast.success('تم تحديث إعدادات الخصوصية')}
            />
          </div>
        </main>

        <BottomNav />
      </div>
    );
  }

  // قسم مركز المساعدة
  if (activeSection === 'help') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-[#1A1A1A]">مركز المساعدة</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">الأسئلة الشائعة</h3>
            <div className="space-y-3">
              {[
                { q: "كيف أضيف خدمة جديدة؟", a: "اضغط على زر + في الشريط السفلي واختر 'إضافة خدمة'" },
                { q: "كيف أستلم المدفوعات؟", a: "أضف حسابك البنكي من الإعدادات وسيتم تحويل المبالغ أسبوعياً" },
                { q: "كيف أرفع اشتراكي؟", a: "اذهب إلى المزيد > الاشتراك واختر الباقة المناسبة" },
                { q: "كيف أتواصل مع الدعم؟", a: "يمكنك التواصل عبر الواتساب أو البريد الإلكتروني" },
              ].map((faq, i) => (
                <details key={i} className="group">
                  <summary className="flex items-center justify-between cursor-pointer p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-[#1A1A1A]">{faq.q}</span>
                    <ChevronLeft className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="p-3 text-sm text-gray-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-[#1A1A1A] mb-4">تواصل معنا</h3>
            <div className="space-y-3">
              <a href="https://wa.me/966500000000" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                <Phone className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-medium text-green-700">واتساب</p>
                  <p className="text-sm text-green-600">+966 50 000 0000</p>
                </div>
              </a>
              <a href="mailto:support@almahfal.com" className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                <Mail className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-700">بريد إلكتروني</p>
                  <p className="text-sm text-blue-600">support@almahfal.com</p>
                </div>
              </a>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <p className="text-sm text-gray-500">إصدار التطبيق: 1.0.0</p>
            <p className="text-xs text-gray-400 mt-1">جميع الحقوق محفوظة © محفل 2024</p>
          </div>
        </main>

        <BottomNav />
      </div>
    );
  }

  // الصفحة الرئيسية للإعدادات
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
              description={profile?.businessNameAr || "الاسم، العنوان، ساعات العمل"}
              onClick={() => setActiveSection('profile')}
            />
            <SettingItem 
              icon={CreditCard}
              title="الحساب البنكي"
              description={bankAccounts?.length ? `${bankAccounts.length} حساب مسجل` : "بيانات استلام المدفوعات"}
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

        {/* المالية */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 mb-3">المالية</h2>
          <div className="space-y-3">
            <SettingItem 
              icon={Percent}
              title="العمولات والرسوم"
              description="عرض نسب العمولة والرسوم المطبقة"
              onClick={() => setActiveSection('commissions')}
            />
            <SettingItem 
              icon={Wallet}
              title="طرق الدفع المقبولة"
              description="إدارة طرق الدفع التي تقبلها"
              onClick={() => setActiveSection('payment-methods')}
            />
          </div>
        </div>

        {/* العمليات */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 mb-3">العمليات</h2>
          <div className="space-y-3">
            <SettingItem 
              icon={Clock}
              title="ساعات العمل"
              description="تحديد أوقات العمل والإجازات"
              onClick={() => setActiveSection('working-hours')}
            />
            <SettingItem 
              icon={Timer}
              title="إعدادات الحجز"
              description="الحد الأدنى للحجز، وقت الإلغاء"
              onClick={() => setActiveSection('booking-settings')}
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
              onClick={() => setActiveSection('security')}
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
              onClick={() => setActiveSection('help')}
            />
          </div>
        </div>

        {/* تسجيل الخروج */}
        <button 
          onClick={() => {
            if (confirm('هل تريد تسجيل الخروج؟')) {
              logout.mutate();
            }
          }}
          disabled={logout.isPending}
          className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl font-medium"
        >
          {logout.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <LogOut className="w-5 h-5" />
              تسجيل الخروج
            </>
          )}
        </button>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
