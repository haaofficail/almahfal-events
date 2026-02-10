import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Users,
  Package,
  Download,
} from "lucide-react";

const COLORS = ["var(--green-500)", "var(--admin-primary)", "var(--yellow-500)", "var(--red-500)", "var(--color-primary-light)"];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<"week" | "month" | "year" | "custom">("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  // Calculate date range
  const getDateRange = () => {
    const end = new Date();
    let start = new Date();

    switch (dateRange) {
      case "week":
        start.setDate(end.getDate() - 7);
        break;
      case "month":
        start.setMonth(end.getMonth() - 1);
        break;
      case "year":
        start.setFullYear(end.getFullYear() - 1);
        break;
      case "custom":
        if (customStart && customEnd) {
          start = new Date(customStart);
          end.setTime(new Date(customEnd).getTime());
        }
        break;
    }

    return { startDate: start, endDate: end };
  };

  const { startDate, endDate } = getDateRange();

  const { data: report, isLoading } = trpc.reports.getFinancialReport.useQuery({
    startDate,
    endDate,
  });

  const { data: dailyRevenue } = trpc.reports.getDailyRevenue.useQuery({
    startDate,
    endDate,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--admin-accent)] mx-auto mb-4"></div>
          <p className="text-[var(--admin-text-muted)]">جاري تحميل التقارير...</p>
        </div>
      </div>
    );
  }

  const stats = report?.revenueStats;
  const trends = report?.trends;

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">التقارير المالية</h1>
          <p className="text-[var(--admin-text-muted)] mt-1">
            تحليل شامل للإيرادات والأداء
          </p>
        </div>
        <Button variant="outline">
          <Download className="ml-2 h-4 w-4" />
          تصدير PDF
        </Button>
      </div>

      {/* Date Range Selector */}
      <Card>
        <CardHeader>
          <CardTitle>الفترة الزمنية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label>الفترة</Label>
              <Select
                value={dateRange}
                onValueChange={(value: any) => setDateRange(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">آخر أسبوع</SelectItem>
                  <SelectItem value="month">آخر شهر</SelectItem>
                  <SelectItem value="year">آخر سنة</SelectItem>
                  <SelectItem value="custom">تخصيص</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {dateRange === "custom" && (
              <>
                <div className="flex-1">
                  <Label>من</Label>
                  <Input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Label>إلى</Label>
                  <Input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)] flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              إجمالي الإيرادات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(stats?.totalRevenue || 0).toFixed(2)} ريال
            </div>
            {trends && (
              <div className="flex items-center gap-1 text-sm mt-1">
                {trends.revenueGrowth >= 0 ? (
                  <>
                    <TrendingUp className="h-4 w-4 text-[var(--admin-primary)]" />
                    <span className="text-[var(--admin-primary)]">
                      +{trends.revenueGrowth.toFixed(1)}%
                    </span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-4 w-4 text-[var(--admin-primary)]" />
                    <span className="text-[var(--admin-primary)]">
                      {trends.revenueGrowth.toFixed(1)}%
                    </span>
                  </>
                )}
                <span className="text-[var(--admin-text-muted)]">عن الفترة السابقة</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)] flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              عدد الحجوزات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalBookings || 0}</div>
            {trends && (
              <div className="flex items-center gap-1 text-sm mt-1">
                {trends.bookingGrowth >= 0 ? (
                  <>
                    <TrendingUp className="h-4 w-4 text-[var(--admin-primary)]" />
                    <span className="text-[var(--admin-primary)]">
                      +{trends.bookingGrowth.toFixed(1)}%
                    </span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-4 w-4 text-[var(--admin-primary)]" />
                    <span className="text-[var(--admin-primary)]">
                      {trends.bookingGrowth.toFixed(1)}%
                    </span>
                  </>
                )}
                <span className="text-[var(--admin-text-muted)]">عن الفترة السابقة</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)] flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              متوسط قيمة الحجز
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(stats?.averageBookingValue || 0).toFixed(2)} ريال
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)] flex items-center gap-2">
              <Package className="h-4 w-4" />
              إجمالي الخصومات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(stats?.totalDiscount || 0).toFixed(2)} ريال
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>الإيرادات اليومية</CardTitle>
          <CardDescription>تطور الإيرادات خلال الفترة المحددة</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("ar-SA", {
                    month: "short",
                    day: "numeric",
                  })
                }
              />
              <YAxis />
              <Tooltip
                labelFormatter={(value) =>
                  new Date(value).toLocaleDateString("ar-SA")
                }
                formatter={(value: number) => [`${value.toFixed(2)} ريال`, "الإيرادات"]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="var(--green-500)"
                strokeWidth={2}
                name="الإيرادات"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Services */}
        <Card>
          <CardHeader>
            <CardTitle>أفضل الخدمات</CardTitle>
            <CardDescription>حسب الإيرادات</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {report?.topServices?.map((service, index) => (
                <div key={service.serviceId} className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--admin-primary)]/10 flex items-center justify-center font-bold text-[var(--admin-primary)]">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{service.serviceName}</p>
                    <p className="text-sm text-[var(--admin-text-muted)]">
                      {service.bookings} حجز
                    </p>
                  </div>
                  <div className="text-left font-bold">
                    {Number(service.revenue).toFixed(2)} ريال
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card>
          <CardHeader>
            <CardTitle>أفضل العملاء</CardTitle>
            <CardDescription>حسب الإنفاق</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {report?.topCustomers?.map((customer, index) => (
                <div key={customer.userId} className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--admin-primary)]/10 flex items-center justify-center font-bold text-[var(--admin-primary)]">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{customer.userName}</p>
                    <p className="text-sm text-[var(--admin-text-muted)]">
                      {customer.bookings} حجز
                    </p>
                  </div>
                  <div className="text-left font-bold">
                    {Number(customer.totalSpent).toFixed(2)} ريال
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Coupon Stats */}
      {report?.couponStats && report.couponStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>إحصائيات الكوبونات</CardTitle>
            <CardDescription>أداء كوبونات الخصم</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {report.couponStats.map((coupon) => (
                <div
                  key={coupon.couponId}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div>
                    <p className="font-mono font-bold">{coupon.couponCode}</p>
                    <p className="text-sm text-[var(--admin-text-muted)]">
                      {coupon.usageCount} استخدام
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="font-bold">
                      {Number(coupon.totalDiscount).toFixed(2)} ريال
                    </p>
                    <p className="text-xs text-[var(--admin-text-muted)]">إجمالي الخصم</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
