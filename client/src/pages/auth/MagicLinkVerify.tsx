/**
 * Magic Link Verify Page
 * صفحة التحقق من رابط الدخول السحري
 */

import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, Sparkles, ArrowLeft } from "lucide-react";

type VerifyStatus = "loading" | "success" | "error" | "requires_phone";

export default function MagicLinkVerify() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const [status, setStatus] = useState<VerifyStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [userData, setUserData] = useState<{
    id: number;
    email: string | null;
    name?: string | null;
    role: string;
  } | null>(null);

  const verifyMagicLink = trpc.magicLink.verifyMagicLink.useMutation({
    onSuccess: (data) => {
      setUserData(data.user);
      
      if (data.requiresPhone) {
        setStatus("requires_phone");
        // الانتقال لصفحة إدخال رقم الجوال
        setTimeout(() => {
          navigate("/auth/complete-profile");
        }, 2000);
      } else {
        setStatus("success");
        // الانتقال للصفحة الرئيسية حسب الدور
        setTimeout(() => {
          if (data.user.role === "admin") {
            navigate("/admin");
          } else if (data.user.role === "provider") {
            navigate("/vendor");
          } else {
            navigate("/");
          }
        }, 2000);
      }
    },
    onError: (error) => {
      setStatus("error");
      setErrorMessage(error.message);
    },
  });

  useEffect(() => {
    // استخراج التوكن من URL
    const params = new URLSearchParams(searchString);
    const token = params.get("token");

    if (!token) {
      setStatus("error");
      setErrorMessage("رابط غير صالح - التوكن مفقود");
      return;
    }

    // التحقق من الرابط
    verifyMagicLink.mutate({ token });
  }, [searchString]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center p-4">
      {/* خلفية زخرفية */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative z-10 bg-white/95 backdrop-blur-sm shadow-2xl border-0">
        <CardHeader className="text-center pb-2">
          {/* شعار */}
          <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {status === "loading" && (
            <div className="text-center space-y-4">
              <Loader2 className="w-16 h-16 text-purple-600 animate-spin mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-gray-900">جاري التحقق...</h3>
                <p className="text-gray-600 mt-2">يرجى الانتظار قليلاً</p>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">تم تسجيل الدخول بنجاح!</h3>
                <p className="text-gray-600 mt-2">
                  مرحباً {userData?.name || userData?.email}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  جاري تحويلك...
                </p>
              </div>
            </div>
          )}

          {status === "requires_phone" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-purple-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">تم التحقق بنجاح!</h3>
                <p className="text-gray-600 mt-2">
                  يرجى إكمال ملفك الشخصي بإضافة رقم الجوال
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  جاري تحويلك...
                </p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">فشل التحقق</h3>
                <p className="text-gray-600 mt-2">{errorMessage}</p>
              </div>
              <div className="space-y-3 pt-4">
                <Button
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                  onClick={() => navigate("/auth/magic-login")}
                >
                  طلب رابط جديد
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/login")}
                >
                  <ArrowLeft className="w-4 h-4 ml-2" />
                  العودة لتسجيل الدخول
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
