import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bell, Plus, Send, Users, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ألوان Admin المحايدة الاحترافية
const ADMIN_COLORS = {
  primary: "#1E40AF", // أزرق غامق
  secondary: "#64748B", // رمادي محايد
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default function AdminNotifications() {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetType, setTargetType] = useState("all");

  // بيانات وهمية للإحصائيات
  const stats = [
    {
      title: "إجمالي الإشعارات",
      value: "1,234",
      icon: Bell,
      color: ADMIN_COLORS.primary,
    },
    {
      title: "المرسلة اليوم",
      value: "45",
      icon: Send,
      color: ADMIN_COLORS.success,
    },
    {
      title: "قيد الانتظار",
      value: "12",
      icon: Clock,
      color: ADMIN_COLORS.warning,
    },
    {
      title: "المستلمون",
      value: "3,456",
      icon: Users,
      color: ADMIN_COLORS.secondary,
    },
  ];

  // بيانات وهمية للإشعارات
  const notifications = [
    {
      id: 1,
      title: "عرض خاص لموسم الصيف",
      message: "احصل على خصم 20% على جميع الحجوزات",
      target: "all",
      status: "sent",
      recipients: 1234,
      sentAt: "2026-02-06 10:30",
    },
    {
      id: 2,
      title: "تحديث في شروط الخدمة",
      message: "تم تحديث شروط الخدمة، يرجى المراجعة",
      target: "vendors",
      status: "sent",
      recipients: 456,
      sentAt: "2026-02-05 14:15",
    },
    {
      id: 3,
      title: "تذكير بالحجز القادم",
      message: "حجزك القادم بعد 3 أيام",
      target: "customers",
      status: "pending",
      recipients: 89,
      sentAt: "-",
    },
  ];

  const handleSend = () => {
    if (!title || !message) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    toast.success("تم إرسال الإشعار بنجاح");
    setIsOpen(false);
    setTitle("");
    setMessage("");
    setTargetType("all");
  };

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: ADMIN_COLORS.primary }}>
            إدارة الإشعارات
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            إرسال وإدارة الإشعارات للمستخدمين ومقدمي الخدمات
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              style={{ backgroundColor: ADMIN_COLORS.primary }}
              className="text-white hover:opacity-90"
            >
              <Plus className="w-4 h-4 ml-2" />
              إشعار جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>إرسال إشعار جديد</DialogTitle>
              <DialogDescription>
                أرسل إشعاراً لجميع المستخدمين أو فئة محددة
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium mb-2 block">العنوان</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="عنوان الإشعار"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">الرسالة</label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="محتوى الإشعار"
                  rows={4}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">المستهدفون</label>
                <Select value={targetType} onValueChange={setTargetType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الجميع</SelectItem>
                    <SelectItem value="customers">العملاء فقط</SelectItem>
                    <SelectItem value="vendors">الموردون فقط</SelectItem>
                    <SelectItem value="admins">المسؤولون فقط</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                إلغاء
              </Button>
              <Button
                style={{ backgroundColor: ADMIN_COLORS.primary }}
                className="text-white"
                onClick={handleSend}
              >
                <Send className="w-4 h-4 ml-2" />
                إرسال
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Notifications Table */}
      <Card>
        <CardHeader>
          <CardTitle>سجل الإشعارات</CardTitle>
          <CardDescription>جميع الإشعارات المرسلة والمجدولة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right p-3 font-semibold">العنوان</th>
                  <th className="text-right p-3 font-semibold">الرسالة</th>
                  <th className="text-right p-3 font-semibold">المستهدفون</th>
                  <th className="text-right p-3 font-semibold">الحالة</th>
                  <th className="text-right p-3 font-semibold">المستلمون</th>
                  <th className="text-right p-3 font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((notif) => (
                  <tr key={notif.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{notif.title}</td>
                    <td className="p-3 text-sm text-gray-600 max-w-xs truncate">
                      {notif.message}
                    </td>
                    <td className="p-3">
                      <Badge variant="outline">
                        {notif.target === "all"
                          ? "الجميع"
                          : notif.target === "vendors"
                          ? "الموردون"
                          : "العملاء"}
                      </Badge>
                    </td>
                    <td className="p-3">
                      {notif.status === "sent" ? (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.success }}
                        >
                          <CheckCircle className="w-3 h-3 ml-1" />
                          مرسل
                        </Badge>
                      ) : (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.warning }}
                        >
                          <Clock className="w-3 h-3 ml-1" />
                          قيد الانتظار
                        </Badge>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" style={{ color: ADMIN_COLORS.secondary }} />
                        {notif.recipients}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-gray-600">{notif.sentAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
