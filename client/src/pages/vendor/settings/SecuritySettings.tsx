
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail, LogIn, Smartphone, LogOut } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

export default function SecuritySettings() {
  const { toast } = useToast();
  const { data: user, isLoading } = trpc.auth.me.useQuery();

  const handleComingSoon = () => {
    toast({
      title: "قريباً",
      description: "هذه الميزة قيد التطوير وستكون متاحة قريباً.",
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
            <p>لا توجد أجهزة متصلة حالياً.</p>
            <p className="text-sm">سيتم عرض قائمة الأجهزة هنا عند توفر الميزة.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>إجراءات الأمان</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button variant="outline" onClick={handleComingSoon}>تغيير كلمة المرور</Button>
          <Button variant="outline" onClick={handleComingSoon}>تفعيل المصادقة الثنائية (2FA)</Button>
          <Button variant="destructive" onClick={handleComingSoon}>
            <LogOut className="ml-2 h-4 w-4" />
            تسجيل الخروج من جميع الأجهزة
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
