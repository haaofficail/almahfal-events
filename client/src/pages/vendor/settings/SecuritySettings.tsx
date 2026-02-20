
import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail, LogIn, Smartphone, LogOut, Key } from "lucide-react";

export default function SecuritySettings() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { data: user, isLoading } = trpc.auth.me.useQuery();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const changePasswordMutation = trpc.authSimple.changePassword.useMutation({
    onSuccess: () => {
      toast({
        title: "تم بنجاح",
        description: "تم تغيير كلمة المرور بنجاح.",
      });
      setShowPasswordForm(false);
      setCurrentPassword("");
      setNewPassword("");
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message || "حدث خطأ أثناء تغيير كلمة المرور.",
        variant: "destructive",
      });
    },
  });

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول.",
        variant: "destructive",
      });
      return;
    }
    if (newPassword.length < 8) {
      toast({
        title: "خطأ",
        description: "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.",
        variant: "destructive",
      });
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  const logoutAllMutation = trpc.magicLink.logoutAll.useMutation({
    onSuccess: () => {
      toast({
        title: "تم التنفيذ",
        description: "تم تسجيل الخروج من جميع الأجهزة.",
      });
      navigate("/vendor/login");
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message || "تعذر تنفيذ العملية حالياً.",
        variant: "destructive",
      });
    },
  });

  const handleTwoFactorInfo = () => {
    toast({
      title: "غير متاح حالياً",
      description: "المصادقة الثنائية غير مفعلة في هذه النسخة الحالية.",
    });
  };

  if (isLoading) {
    return <div>جاري تحميل إعدادات الأمان...</div>;
  }

  if (!user) {
    return <div>لم يتم العثور على بيانات المستخدم.</div>;
  }

  return (
    <div dir="rtl" className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-[var(--nasaq-primary)]" />
            <span>إعدادات الأمان</span>
          </CardTitle>
          <CardDescription>إدارة إعدادات الأمان وتسجيل الدخول لحسابك.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-md border p-4">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 nasaq-text-sec" />
              <span className="font-medium">البريد الإلكتروني</span>
            </div>
            <span className="nasaq-text-primary">{user.email}</span>
          </div>
          <div className="flex items-center justify-between rounded-md border p-4">
            <div className="flex items-center gap-3">
              <LogIn className="h-5 w-5 nasaq-text-sec" />
              <span className="font-medium">آخر تسجيل دخول</span>
            </div>
            <span className="nasaq-text-primary">
              {(user as any).lastLogin ? new Date((user as any).lastLogin).toLocaleString('ar-SA') : 'غير متاح'}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-6 w-6 text-[var(--nasaq-primary)]" />
            <span>الأجهزة المتصلة</span>
          </CardTitle>
          <CardDescription>إدارة الأجهزة التي سجلت الدخول منها إلى حسابك.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Placeholder for connected devices list */}
          <div className="text-center nasaq-text-sec py-5">
            <p>لا توجد جلسات نشطة إضافية حالياً.</p>
            <p className="text-sm">يمكنك استخدام زر تسجيل الخروج من جميع الأجهزة عند الحاجة.</p>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Form */}
      {showPasswordForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-6 w-6 text-[var(--nasaq-primary)]" />
              <span>تغيير كلمة المرور</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الحالية"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الجديدة (8 أحرف على الأقل)"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleChangePassword}
                disabled={changePasswordMutation.isPending}
              >
                {changePasswordMutation.isPending ? "جاري التغيير..." : "تأكيد التغيير"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowPasswordForm(false);
                  setCurrentPassword("");
                  setNewPassword("");
                }}
              >
                إلغاء
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>إجراءات الأمان</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button variant="outline" onClick={() => setShowPasswordForm(!showPasswordForm)}>تغيير كلمة المرور</Button>
          <Button variant="outline" onClick={handleTwoFactorInfo}>المصادقة الثنائية (2FA)</Button>
          <Button variant="destructive" onClick={() => logoutAllMutation.mutate()} disabled={logoutAllMutation.isPending}>
            <LogOut className="ml-2 h-4 w-4" />
            {logoutAllMutation.isPending ? "جارٍ التنفيذ..." : "تسجيل الخروج من جميع الأجهزة"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
