/**
 * Admin Login Page - صفحة دخول الأدمن
 * تسجيل الدخول عبر OTP (رقم الجوال + رمز التحقق)
 */

import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, Phone, Loader2, KeyRound, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { usePortalTheme } from "@/themes";

export default function AdminLogin() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const otpRef = useRef<HTMLInputElement>(null);
  const { setPortal } = usePortalTheme();

  // تطبيق ثيم الأدمن الأخضر على صفحة تسجيل الدخول
  useEffect(() => {
    setPortal('admin');
  }, [setPortal]);

  // إذا كان المستخدم مسجل دخول وأدمن → توجيه مباشر
  useEffect(() => {
    if (!loading && user) {
      if (user.role === "admin") {
        setLocation("/admin/dashboard");
      }
    }
  }, [user, loading, setLocation]);

  // tRPC mutations
  const sendOTPMutation = trpc.customAuth.sendLoginOTP.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال رمز التحقق");
      setStep("otp");
      setTimeout(() => otpRef.current?.focus(), 100);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const verifyOTPMutation = trpc.customAuth.verifyLoginOTP.useMutation({
    onSuccess: (data) => {
      if (data.user.role !== "admin") {
        toast.error("هذه البوابة مخصصة للمدراء فقط");
        return;
      }
      toast.success("مرحباً بك مدير النظام");
      window.location.href = "/admin/dashboard";
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/[\s\-]/g, "");
    if (!cleanPhone || cleanPhone.length < 9) {
      toast.error("الرجاء إدخال رقم جوال صحيح");
      return;
    }
    sendOTPMutation.mutate({ phone: cleanPhone });
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error("الرجاء إدخال رمز التحقق (6 أرقام)");
      return;
    }
    const cleanPhone = phone.replace(/[\s\-]/g, "");
    verifyOTPMutation.mutate({ phone: cleanPhone, code: otp });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  // إذا مسجل دخول لكن ليس أدمن
  if (user && user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4" dir="rtl">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-[var(--admin-primary)] rounded-full flex items-center justify-center">
                <Shield className="w-10 h-10 text-[var(--admin-primary)]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-[var(--admin-primary)]">وصول غير مصرح</CardTitle>
            <CardDescription>حسابك ليس لديه صلاحيات الأدمن</CardDescription>
          </CardHeader>
          <CardContent>
            <a href="/">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="w-4 h-4" />
                العودة للرئيسية
              </Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-[var(--primary)] rounded-full flex items-center justify-center shadow-lg">
              <Shield className="w-12 h-12 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-[var(--primary)]">
            بوابة الأدمن
          </CardTitle>
          <CardDescription className="text-lg">
            لوحة التحكم - مخصصة للمدراء فقط
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === "phone" ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--admin-text-secondary)]">رقم الجوال</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--admin-text-muted)]" />
                  <Input
                    type="tel"
                    placeholder="05xxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pr-10 text-lg h-12"
                    dir="ltr"
                    autoFocus
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={sendOTPMutation.isPending || !phone}
                className="w-full h-12 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white gap-2"
                size="lg"
              >
                {sendOTPMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <ArrowRight className="h-5 w-5" />
                )}
                إرسال رمز التحقق
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="text-center text-sm text-[var(--admin-text-secondary)] mb-2">
                تم إرسال رمز التحقق إلى <span className="font-bold" dir="ltr">{phone}</span>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--admin-text-secondary)]">رمز التحقق</label>
                <div className="relative">
                  <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--admin-text-muted)]" />
                  <Input
                    ref={otpRef}
                    type="text"
                    inputMode="numeric"
                    placeholder="123456"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    className="pr-10 text-lg h-12 text-center tracking-widest font-mono"
                    dir="ltr"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={verifyOTPMutation.isPending || otp.length !== 6}
                className="w-full h-12 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white gap-2"
                size="lg"
              >
                {verifyOTPMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Shield className="h-5 w-5" />
                )}
                تأكيد الدخول
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => { setStep("phone"); setOtp(""); }}
                className="w-full text-[var(--admin-text-muted)]"
              >
                تغيير الرقم
              </Button>
            </form>
          )}

          <div className="text-center text-sm text-[var(--admin-text-muted)] pt-4 border-t">
            <a href="/" className="text-[var(--admin-text-secondary)] hover:underline flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              العودة للصفحة الرئيسية
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
