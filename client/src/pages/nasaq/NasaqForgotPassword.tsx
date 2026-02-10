import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";

/**
 * صفحة استعادة كلمة المرور - نسق
 * 
 * المميزات:
 * - إرسال Magic Link للبريد الإلكتروني
 * - تأكيد بصري عند النجاح
 * - العودة لصفحة تسجيل الدخول
 */

export default function NasaqForgotPassword() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const forgotPasswordMutation = trpc.nasaq.auth.forgotPassword.useMutation({
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "تم إرسال رابط الاستعادة!",
        description: "تحقق من بريدك الإلكتروني",
      });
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
    forgotPasswordMutation.mutate({ email });
  };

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
          <CardTitle className="text-2xl font-bold">استعادة كلمة المرور</CardTitle>
          <CardDescription>
            أدخل بريدك الإلكتروني وسنرسل لك رابط لإعادة تعيين كلمة المرور
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pr-10"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                disabled={forgotPasswordMutation.isPending}
              >
                {forgotPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جارٍ الإرسال...
                  </>
                ) : (
                  <>
                    إرسال رابط الاستعادة
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </>
                )}
              </Button>

              {/* Back to Login */}
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => navigate("/nasaq/login")}
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة لتسجيل الدخول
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
                <h3 className="text-lg font-semibold">تم إرسال الرابط بنجاح!</h3>
                <p className="text-sm text-muted-foreground">
                  تحقق من بريدك الإلكتروني <strong>{email}</strong> واتبع التعليمات لإعادة تعيين كلمة المرور.
                </p>
                <p className="text-xs text-muted-foreground">
                  إذا لم تجد الرسالة، تحقق من مجلد الرسائل غير المرغوب فيها (Spam).
                </p>
              </div>

              {/* Back to Login */}
              <Button
                variant="default"
                className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                onClick={() => navigate("/nasaq/login")}
              >
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة لتسجيل الدخول
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
