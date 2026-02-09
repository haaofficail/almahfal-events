/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة التسجيل - تصميم فاخر مبسط
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تسجيل مباشر بدون تحقق OTP (سياسة مؤقتة)
 * تصميم يعكس هوية محفل الفاخرة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Phone, Lock, Eye, EyeOff, User, Loader2, Building2, UserCircle, Sparkles, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/contexts/ToastContext";

export default function MahfalRegister() {
  const [, setLocation] = useLocation();
  const toast = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"user" | "provider">("user");

  // تسجيل حساب جديد مباشرة بدون OTP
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

  // إنشاء الحساب مباشرة
  const handleRegister = () => {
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
    registerMutation.mutate({
      name,
      phone: formatPhone(phone),
      password,
      role,
    });
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at top, var(--mahfal-bg-dark) 0%, var(--mahfal-bg-darker) 50%, black 100%)'
      }}
      dir="rtl"
    >
      {/* خلفية زخرفية متحركة */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-[var(--mahfal-primary-hover)]/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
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
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--mahfal-gold)] to-[var(--mahfal-primary-hover)] rounded-2xl blur-lg opacity-50" />
              <div className="relative w-16 h-16 bg-gradient-to-br from-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary-hover)] rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-3xl font-bold text-[var(--mahfal-gold)]">م</span>
                <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-[var(--mahfal-gold)] animate-pulse" />
              </div>
            </div>
          </div>

          {/* العنوان */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">إنشاء حساب جديد</h1>
            <p className="text-sm text-white/60">انضم إلى محفل - منصة الفعاليات الفاخرة</p>
          </div>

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
                      ? "border-[var(--mahfal-primary-hover)] bg-[var(--mahfal-primary-hover)]/20"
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
                      ? "border-[var(--mahfal-primary-hover)] bg-[var(--mahfal-primary-hover)]/20"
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
              onClick={handleRegister}
              disabled={registerMutation.isPending}
              className="w-full bg-gradient-to-r from-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary-hover)] hover:from-[var(--mahfal-primary-hover)] hover:to-[var(--mahfal-primary)] text-white h-12 font-medium shadow-lg hover:shadow-xl transition-all"
            >
              {registerMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "إنشاء الحساب"
              )}
            </Button>
          </div>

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
