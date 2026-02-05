import { Package, Calendar, Users, DollarSign, TrendingUp, Clock } from "lucide-react";
import { PageHeader, ActionBar, KPICard, KPIGrid, DataTable, Column } from "@/components/nasaq";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function VendorDashboardEnterprise() {
  const [, setLocation] = useLocation();
  const navigate = (path: string) => setLocation(path);
  
  // Fetch dashboard data
  const { data: stats } = trpc.vendor.getStats.useQuery({ period: "month" });
  const { data: bookingsData } = trpc.vendor.getBookings.useQuery({ page: 1, limit: 10 });
  const recentBookings = bookingsData?.bookings || [];

  // Table columns
  const columns: Column<any>[] = [
    {
      key: "service",
      label: "الخدمة",
      render: (booking) => (
        <div className="flex items-center gap-3">
          {booking.serviceImage && (
            <img 
              src={booking.serviceImage} 
              alt={booking.serviceName}
              className="w-10 h-10 rounded object-cover"
            />
          )}
          <div>
            <p className="font-medium text-gray-900">{booking.serviceName}</p>
            <p className="text-xs text-gray-500">#{booking.id}</p>
          </div>
        </div>
      ),
      width: "30%",
    },
    {
      key: "customer",
      label: "العميل",
      render: (booking) => (
        <div>
          <p className="font-medium text-gray-900">{booking.customerName}</p>
          <p className="text-xs text-gray-500">{booking.customerPhone}</p>
        </div>
      ),
    },
    {
      key: "date",
      label: "التاريخ",
      render: (booking) => (
        <div>
          <p className="font-medium text-gray-900">
            {new Date(booking.bookingDate).toLocaleDateString("ar-SA")}
          </p>
          <p className="text-xs text-gray-500">
            {new Date(booking.bookingDate).toLocaleTimeString("ar-SA", { 
              hour: "2-digit", 
              minute: "2-digit" 
            })}
          </p>
        </div>
      ),
    },
    {
      key: "price",
      label: "السعر",
      render: (booking) => (
        <p className="font-semibold text-gray-900">
          {booking.totalPrice.toLocaleString()} ر.س
        </p>
      ),
    },
    {
      key: "status",
      label: "الحالة",
      render: (booking) => {
        const statusColors = {
          pending: "bg-yellow-100 text-yellow-700",
          confirmed: "bg-green-100 text-green-700",
          completed: "bg-blue-100 text-blue-700",
          cancelled: "bg-red-100 text-red-700",
        };
        const statusLabels = {
          pending: "قيد الانتظار",
          confirmed: "مؤكد",
          completed: "مكتمل",
          cancelled: "ملغي",
        };
        return (
          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[booking.status as keyof typeof statusColors]}`}>
            {statusLabels[booking.status as keyof typeof statusLabels]}
          </span>
        );
      },
    },
  ];

  // Table actions
  const actions = [
    {
      label: "عرض التفاصيل",
      onClick: (booking: any) => navigate(`/vendor/bookings/${booking.id}`),
    },
    {
      label: "تعديل",
      onClick: (booking: any) => navigate(`/vendor/bookings/${booking.id}/edit`),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <PageHeader
        title="لوحة التحكم"
        description="نظرة عامة على نشاطك وإحصائياتك"
        actions={
          <>
            <Button variant="outline" size="sm">
              <Clock className="w-4 h-4 ml-2" />
              آخر 30 يوم
            </Button>
            <Button size="sm">
              <Package className="w-4 h-4 ml-2" />
              إضافة خدمة جديدة
            </Button>
          </>
        }
      />

      {/* KPI Cards */}
      <KPIGrid>
        <KPICard
          title="إجمالي الحجوزات"
          value={stats?.totalBookings || 0}
          icon={Calendar}
          trend={{ value: "+12.5%", isPositive: true }}
          subtitle="مقارنة بالشهر الماضي"
        />
        <KPICard
          title="الخدمات النشطة"
          value={stats?.totalBookings || 0}
          icon={Package}
          subtitle="خدمة نشطة"
        />
        <KPICard
          title="العملاء"
          value={stats?.totalCustomers || 0}
          icon={Users}
          trend={{ value: "+8.2%", isPositive: true }}
          subtitle="عميل جديد هذا الشهر"
        />
        <KPICard
          title="الإيرادات"
          value={`${(stats?.totalRevenue || 0).toLocaleString()} ر.س`}
          icon={DollarSign}
          trend={{ value: "+15.3%", isPositive: true }}
          subtitle="إجمالي الشهر الحالي"
        />
      </KPIGrid>

      {/* Recent Bookings Section */}
      <div className="mt-6">
        <div className="bg-white border-t border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">الحجوزات الأخيرة</h2>
                <p className="text-sm text-gray-500 mt-1">آخر 10 حجوزات تم إنشاؤها</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate("/vendor/bookings")}>
                عرض الكل
              </Button>
            </div>
          </div>

          <ActionBar
            searchPlaceholder="بحث في الحجوزات..."
            primaryAction={
              <Button size="sm">
                <TrendingUp className="w-4 h-4 ml-2" />
                تصدير التقرير
              </Button>
            }
          />

          <DataTable
            columns={columns}
            data={recentBookings || []}
            actions={actions}
            onRowClick={(booking) => navigate(`/vendor/bookings/${booking.id}`)}
            emptyMessage="لا توجد حجوزات حتى الآن"
          />
        </div>
      </div>
    </div>
  );
}
