import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  ArrowLeft, User, Bell, Shield, HelpCircle, LogOut, 
  ChevronLeft, Phone, Mail, Lock, Eye, EyeOff,
  CreditCard, Heart, Gift, Loader2, Settings as SettingsIcon
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

// مكون عنصر الإعداد
function SettingItem({ icon: Icon, title, description, onClick, hasArrow = true, danger = false }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition-colors ${danger ? 'border border-red-100' : ''}`}
    >
      <div className={`w-12 h-12 rounded-xl ${danger ? 'bg-red-50' : 'bg-gray-100'} flex items-center justify-center`}>
        <Icon className={`w-6 h-6 ${danger ? 'text-red-500' : 'text-[var(--mahfal-primary)]'}`} />
      </div>
      <div className="flex-1 text-right">
        <p className={`font-medium ${danger ? 'text-red-600' : 'text-foreground'}`}>{title}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      {hasArrow && <ChevronLeft className={`w-5 h-5 ${danger ? 'text-red-400' : 'text-gray-400'}`} />}
    </button>
  );
}

// مكون التبديل
function SettingToggle({ icon: Icon, title, description, checked, onChange, disabled }: any) {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
        <Icon className="w-6 h-6 text-[var(--mahfal-primary)]" />
      </div>
      <div className="flex-1 text-right">
        <p className="font-medium text-foreground">{title}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}

export default function Settings() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const authLoading = !isAuthenticated && !user;
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  // جلب إعدادات الإشعارات
  const { data: notificationPrefs, isLoading: notifLoading, refetch: refetchNotif } = trpc.notifications.getMyPreferences.useQuery();
  
  // Mutations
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

  // التحقق من تسجيل الدخول
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6" dir="rtl">
        <div className="w-20 h-20 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center mb-6">
          <SettingsIcon className="w-10 h-10 text-[var(--mahfal-primary)]" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">الإعدادات</h1>
        <p className="text-gray-500 text-center mb-6">يرجى تسجيل الدخول للوصول إلى الإعدادات</p>
        <Link href="/auth/login">
          <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)] text-white rounded-xl px-8">
            تسجيل الدخول
          </Button>
        </Link>
      </div>
    );
  }

  // قسم إعدادات الإشعارات
  if (activeSection === 'notifications') {
    return (
      <div className="min-h-screen bg-background pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-foreground">إعدادات الإشعارات</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          {notifLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h3 className="font-bold text-foreground mb-4">إشعارات الحجوزات</h3>
                <div className="space-y-4">
                  <SettingToggle
                    icon={Bell}
                    title="إشعارات التطبيق"
                    description="استلام إشعارات داخل التطبيق"
                    checked={notificationPrefs?.inAppEnabled ?? true}
                    onChange={(checked: boolean) => updateNotifications.mutate({ inAppEnabled: checked })}
                  />
                  <SettingToggle
                    icon={Mail}
                    title="إشعارات البريد"
                    description="استلام إشعارات عبر البريد الإلكتروني"
                    checked={notificationPrefs?.emailEnabled ?? false}
                    onChange={(checked: boolean) => updateNotifications.mutate({ emailEnabled: checked })}
                  />
                  <SettingToggle
                    icon={Phone}
                    title="إشعارات SMS"
                    description="استلام رسائل نصية قصيرة"
                    checked={notificationPrefs?.smsEnabled ?? false}
                    onChange={(checked: boolean) => updateNotifications.mutate({ smsEnabled: checked })}
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm">
                <h3 className="font-bold text-foreground mb-4">أنواع الإشعارات</h3>
                <div className="space-y-4">
                  <SettingToggle
                    icon={CreditCard}
                    title="تحديثات الحجوزات"
                    description="إشعارات عند تأكيد أو إلغاء الحجز"
                    checked={notificationPrefs?.emailBookings ?? true}
                    onChange={(checked: boolean) => updateNotifications.mutate({ emailBookings: checked })}
                  />
                  <SettingToggle
                    icon={Gift}
                    title="العروض والخصومات"
                    description="إشعارات بالعروض الجديدة"
                    checked={notificationPrefs?.emailPromotions ?? true}
                    onChange={(checked: boolean) => updateNotifications.mutate({ emailPromotions: checked })}
                  />
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    );
  }

  // قسم الخصوصية والأمان
  if (activeSection === 'privacy') {
    return (
      <div className="min-h-screen bg-background pb-24" dir="rtl">
        <header className="bg-white sticky top-0 z-40 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveSection(null)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <h1 className="text-xl font-bold text-foreground">الخصوصية والأمان</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6 space-y-4">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h3 className="font-bold text-foreground mb-4">إعدادات الأمان</h3>
            <div className="space-y-3">
              <SettingItem
                icon={Lock}
                title="تغيير كلمة المرور"
                description="تحديث كلمة المرور الخاصة بك"
                onClick={() => {
                  if ((user as any)?.role === 'provider' || (user as any)?.role === 'vendor') {
                    navigate('/vendor/settings/security');
                    return;
                  }
                  toast.info('استخدم خيار نسيت كلمة المرور من شاشة تسجيل الدخول.');
                  navigate('/mahfal/auth/login');
                }}
              />
              <SettingItem
                icon={Shield}
                title="التحقق بخطوتين"
                description="إضافة طبقة أمان إضافية"
                onClick={() => {
                  if ((user as any)?.role === 'provider' || (user as any)?.role === 'vendor') {
                    navigate('/vendor/settings/security');
                    return;
                  }
                  toast.info('التحقق بخطوتين متاح حالياً عبر بوابة الموردين فقط.');
                }}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h3 className="font-bold text-foreground mb-4">الخصوصية</h3>
            <div className="space-y-3">
              <Link href="/privacy">
                <SettingItem
                  icon={Eye}
                  title="سياسة الخصوصية"
                  description="اطلع على سياسة الخصوصية"
                />
              </Link>
              <Link href="/terms">
                <SettingItem
                  icon={HelpCircle}
                  title="الشروط والأحكام"
                  description="اطلع على شروط الاستخدام"
                />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // الصفحة الرئيسية للإعدادات
  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => window.history.back()} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
            </button>
            <h1 className="text-xl font-bold text-foreground">الإعدادات</h1>
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* معلومات المستخدم */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
              <User className="w-8 h-8 text-[var(--mahfal-primary)]" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-foreground">{user.name || 'مستخدم'}</h2>
              <p className="text-sm text-gray-500">{user.phone || user.email || 'لا يوجد بيانات'}</p>
            </div>
            <Link href="/customer/profile">
              <Button variant="outline" size="sm" className="rounded-xl">
                تعديل
              </Button>
            </Link>
          </div>
        </div>

        {/* إعدادات الحساب */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-3 px-1">الحساب</h3>
          <div className="space-y-3">
            <Link href="/customer/profile">
              <SettingItem
                icon={User}
                title="الملف الشخصي"
                description="تعديل بياناتك الشخصية"
              />
            </Link>
            <SettingItem
              icon={Bell}
              title="الإشعارات"
              description="إدارة إعدادات الإشعارات"
              onClick={() => setActiveSection('notifications')}
            />
            <SettingItem
              icon={Shield}
              title="الخصوصية والأمان"
              description="إعدادات الأمان والخصوصية"
              onClick={() => setActiveSection('privacy')}
            />
          </div>
        </div>

        {/* روابط سريعة */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-3 px-1">روابط سريعة</h3>
          <div className="space-y-3">
            <Link href="/mahfal/bookings">
              <SettingItem
                icon={CreditCard}
                title="حجوزاتي"
                description="عرض جميع حجوزاتك"
              />
            </Link>
            <Link href="/loyalty">
              <SettingItem
                icon={Heart}
                title="برنامج الولاء"
                description="نقاطك ومكافآتك"
              />
            </Link>
            <Link href="/my-subscription">
              <SettingItem
                icon={Gift}
                title="اشتراكي"
                description="إدارة اشتراكك"
              />
            </Link>
          </div>
        </div>

        {/* المساعدة */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-3 px-1">المساعدة</h3>
          <div className="space-y-3">
            <Link href="/faq">
              <SettingItem
                icon={HelpCircle}
                title="الأسئلة الشائعة"
                description="إجابات على الأسئلة المتكررة"
              />
            </Link>
          </div>
        </div>

        {/* تسجيل الخروج */}
        <div className="pt-4">
          <SettingItem
            icon={LogOut}
            title="تسجيل الخروج"
            description="الخروج من حسابك"
            onClick={() => logout.mutate()}
            hasArrow={false}
            danger
          />
        </div>
      </main>
    </div>
  );
}
