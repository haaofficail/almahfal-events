import { useState } from "react";
import { useLocation } from "wouter";
// Header handled by AutoAppShell

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, Lock, Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/contexts/ToastContext";

export default function MahfalLogin() {
  const [, setLocation] = useLocation();
  const toast = useToast();
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("otp");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  // إرسال OTP
  const sendOTPMutation = trpc.mahfalAuth.sendOTP.useMutation({
    onSuccess: (data) => {
      setOtpSent(true);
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
      loginWithOTPMutation.mutate({ phone: formatPhone(phone) });
    },
    onError: (error) => {
      toast.error("خطأ", error.message);
    },
  });

  // تسجيل الدخول بـ OTP
  const loginWithOTPMutation = trpc.mahfalAuth.loginWithOTP.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("mahfal_token", data.token);
      localStorage.setItem("mahfal_user", JSON.stringify(data.user));
      toast.success("مرحباً بك!", `أهلاً ${data.user.name}`);
      redirectByRole(data.user.role);
    },
    onError: (error) => {
      toast.error("خطأ", error.message);
    },
  });

  // تسجيل الدخول بكلمة المرور
  const loginWithPasswordMutation = trpc.mahfalAuth.loginWithPassword.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("mahfal_token", data.token);
      localStorage.setItem("mahfal_user", JSON.stringify(data.user));
      toast.success("مرحباً بك!", `أهلاً ${data.user.name}`);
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
  const redirectByRole = (role: string) => {
    switch (role) {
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

  // إرسال OTP
  const handleSendOTP = () => {
    if (!phone || phone.length < 9) {
      toast.error("خطأ", "يرجى إدخال رقم هاتف صحيح");
      return;
    }
    sendOTPMutation.mutate({ phone: formatPhone(phone), type: "login" });
  };

  // التحقق من OTP وتسجيل الدخول
  const handleVerifyOTP = () => {
    if (otp.length !== 6) {
      toast.error("خطأ", "رمز التحقق يجب أن يكون 6 أرقام");
      return;
    }
    verifyOTPMutation.mutate({ phone: formatPhone(phone), code: otp, type: "login" });
  };

  // تسجيل الدخول بكلمة المرور
  const handlePasswordLogin = () => {
    if (!phone || !password) {
      toast.error("خطأ", "يرجى إدخال رقم الهاتف وكلمة المرور");
      return;
    }
    loginWithPasswordMutation.mutate({ phone: formatPhone(phone), password });
  };

  const isAnyLoading = sendOTPMutation.isPending || verifyOTPMutation.isPending || 
                       loginWithOTPMutation.isPending || loginWithPasswordMutation.isPending;

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">

      <div className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-[var(--mahfal-primary)] via-[var(--mahfal-primary-dark)] to-[var(--mahfal-primary-darker)] flex items-center justify-center p-4">
      {/* خلفية زخرفية */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[var(--mahfal-primary-hover)]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[var(--mahfal-gold)]/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-2xl border-0 relative z-10">
        <CardHeader className="text-center pb-2">
          {/* شعار محفل */}
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary)] rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl font-bold text-[var(--mahfal-gold)]">م</span>
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-[var(--mahfal-primary)]">مرحباً بك في محفل</CardTitle>
          <CardDescription className="text-gray-600">
            منصة حجوزات الفعاليات والمناسبات
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <Tabs value={loginMethod} onValueChange={(v) => setLoginMethod(v as "password" | "otp")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-100">
              <TabsTrigger value="otp" className="data-[state=active]:bg-[var(--mahfal-primary-hover)] data-[state=active]:text-white">
                رمز التحقق
              </TabsTrigger>
              <TabsTrigger value="password" className="data-[state=active]:bg-[var(--mahfal-primary-hover)] data-[state=active]:text-white">
                كلمة المرور
              </TabsTrigger>
            </TabsList>

            {/* تسجيل الدخول برمز التحقق */}
            <TabsContent value="otp" className="space-y-4 mt-4">
              {!otpSent ? (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">رقم الجوال</label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        type="tel"
                        placeholder="مثال: 0512345678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pr-10 text-left direction-ltr"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleSendOTP}
                    disabled={isAnyLoading}
                    className="w-full bg-[var(--mahfal-primary-hover)] hover:bg-[var(--mahfal-primary-hover)] text-white h-12"
                  >
                    {sendOTPMutation.isPending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "إرسال رمز التحقق"
                    )}
                  </Button>
                </>
              ) : (
                <>
                  <div className="text-center mb-4">
                    <p className="text-sm text-gray-600">
                      تم إرسال رمز التحقق إلى
                    </p>
                    <p className="font-semibold text-[var(--mahfal-primary)]" dir="ltr">{phone}</p>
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
                    className="w-full bg-[var(--mahfal-primary-hover)] hover:bg-[var(--mahfal-primary-hover)] text-white h-12"
                  >
                    {verifyOTPMutation.isPending || loginWithOTPMutation.isPending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "تأكيد"
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                    }}
                    className="w-full text-gray-600"
                  >
                    <ArrowLeft className="h-4 w-4 ml-2" />
                    تغيير الرقم
                  </Button>
                </>
              )}
            </TabsContent>

            {/* تسجيل الدخول بكلمة المرور */}
            <TabsContent value="password" className="space-y-4 mt-4">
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
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="أدخل كلمة المرور"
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
              <Button
                onClick={handlePasswordLogin}
                disabled={isAnyLoading}
                className="w-full bg-[var(--mahfal-primary-hover)] hover:bg-[var(--mahfal-primary-hover)] text-white h-12"
              >
                {loginWithPasswordMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "تسجيل الدخول"
                )}
              </Button>
              <Button
                variant="link"
                onClick={() => setLocation("/auth/forgot-password")}
                className="w-full text-[var(--mahfal-primary-hover)]"
              >
                نسيت كلمة المرور؟
              </Button>
            </TabsContent>
          </Tabs>

          {/* رابط التسجيل */}
          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              ليس لديك حساب؟{" "}
              <button
                onClick={() => setLocation("/auth/register")}
                className="text-[var(--mahfal-primary-hover)] font-semibold hover:underline"
              >
                سجل الآن
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
      </div>

    </div>
  );
}
