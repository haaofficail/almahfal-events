import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { 
  Bell, Search, Send, Filter, Eye, Trash2, Download,
  AlertCircle, CheckCircle, Clock, Users, MessageSquare,
  TrendingUp, Mail, Smartphone, Globe, Plus, X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

const NOTIFICATION_TYPES = [
  { value: "booking_created", label: "حجز جديد", color: "bg-[var(--admin-primary)]" },
  { value: "booking_confirmed", label: "تأكيد حجز", color: "bg-[var(--admin-primary)]" },
  { value: "booking_cancelled", label: "إلغاء حجز", color: "bg-[var(--admin-primary)]" },
  { value: "payment_success", label: "دفع ناجح", color: "bg-[var(--admin-primary)]" },
  { value: "payment_failed", label: "فشل دفع", color: "bg-[var(--admin-primary)]" },
  { value: "promotion", label: "عرض ترويجي", color: "bg-[var(--admin-primary)]" },
  { value: "announcement", label: "إعلان", color: "bg-[var(--admin-primary)]" },
  { value: "system", label: "نظام", color: "bg-[var(--admin-primary)]" },
  { value: "custom", label: "مخصص", color: "bg-[var(--admin-primary)]" },
];

const PRIORITY_LABELS = {
  low: { label: "منخفضة", color: "text-[var(--admin-text-secondary)]" },
  medium: { label: "متوسطة", color: "text-[var(--admin-primary)]" },
  high: { label: "عالية", color: "text-[var(--admin-primary)]" },
  urgent: { label: "عاجلة", color: "text-[var(--admin-primary)]" },
};

export default function AdminNotifications() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sendDialog, setSendDialog] = useState(false);
  
  // Send notification form
  const [notificationForm, setNotificationForm] = useState({
    title: "",
    message: "",
    type: "custom" as const,
    priority: "medium" as const,
    channels: [] as ("email" | "whatsapp" | "sms" | "in_app")[],
    targetAudience: "all" as "all" | "customers" | "vendors",
  });

  // Queries
  const { data: notifications, isLoading, refetch } = trpc.admin.getAllNotifications.useQuery();
  const { data: stats } = trpc.admin.getNotificationsStats.useQuery();

  // Mutations
  const sendNotification = trpc.admin.sendNotification.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال الإشعار بنجاح");
      setSendDialog(false);
      setNotificationForm({
        title: "",
        message: "",
        type: "custom",
        priority: "medium",
        channels: [],
        targetAudience: "all",
      });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل إرسال الإشعار");
    },
  });

  const deleteNotification = trpc.admin.deleteNotification.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الإشعار بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف الإشعار");
    },
  });

  // Filter notifications
  const filteredNotifications = notifications?.filter((notification) => {
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || notification.type === typeFilter;
    const matchesPriority = priorityFilter === "all" || notification.priority === priorityFilter;
    
    return matchesSearch && matchesType && matchesPriority;
  });

  const handleSendNotification = () => {
    if (!notificationForm.title.trim() || !notificationForm.message.trim()) {
      toast.error("يرجى إدخال العنوان والرسالة");
      return;
    }

    if (notificationForm.channels.length === 0) {
      toast.error("يرجى اختيار قناة إرسال واحدة على الأقل");
      return;
    }

    sendNotification.mutate(notificationForm);
  };

  const handleDelete = (notificationId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا الإشعار؟")) {
      deleteNotification.mutate({ notificationId });
    }
  };

  const handleExport = () => {
    if (!filteredNotifications || filteredNotifications.length === 0) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }

    const csv = [
      ["ID", "العنوان", "النوع", "الأولوية", "المستخدم", "مقروء", "التاريخ"].join(","),
      ...filteredNotifications.map(n => [
        n.id,
        `"${n.title}"`,
        n.type,
        n.priority,
        n.userId,
        n.isRead ? "نعم" : "لا",
        new Date(n.createdAt).toLocaleDateString('ar-SA')
      ].join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `notifications_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success("تم تصدير البيانات بنجاح");
  };

  const toggleChannel = (channel: "email" | "whatsapp" | "sms" | "in_app") => {
    setNotificationForm(prev => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((c): c is typeof channel => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-spin mx-auto mb-4 text-[var(--admin-primary)]" />
          <p className="text-[var(--admin-text-muted)]">جارٍ تحميل الإشعارات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">إدارة الإشعارات</h1>
          <p className="text-[var(--admin-text-muted)] mt-2">
            عرض وإرسال الإشعارات للمستخدمين
          </p>
        </div>
        <Button onClick={() => setSendDialog(true)}>
          <Send className="w-4 h-4 ml-2" />
          إرسال إشعار
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">إجمالي الإشعارات</p>
                <p className="text-2xl font-bold mt-1">{toArabicNumber(stats.total)}</p>
              </div>
              <Bell className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">تم قراءتها</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.read)}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">غير مقروءة</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.unread)}</p>
              </div>
              <AlertCircle className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">اليوم</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.today)}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-card rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="بحث في الإشعارات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="النوع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأنواع</SelectItem>
              {NOTIFICATION_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="الأولوية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأولويات</SelectItem>
              <SelectItem value="low">منخفضة</SelectItem>
              <SelectItem value="medium">متوسطة</SelectItem>
              <SelectItem value="high">عالية</SelectItem>
              <SelectItem value="urgent">عاجلة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <p className="text-sm text-[var(--admin-text-muted)]">
            عرض {toArabicNumber(filteredNotifications?.length || 0)} من {toArabicNumber(notifications?.length || 0)} إشعار
          </p>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="w-4 h-4 ml-2" />
            تصدير CSV
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      {filteredNotifications && filteredNotifications.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredNotifications.map((notification) => {
            const typeInfo = NOTIFICATION_TYPES.find(t => t.value === notification.type);
            const priorityInfo = PRIORITY_LABELS[notification.priority];
            
            return (
              <div key={notification.id} className="bg-card rounded-lg border p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{notification.title}</h3>
                      {typeInfo && (
                        <Badge className={typeInfo.color + " text-white"}>
                          {typeInfo.label}
                        </Badge>
                      )}
                      <Badge variant="outline" className={priorityInfo.color}>
                        {priorityInfo.label}
                      </Badge>
                      {notification.isRead && (
                        <Badge variant="secondary">
                          <CheckCircle className="w-3 h-3 ml-1" />
                          مقروء
                        </Badge>
                      )}
                    </div>

                    <p className="text-[var(--admin-text-muted)] mb-3">{notification.message}</p>

                    <div className="flex items-center gap-4 text-sm text-[var(--admin-text-muted)]">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        مستخدم #{toArabicNumber(notification.userId)}
                      </span>
                      <span>•</span>
                      <span>{new Date(notification.createdAt).toLocaleDateString('ar-SA')}</span>
                      <span>{new Date(notification.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {notification.channels && (
                      <div className="flex items-center gap-2 mt-2">
                        {JSON.parse(notification.channels).map((channel: string) => (
                          <Badge key={channel} variant="outline" className="text-xs">
                            {channel === 'in_app' && <Bell className="w-3 h-3 ml-1" />}
                            {channel === 'email' && <Mail className="w-3 h-3 ml-1" />}
                            {channel === 'whatsapp' && <MessageSquare className="w-3 h-3 ml-1" />}
                            {channel === 'sms' && <Smartphone className="w-3 h-3 ml-1" />}
                            {channel}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(notification.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-card rounded-lg border">
          <Bell className="w-16 h-16 mx-auto mb-4 text-[var(--admin-text-muted)] opacity-20" />
          <h3 className="text-lg font-semibold mb-2">لا توجد إشعارات</h3>
          <p className="text-[var(--admin-text-muted)]">
            {searchQuery || typeFilter !== "all" || priorityFilter !== "all"
              ? "لم يتم العثور على نتائج مطابقة للفلاتر المحددة"
              : "لا توجد إشعارات مسجلة في النظام حالياً"}
          </p>
        </div>
      )}

      {/* Send Notification Dialog */}
      <Dialog open={sendDialog} onOpenChange={setSendDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>إرسال إشعار جديد</DialogTitle>
            <DialogDescription>
              إرسال إشعار للمستخدمين عبر قنوات متعددة
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">العنوان *</Label>
              <Input
                id="title"
                placeholder="عنوان الإشعار"
                value={notificationForm.title}
                onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">الرسالة *</Label>
              <Textarea
                id="message"
                placeholder="نص الإشعار"
                value={notificationForm.message}
                onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">النوع</Label>
                <Select 
                  value={notificationForm.type} 
                  onValueChange={(value: any) => setNotificationForm({ ...notificationForm, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NOTIFICATION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">الأولوية</Label>
                <Select 
                  value={notificationForm.priority} 
                  onValueChange={(value: any) => setNotificationForm({ ...notificationForm, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="urgent">عاجلة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>قنوات الإرسال *</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "in_app", label: "داخل التطبيق", icon: Bell },
                  { value: "email", label: "البريد الإلكتروني", icon: Mail },
                  { value: "whatsapp", label: "واتساب", icon: MessageSquare },
                  { value: "sms", label: "رسالة نصية", icon: Smartphone },
                ].map((channel) => (
                  <div key={channel.value} className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id={channel.value}
                      checked={notificationForm.channels.includes(channel.value as any)}
                      onCheckedChange={() => toggleChannel(channel.value as "email" | "whatsapp" | "sms" | "in_app")}
                    />
                    <label
                      htmlFor={channel.value}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2 cursor-pointer"
                    >
                      <channel.icon className="w-4 h-4" />
                      {channel.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target">المستهدفون</Label>
              <Select 
                value={notificationForm.targetAudience} 
                onValueChange={(value: any) => setNotificationForm({ ...notificationForm, targetAudience: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المستخدمين</SelectItem>
                  <SelectItem value="vendors">الموردين فقط</SelectItem>
                  <SelectItem value="customers">العملاء فقط</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSendDialog(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSendNotification} disabled={sendNotification.isPending}>
              <Send className="w-4 h-4 ml-2" />
              إرسال
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
