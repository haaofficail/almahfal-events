/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل نَسق - بوابة مقدمي الخدمات
 * Nasaq Registration Page - Vendor Portal
 * التسجيل المباشر بدون OTP (سياسة مؤقتة)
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
  Phone, User, 
  Loader2, KeyRound
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// ألوان نسق الرسمية
const NASAQ_COLORS = {
  violet: "var(--nasaq-primary)",
  indigo: "var(--nasaq-primary-dark)",
  gradient: "linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-dark))",
};

export default function VendorRegister() {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // التسجيل المباشر بدون OTP
  const registerMutation = trpc.customAuth.registerDirect.useMutation({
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

  const handleSubmit = (e: React.FormEvent) => {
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
    registerMutation.mutate({
      phone: formData.phone,
      name: formData.name,
      password: formData.password,
    });
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'var(--nasaq-gradient-soft)'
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
                className="text-3xl font-bold tracking-tight"
                style={{
                  background: NASAQ_COLORS.gradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                نَسق
              </span>
              <p className="text-sm text-muted-foreground mt-1">نظام إدارة الأعمال</p>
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
          <p className="text-muted-foreground mt-1">انضم لأكثر من 500 مقدم خدمة</p>
        </div>

        <Card 
          className="border-0 rounded-2xl overflow-hidden"
          style={{
            boxShadow: '0 8px 32px rgba(139, 92, 246, 0.1)'
          }}
        >
          <CardHeader className="text-center pb-2 pt-6">
            <CardTitle className="text-xl text-foreground">
              بيانات الحساب
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              أدخل بياناتك لإنشاء حساب مقدم خدمة
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pb-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">الاسم الكامل *</Label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    placeholder="أدخل اسمك"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="pr-10 h-12 rounded-xl border-border focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-foreground">رقم الجوال *</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="05xxxxxxxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="pr-10 text-left h-12 rounded-xl border-border focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground">كلمة المرور *</Label>
                <div className="relative">
                  <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="6 أحرف على الأقل"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="pr-10 h-12 rounded-xl border-border focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-foreground">تأكيد كلمة المرور *</Label>
                <div className="relative">
                  <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="أعد إدخال كلمة المرور"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    className="pr-10 h-12 rounded-xl border-border focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl text-white font-medium"
                style={{ background: NASAQ_COLORS.gradient }}
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جاري إنشاء الحساب...
                  </>
                ) : (
                  'إنشاء الحساب'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Links */}
        <div className="text-center mt-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            لديك حساب بالفعل؟{' '}
            <Link href="/vendor/login" className="font-medium" style={{ color: NASAQ_COLORS.violet }}>
              سجل دخولك
            </Link>
          </p>
          <p className="text-xs text-muted-foreground">
            هل أنت عميل؟{' '}
            <Link href="/mahfal/login" className="font-medium" style={{ color: NASAQ_COLORS.violet }}>
              بوابة محفل للعملاء
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
