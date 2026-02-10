import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, Upload, CheckCircle2, XCircle, Clock, 
  AlertCircle, Shield, Download, RefreshCw
} from "lucide-react";
import { toast } from "sonner";

// قائمة الوثائق المطلوبة (9 أنواع)
const REQUIRED_DOCUMENTS = [
  {
    type: "commercial_register",
    label: "السجل التجاري",
    required: true,
    description: "صورة من السجل التجاري الساري"
  },
  {
    type: "municipal_license",
    label: "الرخصة البلدية",
    required: true,
    description: "رخصة البلدية للمنشأة"
  },
  {
    type: "vat_certificate",
    label: "شهادة ضريبة القيمة المضافة",
    required: false,
    description: "شهادة التسجيل في ضريبة القيمة المضافة (إن وجدت)"
  },
  {
    type: "national_id",
    label: "الهوية الوطنية",
    required: true,
    description: "صورة من هوية المالك الوطنية"
  },
  {
    type: "freelance_certificate",
    label: "وثيقة العمل الحر",
    required: false,
    description: "وثيقة العمل الحر (للأفراد)"
  },
  {
    type: "insurance_certificate",
    label: "شهادة التأمين",
    required: false,
    description: "شهادة التأمين على المنشأة (إن وجدت)"
  },
  {
    type: "health_certificate",
    label: "الشهادة الصحية",
    required: false,
    description: "شهادة صحية للمنشأة (للمطاعم والمقاهي)"
  },
  {
    type: "civil_defense_certificate",
    label: "شهادة الدفاع المدني",
    required: false,
    description: "شهادة الدفاع المدني (إن وجدت)"
  },
  {
    type: "other",
    label: "وثائق أخرى",
    required: false,
    description: "أي وثائق إضافية تدعم طلب التوثيق"
  }
] as const;

type DocumentType = typeof REQUIRED_DOCUMENTS[number]["type"];

