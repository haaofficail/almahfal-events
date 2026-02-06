import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Store, Plus, Search, CheckCircle, XCircle, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ألوان Admin المحايدة الاحترافية
const ADMIN_COLORS = {
  primary: "#1E40AF",
  secondary: "#64748B",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default function AdminProviders() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // بيانات وهمية للإحصائيات
  const stats = [
    {
      title: "إجمالي الموردين",
      value: "456",
      icon: Store,
      color: ADMIN_COLORS.primary,
    },
    {
      title: "نشط",
      value: "389",
      icon: CheckCircle,
      color: ADMIN_COLORS.success,
    },
    {
      title: "قيد المراجعة",
      value: "45",
      icon: Clock,
      color: ADMIN_COLORS.warning,
    },
    {
      title: "معلق",
      value: "22",
      icon: XCircle,
      color: ADMIN_COLORS.danger,
    },
  ];

  // بيانات وهمية للموردين
  const providers = [
    {
      id: 1,
      name: "قاعة الأمير للاحتفالات",
      email: "prince@hall.com",
      phone: "+966 50 123 4567",
      city: "الرياض",
      status: "active",
      revenue: "125,000",
      bookings: 45,
      rating: 4.8,
      joinedAt: "2025-01-15",
    },
    {
      id: 2,
      name: "مطعم الذواقة",
      email: "gourmet@restaurant.com",
      phone: "+966 55 987 6543",
      city: "جدة",
      status: "active",
      revenue: "89,500",
      bookings: 32,
      rating: 4.6,
      joinedAt: "2025-02-01",
    },
    {
      id: 3,
      name: "استديو التصوير الاحترافي",
      email: "photo@studio.com",
      phone: "+966 54 456 7890",
      city: "الدمام",
      status: "pending",
      revenue: "0",
      bookings: 0,
      rating: 0,
      joinedAt: "2026-02-05",
    },
    {
      id: 4,
      name: "شركة الإضاءة والصوت",
      email: "sound@light.com",
      phone: "+966 56 321 9876",
      city: "الرياض",
      status: "suspended",
      revenue: "45,000",
      bookings: 18,
      rating: 3.9,
      joinedAt: "2024-11-20",
    },
  ];

  const filteredProviders = providers.filter((provider) => {
    const matchesSearch =
      provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || provider.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = (id: number) => {
    toast.success("تم قبول المورد بنجاح");
  };

  const handleSuspend = (id: number) => {
    toast.success("تم تعليق المورد");
  };

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: ADMIN_COLORS.primary }}>
            إدارة مقدمي الخدمات
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            عرض وإدارة جميع مقدمي الخدمات والموردين
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              style={{ backgroundColor: ADMIN_COLORS.primary }}
              className="text-white hover:opacity-90"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة مورد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>إضافة مورد جديد</DialogTitle>
              <DialogDescription>
                أضف مورداً جديداً يدوياً إلى المنصة
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input placeholder="اسم المورد" />
              <Input placeholder="البريد الإلكتروني" type="email" />
              <Input placeholder="رقم الهاتف" />
              <Input placeholder="المدينة" />
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="نوع الخدمة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hall">قاعة احتفالات</SelectItem>
                  <SelectItem value="catering">تقديم طعام</SelectItem>
                  <SelectItem value="photography">تصوير</SelectItem>
                  <SelectItem value="decoration">تزيين</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                إلغاء
              </Button>
              <Button
                style={{ backgroundColor: ADMIN_COLORS.primary }}
                className="text-white"
                onClick={() => {
                  toast.success("تم إضافة المورد بنجاح");
                  setIsOpen(false);
                }}
              >
                إضافة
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

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="بحث بالاسم أو البريد الإلكتروني..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="pending">قيد المراجعة</SelectItem>
                <SelectItem value="suspended">معلق</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Providers Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الموردين</CardTitle>
          <CardDescription>
            عرض {filteredProviders.length} من {providers.length} مورد
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right p-3 font-semibold">المورد</th>
                  <th className="text-right p-3 font-semibold">المدينة</th>
                  <th className="text-right p-3 font-semibold">الحالة</th>
                  <th className="text-right p-3 font-semibold">الإيرادات</th>
                  <th className="text-right p-3 font-semibold">الحجوزات</th>
                  <th className="text-right p-3 font-semibold">التقييم</th>
                  <th className="text-right p-3 font-semibold">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredProviders.map((provider) => (
                  <tr key={provider.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{provider.name}</p>
                        <p className="text-sm text-gray-600">{provider.email}</p>
                        <p className="text-xs text-gray-500">{provider.phone}</p>
                      </div>
                    </td>
                    <td className="p-3">{provider.city}</td>
                    <td className="p-3">
                      {provider.status === "active" && (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.success }}
                        >
                          <CheckCircle className="w-3 h-3 ml-1" />
                          نشط
                        </Badge>
                      )}
                      {provider.status === "pending" && (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.warning }}
                        >
                          <Clock className="w-3 h-3 ml-1" />
                          قيد المراجعة
                        </Badge>
                      )}
                      {provider.status === "suspended" && (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.danger }}
                        >
                          <XCircle className="w-3 h-3 ml-1" />
                          معلق
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 font-medium">{provider.revenue} ر.س</td>
                    <td className="p-3">{provider.bookings}</td>
                    <td className="p-3">
                      {provider.rating > 0 ? (
                        <span className="flex items-center gap-1">
                          ⭐ {provider.rating}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        {provider.status === "pending" && (
                          <Button
                            size="sm"
                            style={{ backgroundColor: ADMIN_COLORS.success }}
                            className="text-white"
                            onClick={() => handleApprove(provider.id)}
                          >
                            قبول
                          </Button>
                        )}
                        {provider.status === "active" && (
                          <Button
                            size="sm"
                            variant="outline"
                            style={{ borderColor: ADMIN_COLORS.danger, color: ADMIN_COLORS.danger }}
                            onClick={() => handleSuspend(provider.id)}
                          >
                            تعليق
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          عرض
                        </Button>
                      </div>
                    </td>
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
