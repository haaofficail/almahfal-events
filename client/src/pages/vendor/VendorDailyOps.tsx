import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { BarChart, Calendar, CheckSquare, DollarSign, Loader2, Users } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

const VendorDailyOps = () => {
  const { data: stats, isLoading: isLoadingStats } = trpc.vendor.getStats.useQuery({ period: 'today' });
  const { data: bookingsData, isLoading: isLoadingBookings } = trpc.vendor.getBookings.useQuery({ page: 1, limit: 20, status: 'confirmed' });

  const bookingsList = bookingsData?.bookings || [];

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">العمليات اليومية</h1>
        <p className="text-muted-foreground">نظرة سريعة على نشاطك اليوم.</p>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-4">الإحصائيات اليومية</h2>
        {isLoadingStats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Loader2 className="h-6 w-6 animate-spin" /></CardContent></Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(stats?.totalRevenue || 0).toFixed(2)} ر.س</div>
                <p className="text-xs text-muted-foreground">إحصائيات اليوم</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">الحجوزات</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalBookings || 0}</div>
                <p className="text-xs text-muted-foreground">حجوزات اليوم</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">العملاء</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalCustomers || 0}</div>
                <p className="text-xs text-muted-foreground">عملاء اليوم</p>
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section>
          <h2 className="text-xl font-semibold mb-4">حجوزات اليوم المؤكدة</h2>
          {isLoadingBookings ? (
            <div className="flex items-center justify-center py-5"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : bookingsList.length === 0 ? (
            <div className="text-center py-5">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">لا توجد حجوزات لليوم</h3>
            </div>
          ) : (
            <div className="space-y-4">
              {bookingsList.map((booking: typeof bookingsList[number]) => (
                <Card key={booking.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{booking.customerName}</p>
                      <p className="text-sm text-muted-foreground">{booking.serviceName} - {new Date(booking.startDate).toLocaleDateString('ar-SA')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                        {booking.status === 'confirmed' ? 'مؤكد' : booking.status === 'completed' ? 'مكتمل' : 'قيد الانتظار'}
                      </Badge>
                      <Link href={`/vendor/bookings/${booking.id}`}>
                        <Button variant="outline" size="sm">التفاصيل</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-4">المهام المعلقة</h2>
          <div className="text-center py-5">
            <CheckSquare className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">لا توجد مهام معلقة</h3>
            <p className="mt-2 text-sm text-muted-foreground">كل الأمور على ما يرام!</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default VendorDailyOps;
