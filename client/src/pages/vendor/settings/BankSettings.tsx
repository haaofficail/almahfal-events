import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
  Building, 
  CreditCard, 
  User,
  Save,
  Loader2,
  Shield,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

// ألوان نسق الرسمية
const nasaqColors = {
  primary: "var(--souq-primary)",
  primaryLight: "var(--souq-primary-light)",
  primaryDark: "var(--souq-primary-dark)",
  gradient: "linear-gradient(135deg, var(--souq-primary) 0%, #5B21B6 100%)",
};

export default function BankSettings() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // بيانات الحساب البنكي
  const [bankData, setBankData] = useState({
    bankName: "",
    accountHolderName: "",
    iban: "",
    accountNumber: "",
    swiftCode: "",
  });

  const [isVerified, setIsVerified] = useState(false);

  // جلب بيانات الحساب البنكي الحالية
  const { data: vendor } = trpc.vendor.getProfile.useQuery();
  
  useEffect(() => {
    if (vendor) {
      setBankData({
        bankName: vendor.bankName || "",
        accountHolderName: vendor.bankAccountName || "",
        iban: vendor.iban || "",
        accountNumber: vendor.bankAccountNumber || "",
        swiftCode: vendor.swiftCode || "",
      });
      setIsVerified(vendor.bankVerified || false);
    }
  }, [vendor]);

  const updateBankInfo = trpc.vendor.updateProfile.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الحفظ",
        description: "تم تحديث بيانات الحساب البنكي بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = async () => {
    // التحقق من صحة IBAN
    if (bankData.iban && !bankData.iban.startsWith("SA")) {
      toast({
        title: "خطأ",
        description: "رقم الآيبان يجب أن يبدأ بـ SA",
        variant: "destructive",
      });
      return;
    }

    if (bankData.iban && bankData.iban.length !== 24) {
      toast({
        title: "خطأ",
        description: "رقم الآيبان يجب أن يكون 24 حرفاً",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await updateBankInfo.mutateAsync({
        bankName: bankData.bankName,
        bankAccountName: bankData.accountHolderName,
        iban: bankData.iban,
        bankAccountNumber: bankData.accountNumber,
        swiftCode: bankData.swiftCode,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const banks = [
    { value: "alrajhi", label: "مصرف الراجحي", swift: "RJHISARI" },
    { value: "alinma", label: "مصرف الإنماء", swift: "INMASARI" },
    { value: "snb", label: "البنك الأهلي السعودي", swift: "NCBKSAJE" },
    { value: "samba", label: "بنك سامبا", swift: "SAMBSARI" },
    { value: "riyad", label: "بنك الرياض", swift: "RIBLSARI" },
    { value: "sab", label: "البنك السعودي البريطاني", swift: "SABBSARI" },
    { value: "bsf", label: "البنك السعودي الفرنسي", swift: "BSFRSARI" },
    { value: "anb", label: "البنك العربي الوطني", swift: "ARNBSARI" },
    { value: "albilad", label: "بنك البلاد", swift: "ALBISARI" },
    { value: "aljazira", label: "بنك الجزيرة", swift: "BJAZSAJE" },
    { value: "gulf", label: "بنك الخليج الدولي", swift: "GULFSARI" },
    { value: "stc", label: "بنك STC", swift: "STCBSARI" },
  ];

  const handleBankChange = (bankValue: string) => {
    const selectedBank = banks.find(b => b.value === bankValue);
    setBankData({
      ...bankData,
      bankName: bankValue,
      swiftCode: selectedBank?.swift || "",
    });
  };

  const formatIBAN = (value: string) => {
    // إزالة المسافات وتحويل للأحرف الكبيرة
    const cleaned = value.replace(/\s/g, "").toUpperCase();
    // إضافة SA في البداية إذا لم تكن موجودة
    if (cleaned && !cleaned.startsWith("SA") && cleaned.length <= 22) {
      return "SA" + cleaned;
    }
    return cleaned.slice(0, 24);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white" dir="rtl">
      {/* الهيدر */}
      <div 
        className="sticky top-0 z-50 px-4 py-3 text-white"
        style={{ background: nasaqColors.gradient }}
      >
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button 
            onClick={() => navigate("/vendor")}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold">الحساب البنكي</h1>
            <p className="text-sm text-white/80">إعدادات التحويلات المالية</p>
          </div>
          {isVerified ? (
            <Badge className="bg-green-500 text-white">
              <CheckCircle2 className="w-3 h-3 ml-1" />
              موثق
            </Badge>
          ) : (
            <Badge variant="outline" className="border-white/50 text-white">
              <AlertCircle className="w-3 h-3 ml-1" />
              غير موثق
            </Badge>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
        {/* تنبيه الأمان */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-50 to-indigo-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-purple-100 rounded-full">
                <Shield className="w-5 h-5" style={{ color: nasaqColors.primary }} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">معلومات آمنة</h3>
                <p className="text-sm text-gray-600 mt-1">
                  بياناتك البنكية مشفرة ومحمية. نستخدم هذه المعلومات فقط لتحويل مستحقاتك المالية.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* اختيار البنك */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building className="w-5 h-5" style={{ color: nasaqColors.primary }} />
              البنك
            </CardTitle>
            <CardDescription>اختر البنك الذي تريد استلام المدفوعات عليه</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>اسم البنك *</Label>
              <Select
                value={bankData.bankName}
                onValueChange={handleBankChange}
              >
                <SelectTrigger className="border-gray-200 focus:border-purple-500 h-12">
                  <SelectValue placeholder="اختر البنك" />
                </SelectTrigger>
                <SelectContent>
                  {banks.map((bank) => (
                    <SelectItem key={bank.value} value={bank.value}>
                      {bank.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {bankData.swiftCode && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  رمز SWIFT: <span className="font-mono font-semibold">{bankData.swiftCode}</span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* بيانات الحساب */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard className="w-5 h-5" style={{ color: nasaqColors.primary }} />
              بيانات الحساب
            </CardTitle>
            <CardDescription>معلومات الحساب البنكي</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>رقم الآيبان (IBAN) *</Label>
              <Input
                value={bankData.iban}
                onChange={(e) => setBankData({ ...bankData, iban: formatIBAN(e.target.value) })}
                placeholder="SA0000000000000000000000"
                className="border-gray-200 focus:border-purple-500 h-12 font-mono text-lg tracking-wider"
                dir="ltr"
                maxLength={24}
              />
              <p className="text-xs text-gray-500">
                الآيبان السعودي يتكون من 24 حرفاً ويبدأ بـ SA
              </p>
            </div>

            <div className="space-y-2">
              <Label>رقم الحساب (اختياري)</Label>
              <Input
                value={bankData.accountNumber}
                onChange={(e) => setBankData({ ...bankData, accountNumber: e.target.value })}
                placeholder="رقم الحساب"
                className="border-gray-200 focus:border-purple-500 h-12 font-mono"
                dir="ltr"
              />
            </div>
          </CardContent>
        </Card>

        {/* صاحب الحساب */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5" style={{ color: nasaqColors.primary }} />
              صاحب الحساب
            </CardTitle>
            <CardDescription>اسم صاحب الحساب كما هو مسجل في البنك</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>اسم صاحب الحساب *</Label>
              <Input
                value={bankData.accountHolderName}
                onChange={(e) => setBankData({ ...bankData, accountHolderName: e.target.value })}
                placeholder="الاسم كما هو مسجل في البنك"
                className="border-gray-200 focus:border-purple-500 h-12"
              />
              <p className="text-xs text-gray-500">
                يجب أن يتطابق الاسم مع المسجل في الحساب البنكي لضمان نجاح التحويلات
              </p>
            </div>
          </CardContent>
        </Card>

        {/* ملاحظات */}
        <Card className="border-0 shadow-lg bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900">ملاحظات هامة</h3>
                <ul className="text-sm text-amber-800 mt-2 space-y-1 list-disc list-inside">
                  <li>تأكد من صحة رقم الآيبان قبل الحفظ</li>
                  <li>يتم تحويل المستحقات خلال 3-5 أيام عمل</li>
                  <li>الحد الأدنى للتحويل هو 100 ريال</li>
                  <li>في حال وجود خطأ في البيانات، قد يتأخر التحويل</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* زر الحفظ الثابت */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={handleSave}
            disabled={isLoading || !bankData.bankName || !bankData.iban || !bankData.accountHolderName}
            className="w-full h-12 text-lg font-semibold text-white"
            style={{ background: nasaqColors.gradient }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 ml-2" />
                حفظ بيانات الحساب البنكي
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
