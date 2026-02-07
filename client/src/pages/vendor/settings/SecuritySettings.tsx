import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Shield, Key, Smartphone, Eye, EyeOff, Lock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function SecuritySettings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [settings, setSettings] = useState({
    twoFactorEnabled: false,
    loginNotifications: true,
    sessionTimeout: 30,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "خطأ",
        description: "كلمة المرور الجديدة غير متطابقة",
        variant: "destructive",
      });
      return;
    }
    
    if (passwordForm.newPassword.length < 8) {
      toast({
        title: "خطأ",
        description: "كلمة المرور يجب أن تكون 8 أحرف على الأقل",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "تم التحديث",
        description: "تم تغيير كلمة المرور بنجاح",
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle2FA = () => {
    if (!settings.twoFactorEnabled) {
      toast({
        title: "تفعيل التحقق بخطوتين",
        description: "سيتم إرسال رمز تحقق لرقم جوالك المسجل",
      });
    }
    setSettings(s => ({ ...s, twoFactorEnabled: !s.twoFactorEnabled }));
  };

  const securityScore = () => {
    let score = 0;
    if (settings.twoFactorEnabled) score += 40;
    if (settings.loginNotifications) score += 30;
    if (settings.sessionTimeout <= 30) score += 30;
    return score;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-100";
    if (score >= 50) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" dir="rtl">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/nasaq/dashboard">
              <button className="p-2 hover:bg-purple-50 rounded-xl transition-colors">
                <ArrowRight className="w-5 h-5 text-[var(--nasaq-primary)]" />
              </button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">الأمان والخصوصية</h1>
              <p className="text-sm text-gray-500">كلمة المرور، التحقق بخطوتين، وإعدادات الجلسة</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Security Score */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[var(--nasaq-primary)] rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">مستوى الأمان</p>
                  <p className="text-lg font-bold text-purple-700">
                    {securityScore() >= 80 ? "ممتاز" : securityScore() >= 50 ? "متوسط" : "ضعيف"}
                  </p>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-xl font-bold text-2xl ${getScoreColor(securityScore())}`}>
                {securityScore()}%
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Two-Factor Authentication */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-[var(--nasaq-primary)]" />
              التحقق بخطوتين
            </CardTitle>
            <CardDescription>أضف طبقة حماية إضافية لحسابك</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  settings.twoFactorEnabled ? "bg-green-100" : "bg-gray-100"
                }`}>
                  {settings.twoFactorEnabled ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  ) : (
                    <Lock className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">التحقق عبر SMS</h4>
                  <p className="text-sm text-gray-500">
                    {settings.twoFactorEnabled 
                      ? "مفعّل - سيُطلب رمز تحقق عند تسجيل الدخول" 
                      : "غير مفعّل - يُنصح بتفعيله لحماية حسابك"}
                  </p>
                </div>
              </div>
              <Switch
                checked={settings.twoFactorEnabled}
                onCheckedChange={handleToggle2FA}
              />
            </div>

            {!settings.twoFactorEnabled && (
              <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">تنبيه أمني</p>
                    <p>تفعيل التحقق بخطوتين يحمي حسابك حتى لو تم اختراق كلمة المرور</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Key className="w-5 h-5 text-[var(--nasaq-primary)]" />
              تغيير كلمة المرور
            </CardTitle>
            <CardDescription>قم بتحديث كلمة المرور بشكل دوري للحفاظ على أمان حسابك</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>كلمة المرور الحالية</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(f => ({ ...f, currentPassword: e.target.value }))}
                  placeholder="أدخل كلمة المرور الحالية"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>كلمة المرور الجديدة</Label>
              <Input
                type={showPassword ? "text" : "password"}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(f => ({ ...f, newPassword: e.target.value }))}
                placeholder="أدخل كلمة المرور الجديدة"
              />
              <p className="text-xs text-gray-500">يجب أن تكون 8 أحرف على الأقل</p>
            </div>

            <div className="space-y-2">
              <Label>تأكيد كلمة المرور الجديدة</Label>
              <Input
                type={showPassword ? "text" : "password"}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(f => ({ ...f, confirmPassword: e.target.value }))}
                placeholder="أعد إدخال كلمة المرور الجديدة"
              />
            </div>

            <Button 
              onClick={handlePasswordChange}
              disabled={isLoading || !passwordForm.currentPassword || !passwordForm.newPassword}
              className="bg-[var(--nasaq-primary)] hover:bg-purple-700"
            >
              {isLoading ? "جاري التحديث..." : "تحديث كلمة المرور"}
            </Button>
          </CardContent>
        </Card>

        {/* Login Notifications */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-[var(--nasaq-primary)]" />
              إعدادات الجلسة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
              <div>
                <h4 className="font-medium text-gray-900">إشعارات تسجيل الدخول</h4>
                <p className="text-sm text-gray-500">إرسال إشعار عند تسجيل الدخول من جهاز جديد</p>
              </div>
              <Switch
                checked={settings.loginNotifications}
                onCheckedChange={(checked) => setSettings(s => ({ ...s, loginNotifications: checked }))}
              />
            </div>

            <div className="p-4 rounded-xl border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">مهلة انتهاء الجلسة</h4>
                  <p className="text-sm text-gray-500">تسجيل الخروج تلقائياً بعد فترة عدم النشاط</p>
                </div>
              </div>
              <div className="flex gap-2">
                {[15, 30, 60, 120].map((minutes) => (
                  <button
                    key={minutes}
                    onClick={() => setSettings(s => ({ ...s, sessionTimeout: minutes }))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      settings.sessionTimeout === minutes
                        ? "bg-[var(--nasaq-primary)] text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {minutes < 60 ? `${minutes} دقيقة` : `${minutes / 60} ساعة`}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Sessions */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg">الأجهزة النشطة</CardTitle>
            <CardDescription>الأجهزة المسجل دخولها حالياً</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 rounded-xl bg-green-50 border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">الجهاز الحالي</p>
                    <p className="text-sm text-gray-500">Chrome على Windows • الرياض</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700">نشط الآن</Badge>
              </div>
            </div>
            
            <Button variant="outline" className="w-full mt-4 text-red-600 border-red-200 hover:bg-red-50">
              تسجيل الخروج من جميع الأجهزة
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
