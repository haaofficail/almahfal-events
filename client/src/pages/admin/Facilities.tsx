import { useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  Building2, Search, Filter, Eye, CheckCircle, XCircle,
  ShoppingBag, Trash2, AlertCircle, Clock, Shield, MapPin,
  Phone, Mail, Globe, Calendar, User, BarChart3
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { toArabicNumber } from "@/lib/arabicNumbers";

export default function Facilities() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "pending">("all");
  const [page, setPage] = useState(1);
  const [viewDialog, setViewDialog] = useState<{ open: boolean; facilityId: number | null }>({
    open: false,
    facilityId: null,
  });

  // Queries
  const { data, isLoading, refetch } = trpc.admin.getAllFacilities.useQuery({
    page,
    limit: 20,
    search: searchTerm,
    status: statusFilter,
  });

  const { data: stats } = trpc.admin.getFacilitiesStats.useQuery();
  const { data: facilityDetails } = trpc.admin.getFacilityById.useQuery(
    { id: viewDialog.facilityId! },
    { enabled: viewDialog.open && viewDialog.facilityId !== null }
  );

  // Mutations
  const updateStatus = trpc.admin.updateFacilityStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة المنشأة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة المنشأة");
    },
  });

  const verifyFacility = trpc.admin.verifyFacility.useMutation({
    onSuccess: () => {
      toast.success("تم توثيق المنشأة بنجاح");
      refetch();
      setViewDialog({ open: false, facilityId: null });
    },
    onError: (error) => {
      toast.error(error.message || "فشل توثيق المنشأة");
    },
  });

  const toggleMarketplace = trpc.admin.toggleMarketplace.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة العرض في السوق");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة العرض");
    },
  });

  const deleteFacility = trpc.admin.deleteFacility.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المنشأة بنجاح");
      refetch();
      setViewDialog({ open: false, facilityId: null });
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف المنشأة");
    },
  });

  const handleToggleStatus = (id: number, currentStatus: boolean) => {
    updateStatus.mutate({
      id,
      isActive: !currentStatus,
    });
  };

  const handleVerify = (id: number, status: "verified" | "rejected", reason?: string) => {
    verifyFacility.mutate({ id, status, reason });
  };

  const handleToggleMarketplace = (id: number, currentStatus: boolean) => {
    toggleMarketplace.mutate({
      id,
      enabled: !currentStatus,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه المنشأة؟")) {
      deleteFacility.mutate({ id });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-spin mx-auto mb-4 text-[var(--admin-primary)]" />
          <p className="text-[var(--admin-text-muted)]">جارٍ تحميل المنشآت...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">إدارة المنشآت</h1>
        <p className="text-[var(--admin-text-muted)] mt-2">
          إدارة المنشآت والقاعات المسجلة في النظام
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">إجمالي المنشآت</p>
                  <p className="text-2xl font-bold mt-1">{toArabicNumber(stats.total)}</p>
                </div>
                <Building2 className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">نشطة</p>
                  <p className="text-2xl font-bold mt-1 text-green-600">{toArabicNumber(stats.active)}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">قيد المراجعة</p>
                  <p className="text-2xl font-bold mt-1 text-amber-600">{toArabicNumber(stats.pending)}</p>
                </div>
                <Clock className="w-10 h-10 text-amber-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">موثقة</p>
                  <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.verified)}</p>
                </div>
                <Shield className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">في السوق</p>
                  <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.marketplace)}</p>
                </div>
                <ShoppingBag className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="البحث عن منشأة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشطة</SelectItem>
                <SelectItem value="inactive">غير نشطة</SelectItem>
                <SelectItem value="pending">قيد المراجعة</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--admin-text-muted)]">
                عرض {toArabicNumber(data?.facilities.length || 0)} من {toArabicNumber(data?.pagination.total || 0)} منشأة
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Facilities List */}
      {data && data.facilities.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {data.facilities.map((facility) => (
            <Card key={facility.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  {/* Logo */}
                  <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                    {facility.logo ? (
                      <img src={facility.logo} alt={facility.name} className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-8 h-8 text-[var(--admin-text-muted)]" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg truncate">{facility.name}</h3>
                      {facility.isVerified && (
                        <Badge variant="outline" className="shrink-0">
                          <Shield className="w-3 h-3 ml-1" />
                          موثقة
                        </Badge>
                      )}
                      {facility.marketplaceEnabled && (
                        <Badge variant="outline" className="shrink-0">
                          <ShoppingBag className="w-3 h-3 ml-1" />
                          في السوق
                        </Badge>
                      )}
                      <Badge
                        variant={facility.isActive ? "default" : "secondary"}
                        className="shrink-0"
                      >
                        {facility.isActive ? "نشطة" : "غير نشطة"}
                      </Badge>
                    </div>

                    {facility.shortDescription && (
                      <p className="text-sm text-[var(--admin-text-muted)] mb-3 line-clamp-2">
                        {facility.shortDescription}
                      </p>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-[var(--admin-text-muted)]">
                      {facility.city && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 shrink-0" />
                          <span className="truncate">{facility.city}</span>
                        </div>
                      )}
                      {facility.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 shrink-0" />
                          <span dir="ltr" className="truncate">{facility.phone}</span>
                        </div>
                      )}
                      {facility.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 shrink-0" />
                          <span className="truncate">{facility.email}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {new Date(facility.createdAt).toLocaleDateString('ar-SA', { dateStyle: 'short' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewDialog({ open: true, facilityId: facility.id })}
                    >
                      <Eye className="w-4 h-4 ml-2" />
                      عرض
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(facility.id, facility.isActive)}
                    >
                      {facility.isActive ? (
                        <>
                          <XCircle className="w-4 h-4 ml-2" />
                          تعطيل
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 ml-2" />
                          تفعيل
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-[var(--admin-text-muted)] opacity-20" />
              <h3 className="text-lg font-semibold mb-2">لا توجد منشآت</h3>
              <p className="text-[var(--admin-text-muted)]">
                {searchTerm || statusFilter !== "all"
                  ? "لم يتم العثور على نتائج مطابقة للفلاتر المحددة"
                  : "لا توجد منشآت مسجلة في النظام حالياً"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            السابق
          </Button>
          <span className="text-sm text-[var(--admin-text-muted)]">
            صفحة {toArabicNumber(page)} من {toArabicNumber(data.pagination.totalPages)}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === data.pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            التالي
          </Button>
        </div>
      )}

      {/* View Dialog */}
      <Dialog open={viewDialog.open} onOpenChange={(open) => setViewDialog({ ...viewDialog, open })}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل المنشأة</DialogTitle>
            <DialogDescription>
              عرض ومراجعة تفاصيل المنشأة
            </DialogDescription>
          </DialogHeader>

          {facilityDetails && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">اسم المنشأة</p>
                  <p className="font-semibold">{facilityDetails.facility.name}</p>
                </div>
                {facilityDetails.owner && (
                  <div>
                    <p className="text-sm text-[var(--admin-text-muted)]">المالك</p>
                    <p className="font-semibold">{facilityDetails.owner.name}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">الحالة</p>
                  <Badge variant={facilityDetails.facility.isActive ? "default" : "secondary"}>
                    {facilityDetails.facility.isActive ? "نشطة" : "غير نشطة"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">حالة التوثيق</p>
                  <Badge
                    variant={
                      facilityDetails.facility.legalVerificationStatus === "verified"
                        ? "default"
                        : facilityDetails.facility.legalVerificationStatus === "rejected"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {facilityDetails.facility.legalVerificationStatus === "verified"
                      ? "موثقة"
                      : facilityDetails.facility.legalVerificationStatus === "rejected"
                      ? "مرفوضة"
                      : "قيد المراجعة"}
                  </Badge>
                </div>
              </div>

              {/* Description */}
              {facilityDetails.facility.description && (
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)] mb-2">الوصف</p>
                  <p className="text-sm">{facilityDetails.facility.description}</p>
                </div>
              )}

              {/* Contact Info */}
              <div className="grid grid-cols-2 gap-4">
                {facilityDetails.facility.phone && (
                  <div>
                    <p className="text-sm text-[var(--admin-text-muted)]">الهاتف</p>
                    <p className="font-semibold" dir="ltr">{facilityDetails.facility.phone}</p>
                  </div>
                )}
                {facilityDetails.facility.email && (
                  <div>
                    <p className="text-sm text-[var(--admin-text-muted)]">البريد الإلكتروني</p>
                    <p className="font-semibold">{facilityDetails.facility.email}</p>
                  </div>
                )}
                {facilityDetails.facility.website && (
                  <div>
                    <p className="text-sm text-[var(--admin-text-muted)]">الموقع الإلكتروني</p>
                    <a
                      href={facilityDetails.facility.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--admin-primary)] hover:underline"
                    >
                      {facilityDetails.facility.website}
                    </a>
                  </div>
                )}
                {facilityDetails.facility.address && (
                  <div>
                    <p className="text-sm text-[var(--admin-text-muted)]">العنوان</p>
                    <p className="font-semibold">{facilityDetails.facility.address}</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-4 border-t">
                {facilityDetails.facility.legalVerificationStatus === "pending" && (
                  <>
                    <Button
                      onClick={() => handleVerify(facilityDetails.facility.id, "verified")}
                      disabled={verifyFacility.isPending}
                    >
                      <CheckCircle className="w-4 h-4 ml-2" />
                      توثيق المنشأة
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        const reason = prompt("سبب الرفض:");
                        if (reason) handleVerify(facilityDetails.facility.id, "rejected", reason);
                      }}
                      disabled={verifyFacility.isPending}
                    >
                      <XCircle className="w-4 h-4 ml-2" />
                      رفض
                    </Button>
                  </>
                )}
                <Button
                  variant="outline"
                  onClick={() =>
                    handleToggleMarketplace(
                      facilityDetails.facility.id,
                      facilityDetails.facility.marketplaceEnabled
                    )
                  }
                  disabled={toggleMarketplace.isPending}
                >
                  <ShoppingBag className="w-4 h-4 ml-2" />
                  {facilityDetails.facility.marketplaceEnabled ? "إيقاف العرض في السوق" : "عرض في السوق"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(facilityDetails.facility.id)}
                  disabled={deleteFacility.isPending}
                >
                  <Trash2 className="w-4 h-4 ml-2" />
                  حذف
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
