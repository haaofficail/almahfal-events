/**
 * Payment Agreement Details - تفاصيل اتفاقية الدفع
 * Timeline تفاعلي + رفع إثباتات + جدول الأقساط
 */

import { useState } from "react";
import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  FileText, Clock, CheckCircle2, AlertCircle, Upload,
  Calendar, DollarSign, Download, Image as ImageIcon,
  ArrowLeft, Check, X, ChevronDown, ChevronUp
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { storagePut } from "../../../server/storage";

export default function PaymentAgreementDetails() {
  const [, params] = useRoute("/client/payments/:id");
  const agreementId = params?.id ? parseInt(params.id) : 0;
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();
  
  const { data: details, isLoading, refetch } = trpc.paymentAgreements.getAgreementDetails.useQuery(
    { agreementId },
    { enabled: agreementId > 0 }
  );
  
  const uploadProofMutation = trpc.paymentAgreements.uploadProof.useMutation({
    onSuccess: () => {
      toast({ title: "تم رفع الإثبات بنجاح", description: "سيتم مراجعته من قبل مقدم الخدمة" });
      refetch();
      setSelectedFile(null);
      setPreviewUrl(null);
    },
    onError: (error) => {
      toast({ title: "فشل رفع الإثبات", description: error.message, variant: "destructive" });
    },
  });

  // Status Badge Component
  const StatusBadge = ({ status }: { status: string }) => {
    const config = {
      pending: { label: "معلق", color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Clock },
      partial: { label: "مدفوع جزئياً", color: "bg-blue-100 text-blue-800 border-blue-200", icon: CheckCircle2 },
      completed: { label: "مكتمل", color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle2 },
      disputed: { label: "متنازع عليه", color: "bg-red-100 text-red-800 border-red-200", icon: AlertCircle },
      cancelled: { label: "ملغي", color: "bg-gray-100 text-gray-800 border-gray-200", icon: X },
    };
    const { label, color, icon: Icon } = config[status as keyof typeof config] || config.pending;
    return (
      <Badge className={`${color} border flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {label}
      </Badge>
    );
  };

  // Handle File Selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Handle Upload
  const handleUpload = async () => {
    if (!selectedFile || !details?.agreement) return;
    
    setUploading(true);
    try {
      // Upload to S3
      const arrayBuffer = await selectedFile.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);
      const fileKey = `payment-proofs/${agreementId}/${Date.now()}-${selectedFile.name}`;
      const { url } = await storagePut(fileKey, buffer, selectedFile.type);
      
      // Save to database
      await uploadProofMutation.mutateAsync({
        agreementId,
        proofType: "receipt",
        fileUrl: url,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        mimeType: selectedFile.type,
        notes: "",
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: "فشل الرفع", description: "حدث خطأ أثناء رفع الملف", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!details?.agreement) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">الاتفاقية غير موجودة</h3>
            <p className="text-gray-600">لم يتم العثور على الاتفاقية المطلوبة</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { agreement, installments, proofs, timeline } = details;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">{agreement.title}</h1>
          <p className="text-gray-600">{agreement.description}</p>
        </div>
        <StatusBadge status={agreement.status} />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">المبلغ الإجمالي</p>
            <p className="text-2xl font-bold">{agreement.totalAmount.toLocaleString()} ر.س</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">المدفوع</p>
            <p className="text-2xl font-bold text-green-600">{agreement.paidAmount.toLocaleString()} ر.س</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">المتبقي</p>
            <p className="text-2xl font-bold text-orange-600">
              {(agreement.totalAmount - agreement.paidAmount).toLocaleString()} ر.س
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-1">نسبة الإنجاز</p>
            <p className="text-2xl font-bold text-blue-600">
              {((agreement.paidAmount / agreement.totalAmount) * 100).toFixed(0)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="timeline" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="installments">الأقساط</TabsTrigger>
          <TabsTrigger value="proofs">الإثباتات</TabsTrigger>
        </TabsList>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Timeline الأحداث</CardTitle>
            </CardHeader>
            <CardContent>
              {timeline && timeline.length > 0 ? (
                <div className="space-y-4">
                  {timeline.map((event, idx) => (
                    <div key={event.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          event.eventType.includes('approved') || event.eventType.includes('verified') 
                            ? 'bg-green-100 text-green-600'
                            : event.eventType.includes('rejected') || event.eventType.includes('disputed')
                            ? 'bg-red-100 text-red-600'
                            : 'bg-blue-100 text-blue-600'
                        }`}>
                          {event.eventType.includes('approved') || event.eventType.includes('verified') ? (
                            <Check className="w-5 h-5" />
                          ) : event.eventType.includes('rejected') ? (
                            <X className="w-5 h-5" />
                          ) : (
                            <Clock className="w-5 h-5" />
                          )}
                        </div>
                        {idx < timeline.length - 1 && (
                          <div className="w-0.5 h-full bg-gray-200 my-2" />
                        )}
                      </div>
                      
                      <div className="flex-1 pb-8">
                        <p className="font-semibold text-gray-900">{event.eventType}</p>
                        {event.description && (
                          <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(event.createdAt).toLocaleString('ar-SA')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">لا توجد أحداث بعد</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Installments Tab */}
        <TabsContent value="installments">
          <Card>
            <CardHeader>
              <CardTitle>جدول الأقساط</CardTitle>
            </CardHeader>
            <CardContent>
              {installments && installments.length > 0 ? (
                <div className="space-y-3">
                  {installments.map((installment, idx) => (
                    <div
                      key={installment.id}
                      className={`p-4 rounded-lg border ${
                        installment.status === 'paid'
                          ? 'bg-green-50 border-green-200'
                          : installment.status === 'overdue'
                          ? 'bg-red-50 border-red-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <p className="text-xs text-gray-600">القسط</p>
                            <p className="text-lg font-bold">#{idx + 1}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-lg">{installment.amount.toLocaleString()} ر.س</p>
                            <p className="text-sm text-gray-600">
                              تاريخ الاستحقاق: {new Date(installment.dueDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                        </div>
                        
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
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">لا توجد أقساط</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Proofs Tab */}
        <TabsContent value="proofs">
          <Card>
            <CardHeader>
              <CardTitle>إثباتات الدفع</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Upload Section */}
              <div className="mb-6 p-6 border-2 border-dashed border-gray-300 rounded-lg">
                <div className="text-center">
                  {previewUrl ? (
                    <div className="space-y-4">
                      <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                      <div className="flex gap-2 justify-center">
                        <Button onClick={handleUpload} disabled={uploading}>
                          {uploading ? "جاري الرفع..." : "رفع الإثبات"}
                        </Button>
                        <Button variant="outline" onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}>
                          إلغاء
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">ارفع إثبات الدفع (إيصال، لقطة تحويل، إلخ)</p>
                      <label className="inline-block">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                        <Button variant="outline" className="cursor-pointer" asChild>
                          <span>اختر ملف</span>
                        </Button>
                      </label>
                    </>
                  )}
                </div>
              </div>

              {/* Proofs List */}
              {proofs && proofs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {proofs.map((proof) => (
                    <div key={proof.id} className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <ImageIcon className="w-10 h-10 text-gray-400" />
                        <div className="flex-1">
                          <p className="font-semibold">{proof.fileName}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(proof.uploadedAt).toLocaleDateString('ar-SA')}
                          </p>
                          <Badge className={
                            proof.verificationStatus === 'verified'
                              ? 'bg-green-100 text-green-800 mt-2'
                              : proof.verificationStatus === 'rejected'
                              ? 'bg-red-100 text-red-800 mt-2'
                              : 'bg-yellow-100 text-yellow-800 mt-2'
                          }>
                            {proof.verificationStatus === 'verified' ? 'موثق' : proof.verificationStatus === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                          </Badge>
                        </div>
                        <a href={proof.fileUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="icon">
                            <Download className="w-4 h-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">لم يتم رفع أي إثباتات بعد</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
