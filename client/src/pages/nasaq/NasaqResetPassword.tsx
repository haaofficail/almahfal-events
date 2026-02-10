import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Lock, ArrowRight, Eye, EyeOff, CheckCircle2 } from "lucide-react";

/**
 * صفحة إعادة تعيين كلمة المرور - نسق
 * 
 * المميزات:
 * - إعادة تعيين كلمة المرور باستخدام Token
 * - Show/Hide Password
 * - تأكيد بصري عند النجاح
 * - Auto-redirect لتسجيل الدخول
 */

export default function NasaqResetPassword() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const { toast } = useToast();

  // Extract token from URL
  const params = new URLSearchParams(searchString);
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const resetPasswordMutation = trpc.nasaq.auth.resetPassword.useMutation({
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "تم تغيير كلمة المرور بنجاح!",
        description: "جارٍ تحويلك لتسجيل الدخول...",
      });
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate("/nasaq/login");
      }, 2000);
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        title: "خطأ",
        description: "كلمة المرور غير متطابقة",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "خطأ",
        description: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
        variant: "destructive",
      });
      return;
    }

    resetPasswordMutation.mutate({ token, newPassword: password });
  };

  // Invalid token
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--nasaq-primary)] via-[var(--nasaq-primary-light)] to-[var(--nasaq-accent)] p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-destructive">رابط غير صالح</CardTitle>
            <CardDescription>
              الرابط الذي استخدمته غير صالح أو منتهي الصلاحية
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="default"
              className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
              onClick={() => navigate("/nasaq/forgot-password")}
            >
              طلب رابط جديد
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          <CardTitle className="text-2xl font-bold">إعادة تعيين كلمة المرور</CardTitle>
          <CardDescription>
            أدخل كلمة المرور الجديدة
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* New Password */}
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور الجديدة</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="pr-10 pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  يجب أن تكون كلمة المرور 6 أحرف على الأقل
                </p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirm-password">تأكيد كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    className="pr-10 pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute left-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جارٍ التغيير...
                  </>
                ) : (
                  <>
                    تغيير كلمة المرور
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              {/* Success Icon */}
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
              </div>

              {/* Success Message */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">تم تغيير كلمة المرور بنجاح!</h3>
                <p className="text-sm text-muted-foreground">
                  جارٍ تحويلك لصفحة تسجيل الدخول...
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
