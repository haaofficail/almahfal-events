import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Phone, Lock, ArrowRight, ShieldCheck, Eye, EyeOff } from "lucide-react";

/**
 * صفحة تسجيل دخول نسق - UI/UX احترافي كامل
 * 
 * المميزات:
 * - تسجيل دخول بالبريد الإلكتروني
 * - تسجيل دخول بالجوال (بدون OTP)
 * - تسجيل حساب جديد
 * - Remember Me
 * - Forgot Password
 * - Auto-redirect بعد التسجيل/تسجيل الدخول
 */

export default function NasaqLogin() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Login State
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Register State
  const [registerBusinessName, setRegisterBusinessName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  // Login Mutations
  const loginMutation = trpc.nasaq.auth.login.useMutation({
    onSuccess: () => {
      toast({
        title: "مرحباً بك!",
        description: "تم تسجيل الدخول بنجاح",
      });
      navigate("/nasaq/dashboard");
    },
    onError: (error) => {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const loginWithPhoneMutation = trpc.nasaq.auth.loginWithPhone.useMutation({
    onSuccess: () => {
      toast({
        title: "مرحباً بك!",
        description: "تم تسجيل الدخول بنجاح",
      });
      navigate("/nasaq/dashboard");
    },
    onError: (error) => {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Register Mutation
  const registerMutation = trpc.nasaq.auth.register.useMutation({
    onSuccess: () => {
      toast({
        title: "تم إنشاء الحساب بنجاح!",
        description: "جارٍ تحويلك إلى لوحة التحكم...",
      });
      // Auto-redirect (backend already created session)
      navigate("/nasaq/dashboard");
    },
    onError: (error) => {
      toast({
        title: "خطأ في إنشاء الحساب",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (loginMethod === "email") {
      loginMutation.mutate({
        email: loginEmail,
        password: loginPassword,
        rememberMe,
      });
    } else {
      loginWithPhoneMutation.mutate({
        phone: loginPhone,
        password: loginPassword,
        rememberMe,
      });
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();

    registerMutation.mutate({
      businessName: registerBusinessName,
      email: registerEmail,
      password: registerPassword,
      phone: registerPhone,
    });
  };

  const isLoading = loginMutation.isPending || loginWithPhoneMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--nasaq-primary)] via-[var(--nasaq-primary-light)] to-[var(--nasaq-accent)] p-4">
      {/* خلفية ديناميكية */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.08),transparent_50%)]"></div>

      <Card className="w-full max-w-md shadow-2xl relative z-10">
        <CardHeader className="space-y-1 text-center">
          {/* شعار نسق */}
          <div className="flex justify-center mb-4">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/PkRYyLenWeEWbSyx.png" 
              alt="نسق" 
              className="h-20 w-auto object-contain drop-shadow-2xl" 
            />
          </div>
          <CardTitle className="text-2xl font-bold">نسق للموردين</CardTitle>
          <CardDescription>منصة إدارة الخدمات والحجوزات</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">تسجيل الدخول</TabsTrigger>
              <TabsTrigger value="register">حساب جديد</TabsTrigger>
            </TabsList>

            {/* Login Tab */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Login Method Toggle */}
                <div className="flex gap-2 mb-4">
                  <Button
                    type="button"
                    variant={loginMethod === "email" ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => setLoginMethod("email")}
                  >
                    <Mail className="w-4 h-4 ml-2" />
                    بريد إلكتروني
                  </Button>
                  <Button
                    type="button"
                    variant={loginMethod === "phone" ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => setLoginMethod("phone")}
                  >
                    <Phone className="w-4 h-4 ml-2" />
                    جوال
                  </Button>
                </div>

                {/* Email Login */}
                {loginMethod === "email" && (
                  <div className="space-y-2">
                    <Label htmlFor="login-email">البريد الإلكتروني</Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="example@company.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                        className="pr-10"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}

                {/* Phone Login */}
                {loginMethod === "phone" && (
                  <div className="space-y-2">
                    <Label htmlFor="login-phone">رقم الجوال</Label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="login-phone"
                        type="tel"
                        placeholder="05xxxxxxxx"
                        value={loginPhone}
                        onChange={(e) => setLoginPhone(e.target.value)}
                        required
                        className="pr-10"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="login-password">كلمة المرور</Label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      className="pr-10 pl-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute left-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id="remember-me"
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    />
                    <Label htmlFor="remember-me" className="text-sm cursor-pointer">
                      تذكرني (90 يوم)
                    </Label>
                  </div>

                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="p-0 h-auto text-[var(--nasaq-primary)]"
                    onClick={() => navigate("/nasaq/forgot-password")}
                  >
                    نسيت كلمة المرور؟
                  </Button>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جارٍ تسجيل الدخول...
                    </>
                  ) : (
                    <>
                      تسجيل الدخول
                      <ArrowRight className="w-4 h-4 mr-2" />
                    </>
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* Register Tab */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                {/* Business Name */}
                <div className="space-y-2">
                  <Label htmlFor="register-business-name">اسم المنشأة</Label>
                  <Input
                    id="register-business-name"
                    type="text"
                    placeholder="شركة الخدمات المتميزة"
                    value={registerBusinessName}
                    onChange={(e) => setRegisterBusinessName(e.target.value)}
                    required
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="register-email">البريد الإلكتروني</Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="example@company.com"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      required
                      className="pr-10"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="register-phone">رقم الجوال</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="register-phone"
                      type="tel"
                      placeholder="05xxxxxxxx"
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      required
                      className="pr-10"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="register-password">كلمة المرور</Label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="register-password"
                      type={showRegisterPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      required
                      minLength={6}
                      className="pr-10 pl-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="absolute left-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    يجب أن تكون كلمة المرور 6 أحرف على الأقل
                  </p>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جارٍ إنشاء الحساب...
                    </>
                  ) : (
                    <>
                      إنشاء حساب
                      <ArrowRight className="w-4 h-4 mr-2" />
                    </>
                  )}
                </Button>

                {/* Terms */}
                <p className="text-xs text-center text-muted-foreground">
                  بإنشاء حساب، أنت توافق على{" "}
                  <a href="/terms" className="text-[var(--nasaq-primary)] hover:underline">
                    الشروط والأحكام
                  </a>
                </p>
              </form>
            </TabsContent>
          </Tabs>

          {/* Back to Home */}
          <div className="mt-6 text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/nasaq")}
              className="text-muted-foreground"
            >
              العودة إلى الصفحة الرئيسية
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
