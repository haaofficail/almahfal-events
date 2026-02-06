import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Activity, 
  User, 
  Calendar, 
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Plus,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

// Mock data for activity log
const mockActivities = [
  {
    id: 1,
    type: "user_created",
    user: "أحمد محمد",
    action: "إنشاء حساب جديد",
    details: "تم إنشاء حساب عميل جديد",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    status: "success",
    ip: "192.168.1.100"
  },
  {
    id: 2,
    type: "booking_created",
    user: "سارة أحمد",
    action: "حجز جديد",
    details: "حجز قاعة الملكية لحفل زفاف",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    status: "success",
    ip: "192.168.1.101"
  },
  {
    id: 3,
    type: "offer_updated",
    user: "محمد علي (مورد)",
    action: "تحديث عرض",
    details: "تعديل سعر خدمة التصوير",
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    status: "success",
    ip: "192.168.1.102"
  },
  {
    id: 4,
    type: "login_failed",
    user: "مستخدم غير معروف",
    action: "محاولة تسجيل دخول فاشلة",
    details: "كلمة مرور خاطئة",
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    status: "error",
    ip: "192.168.1.103"
  },
  {
    id: 5,
    type: "event_created",
    user: "فاطمة خالد",
    action: "إنشاء مناسبة",
    details: "مناسبة: حفل تخرج 2026",
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    status: "success",
    ip: "192.168.1.104"
  },
  {
    id: 6,
    type: "payment_completed",
    user: "عبدالله سعيد",
    action: "دفع فاتورة",
    details: "دفع 5000 ريال لحجز رقم #1234",
    timestamp: new Date(Date.now() - 1000 * 60 * 90),
    status: "success",
    ip: "192.168.1.105"
  },
  {
    id: 7,
    type: "offer_deleted",
    user: "Admin",
    action: "حذف عرض",
    details: "حذف عرض مخالف للشروط",
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    status: "warning",
    ip: "192.168.1.1"
  },
  {
    id: 8,
    type: "user_updated",
    user: "نورة محمد",
    action: "تحديث الملف الشخصي",
    details: "تحديث رقم الهاتف والعنوان",
    timestamp: new Date(Date.now() - 1000 * 60 * 150),
    status: "success",
    ip: "192.168.1.106"
  }
];

const activityTypes = [
  { value: "all", label: "جميع الأنشطة" },
  { value: "user_created", label: "إنشاء حساب" },
  { value: "booking_created", label: "حجز جديد" },
  { value: "offer_updated", label: "تحديث عرض" },
  { value: "event_created", label: "إنشاء مناسبة" },
  { value: "payment_completed", label: "دفع فاتورة" },
  { value: "login_failed", label: "محاولة دخول فاشلة" },
];

const statusTypes = [
  { value: "all", label: "جميع الحالات" },
  { value: "success", label: "نجاح" },
  { value: "error", label: "خطأ" },
  { value: "warning", label: "تحذير" },
];

export default function AdminActivityLog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activityFilter, setActivityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredActivities = mockActivities.filter(activity => {
    const matchesSearch = activity.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = activityFilter === "all" || activity.type === activityFilter;
    const matchesStatus = statusFilter === "all" || activity.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      success: "default",
      error: "destructive",
      warning: "secondary"
    };
    const labels: Record<string, string> = {
      success: "نجاح",
      error: "خطأ",
      warning: "تحذير"
    };
    return <Badge variant={variants[status] || "default"}>{labels[status] || status}</Badge>;
  };

  return (
    <div className="container mx-auto p-6" dir="rtl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">سجل النشاط</h1>
        <p className="text-gray-600">تتبع جميع العمليات والأنشطة على المنصة</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الأنشطة</p>
                <p className="text-2xl font-bold">{mockActivities.length}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">نجاح</p>
                <p className="text-2xl font-bold text-green-600">
                  {mockActivities.filter(a => a.status === "success").length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">أخطاء</p>
                <p className="text-2xl font-bold text-red-600">
                  {mockActivities.filter(a => a.status === "error").length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">تحذيرات</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {mockActivities.filter(a => a.status === "warning").length}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="بحث في الأنشطة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>

            <Select value={activityFilter} onValueChange={setActivityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="نوع النشاط" />
              </SelectTrigger>
              <SelectContent>
                {activityTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                {statusTypes.map(status => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              تصدير CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Log Table */}
      <Card>
        <CardHeader>
          <CardTitle>سجل الأنشطة ({filteredActivities.length})</CardTitle>
          <CardDescription>
            آخر تحديث: {format(new Date(), "PPpp", { locale: ar })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(activity.status)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-900">{activity.action}</h4>
                      <p className="text-sm text-gray-600 mt-1">{activity.details}</p>
                    </div>
                    {getStatusBadge(activity.status)}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      <span>{activity.user}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{format(activity.timestamp, "PPpp", { locale: ar })}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>IP: {activity.ip}</span>
                    </div>
                  </div>
                </div>

                <Button variant="ghost" size="sm">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {filteredActivities.length === 0 && (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">لا توجد أنشطة مطابقة للفلاتر</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
