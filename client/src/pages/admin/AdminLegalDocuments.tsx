import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { FileText, CheckCircle, XCircle, Clock, Eye } from "lucide-react";

/**
 * لوحة Admin - مراجعة الوثائق القانونية
 * 
 * يعرض جميع المنشآت التي رفعت وثائق قانونية ويمكن:
 * - مراجعة الوثائق
 * - قبول أو رفض التوثيق
 * - إضافة ملاحظات
 */

export default function AdminLegalDocuments() {
  const [selectedFacility, setSelectedFacility] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showReviewDialog, setShowReviewDialog] = useState(false);

  const { data: facilities, isLoading, refetch } = trpc.vendor.getAllFacilitiesForReview.useQuery();
  const approveMutation = trpc.vendor.approveLegalDocuments.useMutation({
    onSuccess: () => {
      toast.success("تم قبول الوثائق بنجاح");
      refetch();
      setShowReviewDialog(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const rejectMutation = trpc.vendor.rejectLegalDocuments.useMutation({
    onSuccess: () => {
      toast.success("تم رفض الوثائق");
      refetch();
      setShowReviewDialog(false);
      setRejectionReason("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleApprove = (facilityId: number) => {
    approveMutation.mutate({ facilityId });
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      toast.error("يرجى إدخال سبب الرفض");
      return;
    }
    if (selectedFacility) {
      rejectMutation.mutate({
        facilityId: selectedFacility.id,
        rejectionReason,
      });
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> موثق</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500"><Clock className="w-3 h-3 mr-1" /> قيد المراجعة</Badge>;
      case "rejected":
        return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" /> مرفوض</Badge>;
      default:
        return <Badge variant="outline">لم يرفع وثائق</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  const pendingFacilities = facilities?.filter((f: any) => f.legalVerificationStatus === "pending") || [];
  const verifiedFacilities = facilities?.filter((f: any) => f.legalVerificationStatus === "verified") || [];
  const rejectedFacilities = facilities?.filter((f: any) => f.legalVerificationStatus === "rejected") || [];

  return (
    <div className="container py-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">مراجعة الوثائق القانونية</h1>
        <p className="text-gray-600 mt-2">مراجعة وثائق المنشآت وتوثيقها</p>
      </div>

      {/* إحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700">قيد المراجعة</p>
              <p className="text-3xl font-bold text-yellow-900">{pendingFacilities.length}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500" />
          </div>
        </Card>

        <Card className="p-6 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">موثقة</p>
              <p className="text-3xl font-bold text-green-900">{verifiedFacilities.length}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
        </Card>

        <Card className="p-6 bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700">مرفوضة</p>
              <p className="text-3xl font-bold text-red-900">{rejectedFacilities.length}</p>
            </div>
            <XCircle className="w-12 h-12 text-red-500" />
          </div>
        </Card>
      </div>

      {/* قيد المراجعة */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4 text-yellow-700">قيد المراجعة ({pendingFacilities.length})</h2>
        <div className="grid grid-cols-1 gap-4">
          {pendingFacilities.map((facility: any) => (
            <Card key={facility.id} className="p-6 border-yellow-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{facility.name}</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p><strong>المدينة:</strong> {facility.city}</p>
                    <p><strong>السجل التجاري:</strong> {facility.commercialRegister || "غير متوفر"}</p>
                    <p><strong>الرقم الضريبي:</strong> {facility.taxNumber || "غير متوفر"}</p>
                    <p><strong>نوع الوثيقة:</strong> {facility.documentType === "commercial_register" ? "سجل تجاري" : "وثيقة عمل حر"}</p>
                    {facility.documentExpiryDate && (
                      <p><strong>تاريخ الانتهاء:</strong> {new Date(facility.documentExpiryDate).toLocaleDateString("ar-SA")}</p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {facility.commercialRegisterFile && (
                      <a href={facility.commercialRegisterFile} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <FileText className="w-4 h-4 mr-2" />
                          السجل التجاري
                        </Button>
                      </a>
                    )}
                    {facility.activityLicenseFile && (
                      <a href={facility.activityLicenseFile} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <FileText className="w-4 h-4 mr-2" />
                          رخصة النشاط
                        </Button>
                      </a>
                    )}
                    {facility.taxCertificateFile && (
                      <a href={facility.taxCertificateFile} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <FileText className="w-4 h-4 mr-2" />
                          الشهادة الضريبية
                        </Button>
                      </a>
                    )}
                    {facility.ownerIdFile && (
                      <a href={facility.ownerIdFile} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <FileText className="w-4 h-4 mr-2" />
                          هوية المالك
                        </Button>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleApprove(facility.id)}
                    className="bg-green-600 hover:bg-green-700"
                    disabled={approveMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    قبول
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedFacility(facility);
                      setShowReviewDialog(true);
                    }}
                    variant="destructive"
                    disabled={rejectMutation.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    رفض
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {pendingFacilities.length === 0 && (
            <Card className="p-8 text-center text-gray-500">
              <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>لا توجد وثائق قيد المراجعة</p>
            </Card>
          )}
        </div>
      </div>

      {/* الموثقة */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4 text-green-700">الموثقة ({verifiedFacilities.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {verifiedFacilities.map((facility: any) => (
            <Card key={facility.id} className="p-4 border-green-200">
              <h3 className="font-bold mb-2">{facility.name}</h3>
              <p className="text-sm text-gray-600">{facility.city}</p>
              {getStatusBadge(facility.legalVerificationStatus)}
              {facility.verifiedAt && (
                <p className="text-xs text-gray-500 mt-2">
                  تم التوثيق: {new Date(facility.verifiedAt).toLocaleDateString("ar-SA")}
                </p>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* المرفوضة */}
      <div>
        <h2 className="text-2xl font-bold mb-4 text-red-700">المرفوضة ({rejectedFacilities.length})</h2>
        <div className="grid grid-cols-1 gap-4">
          {rejectedFacilities.map((facility: any) => (
            <Card key={facility.id} className="p-4 border-red-200">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold mb-2">{facility.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{facility.city}</p>
                  {getStatusBadge(facility.legalVerificationStatus)}
                  {facility.rejectionReason && (
                    <p className="text-sm text-red-600 mt-2">
                      <strong>سبب الرفض:</strong> {facility.rejectionReason}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* نافذة الرفض */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>رفض الوثائق</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              يرجى إدخال سبب رفض وثائق <strong>{selectedFacility?.name}</strong>
            </p>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="مثال: السجل التجاري منتهي الصلاحية"
              rows={4}
            />
            <div className="flex gap-2">
              <Button
                onClick={handleReject}
                variant="destructive"
                disabled={rejectMutation.isPending}
                className="flex-1"
              >
                تأكيد الرفض
              </Button>
              <Button
                onClick={() => {
                  setShowReviewDialog(false);
                  setRejectionReason("");
                }}
                variant="outline"
                className="flex-1"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
