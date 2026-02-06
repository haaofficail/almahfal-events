import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, TrendingUp, DollarSign, Users, Calendar } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ADMIN_COLORS = {
  primary: "#1E40AF",
  secondary: "#64748B",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default function AdminReports() {
  const [reportType, setReportType] = useState("revenue");
  const [period, setPeriod] = useState("month");

  const stats = [
    { title: "إجمالي الإيرادات", value: "1,234,567 ر.س", icon: DollarSign, color: ADMIN_COLORS.success },
    { title: "إجمالي الحجوزات", value: "3,456", icon: Calendar, color: ADMIN_COLORS.primary },
    { title: "المستخدمون النشطون", value: "12,345", icon: Users, color: ADMIN_COLORS.secondary },
    { title: "معدل النمو", value: "+23.5%", icon: TrendingUp, color: ADMIN_COLORS.warning },
  ];

  const reports = [
    {
      id: 1,
      name: "تقرير الإيرادات الشهري",
      type: "revenue",
      period: "يناير 2026",
      generatedAt: "2026-02-01",
      size: "2.3 MB",
    },
    {
      id: 2,
      name: "تقرير الحجوزات الأسبوعي",
      type: "bookings",
      period: "الأسبوع 5",
      generatedAt: "2026-02-03",
      size: "1.8 MB",
    },
    {
      id: 3,
      name: "تقرير المستخدمين الشهري",
      type: "users",
      period: "يناير 2026",
      generatedAt: "2026-02-01",
      size: "3.1 MB",
    },
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: ADMIN_COLORS.primary }}>
            التقارير والإحصائيات
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            عرض وتحميل التقارير المالية والإحصائية
          </p>
        </div>

        <Button
          style={{ backgroundColor: ADMIN_COLORS.primary }}
          className="text-white hover:opacity-90"
          onClick={() => toast.success("جاري إنشاء التقرير...")}
        >
          <FileText className="w-4 h-4 ml-2" />
          إنشاء تقرير جديد
        </Button>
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
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="revenue">تقرير الإيرادات</SelectItem>
                <SelectItem value="bookings">تقرير الحجوزات</SelectItem>
                <SelectItem value="users">تقرير المستخدمين</SelectItem>
                <SelectItem value="providers">تقرير الموردين</SelectItem>
              </SelectContent>
            </Select>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">أسبوعي</SelectItem>
                <SelectItem value="month">شهري</SelectItem>
                <SelectItem value="quarter">ربع سنوي</SelectItem>
                <SelectItem value="year">سنوي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>التقارير المحفوظة</CardTitle>
          <CardDescription>جميع التقارير التي تم إنشاؤها مسبقاً</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right p-3 font-semibold">اسم التقرير</th>
                  <th className="text-right p-3 font-semibold">النوع</th>
                  <th className="text-right p-3 font-semibold">الفترة</th>
                  <th className="text-right p-3 font-semibold">تاريخ الإنشاء</th>
                  <th className="text-right p-3 font-semibold">الحجم</th>
                  <th className="text-right p-3 font-semibold">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{report.name}</td>
                    <td className="p-3">
                      <Badge variant="outline">
                        {report.type === "revenue"
                          ? "إيرادات"
                          : report.type === "bookings"
                          ? "حجوزات"
                          : "مستخدمون"}
                      </Badge>
                    </td>
                    <td className="p-3">{report.period}</td>
                    <td className="p-3 text-sm text-gray-600">{report.generatedAt}</td>
                    <td className="p-3 text-sm">{report.size}</td>
                    <td className="p-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toast.success("جاري تحميل التقرير...")}
                      >
                        <Download className="w-4 h-4 ml-1" />
                        تحميل
                      </Button>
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
