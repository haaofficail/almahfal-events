import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Settings, Save, Globe, Bell, Shield, DollarSign } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ADMIN_COLORS = {
  primary: "#1E40AF",
  secondary: "#64748B",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default function AdminSettings() {
  const [siteName, setSiteName] = useState("منصة محفل");
  const [siteEmail, setSiteEmail] = useState("info@mahfal.com");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [autoApprove, setAutoApprove] = useState(false);
  const [commissionRate, setCommissionRate] = useState("15");

  const handleSave = () => {
    toast.success("تم حفظ الإعدادات بنجاح");
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: ADMIN_COLORS.primary }}>
            إعدادات النظام
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            إدارة إعدادات المنصة العامة
          </p>
        </div>

        <Button
          style={{ backgroundColor: ADMIN_COLORS.primary }}
          className="text-white hover:opacity-90"
          onClick={handleSave}
        >
          <Save className="w-4 h-4 ml-2" />
          حفظ التغييرات
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" style={{ color: ADMIN_COLORS.primary }} />
              <CardTitle>الإعدادات العامة</CardTitle>
            </div>
            <CardDescription>معلومات المنصة الأساسية</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="siteName">اسم المنصة</Label>
              <Input
                id="siteName"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="siteEmail">البريد الإلكتروني الرسمي</Label>
              <Input
                id="siteEmail"
                type="email"
                value={siteEmail}
                onChange={(e) => setSiteEmail(e.target.value)}
                className="mt-2"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="maintenance">وضع الصيانة</Label>
                <p className="text-sm text-gray-600 mt-1">
                  تعطيل الوصول للمنصة مؤقتاً للصيانة
                </p>
              </div>
              <Switch
                id="maintenance"
                checked={maintenanceMode}
                onCheckedChange={setMaintenanceMode}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5" style={{ color: ADMIN_COLORS.primary }} />
              <CardTitle>إعدادات الإشعارات</CardTitle>
            </div>
            <CardDescription>إدارة الإشعارات والتنبيهات</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="emailNotif">إشعارات البريد الإلكتروني</Label>
                <p className="text-sm text-gray-600 mt-1">
                  إرسال إشعارات للمستخدمين عبر البريد
                </p>
              </div>
              <Switch
                id="emailNotif"
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" style={{ color: ADMIN_COLORS.primary }} />
              <CardTitle>إعدادات الموافقات</CardTitle>
            </div>
            <CardDescription>إدارة عملية الموافقة على المحتوى</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="autoApprove">الموافقة التلقائية</Label>
                <p className="text-sm text-gray-600 mt-1">
                  الموافقة تلقائياً على الموردين والتقييمات الجديدة
                </p>
              </div>
              <Switch
                id="autoApprove"
                checked={autoApprove}
                onCheckedChange={setAutoApprove}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" style={{ color: ADMIN_COLORS.primary }} />
              <CardTitle>الإعدادات المالية</CardTitle>
            </div>
            <CardDescription>إدارة العمولات والرسوم</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="commission">نسبة العمولة (%)</Label>
              <Input
                id="commission"
                type="number"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="mt-2"
                min="0"
                max="100"
              />
              <p className="text-sm text-gray-600 mt-1">
                النسبة المئوية التي تأخذها المنصة من كل حجز
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
