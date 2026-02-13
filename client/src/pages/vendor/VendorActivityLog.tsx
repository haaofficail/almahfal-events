
import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar, Filter, List, Loader2 } from 'lucide-react';
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

// Mapping for booking status to Arabic
const bookingStatusMap: { [key: string]: string } = {
  PENDING: 'قيد الانتظار',
  CONFIRMED: 'مؤكد',
  CANCELLED: 'ملغي',
  COMPLETED: 'مكتمل',
};

const VendorActivityLogPage = () => {
  const { toast } = useToast();
  const [activityType, setActivityType] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const { data: bookingsData, isLoading: isLoadingBookings, error: bookingsError } = trpc.vendor.getBookings.useQuery({ page: 1, limit: 50 });
  const { data: statsData, isLoading: isLoadingStats, error: statsError } = trpc.vendor.getStats.useQuery({ period: 'month' });

  const activityLog = useMemo(() => {
    if (!bookingsData && !statsData) return [];

    const activities: any[] = [];

    // Process bookings
    if (bookingsData) {
      bookingsData.bookings.forEach((booking: any) => {
        activities.push({
          type: 'حجز',
          date: new Date(booking.createdAt).toISOString(),
          description: `حجز جديد من العميل ${booking.customerName} لخدمة ${booking.serviceName}`,
          status: booking.status,
          id: booking.id,
        });
      });
    }

    // Process stats as activities
    if (statsData) {
        Object.entries(statsData).forEach(([key, value]) => {
            if(typeof value === 'object' && value !== null && 'count' in (value as any) && 'total' in (value as any)) {
                const v = value as { count: number; total: number };
                activities.push({
                    type: 'إحصائية',
                    date: new Date().toISOString(),
                    description: `إحصائية ${key}: ${v.count} عمليات بقيمة ${v.total}`,
                    status: 'معلومات',
                });
            } else {
                activities.push({
                    type: 'إحصائية',
                    date: new Date().toISOString(),
                    description: `إحصائية ${key}: ${value}`,
                    status: 'معلومات',
                });
            }
        });
    }

    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [bookingsData, statsData]);

  const filteredActivityLog = useMemo(() => {
    return activityLog.filter(activity => {
      const typeMatch = activityType === 'all' || activity.type === activityType;
      const dateMatch = !dateFilter || activity.date.startsWith(dateFilter);
      return typeMatch && dateMatch;
    });
  }, [activityLog, activityType, dateFilter]);

  if (bookingsError || statsError) {
    toast({ title: 'خطأ', description: 'فشل تحميل سجل النشاط.', variant: 'destructive' });
  }

  const renderStatusBadge = (status: string) => {
    const arabicStatus = bookingStatusMap[status] || 'غير معروف';
    switch (status) {
      case 'PENDING':
        return <Badge variant="secondary">{arabicStatus}</Badge>;
      case 'CONFIRMED':
        return <Badge className="bg-[var(--nasaq-primary)] text-white">{arabicStatus}</Badge>;
      case 'CANCELLED':
        return <Badge variant="destructive">{arabicStatus}</Badge>;
      case 'COMPLETED':
        return <Badge variant="default">{arabicStatus}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card className="rtl">
      <CardHeader>
        <CardTitle>سجل النشاط</CardTitle>
        <CardDescription>عرض وتتبع جميع الأنشطة المتعلقة بحسابك.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Select value={activityType} onValueChange={setActivityType}>
              <SelectTrigger>
                <Filter className="h-4 w-4 ml-2" />
                <SelectValue placeholder="فلتر حسب النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأنواع</SelectItem>
                <SelectItem value="حجز">حجوزات</SelectItem>
                <SelectItem value="إحصائية">إحصائيات</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 nasaq-text-sec" />
                <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="pr-3 pl-10"
                    placeholder="فلتر حسب التاريخ"
                />
            </div>
          </div>
        </div>

        {(isLoadingBookings || isLoadingStats) ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--nasaq-primary)]" />
            <p className="mr-4">جاري تحميل الأنشطة...</p>
          </div>
        ) : filteredActivityLog.length === 0 ? (
          <div className="text-center py-16">
            <List className="mx-auto h-12 w-12 nasaq-text-muted" />
            <h3 className="mt-4 text-lg font-medium">لا توجد أنشطة</h3>
            <p className="mt-2 text-sm nasaq-text-sec">لم يتم العثور على أنشطة تطابق الفلاتر المحددة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>النوع</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الوصف</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivityLog.map((activity, index) => (
                  <TableRow key={index}>
                    <TableCell><Badge variant="outline">{activity.type}</Badge></TableCell>
                    <TableCell>{new Date(activity.date).toLocaleDateString('ar-SA')}</TableCell>
                    <TableCell className="max-w-sm truncate">{activity.description}</TableCell>
                    <TableCell>{renderStatusBadge(activity.status)}</TableCell>
                    <TableCell>
                      {activity.type === 'حجز' && (
                        <Link href={`/vendor/bookings/${activity.id}`}>
                          <Button variant="outline" size="sm">عرض الحجز</Button>
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VendorActivityLogPage;
