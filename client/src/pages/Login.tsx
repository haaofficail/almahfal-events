/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل الدخول - محفل / نَسق
 * Login Page - Mahfal / Nasaq
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * الهوية البصرية: تدرج بنفسجي (#8B5CF6) ↔ أزرق هادئ (#6366F1)
 * الأسلوب: SaaS حديث | Minimal | راقٍ
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { Phone, Lock, ArrowLeft, Loader2, KeyRound, Sparkles } from "lucide-react";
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
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #FAF5FF 0%, #EEF2FF 50%, #FAFAF9 100%)'
      }}
      dir="rtl"
    >
      {/* Background Decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-20 right-10 w-[400px] h-[400px] rounded-full blur-[120px]"
          style={{ background: 'rgba(139, 92, 246, 0.08)' }}
        />
        <div 
          className="absolute bottom-20 left-10 w-[300px] h-[300px] rounded-full blur-[100px]"
          style={{ background: 'rgba(99, 102, 241, 0.08)' }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-3 cursor-pointer group">
              <img 
                src="/nasaq-logo.png" 
                alt="نَسق" 
                className="h-14 w-14 rounded-xl transition-transform group-hover:scale-105" 
              />
              <div className="text-right">
                <span 
                  className="text-2xl font-bold"
                  style={{
                    background: 'linear-gradient(to left, #8B5CF6, #6366F1)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  نَسق
                </span>
                <p className="text-[11px] text-[#78716C] -mt-0.5">نظام إدارة الأعمال</p>
              </div>
            </div>
          </Link>
          <h1 
            className="text-2xl font-bold mt-6"
            style={{
              background: 'linear-gradient(to left, #8B5CF6, #6366F1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            مرحباً بعودتك
          </h1>
          <p className="text-[#78716C] mt-1">سجل دخولك للمتابعة</p>
        </div>

        <Card 
          className="border-0 rounded-2xl overflow-hidden"
          style={{
            boxShadow: '0 8px 32px rgba(139, 92, 246, 0.1)'
          }}
        >
          <CardHeader className="text-center pb-2 pt-6">
            <CardTitle className="text-xl text-[#1C1917]">تسجيل الدخول</CardTitle>
            <CardDescription className="text-[#78716C]">
              {step === 'phone' && 'أدخل رقم هاتفك للمتابعة'}
              {step === 'otp' && 'أدخل رمز التحقق المرسل إلى هاتفك'}
              {step === 'password' && 'أدخل كلمة المرور'}
            </CardDescription>
          </CardHeader>
          
          {/* معلومات الديمو */}
          <div 
            className="mx-4 mb-4 p-3 rounded-xl border"
            style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05), rgba(99, 102, 241, 0.05))',
              borderColor: 'rgba(139, 92, 246, 0.1)'
            }}
          >
            <p className="text-xs font-medium mb-1" style={{ color: '#7C3AED' }}>للاختبار - أرقام الديمو:</p>
            <div className="text-xs space-y-0.5" style={{ color: '#6366F1' }}>
              <p>• مدير: 0555555555</p>
              <p>• مورد: 0500000001</p>
              <p>• مستخدم: 0500000000</p>
              <p className="font-medium" style={{ color: '#8B5CF6' }}>رمز OTP: 123456 | كلمة المرور: password</p>
            </div>
          </div>

          <CardContent className="space-y-4 pb-6">
            {step === 'phone' && (
              <form onSubmit={usePassword ? handleLoginWithPassword : handleSendOTP} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-[#44403C]">رقم الهاتف</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8A29E]" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="05xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pr-10 text-left h-12 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                      dir="ltr"
                    />
                  </div>
                </div>

                {usePassword && (
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-[#44403C]">كلمة المرور</Label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8A29E]" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pr-10 h-12 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                      />
                    </div>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-full font-medium transition-all"
                  style={{
                    background: 'linear-gradient(to left, #8B5CF6, #6366F1)',
                    boxShadow: '0 4px 16px rgba(139, 92, 246, 0.25)'
                  }}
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
                  className="w-full text-[#78716C] hover:text-[#8B5CF6] hover:bg-[#FAF5FF]"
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
                  <Label htmlFor="otp" className="text-[#44403C]">رمز التحقق</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-widest h-14 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                    maxLength={6}
                    dir="ltr"
                  />
                  <p className="text-xs text-[#A8A29E] text-center">
                    تم إرسال الرمز إلى {phone}
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-full font-medium transition-all"
                  style={{
                    background: 'linear-gradient(to left, #8B5CF6, #6366F1)',
                    boxShadow: '0 4px 16px rgba(139, 92, 246, 0.25)'
                  }}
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
                    className="text-[#78716C] hover:text-[#8B5CF6] hover:bg-[#FAF5FF]"
                    onClick={() => setStep('phone')}
                  >
                    <ArrowLeft className="h-4 w-4 ml-1" />
                    تغيير الرقم
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-[#78716C] hover:text-[#8B5CF6] hover:bg-[#FAF5FF]"
                    onClick={() => sendOTPMutation.mutate({ phone })}
                    disabled={sendOTPMutation.isPending}
                  >
                    إعادة الإرسال
                  </Button>
                </div>
              </form>
            )}

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-[#E7E5E4]" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-[#A8A29E]">أو</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-[#78716C]">
                ليس لديك حساب؟{' '}
                <Link href="/nasaq" className="font-medium hover:underline" style={{ color: '#8B5CF6' }}>
                  سجّل كمورد
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-[#A8A29E]">
            © {new Date().getFullYear()} نَسق. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </div>
  );
}
