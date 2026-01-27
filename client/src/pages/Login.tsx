import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { Phone, Lock, ArrowLeft, Loader2, KeyRound } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function Login() {
  const [, setLocation] = useLocation();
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

  // دالة التوجيه حسب الدور
  const redirectByRole = (user: { role?: string }) => {
    const role = user?.role || 'user';
    let targetPath = '/';
    let message = 'تم تسجيل الدخول بنجاح';
    
    switch (role) {
      case 'admin':
        targetPath = '/admin';
        message = 'مرحباً بك مدير النظام';
        break;
      case 'provider':
        targetPath = '/vendor';
        message = 'مرحباً بك مقدم الخدمة';
        break;
      default:
        targetPath = '/dashboard';
        message = 'تم تسجيل الدخول بنجاح';
    }
    
    toast.success(message);
    // استخدام window.location.href للتوجيه الكامل مع تحديث الجلسة
    window.location.href = targetPath;
  };

  const verifyOTPMutation = trpc.customAuth.verifyLoginOTP.useMutation({
    onSuccess: (data) => {
      redirectByRole(data.user);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const loginWithPasswordMutation = trpc.customAuth.loginWithPassword.useMutation({
    onSuccess: (data) => {
      redirectByRole(data.user);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 9) {
      toast.error('الرجاء إدخال رقم هاتف صحيح');
      return;
    }
    sendOTPMutation.mutate({ phone });
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('الرجاء إدخال رمز التحقق المكون من 6 أرقام');
      return;
    }
    verifyOTPMutation.mutate({ phone, code: otp });
  };

  const handleLoginWithPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 6) {
      toast.error('الرجاء إدخال كلمة مرور صحيحة');
      return;
    }
    loginWithPasswordMutation.mutate({ phone, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <img src="/logo.svg" alt="محفل" className="h-16 mx-auto mb-4" />
          </Link>
          <h1 className="text-2xl font-bold text-primary">مرحباً بعودتك</h1>
          <p className="text-muted-foreground">سجل دخولك للمتابعة</p>
        </div>

        <Card className="border-0 shadow-xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl">تسجيل الدخول</CardTitle>
            <CardDescription>
              {step === 'phone' && 'أدخل رقم هاتفك للمتابعة'}
              {step === 'otp' && 'أدخل رمز التحقق المرسل إلى هاتفك'}
              {step === 'password' && 'أدخل كلمة المرور'}
            </CardDescription>
          </CardHeader>
          
          {/* معلومات الديمو */}
          <div className="mx-4 mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs text-blue-800 font-medium mb-1">للاختبار - أرقام الديمو:</p>
            <div className="text-xs text-blue-700 space-y-0.5">
              <p>• مدير: 0555555555</p>
              <p>• مورد: 0500000001</p>
              <p>• مستخدم: 0500000000</p>
              <p className="text-blue-600 font-medium">رمز OTP: 123456 | كلمة المرور: password</p>
            </div>
          </div>
          <CardContent className="space-y-4">
            {step === 'phone' && (
              <form onSubmit={usePassword ? handleLoginWithPassword : handleSendOTP} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="05xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pr-10 text-left"
                      dir="ltr"
                    />
                  </div>
                </div>

                {usePassword && (
                  <div className="space-y-2">
                    <Label htmlFor="password">كلمة المرور</Label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pr-10"
                      />
                    </div>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-12"
                  disabled={sendOTPMutation.isPending || loginWithPasswordMutation.isPending}
                >
                  {(sendOTPMutation.isPending || loginWithPasswordMutation.isPending) ? (
                    <Loader2 className="h-4 w-4 animate-spin ml-2" />
                  ) : null}
                  {usePassword ? 'تسجيل الدخول' : 'إرسال رمز التحقق'}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setUsePassword(!usePassword)}
                >
                  <KeyRound className="h-4 w-4 ml-2" />
                  {usePassword ? 'الدخول برمز التحقق' : 'الدخول بكلمة المرور'}
                </Button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">رمز التحقق</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-widest"
                    maxLength={6}
                    dir="ltr"
                  />
                  <p className="text-xs text-muted-foreground text-center">
                    تم إرسال الرمز إلى {phone}
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12"
                  disabled={verifyOTPMutation.isPending}
                >
                  {verifyOTPMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin ml-2" />
                  ) : null}
                  تأكيد
                </Button>

                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep('phone')}
                  >
                    <ArrowLeft className="h-4 w-4 ml-1" />
                    تغيير الرقم
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => sendOTPMutation.mutate({ phone })}
                    disabled={sendOTPMutation.isPending}
                  >
                    إعادة الإرسال
                  </Button>
                </div>
              </form>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">أو</span>
              </div>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              ليس لديك حساب؟{' '}
              <Link href="/register" className="text-primary hover:underline font-medium">
                إنشاء حساب جديد
              </Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          بتسجيل دخولك، أنت توافق على{' '}
          <Link href="/terms" className="underline">شروط الاستخدام</Link>
          {' '}و{' '}
          <Link href="/privacy" className="underline">سياسة الخصوصية</Link>
        </p>
      </div>
    </div>
  );
}
