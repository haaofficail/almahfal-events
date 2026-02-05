import { useState } from "react";
import { Eye, CheckCircle, XCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader, ActionBar, DataTable, AdvancedFilters, FilterValue, KPIGrid } from "@/components/nasaq";
import type { Column, Action } from "@/components/nasaq";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function VendorBookingsEnterprise() {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<FilterValue>({});
  const [searchQuery, setSearchQuery] = useState("");

  const { data: bookings } = trpc.vendor.getBookings.useQuery({ page: 1, limit: 100 });

  // حساب الإحصائيات
  const bookingsList = bookings?.bookings || [];
  const stats = {
    total: bookingsList.length,
    pending: bookingsList.filter((b: any) => b.status === "pending").length,
    confirmed: bookingsList.filter((b: any) => b.status === "confirmed").length,
    completed: bookingsList.filter((b: any) => b.status === "completed").length,
  };

  const columns: Column<any>[] = [
    { key: "id", label: "رقم الحجز", width: "100px" },
    {
      key: "customerName",
      label: "العميل",
      render: (row: any) => <span className="font-medium text-gray-900">{row.customerName || "غير محدد"}</span>,
    },
    {
      key: "serviceName",
      label: "الخدمة",
      render: (row: any) => <span className="text-gray-700">{row.serviceName || "غير محدد"}</span>,
    },
    {
      key: "startDate",
      label: "التاريخ",
      render: (row: any) => (
        <span className="text-sm text-gray-600">
          {row.startDate ? new Date(row.startDate).toLocaleDateString("ar-SA") : "غير محدد"}
        </span>
      ),
    },
    {
      key: "totalPrice",
      label: "المبلغ",
      render: (row: any) => <span className="font-semibold text-gray-900">{row.totalPrice ? `${row.totalPrice} ر.س` : "غير محدد"}</span>,
    },
    {
      key: "status",
      label: "الحالة",
      render: (row: any) => {
        const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
          pending: { label: "قيد الانتظار", variant: "secondary" },
          confirmed: { label: "مؤكد", variant: "default" },
          completed: { label: "مكتمل", variant: "outline" },
          cancelled: { label: "ملغي", variant: "outline" },
        };
        const status = statusMap[row.status] || statusMap.pending;
        return <Badge variant={status.variant}>{status.label}</Badge>;
      },
    },
  ];

  const actions: Action<any>[] = [
    { label: "عرض التفاصيل", icon: <Eye className="w-4 h-4" />, onClick: (row: any) => setLocation(`/vendor/bookings/${row.id}`) },
    { label: "تأكيد الحجز", icon: <CheckCircle className="w-4 h-4" />, onClick: (row: any) => console.log("Confirm", row.id) },
    { label: "إلغاء الحجز", icon: <XCircle className="w-4 h-4" />, onClick: (row: any) => confirm("هل أنت متأكد؟") && console.log("Cancel", row.id), variant: "destructive" },
  ];

  const filteredBookings = bookingsList.filter((booking: any) => {
    if (searchQuery && !booking.customerName?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (filters.status && filters.status !== "all" && booking.status !== filters.status) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="الحجوزات" description="إدارة جميع الحجوزات الواردة وحالاتها" />
      
      <KPIGrid
        cards={[
          { title: "إجمالي الحجوزات", value: stats.total, icon: <Clock className="w-5 h-5" />, color: "blue" },
          { title: "قيد الانتظار", value: stats.pending, icon: <Clock className="w-5 h-5" />, color: "yellow" },
          { title: "مؤكدة", value: stats.confirmed, icon: <CheckCircle className="w-5 h-5" />, color: "green" },
          { title: "مكتملة", value: stats.completed, icon: <CheckCircle className="w-5 h-5" />, color: "purple" },
        ]}
      />

      <ActionBar
        searchPlaceholder="ابحث عن حجز..."
        onSearch={setSearchQuery}
        filterButton={
          <AdvancedFilters
            onFilterChange={setFilters}
            statusOptions={[
              { value: "pending", label: "قيد الانتظار" },
              { value: "confirmed", label: "مؤكد" },
              { value: "completed", label: "مكتمل" },
              { value: "cancelled", label: "ملغي" },
            ]}
          />
        }
      />

      <DataTable columns={columns} data={filteredBookings || []} actions={actions} emptyMessage="لا توجد حجوزات" />
    </div>
  );
}
