import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Download,
  Search,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

// أنواع الوثائق
const DOCUMENT_TYPES = [
  { value: "commercial_register", label: "السجل التجاري" },
  { value: "municipal_license", label: "الرخصة البلدية" },
  { value: "vat_certificate", label: "شهادة ضريبة القيمة المضافة" },
  { value: "national_id", label: "الهوية الوطنية" },
  { value: "freelance_certificate", label: "وثيقة العمل الحر" },
  { value: "insurance_certificate", label: "شهادة التأمين" },
  { value: "health_certificate", label: "الشهادة الصحية" },
  { value: "civil_defense_certificate", label: "شهادة الدفاع المدني" },
  { value: "other", label: "أخرى" },
];

export default function AdminDocuments() {
  const [filters, setFilters] = useState({
    status: "pending" as "pending" | "approved" | "rejected" | "expired" | undefined,
    documentType: undefined as string | undefined,
    search: "",
    page: 1,
  });

  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // جلب الوثائق
  const { data, isLoading, refetch } = trpc.adminDocuments.getPendingDocuments.useQuery({
    ...filters,
    documentType: filters.documentType as any,
  });

  // جلب تفاصيل وثيقة
  const { data: documentDetails } = trpc.adminDocuments.getDocumentDetails.useQuery(
    { documentId: selectedDocument! },
    { enabled: !!selectedDocument }
  );

  // جلب الإحصائيات
  const { data: stats } = trpc.adminDocuments.getDocumentsStats.useQuery();

  // قبول وثيقة
  const approveMutation = trpc.adminDocuments.approveDocument.useMutation({
    onSuccess: () => {
      toast.success("تم قبول الوثيقة بنجاح");
      refetch();
      setSelectedDocument(null);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  // رفض وثيقة
  const rejectMutation = trpc.adminDocuments.rejectDocument.useMutation({
    onSuccess: () => {
      toast.success("تم رفض الوثيقة");
      refetch();
      setSelectedDocument(null);
      setRejectDialogOpen(false);
      setRejectionReason("");
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  const handleReject = () => {
    if (!selectedDocument) return;
    if (rejectionReason.length < 10) {
      toast.error("سبب الرفض يجب أن يكون 10 أحرف على الأقل");
      return;
    }
    rejectMutation.mutate({
      documentId: selectedDocument,
      rejectionReason,
    });
  };

  // Badge للحالة
  const StatusBadge = ({ status }: { status: string }) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[var(--admin-primary)] text-[var(--admin-primary)] rounded-md">
            <CheckCircle2 className="w-3 h-3" />
            موثق
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[var(--admin-primary)] text-[var(--admin-primary)] rounded-md">
            <Clock className="w-3 h-3" />
            معلق
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[var(--admin-primary)] text-[var(--admin-primary)] rounded-md">
            <XCircle className="w-3 h-3" />
            مرفوض
          </span>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--admin-text-secondary)]">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--admin-text)] flex items-center gap-3">
          <FileText className="w-8 h-8 text-[var(--admin-primary)]" />
          مراجعة الوثائق
        </h1>
        <p className="text-[var(--admin-text-secondary)] mt-2">
          مراجعة وثائق الموردين وقبولها أو رفضها
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="p-4">
            <div className="text-sm text-[var(--admin-text-secondary)]">الإجمالي</div>
            <div className="text-2xl font-bold text-[var(--admin-text)]">{stats.total}</div>
          </Card>
          <Card className="p-4 bg-[var(--admin-primary)] border-yellow-200">
            <div className="text-sm text-[var(--admin-primary)]">معلقة</div>
            <div className="text-2xl font-bold text-[var(--admin-primary)]">{stats.pending}</div>
          </Card>
          <Card className="p-4 bg-[var(--admin-primary)] border-green-200">
            <div className="text-sm text-[var(--admin-primary)]">موثقة</div>
            <div className="text-2xl font-bold text-[var(--admin-primary)]">{stats.approved}</div>
          </Card>
          <Card className="p-4 bg-[var(--admin-primary)] border-red-200">
            <div className="text-sm text-[var(--admin-primary)]">مرفوضة</div>
            <div className="text-2xl font-bold text-[var(--admin-primary)]">{stats.rejected}</div>
          </Card>
          <Card className="p-4 bg-[var(--admin-primary)] border-[var(--admin-border)]">
            <div className="text-sm text-[var(--admin-text-secondary)]">منتهية</div>
            <div className="text-2xl font-bold text-[var(--admin-text)]">{stats.expired}</div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Status Filter */}
          <div className="space-y-2">
            <Label>الحالة</Label>
            <Select
              value={filters.status || "all"}
              onValueChange={(value) =>
                setFilters({ ...filters, status: value === "all" ? undefined : value as any, page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="pending">معلقة</SelectItem>
                <SelectItem value="approved">موثقة</SelectItem>
                <SelectItem value="rejected">مرفوضة</SelectItem>
                <SelectItem value="expired">منتهية</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Document Type Filter */}
          <div className="space-y-2">
            <Label>نوع الوثيقة</Label>
            <Select
              value={filters.documentType || "all"}
              onValueChange={(value) =>
                setFilters({ ...filters, documentType: value === "all" ? undefined : value, page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                {DOCUMENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="space-y-2">
            <Label>بحث</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="بحث..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نوع الوثيقة</TableHead>
              <TableHead>اسم المورد</TableHead>
              <TableHead>رقم الوثيقة</TableHead>
              <TableHead>تاريخ الرفع</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">
                  {DOCUMENT_TYPES.find((t) => t.value === doc.documentType)?.label || doc.documentType}
                </TableCell>
                <TableCell>{doc.vendorName || "غير محدد"}</TableCell>
                <TableCell className="text-[var(--admin-text-secondary)]">{doc.documentNumber || "-"}</TableCell>
                <TableCell className="text-[var(--admin-text-secondary)]">
                  {new Date(doc.createdAt).toLocaleDateString("ar-SA")}
                </TableCell>
                <TableCell>
                  <StatusBadge status={doc.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedDocument(doc.id)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    {doc.status === "pending" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => approveMutation.mutate({ documentId: doc.id })}
                          disabled={approveMutation.isPending}
                          className="text-[var(--admin-primary)] border-green-300 hover:bg-[var(--admin-primary)]"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedDocument(doc.id);
                            setRejectDialogOpen(true);
                          }}
                          disabled={rejectMutation.isPending}
                          className="text-[var(--admin-primary)] border-red-300 hover:bg-[var(--admin-primary)]"
                        >
                          <XCircle className="w-4 h-4" />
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
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <div className="text-sm text-[var(--admin-text-secondary)]">
              صفحة {data.page} من {data.totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                disabled={filters.page === 1}
              >
                السابق
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                disabled={filters.page === data.totalPages}
              >
                التالي
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Empty State */}
      {data && data.documents.length === 0 && (
        <Card className="p-12 text-center">
          <FileText className="w-16 h-16 text-[var(--admin-text-muted)] mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">
            لا توجد وثائق
          </h3>
          <p className="text-[var(--admin-text-secondary)]">
            لا توجد وثائق تطابق الفلاتر المحددة
          </p>
        </Card>
      )}

      {/* Document Details Dialog */}
      <Dialog open={!!selectedDocument && !rejectDialogOpen} onOpenChange={() => setSelectedDocument(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>تفاصيل الوثيقة</DialogTitle>
          </DialogHeader>
          {documentDetails && (
            <div className="space-y-4">
              {/* Document Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-[var(--admin-text-secondary)]">نوع الوثيقة</Label>
                  <p className="font-medium">
                    {DOCUMENT_TYPES.find((t) => t.value === documentDetails.document.documentType)?.label}
                  </p>
                </div>
                <div>
                  <Label className="text-[var(--admin-text-secondary)]">الحالة</Label>
                  <div className="mt-1">
                    <StatusBadge status={documentDetails.document.status} />
                  </div>
                </div>
                <div>
                  <Label className="text-[var(--admin-text-secondary)]">اسم المورد</Label>
                  <p className="font-medium">{documentDetails.document.vendorName}</p>
                </div>
                <div>
                  <Label className="text-[var(--admin-text-secondary)]">رقم الوثيقة</Label>
                  <p className="font-medium">{documentDetails.document.documentNumber || "-"}</p>
                </div>
              </div>

              {/* File Preview */}
              <div>
                <Label className="text-[var(--admin-text-secondary)] mb-2 block">الملف</Label>
                <a
                  href={documentDetails.document.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--admin-primary)] text-white rounded-md hover:bg-[var(--admin-primary)]"
                >
                  <Download className="w-4 h-4" />
                  عرض الملف
                </a>
              </div>

              {/* Actions */}
              {documentDetails.document.status === "pending" && (
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setSelectedDocument(null)}
                  >
                    إلغاء
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRejectDialogOpen(true);
                    }}
                    className="text-[var(--admin-primary)] border-red-300 hover:bg-[var(--admin-primary)]"
                  >
                    رفض
                  </Button>
                  <Button
                    onClick={() => approveMutation.mutate({ documentId: selectedDocument! })}
                    disabled={approveMutation.isPending}
                    className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary)]"
                  >
                    قبول
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>رفض الوثيقة</DialogTitle>
            <DialogDescription>
              يرجى إدخال سبب الرفض (10 أحرف على الأقل)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="سبب الرفض..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setRejectionReason("");
              }}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleReject}
              disabled={rejectMutation.isPending || rejectionReason.length < 10}
              className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary)]"
            >
              تأكيد الرفض
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
