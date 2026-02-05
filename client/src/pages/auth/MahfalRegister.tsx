/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة التسجيل - تصميم فاخر مبسط
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * رحلة مبسطة: خطوتين فقط (البيانات → OTP)
 * تصميم يعكس هوية محفل الفاخرة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Phone, Lock, Eye, EyeOff, User, ArrowLeft, Loader2, Building2, UserCircle, Sparkles, Shield } from "lucide-react";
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
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at top, #1a0a0f 0%, #0a0506 50%, #000000 100%)'
      }}
      dir="rtl"
    >
      {/* خلفية زخرفية متحركة */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-[#8B2131]/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-20 left-10 w-80 h-80 bg-[var(--mahfal-gold)]/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
      </div>

      {/* نجوم متلألئة */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-[var(--mahfal-gold)] rounded-full animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
              opacity: 0.3 + Math.random() * 0.7
            }}
          />
        ))}
      </div>

      <Card className="w-full max-w-md bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10 shadow-2xl relative z-10">
        <CardContent className="p-8">
          {/* الشعار */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--mahfal-gold)] to-[#8B2131] rounded-2xl blur-lg opacity-50" />
              <div className="relative w-16 h-16 bg-gradient-to-br from-[#8B2131] to-[#6d1a27] rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-3xl font-bold text-[var(--mahfal-gold)]">م</span>
                <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-[var(--mahfal-gold)] animate-pulse" />
              </div>
            </div>
          </div>

          {/* العنوان */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">
              {step === "info" ? "إنشاء حساب جديد" : "تأكيد رقم الجوال"}
            </h1>
            <p className="text-sm text-white/60">
              {step === "info" ? "انضم إلى محفل - منصة الفعاليات الفاخرة" : "أدخل رمز التحقق المرسل"}
            </p>
          </div>

          {step === "info" ? (
            <div className="space-y-5">
              {/* اختيار نوع الحساب */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[var(--mahfal-gold)]" />
                  نوع الحساب
                </label>
                <RadioGroup
                  value={role}
                  onValueChange={(v) => setRole(v as "user" | "provider")}
                  className="grid grid-cols-2 gap-3"
                >
                  <label
                    className={`flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      role === "user"
                        ? "border-[#8B2131] bg-[#8B2131]/20"
                        : "border-white/10 hover:border-white/20 bg-white/5"
                    }`}
                  >
                    <RadioGroupItem value="user" className="sr-only" />
                    <UserCircle className={`h-7 w-7 mb-2 ${role === "user" ? "text-[var(--mahfal-gold)]" : "text-white/40"}`} />
                    <span className={`text-sm font-medium ${role === "user" ? "text-white" : "text-white/60"}`}>
                      عميل
                    </span>
                    <span className="text-xs text-white/40 mt-1">أبحث عن خدمات</span>
                  </label>
                  <label
                    className={`flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      role === "provider"
                        ? "border-[#8B2131] bg-[#8B2131]/20"
                        : "border-white/10 hover:border-white/20 bg-white/5"
                    }`}
                  >
                    <RadioGroupItem value="provider" className="sr-only" />
                    <Building2 className={`h-7 w-7 mb-2 ${role === "provider" ? "text-[var(--mahfal-gold)]" : "text-white/40"}`} />
                    <span className={`text-sm font-medium ${role === "provider" ? "text-white" : "text-white/60"}`}>
                      مقدم خدمة
                    </span>
                    <span className="text-xs text-white/40 mt-1">أقدم خدمات</span>
                  </label>
                </RadioGroup>
              </div>

              {/* الاسم */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">الاسم الكامل</label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                  <Input
                    type="text"
                    placeholder="مثال: محمد العبدالله"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[var(--mahfal-gold)] focus:ring-[var(--mahfal-gold)]/20"
                  />
                </div>
              </div>

              {/* رقم الجوال */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">رقم الجوال</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                  <Input
                    type="tel"
                    placeholder="مثال: 0512345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pr-10 text-left bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[var(--mahfal-gold)] focus:ring-[var(--mahfal-gold)]/20"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* كلمة المرور */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="6 أحرف على الأقل"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10 pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[var(--mahfal-gold)] focus:ring-[var(--mahfal-gold)]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* تأكيد كلمة المرور */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">تأكيد كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="6 أحرف على الأقل"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pr-10 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[var(--mahfal-gold)] focus:ring-[var(--mahfal-gold)]/20"
                  />
                </div>
              </div>

              <Button
                onClick={handleSubmitInfo}
                disabled={isAnyLoading}
                className="w-full bg-gradient-to-r from-[#8B2131] to-[#6d1a27] hover:from-[#6d1a27] hover:to-[#5a1a1a] text-white h-12 font-medium shadow-lg hover:shadow-xl transition-all"
              >
                {sendOTPMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "متابعة"
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* معلومات OTP */}
              <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-sm text-white/60 mb-1">
                  تم إرسال رمز التحقق إلى
                </p>
                <p className="font-semibold text-white" dir="ltr">{phone}</p>
              </div>

              {/* إدخال OTP */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">رمز التحقق</label>
                <Input
                  type="text"
                  placeholder="أدخل الرمز المرسل"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="text-center text-2xl tracking-widest bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[var(--mahfal-gold)] focus:ring-[var(--mahfal-gold)]/20"
                  maxLength={6}
                />
              </div>

              <Button
                onClick={handleVerifyOTP}
                disabled={isAnyLoading || otp.length !== 6}
                className="w-full bg-gradient-to-r from-[#8B2131] to-[#6d1a27] hover:from-[#6d1a27] hover:to-[#5a1a1a] text-white h-12 font-medium shadow-lg hover:shadow-xl transition-all"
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
                className="w-full text-white/60 hover:text-white hover:bg-white/5"
              >
                <ArrowLeft className="h-4 w-4 ml-2" />
                تعديل البيانات
              </Button>
            </div>
          )}

          {/* رابط تسجيل الدخول */}
          <div className="text-center pt-6 mt-6 border-t border-white/10">
            <p className="text-sm text-white/60">
              لديك حساب بالفعل؟{" "}
              <button
                onClick={() => setLocation("/auth/login")}
                className="text-[var(--mahfal-gold)] font-semibold hover:underline"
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
