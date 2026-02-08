import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { DollarSign, Users, Calendar, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const StatCard = ({ title, value, icon: Icon, change, changeType }: { title: string; value: string | number; icon: React.ElementType; change?: string; changeType?: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {change && (
        <p className="text-xs text-muted-foreground flex items-center">
          {changeType === 'increase' ? <TrendingUp className="h-4 w-4 mr-1 text-green-500" /> : <TrendingDown className="h-4 w-4 mr-1 text-red-500" />}
          {change}
        </p>
      )}
    </CardContent>
  </Card>
);

type PeriodType = "today" | "week" | "month" | "year";

const VendorReports = () => {
  const [period, setPeriod] = useState<PeriodType>("month");

  const { data: stats, isLoading: isLoadingStats, error: statsError } = trpc.vendor.getStats.useQuery({ period });
  const { data: revenueChartData, isLoading: isLoadingChart, error: chartError } = trpc.vendor.getRevenueChart.useQuery({ period: period === 'today' ? 'week' : period as 'week' | 'month' | 'year' });
  const { data: bookingsData, isLoading: isLoadingBookings, error: bookingsError } = trpc.vendor.getBookings.useQuery({ page: 1, limit: 10 });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR' }).format(amount);
  };

  if (isLoadingStats || isLoadingChart || isLoadingBookings) {
    return <div className="flex items-center justify-center h-full">جاري تحميل التقارير...</div>;
  }

  if (statsError || chartError || bookingsError) {
    return <div className="flex items-center justify-center h-full text-red-500">حدث خطأ أثناء تحميل البيانات.</div>;
  }

  const bookingsList = bookingsData?.bookings || [];

  return (
    <div className="space-y-4 p-4 md:p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">التقارير</h1>
        <Select value={period} onValueChange={(v) => setPeriod(v as PeriodType)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="اختر الفترة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">آخر 24 ساعة</SelectItem>
            <SelectItem value="week">آخر 7 أيام</SelectItem>
            <SelectItem value="month">آخر 30 يومًا</SelectItem>
            <SelectItem value="year">آخر 12 شهرًا</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="إجمالي الإيرادات" value={formatCurrency(stats?.totalRevenue || 0)} icon={DollarSign} change={stats?.revenueGrowth ? `${stats.revenueGrowth}%` : undefined} changeType={stats?.revenueGrowth && stats.revenueGrowth > 0 ? 'increase' : 'decrease'} />
        <StatCard title="الحجوزات" value={stats?.totalBookings || 0} icon={Calendar} change={stats?.bookingsGrowth ? `${stats.bookingsGrowth}%` : undefined} changeType={stats?.bookingsGrowth && stats.bookingsGrowth > 0 ? 'increase' : 'decrease'} />
        <StatCard title="العملاء" value={stats?.totalCustomers || 0} icon={Users} />
        <StatCard title="متوسط التقييم" value={stats?.averageRating?.toFixed(1) || 'N/A'} icon={Star} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على الإيرادات</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueChartData && revenueChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" reversed={true} />
                <YAxis tickFormatter={(v: number) => formatCurrency(v)} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '0.5rem' }} labelStyle={{ color: '#f9fafb' }} formatter={(value: number) => [formatCurrency(value), 'الإيرادات']} />
                <Legend formatter={() => 'الإيرادات'} />
                <Bar dataKey="revenue" fill="#8b5cf6" name="الإيرادات" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p>لا توجد بيانات لعرضها.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>آخر الحجوزات</CardTitle>
        </CardHeader>
        <CardContent>
          {bookingsList.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>الخدمة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead className="text-left">المبلغ</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookingsList.map((booking: typeof bookingsList[number]) => (
                  <TableRow key={booking.id}>
                    <TableCell>{booking.customerName}</TableCell>
                    <TableCell>{booking.serviceName}</TableCell>
                    <TableCell>{new Date(booking.startDate).toLocaleDateString('ar-EG')}</TableCell>
                    <TableCell>
                      <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                        {booking.status === 'confirmed' ? 'مؤكد' : booking.status === 'completed' ? 'مكتمل' : booking.status === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-left">{formatCurrency(parseFloat(booking.totalPrice))}</TableCell>
                    <TableCell className="text-left">
                      <Link href={`/vendor/bookings/${booking.id}`}>
                        <Button variant="outline" size="sm">عرض</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex items-center justify-center py-10">
              <p>لا توجد حجوزات حديثة.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorReports;
