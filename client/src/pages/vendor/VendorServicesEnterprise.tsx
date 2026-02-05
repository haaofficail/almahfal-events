import { useState } from "react";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, ActionBar, DataTable, AdvancedFilters, FilterValue } from "@/components/nasaq";
import type { Column, Action } from "@/components/nasaq";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function VendorServicesEnterprise() {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<FilterValue>({});
  const [searchQuery, setSearchQuery] = useState("");

  const { data: services } = trpc.vendor.getServices.useQuery();

  const columns: Column<any>[] = [
    {
      key: "primaryImage",
      label: "الصورة",
      render: (row: any) => (
        <img src={row.primaryImage || "/placeholder.png"} alt={row.title} className="w-12 h-12 rounded object-cover" />
      ),
    },
    { key: "title", label: "اسم الخدمة", sortable: true },
    {
      key: "categoryId",
      label: "الفئة",
      render: (row: any) => <Badge variant="outline" className="text-xs">{row.categoryId || "غير محدد"}</Badge>,
    },
    {
      key: "basePrice",
      label: "السعر",
      sortable: true,
      render: (row: any) => <span className="font-medium text-gray-900">{row.basePrice ? `${row.basePrice} ر.س` : "حسب الطلب"}</span>,
    },
    {
      key: "status",
      label: "الحالة",
      render: (row: any) => {
        const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
          active: { label: "نشط", variant: "default" },
          draft: { label: "مسودة", variant: "secondary" },
        };
        const status = statusMap[row.status] || statusMap.draft;
        return <Badge variant={status.variant}>{status.label}</Badge>;
      },
    },
  ];

  const actions: Action<any>[] = [
    { label: "عرض", icon: <Eye className="w-4 h-4" />, onClick: (row: any) => setLocation(`/vendor/services/${row.id}`) },
    { label: "تعديل", icon: <Edit className="w-4 h-4" />, onClick: (row: any) => setLocation(`/vendor/services/${row.id}/edit`) },
    { label: "حذف", icon: <Trash2 className="w-4 h-4" />, onClick: (row: any) => confirm("هل أنت متأكد؟") && console.log("Delete", row.id), variant: "destructive" },
  ];

  const filteredServices = services?.filter((service: any) => {
    if (searchQuery && !service.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (filters.status && filters.status !== "all" && service.status !== filters.status) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="قائمة الخدمات" description="إدارة جميع الخدمات والمنتجات المتاحة للحجز" />
      <ActionBar
        searchPlaceholder="ابحث عن خدمة..."
        onSearch={setSearchQuery}
        primaryAction={<Button onClick={() => setLocation("/vendor/services/new")}><Plus className="w-4 h-4 ml-2" />إضافة خدمة</Button>}
        filterButton={<AdvancedFilters onFilterChange={setFilters} statusOptions={[{ value: "active", label: "نشط" }, { value: "draft", label: "مسودة" }]} />}
      />
      <DataTable columns={columns} data={filteredServices || []} actions={actions} emptyMessage="لا توجد خدمات" />
    </div>
  );
}
