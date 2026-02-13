/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * VendorServices — صفحة خدمات المورد (تصميم مؤسسي فاخر)
 * Enterprise-grade vendor services management page
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Search, Edit, Trash2, Star, Package,
  Image as ImageIcon,
  AlertCircle, Plus, Sparkles, ChevronLeft, ChevronRight,
  Eye, EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { toArabicNumber } from "@/lib/arabicNumbers";

const N = {
  p: "var(--nasaq-primary)",
  pd: "var(--nasaq-primary-dark)",
  s: "var(--nasaq-surface)",
  b: "var(--nasaq-border-light)",
  t: "var(--nasaq-text)",
  ts: "var(--nasaq-text-secondary)",
  tm: "var(--nasaq-muted-text)",
  sc: "var(--nasaq-shadow-card)",
};

const AVAILABILITY_FILTERS = [
  { value: "all", label: "الكل" },
  { value: "available", label: "متاح" },
  { value: "unavailable", label: "غير متاح" },
];

// مكون بطاقة الخدمة بهوية نسق
function ServiceCard({ service, onEdit, onDelete, onToggle }: {
  service: any;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <div
      className="group relative rounded-xl overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
      style={{ background: N.s, border: `1px solid ${N.b}`, boxShadow: N.sc }}
    >
      <div className="relative">
        {service.primaryImage ? (
          <img
            src={service.primaryImage}
            alt={service.title}
            className="w-full h-32 object-cover"
          />
        ) : (
          <div className="w-full h-32 flex items-center justify-center" style={{ background: "var(--nasaq-primary-50, oklch(0.96 0.02 248))" }}>
            <ImageIcon className="w-8 h-8" style={{ color: N.tm }} />
          </div>
        )}
        <span
          className={`absolute top-2 right-2 px-2 py-0.5 text-[10px] font-medium rounded-full text-white ${service.isAvailable ? "bg-emerald-500" : "bg-gray-400"}`}
        >
          {service.isAvailable ? "متاح" : "غير متاح"}
        </span>
      </div>

      <div className="p-3">
        <h3
          className="font-semibold text-[13px] mb-0.5 line-clamp-1 leading-tight"
          style={{ color: N.t, fontFamily: "var(--nasaq-font-family-heading)" }}
        >
          {service.title}
        </h3>
        <p className="text-[11px] line-clamp-2 mb-2 leading-relaxed" style={{ color: N.ts }}>
          {service.description}
        </p>

        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-xs font-medium">{toArabicNumber(parseFloat(service.rating || "0").toFixed(1))}</span>
            <span className="text-[10px]" style={{ color: N.tm }}>
              ({toArabicNumber(service.totalReviews || 0)})
            </span>
          </div>
          <div className="font-bold text-sm" style={{ color: N.p }}>
            {toArabicNumber(parseFloat(service.pricePerDay || "0").toLocaleString())} ر.س
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-7 text-xs rounded-lg"
            style={{ borderColor: N.b }}
            onClick={onEdit}
          >
            <Edit className="w-3 h-3 ml-1" />
            تعديل
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggle}
            className="h-7 w-7 p-0 rounded-lg"
            style={{
              color: service.isAvailable ? "#d97706" : "var(--nasaq-primary)",
              borderColor: service.isAvailable ? "#fde68a" : "var(--nasaq-primary)",
            }}
            title={service.isAvailable ? "إيقاف" : "تفعيل"}
          >
            {service.isAvailable ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onDelete}
            className="h-7 w-7 p-0 rounded-lg text-red-500 border-red-200 hover:bg-red-50"
            title="حذف"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function VendorServices() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");

  const [page, setPage] = useState(1);

  // جلب خدمات المورد
  const { data, isLoading, refetch } = (trpc as any).vendorServices.listMyServices.useQuery({
    page,
    limit: 20,
    search: searchQuery || undefined,
  });

  const services = data?.services || [];
  const totalPages = data?.pagination?.totalPages || 1;

  // تصفية حسب التوفر
  const filteredServices = availabilityFilter === "all"
    ? services
    : services.filter((s: any) =>
        availabilityFilter === "available" ? s.isAvailable : !s.isAvailable
      );

  // إحصائيات سريعة
  const stats = {
    total: data?.pagination?.total || services.length,
    available: services.filter((s: any) => s.isAvailable).length,
    unavailable: services.filter((s: any) => !s.isAvailable).length,
  };

  const handleEdit = (service: any) => {
    setLocation(`/vendor/add?edit=${service.id}`);
  };

  const handleDelete = (service: any) => {
    setSelectedService(service);
    setDeleteDialogOpen(true);
  };

  const deleteMutation = (trpc as any).vendorServices.deleteService.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الحذف",
        description: `تم حذف الخدمة "${selectedService?.title}" بنجاح`,
      });
      setDeleteDialogOpen(false);
      setSelectedService(null);
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "فشل الحذف",
        description: error.message || "حدث خطأ أثناء حذف الخدمة",
        variant: "destructive",
      });
    },
  });

  const confirmDelete = async () => {
    if (!selectedService) return;
    deleteMutation.mutate({ serviceId: selectedService.id });
  };

  const toggleMutation = (trpc as any).vendorServices.updateService.useMutation({
    onSuccess: () => {
      toast({
        title: "تم التحديث",
        description: "تم تحديث حالة الخدمة بنجاح",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "فشل التحديث",
        description: error.message || "حدث خطأ أثناء تحديث الخدمة",
        variant: "destructive",
      });
    },
  });

  const handleToggle = async (service: any) => {
    toggleMutation.mutate({
      serviceId: service.id,
      isAvailable: !service.isAvailable,
    });
  };

  const handleAvailabilityChange = (value: string) => {
    setAvailabilityFilter(value);
  };

  return (
    <div className="p-5 md:p-6 lg:p-8" dir="rtl" style={{ fontFamily: "var(--nasaq-font-family-base)" }}>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4" style={{ color: N.p }} />
            <h1
              className="text-lg font-bold tracking-tight"
              style={{ color: N.t, fontFamily: "var(--nasaq-font-family-heading)" }}
            >
              خدماتي
            </h1>
          </div>
          <p className="text-xs" style={{ color: N.ts }}>
            إدارة وتنظيم جميع خدماتك المقدمة
          </p>
        </div>
        <Link href="/vendor/add">
          <Button
            size="sm"
            className="rounded-xl text-xs gap-1.5"
            style={{ background: "var(--nasaq-gradient, var(--nasaq-primary))" }}
          >
            <Plus className="w-3.5 h-3.5" />
            إضافة خدمة
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <Card className="rounded-xl" style={{ border: `1px solid ${N.b}`, boxShadow: N.sc }}>
          <CardHeader className="pb-1 pt-3 px-3">
            <CardTitle className="text-[11px] font-medium" style={{ color: N.ts }}>إجمالي الخدمات</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--nasaq-primary-50, oklch(0.96 0.02 248))" }}>
                <Package className="w-4 h-4" style={{ color: N.p }} />
              </div>
              <span className="text-xl font-bold" style={{ color: N.t }}>{toArabicNumber(stats.total)}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl" style={{ border: `1px solid ${N.b}`, boxShadow: N.sc }}>
          <CardHeader className="pb-1 pt-3 px-3">
            <CardTitle className="text-[11px] font-medium" style={{ color: N.ts }}>متاحة</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-50">
                <Eye className="w-4 h-4 text-emerald-500" />
              </div>
              <span className="text-xl font-bold text-emerald-600">{toArabicNumber(stats.available)}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl" style={{ border: `1px solid ${N.b}`, boxShadow: N.sc }}>
          <CardHeader className="pb-1 pt-3 px-3">
            <CardTitle className="text-[11px] font-medium" style={{ color: N.ts }}>غير متاحة</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100">
                <EyeOff className="w-4 h-4 text-gray-400" />
              </div>
              <span className="text-xl font-bold text-gray-500">{toArabicNumber(stats.unavailable)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: N.tm }} />
          <Input
            placeholder="ابحث في خدماتك..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 rounded-xl text-sm"
            style={{ borderColor: N.b }}
          />
        </div>
        <Select value={availabilityFilter} onValueChange={handleAvailabilityChange}>
          <SelectTrigger className="w-full sm:w-[150px] rounded-xl" style={{ borderColor: N.b }}>
            <SelectValue placeholder="فلتر بالحالة" />
          </SelectTrigger>
          <SelectContent>
            {AVAILABILITY_FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* قائمة الخدمات */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-xl overflow-hidden animate-pulse"
              style={{ background: N.s, border: `1px solid ${N.b}` }}
            >
              <div className="h-32 bg-gray-100" />
              <div className="p-3">
                <div className="h-4 bg-gray-100 rounded mb-2 w-3/4" />
                <div className="h-3 bg-gray-100 rounded mb-2 w-full" />
                <div className="h-7 bg-gray-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div
          className="rounded-xl p-8 text-center"
          style={{ background: N.s, border: `1px solid ${N.b}` }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
            style={{ background: "var(--nasaq-primary-50, oklch(0.96 0.02 248))" }}
          >
            <AlertCircle className="w-6 h-6" style={{ color: N.p }} />
          </div>
          <h3
            className="font-semibold text-sm mb-1"
            style={{ color: N.t, fontFamily: "var(--nasaq-font-family-heading)" }}
          >
            لا توجد خدمات
          </h3>
          <p className="text-xs mb-4" style={{ color: N.ts }}>
            {searchQuery ? "لم يتم العثور على خدمات تطابق البحث" : "لم تقم بإضافة أي خدمات بعد"}
          </p>
          <Link href="/vendor/add">
            <Button
              size="sm"
              className="rounded-xl text-xs gap-1.5"
              style={{ background: "var(--nasaq-gradient, var(--nasaq-primary))" }}
            >
              <Plus className="w-3 h-3" />
              إضافة خدمة جديدة
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredServices.map((service: any) => (
              <ServiceCard
                key={service.id}
                service={service}
                onEdit={() => handleEdit(service)}
                onDelete={() => handleDelete(service)}
                onToggle={() => handleToggle(service)}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                style={{ borderColor: N.b }}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-xs font-medium px-3" style={{ color: N.ts }}>
                {toArabicNumber(page)} / {toArabicNumber(totalPages)}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                style={{ borderColor: N.b }}
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      )}

      {/* Dialog تأكيد الحذف */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-sm" style={{ color: N.t }}>تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="text-xs" style={{ color: N.ts }}>
            هل أنت متأكد من حذف الخدمة "{selectedService?.title}"؟
            <br />
            <span className="text-red-500">هذا الإجراء لا يمكن التراجع عنه.</span>
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl text-xs">
              إلغاء
            </Button>
            <Button
              size="sm"
              onClick={confirmDelete}
              className="rounded-xl text-xs bg-red-500 hover:bg-red-600 text-white"
            >
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
