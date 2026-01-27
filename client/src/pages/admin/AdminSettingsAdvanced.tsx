/**
 * صفحة إعدادات النظام المتقدمة
 * Advanced System Settings Page
 */

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  Settings, Globe, DollarSign, Bell, Shield, Mail,
  Smartphone, CreditCard, Percent, Clock, Save, RefreshCw,
  Building2, Users, Calendar, FileText, Palette, Languages
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// مكون بطاقة الإعداد
function SettingCard({ 
  title, 
  description, 
  children 
}: { 
  title: string; 
  description?: string; 
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 border rounded-lg space-y-4">
      <div>
        <h4 className="font-medium">{title}</h4>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export default function AdminSettingsAdvanced() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("general");
  const [isSaving, setIsSaving] = useState(false);

  // جلب الإعدادات
  const { data: settings, refetch } = trpc.adminSettings.getAll.useQuery();
  const { data: commissionSettings } = trpc.adminFinanceAdvanced.getDashboard.useQuery();

  // حالة النماذج
  const [generalSettings, setGeneralSettings] = useState({
    siteName: '',
    siteNameAr: '',
    siteDescription: '',
    siteDescriptionAr: '',
    supportEmail: '',
    supportPhone: '',
    defaultLanguage: 'ar',
    defaultCurrency: 'SAR',
    timezone: 'Asia/Riyadh',
  });

  const [financeSettings, setFinanceSettings] = useState({
    defaultCommissionRate: 10,
    minWithdrawalAmount: 100,
    withdrawalHoldDays: 7,
    bankTransferFee: 0,
    enableInstantWithdrawal: false,
  });

  const [bookingSettings, setBookingSettings] = useState({
    allowInstantBooking: true,
    requireDeposit: true,
    defaultDepositPercentage: 25,
    cancellationPeriodHours: 24,
    autoConfirmBookings: false,
    sendBookingReminders: true,
    reminderHoursBefore: 24,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    enableEmailNotifications: true,
    enableSmsNotifications: false,
    enablePushNotifications: true,
    notifyOnNewBooking: true,
    notifyOnCancellation: true,
    notifyOnPayment: true,
    notifyOnReview: true,
  });

  const [securitySettings, setSecuritySettings] = useState({
    requireEmailVerification: true,
    requirePhoneVerification: false,
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    sessionTimeoutMinutes: 60,
    enableTwoFactor: false,
  });

  // تحميل الإعدادات
  useEffect(() => {
    if (settings) {
      const s = settings as any;
      setGeneralSettings({
        siteName: s.site_name || '',
        siteNameAr: s.site_name_ar || '',
        siteDescription: s.site_description || '',
        siteDescriptionAr: s.site_description_ar || '',
        supportEmail: s.support_email || '',
        supportPhone: s.support_phone || '',
        defaultLanguage: s.default_language || 'ar',
        defaultCurrency: s.default_currency || 'SAR',
        timezone: s.timezone || 'Asia/Riyadh',
      });
      setBookingSettings({
        allowInstantBooking: s.allow_instant_booking ?? true,
        requireDeposit: s.require_deposit ?? true,
        defaultDepositPercentage: s.default_deposit_percentage || 25,
        cancellationPeriodHours: s.cancellation_period_hours || 24,
        autoConfirmBookings: s.auto_confirm_bookings ?? false,
        sendBookingReminders: s.send_booking_reminders ?? true,
        reminderHoursBefore: s.reminder_hours_before || 24,
      });
      setNotificationSettings({
        enableEmailNotifications: s.enable_email_notifications ?? true,
        enableSmsNotifications: s.enable_sms_notifications ?? false,
        enablePushNotifications: s.enable_push_notifications ?? true,
        notifyOnNewBooking: s.notify_on_new_booking ?? true,
        notifyOnCancellation: s.notify_on_cancellation ?? true,
        notifyOnPayment: s.notify_on_payment ?? true,
        notifyOnReview: s.notify_on_review ?? true,
      });
      setSecuritySettings({
        requireEmailVerification: s.require_email_verification ?? true,
        requirePhoneVerification: s.require_phone_verification ?? false,
        maxLoginAttempts: s.max_login_attempts || 5,
        lockoutDurationMinutes: s.lockout_duration_minutes || 30,
        sessionTimeoutMinutes: s.session_timeout_minutes || 60,
        enableTwoFactor: s.enable_two_factor ?? false,
      });
    }
    if (commissionSettings) {
      // استخدام القيم الافتراضية حيث أن getDashboard لا يحتوي على هذه الخصائص
      setFinanceSettings({
        defaultCommissionRate: 10,
        minWithdrawalAmount: 100,
        withdrawalHoldDays: 7,
        bankTransferFee: 0,
        enableInstantWithdrawal: false,
      });
    }
  }, [settings, commissionSettings]);

  // Mutations
  const updateSettingsMutation = trpc.adminSettings.updateBatch.useMutation({
    onSuccess: () => {
      toast({ title: "تم حفظ الإعدادات بنجاح" });
      refetch();
      setIsSaving(false);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
      setIsSaving(false);
    }
  });

  const handleSave = () => {
    setIsSaving(true);
    const settingsArray = [
      ...Object.entries(generalSettings).map(([key, value]) => ({ key, value: String(value) })),
      ...Object.entries(bookingSettings).map(([key, value]) => ({ key, value: String(value) })),
      ...Object.entries(notificationSettings).map(([key, value]) => ({ key, value: String(value) })),
      ...Object.entries(securitySettings).map(([key, value]) => ({ key, value: String(value) })),
    ];
    updateSettingsMutation.mutate({ settings: settingsArray });
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">إعدادات النظام</h1>
          <p className="text-muted-foreground">تكوين إعدادات المنصة</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 ml-2" />
            تحديث
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="h-4 w-4 ml-2" />
            {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6 flex-wrap">
          <TabsTrigger value="general">
            <Settings className="h-4 w-4 ml-2" />
            عام
          </TabsTrigger>
          <TabsTrigger value="finance">
            <DollarSign className="h-4 w-4 ml-2" />
            المالية
          </TabsTrigger>
          <TabsTrigger value="bookings">
            <Calendar className="h-4 w-4 ml-2" />
            الحجوزات
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 ml-2" />
            الإشعارات
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 ml-2" />
            الأمان
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>الإعدادات العامة</CardTitle>
              <CardDescription>إعدادات الموقع الأساسية</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم الموقع (إنجليزي)</Label>
                  <Input 
                    value={generalSettings.siteName}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>اسم الموقع (عربي)</Label>
                  <Input 
                    value={generalSettings.siteNameAr}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteNameAr: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>وصف الموقع (عربي)</Label>
                <Textarea 
                  value={generalSettings.siteDescriptionAr}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, siteDescriptionAr: e.target.value })}
                />
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>البريد الإلكتروني للدعم</Label>
                  <Input 
                    type="email"
                    value={generalSettings.supportEmail}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, supportEmail: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>رقم هاتف الدعم</Label>
                  <Input 
                    value={generalSettings.supportPhone}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, supportPhone: e.target.value })}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>اللغة الافتراضية</Label>
                  <Select 
                    value={generalSettings.defaultLanguage}
                    onValueChange={(v) => setGeneralSettings({ ...generalSettings, defaultLanguage: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ar">العربية</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>العملة الافتراضية</Label>
                  <Select 
                    value={generalSettings.defaultCurrency}
                    onValueChange={(v) => setGeneralSettings({ ...generalSettings, defaultCurrency: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                      <SelectItem value="AED">درهم إماراتي (AED)</SelectItem>
                      <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>المنطقة الزمنية</Label>
                  <Select 
                    value={generalSettings.timezone}
                    onValueChange={(v) => setGeneralSettings({ ...generalSettings, timezone: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Riyadh">الرياض (GMT+3)</SelectItem>
                      <SelectItem value="Asia/Dubai">دبي (GMT+4)</SelectItem>
                      <SelectItem value="Asia/Kuwait">الكويت (GMT+3)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Finance Settings */}
        <TabsContent value="finance">
          <Card>
            <CardHeader>
              <CardTitle>الإعدادات المالية</CardTitle>
              <CardDescription>تكوين العمولات والمدفوعات</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <SettingCard title="نسبة العمولة الافتراضية" description="النسبة المقتطعة من كل حجز">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-24"
                    value={financeSettings.defaultCommissionRate}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, defaultCommissionRate: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">%</span>
                </div>
              </SettingCard>

              <SettingCard title="الحد الأدنى للسحب" description="أقل مبلغ يمكن للمورد سحبه">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-32"
                    value={financeSettings.minWithdrawalAmount}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, minWithdrawalAmount: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">ر.س</span>
                </div>
              </SettingCard>

              <SettingCard title="فترة الانتظار للسحب" description="عدد الأيام قبل إتاحة السحب بعد الحجز">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-24"
                    value={financeSettings.withdrawalHoldDays}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, withdrawalHoldDays: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">يوم</span>
                </div>
              </SettingCard>

              <SettingCard title="رسوم التحويل البنكي" description="الرسوم المقتطعة لكل عملية تحويل">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-24"
                    value={financeSettings.bankTransferFee}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, bankTransferFee: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">ر.س</span>
                </div>
              </SettingCard>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">السحب الفوري</h4>
                  <p className="text-sm text-muted-foreground">السماح للموردين بالسحب الفوري</p>
                </div>
                <Switch 
                  checked={financeSettings.enableInstantWithdrawal}
                  onCheckedChange={(checked) => setFinanceSettings({ ...financeSettings, enableInstantWithdrawal: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Booking Settings */}
        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات الحجوزات</CardTitle>
              <CardDescription>تكوين سلوك نظام الحجز</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">الحجز الفوري</h4>
                  <p className="text-sm text-muted-foreground">السماح بالحجز الفوري بدون موافقة المورد</p>
                </div>
                <Switch 
                  checked={bookingSettings.allowInstantBooking}
                  onCheckedChange={(checked) => setBookingSettings({ ...bookingSettings, allowInstantBooking: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">طلب عربون</h4>
                  <p className="text-sm text-muted-foreground">طلب عربون عند الحجز</p>
                </div>
                <Switch 
                  checked={bookingSettings.requireDeposit}
                  onCheckedChange={(checked) => setBookingSettings({ ...bookingSettings, requireDeposit: checked })}
                />
              </div>

              {bookingSettings.requireDeposit && (
                <SettingCard title="نسبة العربون الافتراضية">
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number"
                      className="w-24"
                      value={bookingSettings.defaultDepositPercentage}
                      onChange={(e) => setBookingSettings({ ...bookingSettings, defaultDepositPercentage: Number(e.target.value) })}
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                </SettingCard>
              )}

              <SettingCard title="فترة الإلغاء" description="المدة المسموحة للإلغاء قبل الموعد">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-24"
                    value={bookingSettings.cancellationPeriodHours}
                    onChange={(e) => setBookingSettings({ ...bookingSettings, cancellationPeriodHours: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">ساعة</span>
                </div>
              </SettingCard>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">إرسال تذكيرات</h4>
                  <p className="text-sm text-muted-foreground">إرسال تذكيرات قبل موعد الحجز</p>
                </div>
                <Switch 
                  checked={bookingSettings.sendBookingReminders}
                  onCheckedChange={(checked) => setBookingSettings({ ...bookingSettings, sendBookingReminders: checked })}
                />
              </div>

              {bookingSettings.sendBookingReminders && (
                <SettingCard title="وقت التذكير">
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number"
                      className="w-24"
                      value={bookingSettings.reminderHoursBefore}
                      onChange={(e) => setBookingSettings({ ...bookingSettings, reminderHoursBefore: Number(e.target.value) })}
                    />
                    <span className="text-muted-foreground">ساعة قبل الموعد</span>
                  </div>
                </SettingCard>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات الإشعارات</CardTitle>
              <CardDescription>تكوين قنوات وأنواع الإشعارات</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">قنوات الإشعارات</h4>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">البريد الإلكتروني</h4>
                      <p className="text-sm text-muted-foreground">إرسال إشعارات عبر البريد</p>
                    </div>
                  </div>
                  <Switch 
                    checked={notificationSettings.enableEmailNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, enableEmailNotifications: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">الرسائل النصية</h4>
                      <p className="text-sm text-muted-foreground">إرسال إشعارات عبر SMS</p>
                    </div>
                  </div>
                  <Switch 
                    checked={notificationSettings.enableSmsNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, enableSmsNotifications: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">الإشعارات الفورية</h4>
                      <p className="text-sm text-muted-foreground">إشعارات داخل التطبيق</p>
                    </div>
                  </div>
                  <Switch 
                    checked={notificationSettings.enablePushNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, enablePushNotifications: checked })}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">أنواع الإشعارات</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span>حجز جديد</span>
                    <Switch 
                      checked={notificationSettings.notifyOnNewBooking}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, notifyOnNewBooking: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span>إلغاء حجز</span>
                    <Switch 
                      checked={notificationSettings.notifyOnCancellation}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, notifyOnCancellation: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span>دفع جديد</span>
                    <Switch 
                      checked={notificationSettings.notifyOnPayment}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, notifyOnPayment: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span>تقييم جديد</span>
                    <Switch 
                      checked={notificationSettings.notifyOnReview}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, notifyOnReview: checked })}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات الأمان</CardTitle>
              <CardDescription>تكوين سياسات الأمان والحماية</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">التحقق من البريد الإلكتروني</h4>
                  <p className="text-sm text-muted-foreground">طلب تأكيد البريد عند التسجيل</p>
                </div>
                <Switch 
                  checked={securitySettings.requireEmailVerification}
                  onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, requireEmailVerification: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">التحقق من رقم الهاتف</h4>
                  <p className="text-sm text-muted-foreground">طلب تأكيد الهاتف عند التسجيل</p>
                </div>
                <Switch 
                  checked={securitySettings.requirePhoneVerification}
                  onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, requirePhoneVerification: checked })}
                />
              </div>

              <SettingCard title="الحد الأقصى لمحاولات الدخول" description="عدد المحاولات قبل قفل الحساب">
                <Input 
                  type="number"
                  className="w-24"
                  value={securitySettings.maxLoginAttempts}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, maxLoginAttempts: Number(e.target.value) })}
                />
              </SettingCard>

              <SettingCard title="مدة قفل الحساب" description="المدة بالدقائق بعد تجاوز المحاولات">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-24"
                    value={securitySettings.lockoutDurationMinutes}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, lockoutDurationMinutes: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">دقيقة</span>
                </div>
              </SettingCard>

              <SettingCard title="مهلة الجلسة" description="المدة قبل انتهاء الجلسة تلقائياً">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number"
                    className="w-24"
                    value={securitySettings.sessionTimeoutMinutes}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeoutMinutes: Number(e.target.value) })}
                  />
                  <span className="text-muted-foreground">دقيقة</span>
                </div>
              </SettingCard>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">المصادقة الثنائية</h4>
                  <p className="text-sm text-muted-foreground">تفعيل المصادقة الثنائية للمسؤولين</p>
                </div>
                <Switch 
                  checked={securitySettings.enableTwoFactor}
                  onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, enableTwoFactor: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
