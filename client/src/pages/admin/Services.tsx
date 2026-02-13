import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  MapPin,
  DollarSign,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminServices() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [selectedService, setSelectedService] = useState<any>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  // Queries
  const { data: services, isLoading, refetch } = trpc.services.getAll.useQuery({
    search: search || undefined,
    limit: 100,
  });

  const { data: categories } = trpc.categories.getAll.useQuery();

  // Mutations
  const deleteMutation = trpc.services.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الخدمة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف الخدمة");
    },
  });

  // Handlers
  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف الخدمة "${title}"؟`)) return;
    deleteMutation.mutate({ id });
  };

  const handleViewDetails = (service: any) => {
    setSelectedService(service);
    setDetailsDialogOpen(true);
  };

  // Filter services
  const filteredServices = services?.filter((service: any) => {
    if (selectedCategory && service.categoryId !== selectedCategory) return false;
    return true;
  });

  // Calculate stats
  const stats = {
    total: services?.length || 0,
    available: services?.filter((s: any) => s.isAvailable).length || 0,
    unavailable: services?.filter((s: any) => !s.isAvailable).length || 0,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--admin-accent)] mx-auto mb-4"></div>
          <p className="text-[var(--admin-text-muted)]">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[var(--admin-text)]">إدارة الخدمات</h1>
          <p className="text-[var(--admin-text-muted)] mt-2">
            إدارة الخدمات المتاحة في النظام
          </p>
        </div>
        <Link href="/vendor/add/service">
          <Button className="bg-[var(--admin-primary)] text-white hover:opacity-90">
            <Plus className="ml-2 h-4 w-4" />
            إضافة خدمة جديدة
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              إجمالي الخدمات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-text)]">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              متاحة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.available}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              غير متاحة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.unavailable}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            تصفية الخدمات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="البحث عن خدمة..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
            </div>

            <Select
              value={selectedCategory?.toString()}
              onValueChange={(v) => setSelectedCategory(v ? parseInt(v) : undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="جميع التصنيفات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">جميع التصنيفات</SelectItem>
                {categories?.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>
                    {cat.nameAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            قائمة الخدمات
          </CardTitle>
          <CardDescription>
            {filteredServices?.length || 0} خدمة إجمالاً
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!filteredServices || filteredServices.length === 0 ? (
            <div className="text-center py-12 text-[var(--admin-text-muted)]">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد خدمات</p>
              <p className="text-sm mt-2">ابدأ بإضافة خدمة جديدة</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">رقم الخدمة</TableHead>
                  <TableHead className="text-right">العنوان</TableHead>
                  <TableHead className="text-right">المورد</TableHead>
                  <TableHead className="text-right">المدينة</TableHead>
                  <TableHead className="text-right">السعر/يوم</TableHead>
                  <TableHead className="text-right">التقييم</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredServices.map((service: any) => (
                  <TableRow key={service.id}>
                    <TableCell className="font-medium">#{service.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{service.title}</div>
                      <div className="text-sm text-[var(--admin-text-muted)] line-clamp-1">
                        {service.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>{service.supplierName}</div>
                      <div className="text-sm text-[var(--admin-text-muted)]">
                        {service.supplierPhone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {service.city}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-medium">
                        <DollarSign className="w-3 h-3" />
                        {service.pricePerDay} ريال
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-[var(--admin-primary)]" />
                        {service.rating || "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {service.isAvailable ? (
                        <Badge className="bg-[var(--admin-primary)]">متاحة</Badge>
                      ) : (
                        <Badge variant="secondary">غير متاحة</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(service)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toast.info("Edit feature coming soon")}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(service.id, service.title)}
                          className="text-[var(--admin-primary)] hover:text-[var(--admin-primary)]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedService?.title}</DialogTitle>
            <DialogDescription>تفاصيل الخدمة الكاملة</DialogDescription>
          </DialogHeader>

          {selectedService && (
            <div className="space-y-4">
              {/* Basic Info */}
              <div>
                <h3 className="font-semibold mb-2">المعلومات الأساسية</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">رقم الخدمة:</span> #
                    {selectedService.id}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الحالة:</span>{" "}
                    {selectedService.isAvailable ? (
                      <Badge className="bg-[var(--admin-primary)]">متاحة</Badge>
                    ) : (
                      <Badge variant="secondary">غير متاحة</Badge>
                    )}
                  </div>
                  <div className="col-span-2">
                    <span className="text-[var(--admin-text-muted)]">الوصف:</span>{" "}
                    {selectedService.description}
                  </div>
                </div>
              </div>

              {/* Supplier Info */}
              <div>
                <h3 className="font-semibold mb-2">معلومات المورد</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الاسم:</span>{" "}
                    {selectedService.supplierName}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الهاتف:</span>{" "}
                    {selectedService.supplierPhone}
                  </div>
                  <div className="col-span-2">
                    <span className="text-[var(--admin-text-muted)]">البريد:</span>{" "}
                    {selectedService.supplierEmail || "—"}
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h3 className="font-semibold mb-2">الأسعار</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">السعر/يوم:</span>{" "}
                    {selectedService.pricePerDay} ريال
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">السعر/ساعة:</span>{" "}
                    {selectedService.pricePerHour || "—"} ريال
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">العربون:</span>{" "}
                    {selectedService.deposit || "—"} ريال
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <h3 className="font-semibold mb-2">الموقع</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">المدينة:</span>{" "}
                    {selectedService.city}
                  </div>
                  <div className="col-span-2">
                    <span className="text-[var(--admin-text-muted)]">العنوان:</span>{" "}
                    {selectedService.location}
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              {(selectedService.capacity || selectedService.features) && (
                <div>
                  <h3 className="font-semibold mb-2">معلومات إضافية</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {selectedService.capacity && (
                      <div>
                        <span className="text-[var(--admin-text-muted)]">السعة:</span>{" "}
                        {selectedService.capacity} شخص
                      </div>
                    )}
                    {selectedService.features && (
                      <div className="col-span-2">
                        <span className="text-[var(--admin-text-muted)]">المميزات:</span>{" "}
                        {selectedService.features}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
