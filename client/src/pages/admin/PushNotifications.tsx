/**
 * صفحة إدارة إشعارات التطبيق للأدمن
 * Push Notifications Management
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Bell, 
  Send, 
  Users, 
  Smartphone, 
  History, 
  BarChart3,
  Gift,
  Megaphone,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";

export default function PushNotificationsPage() {
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");
  const [broadcastTarget, setBroadcastTarget] = useState<"all" | "user" | "provider" | "admin">("all");
  
  const [promoTitle, setPromoTitle] = useState("");
  const [promoBody, setPromoBody] = useState("");
  const [promoTarget, setPromoTarget] = useState<"all" | "user" | "provider">("all");

  // الإحصائيات
  const { data: stats, isLoading: statsLoading } = trpc.pushNotifications.getNotificationsStats.useQuery();
  
  // سجل الإشعارات
  const { data: logsData, isLoading: logsLoading } = trpc.pushNotifications.getNotificationsLog.useQuery({
    page: 1,
    limit: 20,
  });

  // الأجهزة المسجلة
  const { data: devicesData, isLoading: devicesLoading } = trpc.pushNotifications.getRegisteredDevices.useQuery({
    page: 1,
    limit: 50,
  });

  // إرسال إشعار جماعي
  const sendBroadcastMutation = trpc.pushNotifications.sendBroadcast.useMutation({
    onSuccess: (result) => {
      toast.success(`تم إرسال الإشعار بنجاح! (${result.sentCount} مستلم)`);
      setBroadcastTitle("");
      setBroadcastBody("");
    },
    onError: (error) => {
      toast.error(`فشل في إرسال الإشعار: ${error.message}`);
    },
  });

  // إرسال عرض خاص
  const sendPromoMutation = trpc.pushNotifications.sendPromo.useMutation({
    onSuccess: (result) => {
      toast.success(`تم إرسال العرض بنجاح! (${result.sentCount} مستلم)`);
      setPromoTitle("");
      setPromoBody("");
    },
    onError: (error) => {
      toast.error(`فشل في إرسال العرض: ${error.message}`);
    },
  });

  const handleSendBroadcast = () => {
    if (!broadcastTitle.trim() || !broadcastBody.trim()) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }
    sendBroadcastMutation.mutate({
      title: broadcastTitle,
      body: broadcastBody,
      targetRole: broadcastTarget,
    });
  };

  const handleSendPromo = () => {
    if (!promoTitle.trim() || !promoBody.trim()) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }
    sendPromoMutation.mutate({
      title: promoTitle,
      body: promoBody,
      targetRole: promoTarget,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 ml-1" /> تم الإرسال</Badge>;
      case "failed":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 ml-1" /> فشل</Badge>;
      case "partial":
        return <Badge className="bg-yellow-500"><Clock className="h-3 w-3 ml-1" /> جزئي</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="h-3 w-3 ml-1" /> قيد الانتظار</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const typeMap: Record<string, { label: string; color: string }> = {
      booking_new: { label: "حجز جديد", color: "bg-blue-500" },
      booking_confirmed: { label: "تأكيد حجز", color: "bg-green-500" },
      booking_cancelled: { label: "إلغاء حجز", color: "bg-red-500" },
      payment_success: { label: "دفع ناجح", color: "bg-green-600" },
      payment_failed: { label: "فشل الدفع", color: "bg-red-600" },
      reminder: { label: "تذكير", color: "bg-purple-500" },
      subscription_expiring: { label: "انتهاء اشتراك", color: "bg-orange-500" },
      subscription_expired: { label: "اشتراك منتهي", color: "bg-red-700" },
      general: { label: "عام", color: "bg-gray-500" },
      promo: { label: "عرض", color: "bg-pink-500" },
    };
    const info = typeMap[type] || { label: type, color: "bg-gray-500" };
    return <Badge className={info.color}>{info.label}</Badge>;
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "ios":
        return "🍎";
      case "android":
        return "🤖";
      case "web":
        return "🌐";
      default:
        return "📱";
    }
  };

  return (
    <div className="container py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" />
            إدارة إشعارات التطبيق
          </h1>
          <p className="text-muted-foreground">
            إرسال إشعارات للمستخدمين ومتابعة الإحصائيات
          </p>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">الأجهزة المسجلة</CardTitle>
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeTokens || 0}</div>
            <p className="text-xs text-muted-foreground">
              من أصل {stats?.totalTokens || 0} جهاز
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إشعارات اليوم</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.sentToday || 0}</div>
            <p className="text-xs text-muted-foreground">
              إجمالي: {stats?.totalNotifications || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">iOS</CardTitle>
            <span className="text-lg">🍎</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.platformBreakdown?.ios || 0}</div>
            <p className="text-xs text-muted-foreground">جهاز نشط</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Android</CardTitle>
            <span className="text-lg">🤖</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.platformBreakdown?.android || 0}</div>
            <p className="text-xs text-muted-foreground">جهاز نشط</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="broadcast" className="space-y-4">
        <TabsList>
          <TabsTrigger value="broadcast" className="gap-2">
            <Megaphone className="h-4 w-4" />
            إشعار جماعي
          </TabsTrigger>
          <TabsTrigger value="promo" className="gap-2">
            <Gift className="h-4 w-4" />
            عرض خاص
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="h-4 w-4" />
            السجل
          </TabsTrigger>
          <TabsTrigger value="devices" className="gap-2">
            <Smartphone className="h-4 w-4" />
            الأجهزة
          </TabsTrigger>
        </TabsList>

        {/* إشعار جماعي */}
        <TabsContent value="broadcast">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="h-5 w-5" />
                إرسال إشعار جماعي
              </CardTitle>
              <CardDescription>
                أرسل إشعاراً لجميع المستخدمين أو فئة محددة
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>الفئة المستهدفة</Label>
                <Select value={broadcastTarget} onValueChange={(v) => setBroadcastTarget(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الجميع</SelectItem>
                    <SelectItem value="user">العملاء فقط</SelectItem>
                    <SelectItem value="provider">الموردين فقط</SelectItem>
                    <SelectItem value="admin">المسؤولين فقط</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>عنوان الإشعار</Label>
                <Input
                  placeholder="مثال: تحديث جديد متاح!"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  maxLength={255}
                />
              </div>

              <div className="space-y-2">
                <Label>نص الإشعار</Label>
                <Textarea
                  placeholder="اكتب نص الإشعار هنا..."
                  value={broadcastBody}
                  onChange={(e) => setBroadcastBody(e.target.value)}
                  rows={4}
                />
              </div>

              <Button 
                onClick={handleSendBroadcast} 
                disabled={sendBroadcastMutation.isPending}
                className="w-full"
              >
                {sendBroadcastMutation.isPending ? (
                  "جاري الإرسال..."
                ) : (
                  <>
                    <Send className="h-4 w-4 ml-2" />
                    إرسال الإشعار
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* عرض خاص */}
        <TabsContent value="promo">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="h-5 w-5" />
                إرسال عرض خاص
              </CardTitle>
              <CardDescription>
                أرسل عرضاً ترويجياً للمستخدمين
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>الفئة المستهدفة</Label>
                <Select value={promoTarget} onValueChange={(v) => setPromoTarget(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الجميع</SelectItem>
                    <SelectItem value="user">العملاء فقط</SelectItem>
                    <SelectItem value="provider">الموردين فقط</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>عنوان العرض</Label>
                <Input
                  placeholder="مثال: خصم 20% على جميع الحجوزات!"
                  value={promoTitle}
                  onChange={(e) => setPromoTitle(e.target.value)}
                  maxLength={255}
                />
              </div>

              <div className="space-y-2">
                <Label>تفاصيل العرض</Label>
                <Textarea
                  placeholder="اكتب تفاصيل العرض هنا..."
                  value={promoBody}
                  onChange={(e) => setPromoBody(e.target.value)}
                  rows={4}
                />
              </div>

              <Button 
                onClick={handleSendPromo} 
                disabled={sendPromoMutation.isPending}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
              >
                {sendPromoMutation.isPending ? (
                  "جاري الإرسال..."
                ) : (
                  <>
                    <Gift className="h-4 w-4 ml-2" />
                    إرسال العرض
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* السجل */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                سجل الإشعارات
              </CardTitle>
              <CardDescription>
                جميع الإشعارات المرسلة
              </CardDescription>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
              ) : logsData?.notifications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  لا توجد إشعارات مرسلة بعد
                </div>
              ) : (
                <div className="space-y-4">
                  {logsData?.notifications.map((log) => (
                    <div key={log.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{log.title}</h4>
                        <div className="flex gap-2">
                          {getTypeBadge(log.type)}
                          {getStatusBadge(log.status)}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{log.body}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {log.targetRole === "all" ? "الجميع" : 
                           log.targetRole === "user" ? "العملاء" :
                           log.targetRole === "provider" ? "الموردين" : 
                           log.userId ? `مستخدم #${log.userId}` : "غير محدد"}
                        </span>
                        <span>
                          ✅ {log.sentCount} | ❌ {log.failedCount}
                        </span>
                        <span>
                          {new Date(log.createdAt).toLocaleString("ar-SA")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* الأجهزة */}
        <TabsContent value="devices">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                الأجهزة المسجلة
              </CardTitle>
              <CardDescription>
                قائمة الأجهزة المسجلة لاستقبال الإشعارات
              </CardDescription>
            </CardHeader>
            <CardContent>
              {devicesLoading ? (
                <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
              ) : devicesData?.devices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  لا توجد أجهزة مسجلة بعد
                </div>
              ) : (
                <div className="space-y-2">
                  {devicesData?.devices.map((device) => (
                    <div key={device.id} className="flex items-center justify-between border rounded-lg p-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getPlatformIcon(device.platform)}</span>
                        <div>
                          <p className="font-medium">{device.deviceName || "جهاز غير مسمى"}</p>
                          <p className="text-xs text-muted-foreground">
                            مستخدم #{device.userId}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <Badge variant={device.isActive ? "default" : "secondary"}>
                          {device.isActive ? "نشط" : "غير نشط"}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          آخر استخدام: {device.lastUsedAt ? new Date(device.lastUsedAt).toLocaleDateString("ar-SA") : "غير معروف"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
