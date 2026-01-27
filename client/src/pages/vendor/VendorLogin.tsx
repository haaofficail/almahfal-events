import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Phone, Lock, ArrowLeft, Loader2, KeyRound, Store } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function VendorLogin() {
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
      if (data.user.role !== 'provider') {
        toast.error('هذه البوابة مخصصة لمقدمي الخدمات فقط');
        return;
      }
      toast.success('مرحباً بك مقدم الخدمة');
      window.location.href = '/vendor';
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const loginWithPasswordMutation = trpc.customAuth.loginWithPassword.useMutation({
    onSuccess: (data) => {
      if (data.user.role !== 'provider') {
        toast.error('هذه البوابة مخصصة لمقدمي الخدمات فقط');
        return;
      }
      toast.success('مرحباً بك مقدم الخدمة');
      window.location.href = '/vendor';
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
    <div className="min-h-screen bg-gradient-to-b from-amber-900 to-amber-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-full mb-4">
            <Store className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">بوابة مقدمي الخدمات</h1>
          <p className="text-amber-200">سجل دخولك لإدارة خدماتك</p>
        </div>

        <Card className="border-0 shadow-xl bg-white/95 backdrop-blur">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl text-amber-900">تسجيل الدخول</CardTitle>
            <CardDescription>
              {step === 'phone' && 'أدخل رقم هاتفك للمتابعة'}
              {step === 'otp' && 'أدخل رمز التحقق المرسل إلى هاتفك'}
              {step === 'password' && 'أدخل كلمة المرور'}
            </CardDescription>
          </CardHeader>
          
          {/* معلومات الديمو */}
          <div className="mx-4 mb-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-xs text-amber-800 font-medium mb-1">للاختبار:</p>
            <div className="text-xs text-amber-700 space-y-0.5">
              <p>• رقم المورد: 0500000001</p>
              <p className="text-amber-600 font-medium">رمز OTP: 123456 | كلمة المرور: password</p>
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
                  className="w-full h-12 bg-amber-900 hover:bg-amber-800"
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
                  className="w-full h-12 bg-amber-900 hover:bg-amber-800"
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
              تريد تسجيل منشأتك؟{' '}
              <Link href="/vendor/register" className="text-amber-700 hover:underline font-medium">
                سجل كمقدم خدمة
              </Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-amber-200 mt-6">
          <Link href="/" className="hover:text-white underline">العودة للصفحة الرئيسية</Link>
        </p>
      </div>
    </div>
  );
}
