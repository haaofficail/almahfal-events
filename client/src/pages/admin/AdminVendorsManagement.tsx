/**
 * صفحة إدارة الموردين المتقدمة
 * Advanced Vendors Management Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Building2, Search, Filter, MoreVertical, Eye, Check, X, Ban,
  Star, Calendar, DollarSign, Phone, Mail, MapPin, FileText,
  TrendingUp, Users, Package, AlertTriangle, CheckCircle, Clock,
  ChevronLeft, ChevronRight, Download, RefreshCw
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

// مكون بطاقة المورد
function VendorCard({ vendor, onView, onApprove, onReject, onSuspend }: {
  vendor: any;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
  onSuspend: () => void;
}) {
  const statusColors: Record<string, string> = {
    active: "bg-green-100 text-green-700 border-green-200",
    pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
    suspended: "bg-red-100 text-red-700 border-red-200",
    rejected: "bg-gray-100 text-gray-700 border-gray-200",
  };

  const statusLabels: Record<string, string> = {
    active: "نشط",
    pending: "قيد المراجعة",
    suspended: "معلق",
    rejected: "مرفوض",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              {vendor.avatar ? (
                <img src={vendor.avatar} alt={vendor.name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <Building2 className="h-6 w-6 text-primary" />
              )}
            </div>
            <div>
              <h3 className="font-semibold">{vendor.name}</h3>
              <p className="text-sm text-muted-foreground">{vendor.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors[vendor.status] || statusColors.pending}>
              {statusLabels[vendor.status] || vendor.status}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onView}>
                  <Eye className="h-4 w-4 ml-2" />
                  عرض التفاصيل
                </DropdownMenuItem>
                {vendor.status === 'pending' && (
                  <>
                    <DropdownMenuItem onClick={onApprove} className="text-green-600">
                      <Check className="h-4 w-4 ml-2" />
                      قبول
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onReject} className="text-red-600">
                      <X className="h-4 w-4 ml-2" />
                      رفض
                    </DropdownMenuItem>
                  </>
                )}
                {vendor.status === 'active' && (
                  <DropdownMenuItem onClick={onSuspend} className="text-orange-600">
                    <Ban className="h-4 w-4 ml-2" />
                    تعليق
                  </DropdownMenuItem>
                )}
                {vendor.status === 'suspended' && (
                  <DropdownMenuItem onClick={onApprove} className="text-green-600">
                    <CheckCircle className="h-4 w-4 ml-2" />
                    إعادة تفعيل
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Phone className="h-4 w-4" />
            <span>{vendor.phone || 'غير متوفر'}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{vendor.city || 'غير محدد'}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Star className="h-4 w-4 text-yellow-500" />
            <span>{vendor.rating?.toFixed(1) || '0.0'} ({vendor.total_reviews || 0} تقييم)</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{vendor.total_bookings || 0} حجز</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t flex items-center justify-between">
          <div className="text-sm">
            <span className="text-muted-foreground">الإيرادات: </span>
            <span className="font-semibold">{(vendor.total_revenue || 0).toLocaleString()} ر.س</span>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">انضم: </span>
            <span>{new Date(vendor.created_at).toLocaleDateString('ar-SA')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون تفاصيل المورد
function VendorDetailsDialog({ vendor, open, onClose }: {
  vendor: any;
  open: boolean;
  onClose: () => void;
}) {
  if (!vendor) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <span>{vendor.name}</span>
              <p className="text-sm font-normal text-muted-foreground">{vendor.email}</p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="info" className="mt-4">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="info">المعلومات</TabsTrigger>
            <TabsTrigger value="services">الخدمات</TabsTrigger>
            <TabsTrigger value="bookings">الحجوزات</TabsTrigger>
            <TabsTrigger value="finance">المالية</TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>الاسم</Label>
                <p className="p-2 bg-muted rounded">{vendor.name}</p>
              </div>
              <div className="space-y-2">
                <Label>البريد الإلكتروني</Label>
                <p className="p-2 bg-muted rounded">{vendor.email}</p>
              </div>
              <div className="space-y-2">
                <Label>رقم الهاتف</Label>
                <p className="p-2 bg-muted rounded">{vendor.phone || 'غير متوفر'}</p>
              </div>
              <div className="space-y-2">
                <Label>المدينة</Label>
                <p className="p-2 bg-muted rounded">{vendor.city || 'غير محدد'}</p>
              </div>
              <div className="space-y-2">
                <Label>تاريخ التسجيل</Label>
                <p className="p-2 bg-muted rounded">{new Date(vendor.created_at).toLocaleDateString('ar-SA')}</p>
              </div>
              <div className="space-y-2">
                <Label>الحالة</Label>
                <p className="p-2 bg-muted rounded">{vendor.status}</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="services" className="mt-4">
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>سيتم تحميل الخدمات...</p>
            </div>
          </TabsContent>

          <TabsContent value="bookings" className="mt-4">
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>سيتم تحميل الحجوزات...</p>
            </div>
          </TabsContent>

          <TabsContent value="finance" className="mt-4">
            <div className="grid grid-cols-3 gap-4 mb-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold">{(vendor.total_revenue || 0).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">إجمالي الإيرادات</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold">{(vendor.balance || 0).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">الرصيد الحالي</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold">{vendor.total_bookings || 0}</p>
                  <p className="text-sm text-muted-foreground">إجمالي الحجوزات</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// مكون نافذة الإجراء
function ActionDialog({ 
  open, 
  onClose, 
  title, 
  description,
  actionLabel,
  actionVariant = "default",
  onAction,
  showReason = false
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  actionLabel: string;
  actionVariant?: "default" | "destructive";
  onAction: (reason?: string) => void;
  showReason?: boolean;
}) {
  const [reason, setReason] = useState("");

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {showReason && (
          <div className="space-y-2">
            <Label>السبب</Label>
            <Textarea 
              value={reason} 
              onChange={(e) => setReason(e.target.value)}
              placeholder="أدخل سبب الإجراء..."
            />
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button 
            variant={actionVariant} 
            onClick={() => {
              onAction(reason);
              setReason("");
            }}
          >
            {actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminVendorsManagement() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [city, setCity] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [actionDialog, setActionDialog] = useState<{
    type: 'approve' | 'reject' | 'suspend' | null;
    vendor: any;
  }>({ type: null, vendor: null });

  // جلب البيانات
  const { data: vendorsData, isLoading, refetch } = trpc.adminVendors.list.useQuery({
    page,
    limit: 12,
    status: status === 'all' ? undefined : status as any,
    city: city === 'all' ? undefined : city,
    search: search || undefined,
  });

  const { data: stats } = trpc.adminVendors.getStats.useQuery();

  // Mutations
  const approveMutation = trpc.adminVendors.processApproval.useMutation({
    onSuccess: () => {
      toast({ title: "تم قبول المورد بنجاح" });
      refetch();
      setActionDialog({ type: null, vendor: null });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const rejectMutation = trpc.adminVendors.processApproval.useMutation({
    onSuccess: () => {
      toast({ title: "تم رفض المورد" });
      refetch();
      setActionDialog({ type: null, vendor: null });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const suspendMutation = trpc.adminVendors.suspend.useMutation({
    onSuccess: () => {
      toast({ title: "تم تعليق المورد" });
      refetch();
      setActionDialog({ type: null, vendor: null });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const handleAction = (reason?: string) => {
    if (!actionDialog.vendor) return;

    switch (actionDialog.type) {
      case 'approve':
        approveMutation.mutate({ requestId: actionDialog.vendor.id, status: 'approved' });
        break;
      case 'reject':
        approveMutation.mutate({ requestId: actionDialog.vendor.id, status: 'rejected', rejectionReason: reason || 'تم الرفض' });
        break;
      case 'suspend':
        suspendMutation.mutate({ id: actionDialog.vendor.id, reason: reason || 'تم التعليق', warningType: 'policy_violation' });
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">إدارة الموردين</h1>
          <p className="text-muted-foreground">إدارة ومراجعة الموردين والمنشآت</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 ml-2" />
            تحديث
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إجمالي الموردين</p>
                <p className="text-2xl font-bold">{stats?.totalVendors || 0}</p>
              </div>
              <Building2 className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">نشط</p>
                <p className="text-2xl font-bold text-green-700">{stats?.activeVendors || 0}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">قيد المراجعة</p>
                <p className="text-2xl font-bold text-yellow-700">{stats?.newVendorsThisMonth || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">معلق</p>
                <p className="text-2xl font-bold text-red-700">{stats?.inactiveVendors || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="بحث بالاسم أو البريد..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="pending">قيد المراجعة</SelectItem>
                <SelectItem value="suspended">معلق</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
              </SelectContent>
            </Select>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="المدينة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المدن</SelectItem>
                <SelectItem value="الرياض">الرياض</SelectItem>
                <SelectItem value="جدة">جدة</SelectItem>
                <SelectItem value="الدمام">الدمام</SelectItem>
                <SelectItem value="مكة">مكة</SelectItem>
                <SelectItem value="المدينة">المدينة</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Vendors Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4 h-48 bg-muted" />
            </Card>
          ))}
        </div>
      ) : vendorsData?.vendors && vendorsData.vendors.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {vendorsData.vendors.map((vendor: any) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onView={() => {
                  setSelectedVendor(vendor);
                  setShowDetails(true);
                }}
                onApprove={() => setActionDialog({ type: 'approve', vendor })}
                onReject={() => setActionDialog({ type: 'reject', vendor })}
                onSuspend={() => setActionDialog({ type: 'suspend', vendor })}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, vendorsData.pagination.total)} من {vendorsData.pagination.total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronRight className="h-4 w-4" />
                السابق
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= vendorsData.pagination.totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                التالي
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">لا يوجد موردين</h3>
            <p className="text-muted-foreground">لم يتم العثور على موردين بالمعايير المحددة</p>
          </CardContent>
        </Card>
      )}

      {/* Vendor Details Dialog */}
      <VendorDetailsDialog
        vendor={selectedVendor}
        open={showDetails}
        onClose={() => {
          setShowDetails(false);
          setSelectedVendor(null);
        }}
      />

      {/* Action Dialogs */}
      <ActionDialog
        open={actionDialog.type === 'approve'}
        onClose={() => setActionDialog({ type: null, vendor: null })}
        title="قبول المورد"
        description={`هل أنت متأكد من قبول المورد "${actionDialog.vendor?.name}"؟`}
        actionLabel="قبول"
        onAction={handleAction}
      />

      <ActionDialog
        open={actionDialog.type === 'reject'}
        onClose={() => setActionDialog({ type: null, vendor: null })}
        title="رفض المورد"
        description={`هل أنت متأكد من رفض المورد "${actionDialog.vendor?.name}"؟`}
        actionLabel="رفض"
        actionVariant="destructive"
        onAction={handleAction}
        showReason
      />

      <ActionDialog
        open={actionDialog.type === 'suspend'}
        onClose={() => setActionDialog({ type: null, vendor: null })}
        title="تعليق المورد"
        description={`هل أنت متأكد من تعليق المورد "${actionDialog.vendor?.name}"؟`}
        actionLabel="تعليق"
        actionVariant="destructive"
        onAction={handleAction}
        showReason
      />
    </div>
  );
}
