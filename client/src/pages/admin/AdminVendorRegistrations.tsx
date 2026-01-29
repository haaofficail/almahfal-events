import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Check,
  X,
  Eye,
  RefreshCw,
  Clock,
  UserCheck,
  UserX,
  Users,
  FileText,
} from "lucide-react";

type RegistrationStatus = "all" | "pending" | "approved" | "rejected" | "converted";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  converted: "bg-blue-100 text-blue-800",
};

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="h-3 w-3" />,
  approved: <UserCheck className="h-3 w-3" />,
  rejected: <UserX className="h-3 w-3" />,
  converted: <Users className="h-3 w-3" />,
};

export default function AdminVendorRegistrations() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<RegistrationStatus>("all");
  const [page, setPage] = useState(1);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  // جلب الإحصائيات
  const { data: stats, refetch: refetchStats } = trpc.vendorRegistration.stats.useQuery();

  // جلب قائمة الطلبات
  const {
    data: registrationsData,
    isLoading,
    refetch: refetchList,
  } = trpc.vendorRegistration.list.useQuery({
    status: statusFilter,
    page,
    limit: 20,
  });

  // الموافقة على طلب
  const approveMutation = trpc.vendorRegistration.approve.useMutation({
    onSuccess: () => {
      toast({
        title: "تمت الموافقة",
        description: "تم إنشاء حساب المورد بنجاح",
      });
      setShowApproveDialog(false);
      setAdminNotes("");
      refetchList();
      refetchStats();
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // رفض طلب
  const rejectMutation = trpc.vendorRegistration.reject.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الرفض",
        description: "تم رفض طلب التسجيل",
      });
      setShowRejectDialog(false);
      setRejectionReason("");
      refetchList();
      refetchStats();
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApprove = () => {
    if (selectedRegistration) {
      approveMutation.mutate({
        id: selectedRegistration.id,
        adminNotes: adminNotes || undefined,
      });
    }
  };

  const handleReject = () => {
    if (selectedRegistration && rejectionReason.length >= 10) {
      rejectMutation.mutate({
        id: selectedRegistration.id,
        rejectionReason,
      });
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* العنوان */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">طلبات تسجيل الموردين</h1>
            <p className="text-gray-500 mt-1">إدارة ومراجعة طلبات التسجيل الجديدة</p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              refetchList();
              refetchStats();
            }}
          >
            <RefreshCw className="h-4 w-4 ml-2" />
            تحديث
          </Button>
        </div>

        {/* الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">إجمالي الطلبات</p>
                  <p className="text-2xl font-bold">{stats?.total || 0}</p>
                </div>
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-600">قيد المراجعة</p>
                  <p className="text-2xl font-bold text-yellow-700">{stats?.pending || 0}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600">تمت الموافقة</p>
                  <p className="text-2xl font-bold text-green-700">{stats?.approved || 0}</p>
                </div>
                <UserCheck className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600">مرفوض</p>
                  <p className="text-2xl font-bold text-red-700">{stats?.rejected || 0}</p>
                </div>
                <UserX className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600">تم التحويل</p>
                  <p className="text-2xl font-bold text-blue-700">{stats?.converted || 0}</p>
                </div>
                <Users className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* فلتر الحالة */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle>قائمة الطلبات</CardTitle>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value as RegistrationStatus);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="فلترة حسب الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الطلبات</SelectItem>
                  <SelectItem value="pending">قيد المراجعة</SelectItem>
                  <SelectItem value="approved">تمت الموافقة</SelectItem>
                  <SelectItem value="rejected">مرفوض</SelectItem>
                  <SelectItem value="converted">تم التحويل</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                <p className="mt-2 text-gray-500">جاري التحميل...</p>
              </div>
            ) : registrationsData?.registrations.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-gray-300" />
                <p className="mt-2 text-gray-500">لا توجد طلبات</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">#</TableHead>
                      <TableHead className="text-right">المنشأة</TableHead>
                      <TableHead className="text-right">المسؤول</TableHead>
                      <TableHead className="text-right">الجوال</TableHead>
                      <TableHead className="text-right">المدينة</TableHead>
                      <TableHead className="text-right">الباقة</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registrationsData?.registrations.map((reg: any) => (
                      <TableRow key={reg.id}>
                        <TableCell className="font-medium">#{reg.id}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{reg.businessName}</p>
                            <p className="text-xs text-gray-500">{reg.businessTypeLabel}</p>
                          </div>
                        </TableCell>
                        <TableCell>{reg.ownerName}</TableCell>
                        <TableCell dir="ltr" className="text-right">
                          {reg.phone}
                        </TableCell>
                        <TableCell>{reg.city}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{reg.planLabel?.split(" ")[0]}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[reg.status]}>
                            <span className="flex items-center gap-1">
                              {statusIcons[reg.status]}
                              {reg.statusLabel}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {formatDate(reg.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setSelectedRegistration(reg);
                                setShowDetailsDialog(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {reg.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                  onClick={() => {
                                    setSelectedRegistration(reg);
                                    setShowApproveDialog(true);
                                  }}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => {
                                    setSelectedRegistration(reg);
                                    setShowRejectDialog(true);
                                  }}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Pagination */}
                {registrationsData && registrationsData.pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-500">
                      صفحة {registrationsData.pagination.page} من{" "}
                      {registrationsData.pagination.totalPages} (إجمالي:{" "}
                      {registrationsData.pagination.total})
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        السابق
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= registrationsData.pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        التالي
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Dialog تفاصيل الطلب */}
        <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>تفاصيل طلب التسجيل #{selectedRegistration?.id}</DialogTitle>
            </DialogHeader>
            {selectedRegistration && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-gray-500">اسم المنشأة</Label>
                    <p className="font-medium flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-gray-400" />
                      {selectedRegistration.businessName}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">نوع النشاط</Label>
                    <p className="font-medium">{selectedRegistration.businessTypeLabel}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">اسم المسؤول</Label>
                    <p className="font-medium">{selectedRegistration.ownerName}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">رقم الجوال</Label>
                    <p className="font-medium flex items-center gap-2" dir="ltr">
                      <Phone className="h-4 w-4 text-gray-400" />
                      {selectedRegistration.phone}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">البريد الإلكتروني</Label>
                    <p className="font-medium flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {selectedRegistration.email}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">المدينة</Label>
                    <p className="font-medium flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      {selectedRegistration.city}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">الباقة المختارة</Label>
                    <p className="font-medium">{selectedRegistration.planLabel}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-gray-500">تاريخ التقديم</Label>
                    <p className="font-medium flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      {formatDate(selectedRegistration.createdAt)}
                    </p>
                  </div>
                </div>

                {selectedRegistration.notes && (
                  <div className="space-y-1">
                    <Label className="text-gray-500">ملاحظات المتقدم</Label>
                    <p className="text-sm bg-gray-50 p-3 rounded-lg">
                      {selectedRegistration.notes}
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <Label className="text-gray-500">الحالة</Label>
                  <Badge className={statusColors[selectedRegistration.status]}>
                    <span className="flex items-center gap-1">
                      {statusIcons[selectedRegistration.status]}
                      {selectedRegistration.statusLabel}
                    </span>
                  </Badge>
                </div>

                {selectedRegistration.rejectionReason && (
                  <div className="space-y-1">
                    <Label className="text-gray-500">سبب الرفض</Label>
                    <p className="text-sm bg-red-50 p-3 rounded-lg text-red-700">
                      {selectedRegistration.rejectionReason}
                    </p>
                  </div>
                )}

                {selectedRegistration.adminNotes && (
                  <div className="space-y-1">
                    <Label className="text-gray-500">ملاحظات الإدارة</Label>
                    <p className="text-sm bg-blue-50 p-3 rounded-lg text-blue-700">
                      {selectedRegistration.adminNotes}
                    </p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
                إغلاق
              </Button>
              {selectedRegistration?.status === "pending" && (
                <>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setShowDetailsDialog(false);
                      setShowRejectDialog(true);
                    }}
                  >
                    <X className="h-4 w-4 ml-2" />
                    رفض
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setShowDetailsDialog(false);
                      setShowApproveDialog(true);
                    }}
                  >
                    <Check className="h-4 w-4 ml-2" />
                    موافقة
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog الموافقة */}
        <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>الموافقة على طلب التسجيل</DialogTitle>
              <DialogDescription>
                سيتم إنشاء حساب مورد جديد لـ "{selectedRegistration?.businessName}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>ملاحظات (اختياري)</Label>
                <Textarea
                  placeholder="أضف ملاحظات للسجل..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
                إلغاء
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={handleApprove}
                disabled={approveMutation.isPending}
              >
                {approveMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 ml-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 ml-2" />
                )}
                تأكيد الموافقة
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog الرفض */}
        <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>رفض طلب التسجيل</DialogTitle>
              <DialogDescription>
                سيتم رفض طلب "{selectedRegistration?.businessName}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>سبب الرفض *</Label>
                <Textarea
                  placeholder="يرجى كتابة سبب الرفض (10 أحرف على الأقل)..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="min-h-24"
                />
                {rejectionReason.length > 0 && rejectionReason.length < 10 && (
                  <p className="text-sm text-red-500">
                    يجب أن يكون السبب 10 أحرف على الأقل ({rejectionReason.length}/10)
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
                إلغاء
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={rejectMutation.isPending || rejectionReason.length < 10}
              >
                {rejectMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 ml-2 animate-spin" />
                ) : (
                  <X className="h-4 w-4 ml-2" />
                )}
                تأكيد الرفض
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
