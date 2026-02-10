import { useState } from "react";
import { Eye, Mail, Phone, Users } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Badge } from "@/components/ui/badge";
import { PageHeader, ActionBar, DataTable, AdvancedFilters, FilterValue, KPIGrid } from "@/components/nasaq";
import type { Column, Action } from "@/components/nasaq";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function VendorCustomersEnterprise() {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<FilterValue>({});
  const [searchQuery, setSearchQuery] = useState("");

  const { data: customers } = trpc.vendor.getCustomers.useQuery({ page: 1, limit: 100 });

  // حساب الإحصائيات
  const customersList = customers?.customers || [];
  const stats = {
    total: customersList.length,
    active: customersList.filter((c: any) => c.totalBookings > 0).length,
    vip: customersList.filter((c: any) => c.totalBookings >= 5).length,
    new: customersList.filter((c: any) => c.totalBookings === 1).length,
  };

  const columns: Column<any>[] = [
    {
      key: "name",
      label: "اسم العميل",
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[var(--nasaq-bg-light)] flex items-center justify-center">
            <span className="text-xs font-semibold text-[var(--nasaq-primary)]">{row.name?.charAt(0) || "؟"}</span>
          </div>
          <span className="font-medium nasaq-text-primary">{row.name || "غير محدد"}</span>
        </div>
      ),
    },
    {
      key: "phone",
      label: "رقم الجوال",
      render: (row: any) => (
        <span className="text-sm nasaq-text-sec font-mono">{row.phone || "غير محدد"}</span>
      ),
    },
    {
      key: "email",
      label: "البريد الإلكتروني",
      render: (row: any) => <span className="text-sm nasaq-text-sec">{row.email || "غير محدد"}</span>,
    },
    {
      key: "totalBookings",
      label: "عدد الحجوزات",
      render: (row: any) => <Badge variant="outline">{row.totalBookings || 0} حجز</Badge>,
    },
    {
      key: "totalSpent",
      label: "إجمالي الإنفاق",
      render: (row: any) => <span className="font-semibold nasaq-text-primary">{row.totalSpent ? `${row.totalSpent} ر.س` : "0 ر.س"}</span>,
    },
    {
      key: "status",
      label: "الحالة",
      render: (row: any) => {
        const bookingsCount = row.totalBookings || 0;
        if (bookingsCount >= 5) return <Badge variant="default">VIP</Badge>;
        if (bookingsCount > 0) return <Badge variant="secondary">نشط</Badge>;
        return <Badge variant="outline">جديد</Badge>;
      },
    },
  ];

  const actions: Action<any>[] = [
    { label: "عرض التفاصيل", icon: <Eye className="w-4 h-4" />, onClick: (row: any) => setLocation(`/vendor/customers/${row.id}`) },
    { label: "إرسال رسالة", icon: <Mail className="w-4 h-4" />, onClick: (row: any) => console.log("Send message to", row.id) },
    { label: "اتصال", icon: <Phone className="w-4 h-4" />, onClick: (row: any) => window.open(`tel:${row.phone}`) },
  ];

  const filteredCustomers = customersList.filter((customer: any) => {
    if (searchQuery && !customer.name?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (filters.status) {
      const bookingsCount = customer.totalBookings || 0;
      if (filters.status === "vip" && bookingsCount < 5) return false;
      if (filters.status === "active" && bookingsCount === 0) return false;
      if (filters.status === "new" && bookingsCount !== 1) return false;
    }
    return true;
  });

  return (
    <div className="p-5 space-y-4">
      <PageHeader title="العملاء" description="إدارة قاعدة بيانات العملاء وتفاعلاتهم" />
      
      <KPIGrid
        cards={[
          { title: "إجمالي العملاء", value: stats.total, icon: <Users className="w-5 h-5" />, color: "blue" },
          { title: "عملاء نشطون", value: stats.active, icon: <Users className="w-5 h-5" />, color: "green" },
          { title: "عملاء VIP", value: stats.vip, icon: <Users className="w-5 h-5" />, color: "purple" },
          { title: "عملاء جدد", value: stats.new, icon: <Users className="w-5 h-5" />, color: "yellow" },
        ]}
      />

      <ActionBar
        searchPlaceholder="ابحث عن عميل..."
        onSearch={setSearchQuery}
        filterButton={
          <AdvancedFilters
            onFilterChange={setFilters}
            statusOptions={[
              { value: "vip", label: "VIP" },
              { value: "active", label: "نشط" },
              { value: "new", label: "جديد" },
            ]}
          />
        }
      />

      <DataTable columns={columns} data={filteredCustomers || []} actions={actions} emptyMessage="لا يوجد عملاء" />
    </div>
  );
}