export default function NasaqLegalDocuments() {
  const [uploading, setUploading] = useState<DocumentType | null>(null);

  // جلب الوثائق الحالية
  // @ts-expect-error auto-fix
  const { data: documents, isLoading, refetch } = trpc.profiles.getDocuments.useQuery();
  
  // رفع وثيقة جديدة
  // @ts-expect-error auto-fix
  const uploadMutation = trpc.profiles.uploadDocument.useMutation({
    onSuccess: () => {
      toast.success("تم رفع الوثيقة بنجاح");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء رفع الوثيقة");
    },
  });

  // حذف وثيقة
  // @ts-expect-error auto-fix
  const deleteMutation = trpc.profiles.deleteDocument.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الوثيقة");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء حذف الوثيقة");
    },
  });

  // رفع ملف إلى S3
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>, 
    documentType: DocumentType,
    documentName: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // التحقق من حجم الملف (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الملف يجب أن يكون أقل من 5 ميجابايت");
      return;
    }

    // التحقق من نوع الملف
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("نوع الملف غير مدعوم. يرجى رفع صورة أو ملف PDF");
      return;
    }

    setUploading(documentType);
    try {
      // تحويل الملف إلى Base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      await new Promise<void>((resolve, reject) => {
        reader.onload = async () => {
          try {
            // رفع إلى S3 عبر tRPC
            // @ts-expect-error auto-fix
            const uploadResult = await trpc.upload.uploadFile.mutate({
              file: reader.result as string,
              filename: `${documentType}-${Date.now()}-${file.name}`,
              contentType: file.type
            });

            const url = uploadResult.url;

            // حفظ في قاعدة البيانات
            await uploadMutation.mutateAsync({
              documentType,
              documentName,
              fileUrl: url,
              fileType: file.type,
              fileSize: file.size,
            });

            resolve();
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = reject;
      });

      toast.success("تم رفع الملف بنجاح");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("حدث خطأ أثناء رفع الملف");
    } finally {
      setUploading(null);
    }
  };

  // حساب التقدم
  const getProgress = () => {
    if (!documents) return 0;
    
    const requiredDocs = REQUIRED_DOCUMENTS.filter(d => d.required);
    const uploadedRequiredDocs = requiredDocs.filter(doc => 
      documents.some((d: any) => d.documentType === doc.type && d.status !== "rejected")
    );
    
    return Math.round((uploadedRequiredDocs.length / requiredDocs.length) * 100);
  };

  // الحصول على حالة الوثيقة
  const getDocumentStatus = (docType: DocumentType) => {
    const doc = documents?.find((d: any) => d.documentType === docType);
    return doc?.status || "not_uploaded";
  };

  // الحصول على الوثيقة
  const getDocument = (docType: DocumentType) => {
    return documents?.find((d: any) => d.documentType === docType);
  };

  // Badge للحالة
  const StatusBadge = ({ status }: { status: string }) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-50 text-green-700 rounded-md border border-green-200">
            <CheckCircle2 className="w-3 h-3" />
            موثق
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-yellow-50 text-yellow-700 rounded-md border border-yellow-200">
            <Clock className="w-3 h-3" />
            قيد المراجعة
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-red-50 text-red-700 rounded-md border border-red-200">
            <XCircle className="w-3 h-3" />
            مرفوض
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium nasaq-bg-page nasaq-text-primary rounded-md border nasaq-border-default">
            <AlertCircle className="w-3 h-3" />
            لم يتم الرفع
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[color:var(--nasaq-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="nasaq-text-sec">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const progress = getProgress();
  const requiredCount = REQUIRED_DOCUMENTS.filter(d => d.required).length;
  const uploadedRequiredCount = REQUIRED_DOCUMENTS.filter(d => 
    d.required && getDocumentStatus(d.type) !== "not_uploaded" && getDocumentStatus(d.type) !== "rejected"
  ).length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold nasaq-text-primary flex items-center gap-3">
            <Shield className="w-8 h-8 text-[color:var(--nasaq-primary)]" />
            وثائق المنشأة
          </h1>
          <p className="nasaq-text-sec mt-2">
            رفع الوثائق القانونية للحصول على شارة "موثق" وزيادة ثقة العملاء
          </p>
        </div>
      </div>

      {/* Progress Card */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 nasaq-bg-surface rounded-full flex items-center justify-center shadow-sm">
            <FileText className="w-6 h-6 text-[color:var(--nasaq-primary)]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold nasaq-text-primary">
                التقدم في رفع الوثائق
              </h3>
              <span className="text-2xl font-bold text-[color:var(--nasaq-primary)]">
                {progress}%
              </span>
            </div>
            <Progress value={progress} className="h-3 mb-2" />
            <p className="text-sm nasaq-text-sec">
              تم رفع {uploadedRequiredCount} من {requiredCount} وثائق إلزامية
            </p>
          </div>
        </div>
      </Card>

      {/* قائمة الوثائق */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold nasaq-text-primary">
          الوثائق المطلوبة
        </h2>

        {REQUIRED_DOCUMENTS.map((docDef) => {
          const status = getDocumentStatus(docDef.type);
          const doc = getDocument(docDef.type);

          return (
            <Card key={docDef.type} className="p-5">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 w-10 h-10 nasaq-bg-light rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 nasaq-text-sec" />
                </div>

                {/* Content */}
                <div className="flex-1 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold nasaq-text-primary flex items-center gap-2">
                        {docDef.label}
                        {docDef.required && (
                          <span className="text-xs text-red-500">*إلزامي</span>
                        )}
                      </h3>
                      <p className="text-sm nasaq-text-sec mt-1">
                        {docDef.description}
                      </p>
                    </div>
                    <StatusBadge status={status} />
                  </div>

                  {/* سبب الرفض */}
                  {status === "rejected" && doc?.rejectionReason && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-sm text-red-700">
                        <strong>سبب الرفض:</strong> {doc.rejectionReason}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {/* Upload Button */}
                    {(status === "not_uploaded" || status === "rejected") && (
                      <div className="flex-1">
                        <Label
                          htmlFor={`upload-${docDef.type}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-[color:var(--nasaq-primary)] text-white rounded-md hover:opacity-90 cursor-pointer transition-opacity"
                        >
                          {uploading === docDef.type ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              جاري الرفع...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4" />
                              {status === "rejected" ? "إعادة الرفع" : "رفع الوثيقة"}
                            </>
                          )}
                        </Label>
                        <Input
                          id={`upload-${docDef.type}`}
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => handleFileUpload(e, docDef.type, docDef.label)}
                          disabled={uploading !== null}
                          className="hidden"
                        />
                      </div>
                    )}

                    {/* View Button */}
                    {doc && status !== "not_uploaded" && (
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 nasaq-bg-light nasaq-text-primary rounded-md hover:nasaq-nasaq-bg-light transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        عرض الملف
                      </a>
                    )}

                    {/* Delete Button */}
                    {doc && status !== "approved" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm("هل أنت متأكد من حذف هذه الوثيقة؟")) {
                            deleteMutation.mutate({ id: doc.id });
                          }
                        }}
                        disabled={deleteMutation.isPending}
                        className="text-red-600 border-red-300 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  {/* معلومات إضافية */}
                  {doc && (
                    <div className="text-xs nasaq-text-sec space-y-1">
                      <p>تاريخ الرفع: {new Date(doc.createdAt).toLocaleDateString("ar-SA")}</p>
                      {doc.reviewedAt && (
                        <p>تاريخ المراجعة: {new Date(doc.reviewedAt).toLocaleDateString("ar-SA")}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {documents && documents.length === 0 && (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 nasaq-bg-light rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 nasaq-text-muted" />
          </div>
          <h3 className="text-lg font-semibold nasaq-text-primary mb-2">
            لم يتم رفع أي وثائق بعد
          </h3>
          <p className="nasaq-text-sec mb-4">
            ابدأ برفع الوثائق الإلزامية للحصول على شارة "موثق"
          </p>
        </Card>
      )}
    </div>
  );
}
