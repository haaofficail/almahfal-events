/**
 * Admin Login Page - صفحة دخول بوابة الأدمن
 * مخصصة للمدراء فقط
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Phone, Lock, ArrowLeft, Loader2, KeyRound, Shield } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function AdminLogin() {
  const toast = useToast();
  const [step, setStep] = useState<'phone' | 'otp' | 'password'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);

  const sendOTPMutation = trpc.customAuth.sendLoginOTP.useMutation({
    onSuccess: () => {
      toast.success('تم إرسال رمز التحقق إلى هاتفك');
      setStep('otp');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const verifyOTPMutation = trpc.customAuth.verifyLoginOTP.useMutation({
    onSuccess: (data) => {
      if (data.user.role !== 'admin') {
        toast.error('هذه البوابة مخصصة للمدراء فقط');
        return;
      }
      toast.success('مرحباً بك مدير النظام');
      window.location.href = '/admin';
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const loginWithPasswordMutation = trpc.customAuth.loginWithPassword.useMutation({
    onSuccess: (data) => {
      if (data.user.role !== 'admin') {
        toast.error('هذه البوابة مخصصة للمدراء فقط');
        return;
      }
      toast.success('مرحباً بك مدير النظام');
      window.location.href = '/admin';
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('الرجاء إدخال رقم الهاتف');
      return;
    }
    sendOTPMutation.mutate({ phone: phone.trim() });
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('الرجاء إدخال رمز التحقق');
      return;
    }
    verifyOTPMutation.mutate({ phone: phone.trim(), code: otp.trim() });
  };

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) {
      toast.error('الرجاء إدخال رقم الهاتف وكلمة المرور');
      return;
    }
    loginWithPasswordMutation.mutate({ phone: phone.trim(), password: password.trim() });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1E3A8A] via-[var(--nasaq-primary-dark)] to-[var(--nasaq-primary)] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-[var(--nasaq-primary-dark)] to-[var(--nasaq-primary)] rounded-full flex items-center justify-center shadow-lg">
              <Shield className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[var(--nasaq-primary-dark)] to-[var(--nasaq-primary)] bg-clip-text text-transparent">
            بوابة الأدمن
          </CardTitle>
          <CardDescription className="text-lg">
            لوحة التحكم - مخصصة للمدراء فقط
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Phone Step */}
          {step === 'phone' && (
            <form onSubmit={usePassword ? handlePasswordLogin : handleSendOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  رقم الهاتف
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="05xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  dir="ltr"
                  className="text-center"
                />
              </div>

              {usePassword && (
                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    كلمة المرور
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-[var(--nasaq-primary-dark)] to-[var(--nasaq-primary)] hover:opacity-90"
                disabled={sendOTPMutation.isPending || loginWithPasswordMutation.isPending}
              >
                {(sendOTPMutation.isPending || loginWithPasswordMutation.isPending) ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : usePassword ? (
                  'تسجيل الدخول'
                ) : (
                  'إرسال رمز التحقق'
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setUsePassword(!usePassword)}
              >
                {usePassword ? (
                  <>
                    <Phone className="w-4 h-4 ml-2" />
                    الدخول برمز التحقق
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 ml-2" />
                    الدخول بكلمة المرور
                  </>
                )}
              </Button>
            </form>
          )}

          {/* OTP Step */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp" className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4" />
                  رمز التحقق
                </Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  dir="ltr"
                  className="text-center text-2xl tracking-widest"
                  maxLength={6}
                />
                <p className="text-sm text-gray-500 text-center">
                  تم إرسال الرمز إلى {phone}
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-[var(--nasaq-primary-dark)] to-[var(--nasaq-primary)] hover:opacity-90"
                disabled={verifyOTPMutation.isPending}
              >
                {verifyOTPMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري التحقق...
                  </>
                ) : (
                  'تأكيد'
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setStep('phone')}
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                تغيير رقم الهاتف
              </Button>
            </form>
          )}

          {/* Redirect Links */}
          <div className="text-center text-sm text-gray-500 space-y-2 pt-4 border-t">
            <div>
              <a href="/" className="text-gray-600 hover:underline">
                ← العودة للصفحة الرئيسية
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
