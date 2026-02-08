import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  FileText, Upload, CheckCircle2, XCircle, Clock, 
  AlertCircle, Shield, Download 
} from "lucide-react";
import { toast } from "sonner";

export default function NasaqLegalDocuments() {
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState({
    commercialRegisterFile: "",
    activityLicense: "",
    activityLicenseFile: "",
    taxCertificateFile: "",
    ownerIdNumber: "",
    ownerIdFile: "",
  });

  // الحصول على حالة التوثيق
  const { data: verificationStatus, isLoading, refetch } = trpc.vendor.getLegalVerificationStatus.useQuery();
  
  // رفع الوثائق
  const uploadMutation = trpc.vendor.uploadLegalDocuments.useMutation({
    onSuccess: () => {
      toast.success("تم رفع الوثائق بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء رفع الوثائق");
    },
  });

  // طلب إعادة المراجعة
  const reVerifyMutation = trpc.vendor.requestReVerification.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال طلب إعادة المراجعة");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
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

    setUploading(true);
    try {
      // رفع الملف إلى S3 (محاكاة)
      // في الواقع، يجب استخدام storagePut من server/storage.ts
      const formData = new FormData();
      formData.append("file", file);
      
      // محاكاة رفع الملف
      await new Promise(resolve => setTimeout(resolve, 1000));
      const fileUrl = `https://files.manuscdn.com/legal-docs/${Date.now()}-${file.name}`;
      
      setDocuments(prev => ({ ...prev, [field]: fileUrl }));
      toast.success("تم رفع الملف بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء رفع الملف");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = () => {
    // التحقق من رفع جميع الوثائق المطلوبة
    if (!documents.commercialRegisterFile || !documents.activityLicenseFile || 
        !documents.taxCertificateFile || !documents.ownerIdFile || !documents.ownerIdNumber) {
      toast.error("يرجى رفع جميع الوثائق المطلوبة");
      return;
    }

    uploadMutation.mutate(documents);
  };

  const getStatusBadge = () => {
    const status = verificationStatus?.status || "not_submitted";
    
    switch (status) {
      case "verified":
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg border border-green-200">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-semibold">موثق ✓</span>
          </div>
        );
      case "pending":
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 text-yellow-700 rounded-lg border border-yellow-200">
            <Clock className="w-5 h-5" />
            <span className="font-semibold">قيد المراجعة</span>
          </div>
        );
      case "rejected":
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg border border-red-200">
            <XCircle className="w-5 h-5" />
            <span className="font-semibold">مرفوض</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg border border-gray-200">
            <AlertCircle className="w-5 h-5" />
            <span className="font-semibold">لم يتم التقديم</span>
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-14 border-4 border-[color:var(--nasaq-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="w-8 h-8 text-[color:var(--nasaq-primary)]" />
            البيانات القانونية والتوثيق
          </h1>
          <p className="text-gray-600 mt-2">
            رفع الوثائق القانونية للحصول على شارة "موثق" وزيادة ثقة العملاء
          </p>
        </div>
        {getStatusBadge()}
      </div>

      {/* رسالة الحالة */}
      {verificationStatus?.status === "verified" && (
        <Card className="p-5 bg-green-50 border-green-200">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-green-900 text-lg mb-2">
                تهانينا! منشأتك موثقة ✓
              </h3>
              <p className="text-green-700">
                تم التحقق من وثائقك القانونية بنجاح. ستظهر شارة "موثق" على جميع خدماتك في السوق.
              </p>
              {verificationStatus.verifiedAt && (
                <p className="text-sm text-green-600 mt-2">
                  تاريخ التوثيق: {new Date(verificationStatus.verifiedAt).toLocaleDateString("ar-SA")}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {verificationStatus?.status === "pending" && (
        <Card className="p-5 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-4">
            <Clock className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-yellow-900 text-lg mb-2">
                طلبك قيد المراجعة
              </h3>
              <p className="text-yellow-700">
                تم استلام وثائقك وهي الآن قيد المراجعة من قبل فريقنا. سنرسل لك إشعاراً عند اكتمال المراجعة.
              </p>
              <p className="text-sm text-yellow-600 mt-2">
                المدة المتوقعة: 1-3 أيام عمل
              </p>
            </div>
          </div>
        </Card>
      )}

      {verificationStatus?.status === "rejected" && (
        <Card className="p-5 bg-red-50 border-red-200">
          <div className="flex items-start gap-4">
            <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-bold text-red-900 text-lg mb-2">
                تم رفض طلب التوثيق
              </h3>
              <p className="text-red-700 mb-3">
                {verificationStatus.rejectionReason || "لم يتم توفير سبب الرفض"}
              </p>
              <Button
                onClick={() => reVerifyMutation.mutate()}
                disabled={reVerifyMutation.isPending}
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-100"
              >
                {reVerifyMutation.isPending ? "جاري الإرسال..." : "طلب إعادة المراجعة"}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* نموذج رفع الوثائق */}
      <Card className="p-5">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <FileText className="w-6 h-6 text-[color:var(--nasaq-primary)]" />
          الوثائق المطلوبة
        </h2>

        <div className="space-y-4">
          {/* السجل التجاري */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">
              السجل التجاري <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload(e, "commercialRegisterFile")}
                disabled={uploading || verificationStatus?.status === "verified"}
                className="flex-1"
              />
              {documents.commercialRegisterFile && (
                <a 
                  href={documents.commercialRegisterFile} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[color:var(--nasaq-primary)] hover:underline flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  عرض
                </a>
              )}
            </div>
          </div>

          {/* رخصة النشاط */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">
              رقم رخصة النشاط <span className="text-red-500">*</span>
            </Label>
            <Input
              type="text"
              value={documents.activityLicense}
              onChange={(e) => setDocuments(prev => ({ ...prev, activityLicense: e.target.value }))}
              placeholder="أدخل رقم رخصة النشاط"
              disabled={verificationStatus?.status === "verified"}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-base font-semibold">
              ملف رخصة النشاط <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload(e, "activityLicenseFile")}
                disabled={uploading || verificationStatus?.status === "verified"}
                className="flex-1"
              />
              {documents.activityLicenseFile && (
                <a 
                  href={documents.activityLicenseFile} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[color:var(--nasaq-primary)] hover:underline flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  عرض
                </a>
              )}
            </div>
          </div>

          {/* الشهادة الضريبية */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">
              الشهادة الضريبية <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload(e, "taxCertificateFile")}
                disabled={uploading || verificationStatus?.status === "verified"}
                className="flex-1"
              />
              {documents.taxCertificateFile && (
                <a 
                  href={documents.taxCertificateFile} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[color:var(--nasaq-primary)] hover:underline flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  عرض
                </a>
              )}
            </div>
          </div>

          {/* هوية المالك */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">
              رقم هوية المالك <span className="text-red-500">*</span>
            </Label>
            <Input
              type="text"
              value={documents.ownerIdNumber}
              onChange={(e) => setDocuments(prev => ({ ...prev, ownerIdNumber: e.target.value }))}
              placeholder="أدخل رقم الهوية الوطنية"
              disabled={verificationStatus?.status === "verified"}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-base font-semibold">
              صورة هوية المالك <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileUpload(e, "ownerIdFile")}
                disabled={uploading || verificationStatus?.status === "verified"}
                className="flex-1"
              />
              {documents.ownerIdFile && (
                <a 
                  href={documents.ownerIdFile} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[color:var(--nasaq-primary)] hover:underline flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  عرض
                </a>
              )}
            </div>
          </div>
        </div>

        {/* زر الإرسال */}
        {verificationStatus?.status !== "verified" && verificationStatus?.status !== "pending" && (
          <div className="mt-8 flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={uploading || uploadMutation.isPending}
              className="bg-[color:var(--nasaq-primary)] hover:bg-[color:var(--nasaq-primary-dark)] text-white px-8 py-3 text-lg"
            >
              {uploadMutation.isPending ? (
                <>
                  <Upload className="w-5 h-5 mr-2 animate-spin" />
                  جاري الإرسال...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  إرسال للمراجعة
                </>
              )}
            </Button>
          </div>
        )}
      </Card>

      {/* معلومات إضافية */}
      <Card className="p-5 bg-[background-color:var(--nasaq-bg-light)] border-blue-200">
        <h3 className="font-bold text-text-gray-900 mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          ملاحظات هامة
        </h3>
        <ul className="space-y-2 text-[color:var(--nasaq-primary-dark)]">
          <li className="flex items-start gap-2">
            <span className="text-[color:var(--nasaq-primary)] mt-1">•</span>
            <span>جميع الوثائق يجب أن تكون سارية المفعول</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[color:var(--nasaq-primary)] mt-1">•</span>
            <span>الصور يجب أن تكون واضحة وقابلة للقراءة</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[color:var(--nasaq-primary)] mt-1">•</span>
            <span>حجم الملف الواحد يجب أن لا يتجاوز 5 ميجابايت</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[color:var(--nasaq-primary)] mt-1">•</span>
            <span>الصيغ المدعومة: JPG, PNG, PDF</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[color:var(--nasaq-primary)] mt-1">•</span>
            <span>مدة المراجعة: 1-3 أيام عمل</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
