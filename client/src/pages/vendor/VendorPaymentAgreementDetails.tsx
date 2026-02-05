/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Vendor Payment Agreement Details - تفاصيل اتفاقية الدفع لمقدم الخدمة
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * صفحة مراجعة الإثباتات وتأكيد استلام الدفعات
 * - عرض تفاصيل الاتفاقية والمبالغ
 * - مراجعة الإثباتات المرفوعة من العميل
 * - قبول أو رفض الإثباتات
 * - تأكيد استلام الدفعات
 * - عرض Timeline الأحداث
 */

import { useState } from "react";
import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  FileText, Clock, CheckCircle2, AlertCircle, Download,
  Image as ImageIcon, ArrowLeft, Check, X, MessageSquare
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function VendorPaymentAgreementDetails() {
  const [, params] = useRoute("/vendor/payments/:id");
  const agreementId = params?.id ? parseInt(params.id) : 0;
  const { toast } = useToast();

  const [selectedProof, setSelectedProof] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // جلب تفاصيل الاتفاقية
  const { data: details, isLoading } = trpc.paymentAgreements.getAgreementDetails.useQuery(
    { agreementId },
    { enabled: agreementId > 0 }
  );

  // Mutation لقبول الإثبات
  const verifyProofMutation = trpc.paymentAgreements.verifyProof.useMutation({
    onSuccess: () => {
      toast({ title: "تم التوثيق", description: "تم قبول الإثبات بنجاح" });
      setSelectedProof(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  // Mutation لرفض الإثبات
  const rejectProofMutation = trpc.paymentAgreements.rejectProof.useMutation({
    onSuccess: () => {
      toast({ title: "تم الرفض", description: "تم رفض الإثبات" });
      setShowRejectDialog(false);
      setSelectedProof(null);
      setRejectionReason("");
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleVerifyProof = (proofId: number) => {
    verifyProofMutation.mutate({ proofId });
  };

  const handleRejectProof = () => {
    if (!selectedProof || !rejectionReason.trim()) {
      toast({ title: "خطأ", description: "يرجى كتابة سبب الرفض", variant: "destructive" });
      return;
    }
    rejectProofMutation.mutate({
      proofId: selectedProof.id,
      reason: rejectionReason,
    });
  };

  // مكون Badge للحالة
  const StatusBadge = ({ status }: { status: string }) => {
    const statusConfig = {
      pending: { label: "معلق", className: "bg-yellow-100 text-yellow-800" },
      partial: { label: "مدفوع جزئياً", className: "bg-blue-100 text-blue-800" },
      completed: { label: "مكتمل", className: "bg-green-100 text-green-800" },
      disputed: { label: "متنازع عليه", className: "bg-red-100 text-red-800" },
      cancelled: { label: "ملغي", className: "bg-gray-100 text-gray-800" },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!details?.agreement) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">الاتفاقية غير موجودة</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { agreement, proofs, timeline, installments } = details;
  const pendingProofs = proofs.filter((p: any) => p.status === "pending");

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">اتفاقية دفع #{agreement.id}</h1>
          <p className="text-gray-600">حجز رقم #{agreement.bookingId}</p>
        </div>
        <StatusBadge status={agreement.status} />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">المبلغ الإجمالي</p>
            <p className="text-2xl font-bold text-gray-900">
              {parseFloat(agreement.totalAmount).toLocaleString()} ر.س
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">المدفوع</p>
            <p className="text-2xl font-bold text-green-600">
              {parseFloat(agreement.paidAmount).toLocaleString()} ر.س
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">المتبقي</p>
            <p className="text-2xl font-bold text-orange-600">
              {(parseFloat(agreement.totalAmount) - parseFloat(agreement.paidAmount)).toLocaleString()} ر.س
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">نسبة الإنجاز</p>
            <p className="text-2xl font-bold text-blue-600">
              {((parseFloat(agreement.paidAmount) / parseFloat(agreement.totalAmount)) * 100).toFixed(0)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* تنبيه الإثباتات المعلقة */}
      {pendingProofs.length > 0 && (
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-yellow-600" />
              <div>
                <p className="font-semibold text-yellow-900">
                  يوجد {pendingProofs.length} إثبات معلق يحتاج مراجعتك
                </p>
                <p className="text-sm text-yellow-700">
                  يرجى مراجعة الإثباتات المرفوعة من العميل وتأكيد استلام الدفعات
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="proofs" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="proofs">
            الإثباتات ({proofs.length})
          </TabsTrigger>
          <TabsTrigger value="installments">
            الأقساط ({installments?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="timeline">
            السجل ({timeline.length})
          </TabsTrigger>
        </TabsList>

        {/* تبويب الإثباتات */}
        <TabsContent value="proofs" className="space-y-4">
          {proofs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">لا توجد إثباتات مرفوعة بعد</p>
              </CardContent>
            </Card>
          ) : (
            proofs.map((proof: any) => (
              <Card key={proof.id} className={
                proof.status === "pending" ? "border-yellow-200 bg-yellow-50" : ""
              }>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <ImageIcon className="w-10 h-10 text-gray-400" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-semibold">{proof.fileName}</p>
                        <Badge className={
                          proof.status === 'verified'
                            ? 'bg-green-100 text-green-800'
                            : proof.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }>
                          {proof.status === 'verified' ? 'موثق' : proof.status === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        رفعه العميل في {new Date(proof.createdAt).toLocaleDateString('ar-SA')}
                      </p>
                      {proof.amount && (
                        <p className="text-sm font-semibold text-gray-900 mb-2">
                          المبلغ: {parseFloat(proof.amount).toLocaleString()} ر.س
                        </p>
                      )}
                      {proof.notes && (
                        <p className="text-sm text-gray-600 mb-2">
                          ملاحظات العميل: {proof.notes}
                        </p>
                      )}
                      {proof.status === 'rejected' && proof.rejectionReason && (
                        <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                          <p className="text-sm font-semibold text-red-900 mb-1">سبب الرفض:</p>
                          <p className="text-sm text-red-700">{proof.rejectionReason}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <a href={proof.fileUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon">
                          <Download className="w-4 h-4" />
                        </Button>
                      </a>
                      {proof.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleVerifyProof(proof.id)}
                            disabled={verifyProofMutation.isPending}
                          >
                            <Check className="w-4 h-4 ml-2" />
                            قبول
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setSelectedProof(proof);
                              setShowRejectDialog(true);
                            }}
                            disabled={rejectProofMutation.isPending}
                          >
                            <X className="w-4 h-4 ml-2" />
                            رفض
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* تبويب الأقساط */}
        <TabsContent value="installments">
          {!installments || installments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">لا توجد أقساط محددة</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {installments.map((installment: any) => (
                <Card key={installment.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 mb-1">
                          القسط {installment.installmentNumber}
                        </p>
                        <p className="text-sm text-gray-600">
                          تاريخ الاستحقاق: {new Date(installment.dueDate).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-2xl font-bold text-gray-900">
                          {parseFloat(installment.amount).toLocaleString()} ر.س
                        </p>
                        <Badge className={
                          installment.status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : installment.status === 'overdue'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }>
                          {installment.status === 'paid' ? 'مدفوع' : installment.status === 'overdue' ? 'متأخر' : 'معلق'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* تبويب السجل */}
        <TabsContent value="timeline">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-6">
                {timeline.map((event: any, index: number) => (
                  <div key={event.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        event.eventType.includes('verified') || event.eventType.includes('completed')
                          ? 'bg-green-100'
                          : event.eventType.includes('rejected') || event.eventType.includes('dispute')
                          ? 'bg-red-100'
                          : 'bg-blue-100'
                      }`}>
                        {event.eventType.includes('verified') || event.eventType.includes('completed') ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : event.eventType.includes('rejected') ? (
                          <X className="w-5 h-5 text-red-600" />
                        ) : (
                          <Clock className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                      {index < timeline.length - 1 && (
                        <div className="w-0.5 h-full bg-gray-200 my-2"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <p className="font-semibold text-gray-900 mb-1">{event.description}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(event.createdAt).toLocaleString('ar-SA')}
                      </p>
                      {event.amount && (
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          المبلغ: {parseFloat(event.amount).toLocaleString()} ر.س
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog رفض الإثبات */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>رفض الإثبات</DialogTitle>
            <DialogDescription>
              يرجى كتابة سبب رفض الإثبات ليتمكن العميل من تصحيحه
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="اكتب سبب الرفض هنا..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              إلغاء
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectProof}
              disabled={rejectProofMutation.isPending || !rejectionReason.trim()}
            >
              تأكيد الرفض
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
