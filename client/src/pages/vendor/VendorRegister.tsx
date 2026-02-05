/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل نَسق - بوابة مقدمي الخدمات
 * Nasaq Registration Page - Vendor Portal
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { 
  Phone, User, Building2, 
  Loader2, KeyRound, Check, ChevronLeft 
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// ألوان نسق الرسمية
const NASAQ_COLORS = {
  violet: "var(--souq-primary-light)",
  indigo: "#6366F1",
  gradient: "linear-gradient(to left, #8B5CF6, #6366F1)",
};

export default function VendorRegister() {
  const toast = useToast();
  const [step, setStep] = useState<'info' | 'otp'>('info');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [otp, setOtp] = useState('');

  // إرسال OTP
  const sendOTPMutation = trpc.customAuth.sendRegisterOTP.useMutation({
    onSuccess: () => {
      toast.success('تم إرسال رمز التحقق إلى هاتفك');
      setStep('otp');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // التحقق من OTP وإنشاء الحساب
  const verifyAndRegisterMutation = trpc.customAuth.verifyRegisterOTP.useMutation({
    onSuccess: () => {
      toast.success('تم إنشاء حسابك بنجاح! جاري تحويلك...');
      setTimeout(() => {
        window.location.href = '/vendor';
      }, 1500);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.password) {
      toast.error('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('كلمتا المرور غير متطابقتين');
      return;
    }
    sendOTPMutation.mutate({
      phone: formData.phone,
      name: formData.name,
    });
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('الرجاء إدخال رمز التحقق المكون من 6 أرقام');
      return;
    }
    verifyAndRegisterMutation.mutate({ 
      phone: formData.phone, 
      name: formData.name,
      code: otp,
      password: formData.password,
    });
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
          <Link href="/nasaq">
            <div className="inline-flex flex-col items-center cursor-pointer group">
              <span 
                className="text-4xl font-bold tracking-tight"
                style={{
                  background: NASAQ_COLORS.gradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                نَسق
              </span>
              <p className="text-sm text-[#78716C] mt-1">نظام إدارة الأعمال</p>
            </div>
          </Link>
          <h1 
            className="text-2xl font-bold mt-6"
            style={{
              background: NASAQ_COLORS.gradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            إنشاء حساب جديد
          </h1>
          <p className="text-[#78716C] mt-1">انضم لأكثر من 500 مقدم خدمة</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {['info', 'otp'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step === s ? 'text-white' : 
                  ['info', 'otp'].indexOf(step) > i ? 'text-white' : 'text-[#A8A29E]'
                }`}
                style={{
                  background: step === s ? NASAQ_COLORS.gradient :
                    ['info', 'otp'].indexOf(step) > i ? "var(--green-500)" : '#E7E5E4'
                }}
              >
                {['info', 'otp'].indexOf(step) > i ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              {i < 1 && (
                <div 
                  className="w-16 h-1 rounded-full"
                  style={{
                    background: ['info', 'otp'].indexOf(step) > i ? "var(--green-500)" : '#E7E5E4'
                  }}
                />
              )}
            </div>
          ))}
        </div>

        <Card 
          className="border-0 rounded-2xl overflow-hidden"
          style={{
            boxShadow: '0 8px 32px rgba(139, 92, 246, 0.1)'
          }}
        >
          <CardHeader className="text-center pb-2 pt-6">
            <CardTitle className="text-xl text-[#1C1917]">
              {step === 'info' && 'بيانات الحساب'}
              {step === 'otp' && 'التحقق من الهاتف'}
            </CardTitle>
            <CardDescription className="text-[#78716C]">
              {step === 'info' && 'أدخل بياناتك لإنشاء حساب'}
              {step === 'otp' && 'أدخل رمز التحقق المرسل إلى هاتفك'}
            </CardDescription>
          </CardHeader>

          {/* Demo Info */}
          <div 
            className="mx-4 mb-4 p-3 rounded-xl border"
            style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05), rgba(99, 102, 241, 0.05))',
              borderColor: 'rgba(139, 92, 246, 0.1)'
            }}
          >
            <p className="text-xs font-medium mb-1" style={{ color: "var(--souq-primary)" }}>للاختبار:</p>
            <div className="text-xs space-y-0.5" style={{ color: '#6366F1' }}>
              <p>• رمز OTP: 123456</p>
            </div>
          </div>

          <CardContent className="space-y-4 pb-6">
            {step === 'info' && (
              <form onSubmit={handleSubmitInfo} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[#44403C]">الاسم الكامل *</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8A29E]" />
                    <Input
                      id="name"
                      placeholder="أدخل اسمك"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="pr-10 h-12 rounded-xl border-[#E7E5E4] focus:border-[var(--souq-primary-light)] focus:ring-[var(--souq-primary-light)]/20"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-[#44403C]">رقم الجوال *</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8A29E]" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="05xxxxxxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="pr-10 text-left h-12 rounded-xl border-[#E7E5E4] focus:border-[var(--souq-primary-light)] focus:ring-[var(--souq-primary-light)]/20"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-[#44403C]">كلمة المرور *</Label>
                  <div className="relative">
                    <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8A29E]" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="6 أحرف على الأقل"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="pr-10 h-12 rounded-xl border-[#E7E5E4] focus:border-[var(--souq-primary-light)] focus:ring-[var(--souq-primary-light)]/20"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-[#44403C]">تأكيد كلمة المرور *</Label>
                  <div className="relative">
                    <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A8A29E]" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="أعد إدخال كلمة المرور"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      className="pr-10 h-12 rounded-xl border-[#E7E5E4] focus:border-[var(--souq-primary-light)] focus:ring-[var(--souq-primary-light)]/20"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-xl text-white font-medium"
                  style={{ background: NASAQ_COLORS.gradient }}
                  disabled={sendOTPMutation.isPending}
                >
                  {sendOTPMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      التالي
                      <ChevronLeft className="w-4 h-4 mr-2" />
                    </>
                  )}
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
                    placeholder="أدخل الرمز المكون من 6 أرقام"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-[0.5em] h-14 rounded-xl border-[#E7E5E4] focus:border-[var(--souq-primary-light)] focus:ring-[var(--souq-primary-light)]/20"
                    dir="ltr"
                    maxLength={6}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-xl text-white font-medium"
                  style={{ background: NASAQ_COLORS.gradient }}
                  disabled={verifyAndRegisterMutation.isPending}
                >
                  {verifyAndRegisterMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري إنشاء الحساب...
                    </>
                  ) : (
                    'إنشاء الحساب'
                  )}
                </Button>

                <Button 
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setStep('info')}
                >
                  تعديل البيانات
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Footer Links */}
        <div className="text-center mt-6 space-y-3">
          <p className="text-sm text-[#78716C]">
            لديك حساب بالفعل؟{' '}
            <Link href="/vendor/login" className="font-medium" style={{ color: NASAQ_COLORS.violet }}>
              سجل دخولك
            </Link>
          </p>
          <p className="text-xs text-[#A8A29E]">
            هل أنت عميل؟{' '}
            <Link href="/auth/login" className="font-medium" style={{ color: NASAQ_COLORS.violet }}>
              بوابة محفل للعملاء
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
