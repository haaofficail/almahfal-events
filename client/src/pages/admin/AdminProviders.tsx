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

  const stats = [
    { title: "إجمالي الموردين", value: "456", icon: Store, color: ADMIN_COLORS.primary },
    { title: "نشط", value: "389", icon: CheckCircle, color: ADMIN_COLORS.success },
    { title: "قيد المراجعة", value: "45", icon: Clock, color: ADMIN_COLORS.warning },
    { title: "معلق", value: "22", icon: XCircle, color: ADMIN_COLORS.danger },
  ];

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
    },
  ];

  const filteredProviders = providers.filter((provider) => {
    const matchesSearch =
      provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || provider.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container mx-auto p-6">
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
              <DialogDescription>أضف مورداً جديداً يدوياً إلى المنصة</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input placeholder="اسم المورد" />
              <Input placeholder="البريد الإلكتروني" type="email" />
              <Input placeholder="رقم الهاتف" />
              <Input placeholder="المدينة" />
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

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="بحث بالاسم أو البريد الإلكتروني..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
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
                    </td>
                    <td className="p-3 font-medium">{provider.revenue} ر.س</td>
                    <td className="p-3">{provider.bookings}</td>
                    <td className="p-3">
                      {provider.rating > 0 ? (
                        <span className="flex items-center gap-1">⭐ {provider.rating}</span>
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
                            onClick={() => toast.success("تم قبول المورد")}
                          >
                            قبول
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
