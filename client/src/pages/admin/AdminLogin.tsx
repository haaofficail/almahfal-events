/**
 * Admin Login Page - صفحة دخول الأدمن
 * تسجيل الدخول عبر Email + Password (بسيط بدون تحقق)
 */

import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, Mail, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { usePortalTheme } from "@/themes";

export default function AdminLogin() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setPortal } = usePortalTheme();

  // تطبيق ثيم الأدمن على صفحة تسجيل الدخول
  useEffect(() => {
    setPortal('admin');
  }, [setPortal]);

  // إذا كان المستخدم مسجل دخول وأدمن → توجيه مباشر
  useEffect(() => {
    if (!loading && user) {
      if (user.role?.toLowerCase() === "admin") {
        setLocation("/admin/dashboard");
      }
    }
  }, [user, loading, setLocation]);

  // tRPC mutation
  const loginMutation = (trpc as any).authSimple.loginWithEmailPassword.useMutation({
    onSuccess: (data: any) => {
      if (data.user.role?.toLowerCase() !== "admin") {
        toast.error("هذه البوابة مخصصة للمدراء فقط");
        return;
      }
      toast.success("مرحباً بك مدير النظام");
      window.location.href = "/admin/dashboard";
    },
    onError: (error: any) => {
      toast.error(error.message || "خطأ في تسجيل الدخول");
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("الرجاء إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }

    if (!email.includes("@")) {
      toast.error("الرجاء إدخال بريد إلكتروني صحيح");
      return;
    }

    loginMutation.mutate({ email, password });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  // إذا مسجل دخول لكن ليس أدمن
  if (user && user.role?.toLowerCase() !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4" dir="rtl">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
              <Shield className="w-8 h-8 text-red-500" />
            </div>
            <CardTitle className="text-2xl">غير مصرح</CardTitle>
            <CardDescription>
              هذه البوابة مخصصة للمدراء فقط
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setLocation("/")}
              variant="outline"
              className="w-full"
            >
              <ArrowLeft className="ml-2 h-4 w-4" />
              العودة للصفحة الرئيسية
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-[var(--admin-primary)]/10 flex items-center justify-center">
            <Shield className="w-8 h-8 text-[var(--admin-primary)]" />
          </div>
          <CardTitle className="text-2xl">تسجيل دخول الأدمن</CardTitle>
          <CardDescription>
            أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى لوحة التحكم
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pr-10"
                  dir="ltr"
                  disabled={loginMutation.isPending}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  disabled={loginMutation.isPending}
                />
              </div>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              className="w-full bg-[var(--admin-primary)] hover:bg-[var(--admin-primary)]/90"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  جاري تسجيل الدخول...
                </>
              ) : (
                "تسجيل الدخول"
              )}
            </Button>

            {/* Back Button */}
            <Button
              type="button"
              onClick={() => setLocation("/")}
              variant="outline"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              <ArrowLeft className="ml-2 h-4 w-4" />
              العودة للصفحة الرئيسية
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
