/**
 * Magic Link Login Page
 * صفحة تسجيل الدخول عبر رابط الإيميل السحري
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Sparkles, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";

export default function MagicLinkLogin() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const sendMagicLink = trpc.magicLink.sendMagicLink.useMutation({
    onSuccess: (data) => {
      setSent(true);
      setSentEmail(email);
      toast.success(data.message);
      
      // للتطوير فقط - عرض الرابط في الكونسول
      if (data.debugUrl) {
        console.log("🔗 Magic Link:", data.debugUrl);
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("يرجى إدخال البريد الإلكتروني");
      return;
    }
    sendMagicLink.mutate({ email: email.trim() });
  };

  const handleResend = () => {
    sendMagicLink.mutate({ email: sentEmail });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center p-4">
      {/* خلفية زخرفية */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative z-10 bg-white/95 backdrop-blur-sm shadow-2xl border-0">
        <CardHeader className="text-center pb-2">
          {/* شعار */}
          <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          
          <CardTitle className="text-2xl font-bold text-gray-900">
            {sent ? "تم إرسال الرابط" : "تسجيل الدخول"}
          </CardTitle>
          <CardDescription className="text-gray-600">
            {sent 
              ? "تحقق من بريدك الإلكتروني للدخول"
              : "أدخل بريدك الإلكتروني لاستلام رابط الدخول"
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700">
                  البريد الإلكتروني
                </Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-10 text-left"
                    dir="ltr"
                    disabled={sendMagicLink.isPending}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white h-12 text-lg font-medium"
                disabled={sendMagicLink.isPending}
              >
                {sendMagicLink.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري الإرسال...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5 ml-2" />
                    إرسال رابط الدخول
                  </>
                )}
              </Button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">أو</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full h-12"
                onClick={() => navigate("/login")}
              >
                <ArrowLeft className="w-5 h-5 ml-2" />
                الدخول برقم الجوال
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* أيقونة النجاح */}
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
              </div>

              {/* معلومات الإرسال */}
              <div className="text-center space-y-2">
                <p className="text-gray-600">
                  تم إرسال رابط الدخول إلى:
                </p>
                <p className="font-medium text-gray-900 text-lg" dir="ltr">
                  {sentEmail}
                </p>
              </div>

              {/* تعليمات */}
              <div className="bg-purple-50 rounded-xl p-4 space-y-2">
                <p className="text-sm text-purple-800 font-medium">
                  📧 تحقق من صندوق الوارد
                </p>
                <p className="text-sm text-purple-700">
                  اضغط على الرابط في الرسالة للدخول مباشرة. الرابط صالح لمدة 15 دقيقة فقط.
                </p>
              </div>

              {/* أزرار */}
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full h-12"
                  onClick={handleResend}
                  disabled={sendMagicLink.isPending}
                >
                  {sendMagicLink.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    "إعادة إرسال الرابط"
                  )}
                </Button>

                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setSent(false);
                    setEmail("");
                  }}
                >
                  استخدام بريد إلكتروني آخر
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* نص حقوق الملكية */}
      <div className="absolute bottom-4 text-center text-white/60 text-sm">
        © {new Date().getFullYear()} محفل - جميع الحقوق محفوظة
      </div>
    </div>
  );
}
