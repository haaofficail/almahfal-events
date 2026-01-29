/**
 * Complete Profile Page
 * صفحة إكمال الملف الشخصي - إدخال رقم الجوال الإلزامي
 */

import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Phone, Sparkles, Loader2, Shield, CheckCircle2 } from "lucide-react";

export default function CompleteProfile() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [phone, setPhone] = useState("");

  // التحقق من حالة رقم الجوال
  const phoneStatus = trpc.magicLink.checkPhoneStatus.useQuery(undefined, {
    enabled: !!user,
  });

  // حفظ رقم الجوال
  const savePhone = trpc.magicLink.savePhone.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ رقم الجوال بنجاح");
      // الانتقال للصفحة الرئيسية حسب الدور
      setTimeout(() => {
        if (user?.role === "admin") {
          navigate("/admin");
        } else if (user?.role === "provider") {
          navigate("/vendor");
        } else {
          navigate("/");
        }
      }, 1000);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // إذا كان المستخدم لديه رقم جوال بالفعل، انتقل للصفحة الرئيسية
  useEffect(() => {
    if (phoneStatus.data?.hasPhone) {
      if (user?.role === "admin") {
        navigate("/admin");
      } else if (user?.role === "provider") {
        navigate("/vendor");
      } else {
        navigate("/");
      }
    }
  }, [phoneStatus.data, user, navigate]);

  // إذا لم يكن هناك مستخدم، انتقل لصفحة تسجيل الدخول
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth/magic-login");
    }
  }, [authLoading, user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // تنسيق رقم الجوال
    let formattedPhone = phone.replace(/\s/g, "");
    
    // إذا بدأ بـ 05، أضف 966
    if (formattedPhone.startsWith("05")) {
      formattedPhone = "966" + formattedPhone.substring(1);
    } else if (formattedPhone.startsWith("5") && formattedPhone.length === 9) {
      formattedPhone = "966" + formattedPhone;
    } else if (formattedPhone.startsWith("+966")) {
      formattedPhone = formattedPhone.substring(1);
    }

    if (formattedPhone.length < 12) {
      toast.error("رقم الجوال غير صحيح");
      return;
    }

    savePhone.mutate({ phone: formattedPhone });
  };

  if (authLoading || phoneStatus.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-white animate-spin" />
      </div>
    );
  }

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
            أكمل ملفك الشخصي
          </CardTitle>
          <CardDescription className="text-gray-600">
            أضف رقم جوالك للاستمرار في استخدام محفل
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {/* رسالة ترحيب */}
          {user && (
            <div className="bg-purple-50 rounded-xl p-4 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-purple-800 font-medium">
                  مرحباً بك في محفل!
                </p>
                <p className="text-xs text-purple-600" dir="ltr">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-gray-700">
                رقم الجوال <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="05xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pr-10 text-left"
                  dir="ltr"
                  disabled={savePhone.isPending}
                />
              </div>
              <p className="text-xs text-gray-500">
                رقم الجوال مطلوب لإتمام الحجوزات والتواصل
              </p>
            </div>

            {/* ملاحظة الأمان */}
            <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
              <Shield className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-700 font-medium">
                  خصوصيتك مهمة لنا
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  لن نشارك رقم جوالك مع أي طرف ثالث. سيُستخدم فقط للتواصل بخصوص حجوزاتك.
                </p>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white h-12 text-lg font-medium"
              disabled={savePhone.isPending}
            >
              {savePhone.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                "حفظ والمتابعة"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* نص حقوق الملكية */}
      <div className="absolute bottom-4 text-center text-white/60 text-sm">
        © {new Date().getFullYear()} محفل - جميع الحقوق محفوظة
      </div>
    </div>
  );
}
