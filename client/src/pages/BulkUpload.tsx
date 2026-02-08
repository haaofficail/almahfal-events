/**
 * Bulk Upload Page - صفحة رفع البيانات الجماعي للمورد
 * تسمح للمورد بتنزيل قالب، تعبئته، ورفعه للنظام
 */
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Download, 
  Upload, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileSpreadsheet,
  ArrowRight,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ValidationError {
  row: number;
  field: string;
  value: any;
  error: string;
}

interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  totalRows: number;
  validRows: number;
  errorRows: number[];
}

export default function BulkUpload() {
  const { toast } = useToast();
  const [step, setStep] = useState<"download" | "upload" | "review" | "success">("download");
  const [csvContent, setCsvContent] = useState<string>("");
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [facilityId, setFacilityId] = useState<number | null>(null);
  
  // APIs
  const downloadTemplate = trpc.bulkUpload.downloadServicesTemplate.useQuery();
  const validateUpload = trpc.bulkUpload.validateServicesUpload.useMutation();
  const importServices = trpc.bulkUpload.importServices.useMutation();
  
  // تنزيل القالب
  const handleDownloadTemplate = () => {
    if (!downloadTemplate.data) return;
    
    const blob = new Blob([downloadTemplate.data.content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadTemplate.data.filename;
    link.click();
    URL.revokeObjectURL(url);
    
    setFacilityId(downloadTemplate.data.facilityId);
    setStep("upload");
    
    toast({
      title: "✅ تم تنزيل القالب",
      description: "يمكنك الآن تعبئة القالب ورفعه",
    });
  };
  
  // رفع الملف
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.name.endsWith(".csv")) {
      toast({
        title: "❌ خطأ في نوع الملف",
        description: "يرجى رفع ملف CSV فقط",
        variant: "destructive",
      });
      return;
    }
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      setCsvContent(content);
      
      // التحقق من البيانات
      if (!facilityId) {
        toast({
          title: "❌ خطأ",
          description: "لم يتم العثور على معرف المنشأة",
          variant: "destructive",
        });
        return;
      }
      
      try {
        const result = await validateUpload.mutateAsync({
          csvContent: content,
          facilityId: facilityId,
        });
        
        setValidationResult(result as ValidationResult);
        setStep("review");
        
        if (result.valid) {
          toast({
            title: "✅ البيانات صحيحة",
            description: `تم التحقق من ${result.totalRows} صف بنجاح`,
          });
        } else {
          toast({
            title: "⚠️ وُجدت أخطاء",
            description: `يرجى مراجعة الأخطاء وإعادة الرفع`,
            variant: "destructive",
          });
        }
      } catch (error: any) {
        toast({
          title: "❌ خطأ في التحقق",
          description: error.message || "حدث خطأ أثناء التحقق من البيانات",
          variant: "destructive",
        });
      }
    };
    
    reader.readAsText(file);
  };
  
  // اعتماد الإدخال
  const handleConfirmImport = async () => {
    if (!facilityId || !csvContent) return;
    
    try {
      const result = await importServices.mutateAsync({
        csvContent,
        facilityId,
      });
      
      setStep("success");
      
      toast({
        title: "✅ تم الإدخال بنجاح",
        description: `تم إدخال ${result.insertedCount} خدمة بنجاح`,
      });
    } catch (error: any) {
      toast({
        title: "❌ خطأ في الإدخال",
        description: error.message || "حدث خطأ أثناء إدخال البيانات",
        variant: "destructive",
      });
    }
  };
  
  // إعادة تعيين
  const handleReset = () => {
    setStep("download");
    setCsvContent("");
    setValidationResult(null);
    setFacilityId(null);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-5">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            رفع البيانات الجماعي
          </h1>
          <p className="text-gray-600">
            قم بتنزيل القالب، تعبئته، ورفعه لإضافة خدمات متعددة دفعة واحدة
          </p>
        </div>
        
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[
              { key: "download", label: "تنزيل القالب", icon: Download },
              { key: "upload", label: "رفع الملف", icon: Upload },
              { key: "review", label: "مراجعة الأخطاء", icon: AlertTriangle },
              { key: "success", label: "اعتماد الإدخال", icon: CheckCircle2 },
            ].map((s, index) => {
              const Icon = s.icon;
              const isActive = step === s.key;
              const isCompleted = 
                (s.key === "download" && ["upload", "review", "success"].includes(step)) ||
                (s.key === "upload" && ["review", "success"].includes(step)) ||
                (s.key === "review" && step === "success");
              
              return (
                <div key={s.key} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isCompleted
                          ? "bg-green-500 text-white"
                          : isActive
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs mt-2 text-center ${
                        isActive ? "text-blue-600 font-semibold" : "text-gray-500"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {index < 3 && (
                    <ArrowRight className="w-5 h-5 text-gray-300 mx-2" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Step 1: Download Template */}
        {step === "download" && (
          <Card className="p-8 text-center">
            <FileSpreadsheet className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">تنزيل قالب البيانات</h2>
            <p className="text-gray-600 mb-6">
              قم بتنزيل القالب الخاص بمنشأتك وتعبئته بالبيانات المطلوبة
            </p>
            
            {downloadTemplate.isLoading ? (
              <Button disabled className="bg-blue-500">
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري التحميل...
              </Button>
            ) : (
              <Button
                onClick={handleDownloadTemplate}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Download className="w-4 h-4 ml-2" />
                تنزيل القالب
              </Button>
            )}
            
            <Alert className="mt-6 text-right">
              <AlertDescription>
                <strong>ملاحظة:</strong> القالب يحتوي على مثال توضيحي. يمكنك حذف المثال وإضافة بياناتك الخاصة.
              </AlertDescription>
            </Alert>
          </Card>
        )}
        
        {/* Step 2: Upload File */}
        {step === "upload" && (
          <Card className="p-8">
            <Upload className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-center mb-2">رفع الملف</h2>
            <p className="text-gray-600 text-center mb-6">
              قم برفع الملف بعد تعبئته بالبيانات
            </p>
            
            <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center bg-blue-50/50">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <FileSpreadsheet className="w-12 h-12 text-blue-500 mb-3" />
                <span className="text-blue-600 font-semibold mb-1">
                  اضغط لاختيار الملف
                </span>
                <span className="text-sm text-gray-500">
                  أو اسحب الملف وأفلته هنا
                </span>
                <span className="text-xs text-gray-400 mt-2">
                  CSV فقط
                </span>
              </label>
            </div>
            
            {validateUpload.isPending && (
              <div className="mt-4 flex items-center justify-center text-blue-600">
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري التحقق من البيانات...
              </div>
            )}
          </Card>
        )}
        
        {/* Step 3: Review Errors */}
        {step === "review" && validationResult && (
          <div className="space-y-5">
            {/* Summary */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">نتيجة التحقق</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {validationResult.totalRows}
                  </div>
                  <div className="text-sm text-gray-600">إجمالي الصفوف</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {validationResult.validRows}
                  </div>
                  <div className="text-sm text-gray-600">صفوف صحيحة</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {validationResult.errorRows.length}
                  </div>
                  <div className="text-sm text-gray-600">صفوف بها أخطاء</div>
                </div>
              </div>
            </Card>
            
            {/* Errors Table */}
            {validationResult.errors.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-red-600 flex items-center">
                    <XCircle className="w-5 h-5 ml-2" />
                    الأخطاء المكتشفة ({validationResult.errors.length})
                  </h3>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-right font-semibold">رقم الصف</th>
                        <th className="p-3 text-right font-semibold">الحقل</th>
                        <th className="p-3 text-right font-semibold">القيمة</th>
                        <th className="p-3 text-right font-semibold">الخطأ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validationResult.errors.map((error, index) => (
                        <tr key={index} className="border-t hover:bg-gray-50">
                          <td className="p-3 font-mono text-blue-600">{error.row}</td>
                          <td className="p-3 font-semibold">{error.field}</td>
                          <td className="p-3 text-gray-600 font-mono text-xs">
                            {error.value || "(فارغ)"}
                          </td>
                          <td className="p-3 text-red-600">{error.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <Alert className="mt-4" variant="destructive">
                  <AlertDescription>
                    يرجى تصحيح الأخطاء في الملف وإعادة رفعه. لن يتم إدخال أي بيانات حتى تكون جميع الصفوف صحيحة.
                  </AlertDescription>
                </Alert>
                
                <div className="mt-4 flex gap-3">
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="flex-1"
                  >
                    إعادة المحاولة
                  </Button>
                </div>
              </Card>
            )}
            
            {/* Success - Ready to Import */}
            {validationResult.valid && (
              <Card className="p-6 bg-green-50 border-green-200">
                <div className="flex items-center mb-4">
                  <CheckCircle2 className="w-6 h-6 text-green-600 ml-2" />
                  <h3 className="text-lg font-bold text-green-900">
                    البيانات صحيحة وجاهزة للإدخال
                  </h3>
                </div>
                
                <p className="text-green-800 mb-6">
                  جميع الصفوف ({validationResult.validRows}) صحيحة ويمكن إدخالها الآن.
                </p>
                
                <div className="flex gap-3">
                  <Button
                    onClick={handleConfirmImport}
                    disabled={importServices.isPending}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {importServices.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        جاري الإدخال...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 ml-2" />
                        اعتماد الإدخال
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                  >
                    إلغاء
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}
        
        {/* Step 4: Success */}
        {step === "success" && (
          <Card className="p-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-green-900 mb-2">
              تم الإدخال بنجاح!
            </h2>
            <p className="text-gray-600 mb-6">
              تم إضافة جميع الخدمات بنجاح. يمكنك الآن إدارتها من لوحة التحكم.
            </p>
            
            <div className="flex gap-3 justify-center">
              <Button
                onClick={handleReset}
                className="bg-blue-500 hover:bg-blue-600"
              >
                رفع ملف آخر
              </Button>
              <Button
                onClick={() => window.location.href = "/nasaq/dashboard"}
                variant="outline"
              >
                العودة للوحة التحكم
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
