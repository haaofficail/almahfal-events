import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Phone, Lock, Eye, EyeOff, User, ArrowLeft, Loader2, Building2, UserCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/contexts/ToastContext";

export default function MahfalRegister() {
  const [, setLocation] = useLocation();
  const toast = useToast();
  const [step, setStep] = useState<"info" | "otp">("info");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"user" | "provider">("user");
  const [otp, setOtp] = useState("");

  // إرسال OTP للتسجيل
  const sendOTPMutation = trpc.mahfalAuth.sendOTP.useMutation({
    onSuccess: (data) => {
      setStep("otp");
      toast.success("تم إرسال رمز التحقق", `تم إرسال رمز التحقق إلى ${phone}`);
      if (data.devOtp) {
        console.log("OTP للتطوير:", data.devOtp);
      }
    },
    onError: (error) => {
      toast.error("خطأ", error.message);
    },
  });

  // التحقق من OTP
  const verifyOTPMutation = trpc.mahfalAuth.verifyOTP.useMutation({
    onSuccess: () => {
      // بعد التحقق، نسجل الحساب
      registerMutation.mutate({
        name,
        phone: formatPhone(phone),
        password,
        role,
      });
    },
    onError: (error) => {
      toast.error("خطأ", error.message);
    },
  });

  // تسجيل حساب جديد
  const registerMutation = trpc.mahfalAuth.register.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("mahfal_token", data.token);
      localStorage.setItem("mahfal_user", JSON.stringify(data.user));
      toast.success("تم إنشاء الحساب!", "مرحباً بك في محفل");
      redirectByRole(data.user.role);
    },
    onError: (error) => {
      toast.error("خطأ", error.message);
    },
  });

  // تنسيق رقم الهاتف
  const formatPhone = (p: string) => {
    let cleaned = p.replace(/[\s\-\(\)]/g, "");
    if (cleaned.startsWith("05")) {
      cleaned = "966" + cleaned.substring(1);
    } else if (cleaned.startsWith("5") && cleaned.length === 9) {
      cleaned = "966" + cleaned;
    }
    return cleaned;
  };

  // التوجيه حسب الدور
  const redirectByRole = (userRole: string) => {
    switch (userRole) {
      case "admin":
        setLocation("/admin/dashboard");
        break;
      case "provider":
        setLocation("/vendor");
        break;
      default:
        setLocation("/");
    }
  };

  // التحقق من البيانات وإرسال OTP
  const handleSubmitInfo = () => {
    if (!name || name.length < 2) {
      toast.error("خطأ", "يرجى إدخال الاسم");
      return;
    }
    if (!phone || phone.length < 9) {
      toast.error("خطأ", "يرجى إدخال رقم هاتف صحيح");
      return;
    }
    if (!password || password.length < 6) {
      toast.error("خطأ", "كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("خطأ", "كلمة المرور غير متطابقة");
      return;
    }
    sendOTPMutation.mutate({ phone: formatPhone(phone), type: "register" });
  };

  // التحقق من OTP وإنشاء الحساب
  const handleVerifyOTP = () => {
    if (otp.length !== 6) {
      toast.error("خطأ", "رمز التحقق يجب أن يكون 6 أرقام");
      return;
    }
    verifyOTPMutation.mutate({ phone: formatPhone(phone), code: otp, type: "register" });
  };

  const isAnyLoading = sendOTPMutation.isPending || verifyOTPMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#5a1a1a] via-[#4a1515] to-[#3a1010] flex items-center justify-center p-4" dir="rtl">
      {/* خلفية زخرفية */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#8B2131]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-2xl border-0 relative z-10">
        <CardHeader className="text-center pb-2">
          {/* شعار محفل */}
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-[#8B2131] to-[#5a1a1a] rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl font-bold text-[#D4AF37]">م</span>
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-[#5a1a1a]">إنشاء حساب جديد</CardTitle>
          <CardDescription className="text-gray-600">
            انضم إلى محفل - منصة حجوزات الفعاليات والمناسبات
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === "info" ? (
            <>
              {/* اختيار نوع الحساب */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700">نوع الحساب</label>
                <RadioGroup
                  value={role}
                  onValueChange={(v) => setRole(v as "user" | "provider")}
                  className="grid grid-cols-2 gap-4"
                >
                  <label
                    className={`flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      role === "user"
                        ? "border-[#8B2131] bg-[#8B2131]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <RadioGroupItem value="user" className="sr-only" />
                    <UserCircle className={`h-8 w-8 mb-2 ${role === "user" ? "text-[#8B2131]" : "text-gray-400"}`} />
                    <span className={`text-sm font-medium ${role === "user" ? "text-[#8B2131]" : "text-gray-600"}`}>
                      عميل
                    </span>
                    <span className="text-xs text-gray-500 mt-1">أبحث عن خدمات</span>
                  </label>
                  <label
                    className={`flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      role === "provider"
                        ? "border-[#8B2131] bg-[#8B2131]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <RadioGroupItem value="provider" className="sr-only" />
                    <Building2 className={`h-8 w-8 mb-2 ${role === "provider" ? "text-[#8B2131]" : "text-gray-400"}`} />
                    <span className={`text-sm font-medium ${role === "provider" ? "text-[#8B2131]" : "text-gray-600"}`}>
                      مقدم خدمة
                    </span>
                    <span className="text-xs text-gray-500 mt-1">أقدم خدمات</span>
                  </label>
                </RadioGroup>
              </div>

              {/* الاسم */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">الاسم الكامل</label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="مثال: محمد العبدالله"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>

              {/* رقم الجوال */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">رقم الجوال</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="tel"
                    placeholder="مثال: 0512345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pr-10 text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* كلمة المرور */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="6 أحرف على الأقل"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10 pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* تأكيد كلمة المرور */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">تأكيد كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="6 أحرف على الأقل"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>

              <Button
                onClick={handleSubmitInfo}
                disabled={isAnyLoading}
                className="w-full bg-[#8B2131] hover:bg-[#6d1a27] text-white h-12"
              >
                {sendOTPMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "متابعة"
                )}
              </Button>
            </>
          ) : (
            <>
              {/* صفحة OTP */}
              <div className="text-center mb-4">
                <p className="text-sm text-gray-600">
                  تم إرسال رمز التحقق إلى
                </p>
                <p className="font-semibold text-[#5a1a1a]" dir="ltr">{phone}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">رمز التحقق</label>
                <Input
                  type="text"
                  placeholder="أدخل الرمز المرسل"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="text-center text-2xl tracking-widest"
                  maxLength={6}
                />
              </div>
              <Button
                onClick={handleVerifyOTP}
                disabled={isAnyLoading || otp.length !== 6}
                className="w-full bg-[#8B2131] hover:bg-[#6d1a27] text-white h-12"
              >
                {verifyOTPMutation.isPending || registerMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "إنشاء الحساب"
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setStep("info");
                  setOtp("");
                }}
                className="w-full text-gray-600"
              >
                <ArrowLeft className="h-4 w-4 ml-2" />
                تعديل البيانات
              </Button>
            </>
          )}

          {/* رابط تسجيل الدخول */}
          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              لديك حساب بالفعل؟{" "}
              <button
                onClick={() => setLocation("/auth/login")}
                className="text-[#8B2131] font-semibold hover:underline"
              >
                تسجيل الدخول
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
