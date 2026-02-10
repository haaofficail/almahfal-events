import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { 
  Package, Search, Filter, Pin, Archive, Eye, Edit2, 
  Trash2, Download, AlertCircle, CheckCircle, Clock,
  TrendingUp, Users, DollarSign, Star, MapPin, Calendar,
  MoreVertical, X, Check, Ban
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import { EmptyState } from "@/components/EmptyState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AdminServices() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [quarantineDialog, setQuarantineDialog] = useState<{ open: boolean; serviceId: number | null; action: 'quarantine' | 'unquarantine' }>({ 
    open: false, 
    serviceId: null, 
    action: 'quarantine' 
  });
  const [quarantineReason, setQuarantineReason] = useState("");

  // Queries
  // @ts-expect-error auto-fix
  const { data: services, isLoading, refetch } = trpc.admin.getAllServices.useQuery();
  const { data: categories } = trpc.categories.getAll.useQuery();
  const { data: stats } = trpc.admin.getServicesStats.useQuery();

  // Mutations
  const togglePin = trpc.admin.toggleServicePin.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة التثبيت بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة التثبيت");
    },
  });

  const quarantineService = trpc.admin.quarantineService.useMutation({
    onSuccess: () => {
      toast.success("تم حجر الخدمة بنجاح");
      setQuarantineDialog({ open: false, serviceId: null, action: 'quarantine' });
      setQuarantineReason("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حجر الخدمة");
    },
  });

  const unquarantineService = trpc.admin.unquarantineService.useMutation({
    onSuccess: () => {
      toast.success("تم رفع الحجر عن الخدمة بنجاح");
      setQuarantineDialog({ open: false, serviceId: null, action: 'unquarantine' });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل رفع الحجر");
    },
  });

  const deleteService = trpc.admin.deleteService.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الخدمة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف الخدمة");
    },
  });

  // Filter services
  const servicesList = (services as any)?.services || services || [];
  const filteredServices = servicesList?.filter((service: any) => {
    const matchesSearch = service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         service.supplierName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "available" && service.isAvailable) ||
                         (statusFilter === "unavailable" && !service.isAvailable) ||
                         (statusFilter === "pinned" && service.isPinned) ||
                         (statusFilter === "quarantined" && service.isQuarantined);
    const matchesCategory = categoryFilter === "all" || service.categoryId === parseInt(categoryFilter);
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleTogglePin = (serviceId: number) => {
    togglePin.mutate({ serviceId });
  };

  const handleQuarantine = () => {
    if (!quarantineDialog.serviceId) return;
    
    if (quarantineDialog.action === 'quarantine') {
      if (!quarantineReason.trim()) {
        toast.error("يرجى إدخال سبب الحجر");
        return;
      }
      quarantineService.mutate({ 
        serviceId: quarantineDialog.serviceId, 
        reason: quarantineReason 
      });
    } else {
      unquarantineService.mutate({ serviceId: quarantineDialog.serviceId });
    }
  };

  const handleDelete = (serviceId: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الخدمة؟ هذا الإجراء لا يمكن التراجع عنه.")) {
      deleteService.mutate({ serviceId });
    }
  };

  const handleExport = () => {
    if (!filteredServices || filteredServices.length === 0) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }

    const csv = [
      ["ID", "العنوان", "المورد", "الفئة", "السعر/يوم", "المدينة", "التقييم", "الحجوزات", "الحالة"].join(","),
      ...filteredServices.map((s: any) => [
        s.id,
        `"${s.title}"`,
        `"${s.supplierName}"`,
        s.categoryId,
        s.pricePerDay,
        `"${s.city}"`,
        s.rating,
        s.totalBookings,
        s.isAvailable ? "متاح" : "غير متاح"
      ].join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `services_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success("تم تصدير البيانات بنجاح");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-spin mx-auto mb-4 text-[var(--admin-primary)]" />
          <p className="text-[var(--admin-text-muted)]">جارٍ تحميل الخدمات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">إدارة الخدمات</h1>
        <p className="text-[var(--admin-text-muted)] mt-2">
          عرض وإدارة جميع الخدمات في المنصة
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">إجمالي الخدمات</p>
                <p className="text-2xl font-bold mt-1">{toArabicNumber(stats.total)}</p>
              </div>
              <Package className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">خدمات متاحة</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.active)}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">خدمات مثبتة</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.pinned)}</p>
              </div>
              <Pin className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">خدمات محجورة</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.quarantined)}</p>
              </div>
              <Ban className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-card rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="بحث بالعنوان أو اسم المورد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="available">متاح</SelectItem>
              <SelectItem value="unavailable">غير متاح</SelectItem>
              <SelectItem value="pinned">مثبت</SelectItem>
              <SelectItem value="quarantined">محجور</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger>
              <SelectValue placeholder="الفئة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الفئات</SelectItem>
              {categories?.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <p className="text-sm text-[var(--admin-text-muted)]">
            عرض {toArabicNumber(filteredServices?.length || 0)} من {toArabicNumber(servicesList?.length || 0)} خدمة
          </p>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="w-4 h-4 ml-2" />
            تصدير CSV
          </Button>
        </div>
      </div>

      {/* Services List */}
      {filteredServices && filteredServices.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredServices.map((service: any) => (
            <div key={service.id} className="bg-card rounded-lg border p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg truncate">{service.title}</h3>
                    {service.isPinned && (
                      <Badge variant="secondary" className="shrink-0">
                        <Pin className="w-3 h-3 ml-1" />
                        مثبت
                      </Badge>
                    )}
                    {service.isQuarantined && (
                      <Badge variant="destructive" className="shrink-0">
                        <Ban className="w-3 h-3 ml-1" />
                        محجور
                      </Badge>
                    )}
                    {!service.isAvailable && (
                      <Badge variant="outline" className="shrink-0">
                        غير متاح
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-[var(--admin-text-muted)]">
                      <Users className="w-4 h-4" />
                      <span>{service.supplierName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--admin-text-muted)]">
                      <MapPin className="w-4 h-4" />
                      <span>{service.city}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--admin-text-muted)]">
                      <DollarSign className="w-4 h-4" />
                      <span>{toArabicNumber(service.pricePerDay)} ر.س/يوم</span>
                    </div>
                    <div className="flex items-center gap-2 text-[var(--admin-text-muted)]">
                      <Star className="w-4 h-4 fill-yellow-400 text-[var(--admin-primary)]" />
                      <span>{toArabicNumber(service.rating)} ({toArabicNumber(service.totalReviews)})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-2 text-sm text-[var(--admin-text-muted)]">
                    <span>الحجوزات: {toArabicNumber(service.totalBookings)}</span>
                    <span>•</span>
                    <span>ID: {toArabicNumber(service.id)}</span>
                  </div>

                  {service.isQuarantined && service.quarantineReason && (
                    <div className="mt-2 p-2 bg-destructive/10 rounded text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 inline ml-1" />
                      سبب الحجر: {service.quarantineReason}
                    </div>
                  )}
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleTogglePin(service.id)}>
                      <Pin className="w-4 h-4 ml-2" />
                      {service.isPinned ? "إلغاء التثبيت" : "تثبيت"}
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    
                    {service.isQuarantined ? (
                      <DropdownMenuItem 
                        onClick={() => setQuarantineDialog({ open: true, serviceId: service.id, action: 'unquarantine' })}
                      >
                        <Check className="w-4 h-4 ml-2" />
                        رفع الحجر
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem 
                        onClick={() => setQuarantineDialog({ open: true, serviceId: service.id, action: 'quarantine' })}
                      >
                        <Ban className="w-4 h-4 ml-2" />
                        حجر الخدمة
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem 
                      onClick={() => handleDelete(service.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4 ml-2" />
                      حذف
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Package}
          title="لا توجد خدمات"
          description={
            searchQuery || statusFilter !== "all" || categoryFilter !== "all"
              ? "لا توجد خدمات تطابق معايير البحث. جرب تغيير الفلاتر أو البحث."
              : "لا توجد خدمات مضافة بعد. ستظهر الخدمات المضافة من الموردين هنا."
          }
        />
      )}

      {/* Quarantine Dialog */}
      <Dialog open={quarantineDialog.open} onOpenChange={(open) => setQuarantineDialog({ ...quarantineDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {quarantineDialog.action === 'quarantine' ? 'حجر الخدمة' : 'رفع الحجر عن الخدمة'}
            </DialogTitle>
            <DialogDescription>
              {quarantineDialog.action === 'quarantine' 
                ? 'سيتم إخفاء الخدمة من السوق ومنع الحجوزات الجديدة'
                : 'سيتم إعادة الخدمة للسوق والسماح بالحجوزات'}
            </DialogDescription>
          </DialogHeader>

          {quarantineDialog.action === 'quarantine' && (
            <div className="space-y-2">
              <Label htmlFor="reason">سبب الحجر *</Label>
              <Textarea
                id="reason"
                placeholder="اكتب سبب حجر الخدمة..."
                value={quarantineReason}
                onChange={(e) => setQuarantineReason(e.target.value)}
                rows={4}
              />
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setQuarantineDialog({ open: false, serviceId: null, action: 'quarantine' })}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleQuarantine}
              variant={quarantineDialog.action === 'quarantine' ? 'destructive' : 'default'}
              disabled={quarantineService.isPending || unquarantineService.isPending}
            >
              {quarantineDialog.action === 'quarantine' ? 'حجر الخدمة' : 'رفع الحجر'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
