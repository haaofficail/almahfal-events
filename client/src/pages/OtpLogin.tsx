/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل الدخول بـ OTP
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Phone, Shield, ArrowRight, Loader2, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

// ============================================
// تحويل الأرقام العربية للإنجليزية
// ============================================
function toEnglishNumbers(str: string): string {
  const arabicNumerals = "٠١٢٣٤٥٦٧٨٩";
  let result = str;
  for (let i = 0; i < 10; i++) {
    result = result.replace(new RegExp(arabicNumerals[i], "g"), i.toString());
  }
  return result;
}

// ============================================
// المكون الرئيسي
// ============================================
export default function OtpLogin() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(0);
  const [isDemo, setIsDemo] = useState(false);
  const [demoCode, setDemoCode] = useState("");
  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // tRPC mutations
  const sendOtpMutation = trpc.otp.send.useMutation();
  const verifyOtpMutation = trpc.otp.verify.useMutation();
  const otpStatus = trpc.otp.status.useQuery();

  // ============================================
  // العداد التنازلي
  // ============================================
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // ============================================
  // إرسال OTP
  // ============================================
  const handleSendOtp = async () => {
    const cleanPhone = toEnglishNumbers(phone.replace(/[\s\-]/g, ""));
    
    if (!cleanPhone || cleanPhone.length < 9) {
      toast.error("الرجاء إدخال رقم جوال صحيح");
      return;
    }

    try {
      const result = await sendOtpMutation.mutateAsync({ phone: cleanPhone });
      
      if (result.success) {
        setStep("otp");
        setCountdown(90);
        setIsDemo(result.isDemo || false);
        
        // استخراج الكود من رسالة الديمو
        if (result.isDemo && result.message.includes("رمز التحقق:")) {
          const code = result.message.match(/\d{6}/)?.[0] || "";
          setDemoCode(code);
        }
        
        toast.success(result.message);
        
        // التركيز على أول حقل OTP
        setTimeout(() => otpInputsRef.current[0]?.focus(), 100);
      } else {
        toast.error(result.message);
      }
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ في إرسال الرمز");
    }
  };

  // ============================================
  // التحقق من OTP
  // ============================================
  const handleVerifyOtp = async () => {
    const otpCode = otp.join("");
    
    if (otpCode.length !== 6) {
      toast.error("الرجاء إدخال رمز التحقق كاملاً");
      return;
    }

    const cleanPhone = toEnglishNumbers(phone.replace(/[\s\-]/g, ""));

    try {
      const result = await verifyOtpMutation.mutateAsync({
        phone: cleanPhone,
        code: otpCode,
      });

      if (result.success) {
        toast.success(result.message);
        
        // التوجيه حسب الدور
        const userData = (result as any).user;
        if (userData) {
          switch (userData.role) {
            case "admin":
              setLocation("/admin");
              break;
            case "vendor":
              setLocation("/vendor");
              break;
            default:
              setLocation("/");
          }
        } else {
          setLocation("/");
        }
      } else {
        toast.error(result.message);
        // مسح الـ OTP عند الخطأ
        setOtp(["", "", "", "", "", ""]);
        otpInputsRef.current[0]?.focus();
      }
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ في التحقق");
      setOtp(["", "", "", "", "", ""]);
      otpInputsRef.current[0]?.focus();
    }
  };

  // ============================================
  // التعامل مع إدخال OTP
  // ============================================
  const handleOtpChange = (index: number, value: string) => {
    // تحويل الأرقام العربية
    const englishValue = toEnglishNumbers(value);
    
    // قبول رقم واحد فقط
    if (englishValue.length > 1) {
      // إذا تم لصق كود كامل
      const pastedCode = englishValue.slice(0, 6).split("");
      const newOtp = [...otp];
      pastedCode.forEach((digit, i) => {
        if (i < 6 && /^\d$/.test(digit)) {
          newOtp[i] = digit;
        }
      });
      setOtp(newOtp);
      
      // التركيز على آخر حقل أو التحقق تلقائياً
      if (pastedCode.length >= 6) {
        otpInputsRef.current[5]?.focus();
      }
      return;
    }

    if (englishValue && !/^\d$/.test(englishValue)) return;

    const newOtp = [...otp];
    newOtp[index] = englishValue;
    setOtp(newOtp);

    // الانتقال للحقل التالي
    if (englishValue && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
    if (e.key === "Enter" && otp.join("").length === 6) {
      handleVerifyOtp();
    }
  };

  // ============================================
  // إعادة الإرسال
  // ============================================
  const handleResend = () => {
    if (countdown > 0) return;
    setOtp(["", "", "", "", "", ""]);
    handleSendOtp();
  };

  // ============================================
  // العودة لإدخال الرقم
  // ============================================
  const handleBack = () => {
    setStep("phone");
    setOtp(["", "", "", "", "", ""]);
    setCountdown(0);
    setIsDemo(false);
    setDemoCode("");
  };

  // ============================================
  // الواجهة
  // ============================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="text-center pb-2">
          {/* شعار محفل */}
          <div className="mx-auto mb-4">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/yEZfYUmZWDexKVEZ.png" 
              alt="محفل®" 
              className="h-16 w-auto mx-auto"
              onError={(e) => {
                // في حالة عدم وجود الشعار، استخدم النص
                (e.target as HTMLImageElement).style.display = 'none';
                const parent = (e.target as HTMLImageElement).parentElement;
                if (parent) {
                  parent.innerHTML = '<div class="w-16 h-16 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gradient-end)] rounded-2xl flex items-center justify-center shadow-lg"><span class="text-white text-2xl font-bold">م</span></div>';
                }
              }}
            />
          </div>
          
          <CardTitle className="text-2xl font-bold text-gray-900">
            {step === "phone" ? "تسجيل الدخول" : "رمز التحقق"}
          </CardTitle>
          <CardDescription className="text-gray-600">
            {step === "phone" 
              ? "أدخل رقم جوالك لتسجيل الدخول أو إنشاء حساب جديد"
              : `تم إرسال رمز التحقق إلى ${phone}`
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === "phone" ? (
            // ============================================
            // مرحلة إدخال رقم الجوال
            // ============================================
            <div className="space-y-4">
              <div className="relative">
                <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="tel"
                  placeholder="05xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                  className="pr-10 text-lg h-12 text-right"
                  dir="ltr"
                />
              </div>

              <Button
                onClick={handleSendOtp}
                disabled={sendOtpMutation.isPending || !phone}
                className="w-full h-12 text-lg bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]"
              >
                {sendOtpMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin ml-2" />
                ) : (
                  <ArrowRight className="h-5 w-5 ml-2" />
                )}
                إرسال رمز التحقق
              </Button>

              {/* حالة النظام */}
              {otpStatus.data && !otpStatus.data.smsConfigured && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>وضع الديمو - سيظهر الرمز في الرسالة</span>
                </div>
              )}
            </div>
          ) : (
            // ============================================
            // مرحلة إدخال OTP
            // ============================================
            <div className="space-y-6">
              {/* رمز الديمو */}
              {isDemo && demoCode && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
                  <Shield className="h-4 w-4 flex-shrink-0" />
                  <span>رمز التحقق (ديمو): <strong className="font-mono">{demoCode}</strong></span>
                </div>
              )}

              {/* حقول OTP */}
              <div className="flex justify-center gap-2" dir="ltr">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={(el) => { otpInputsRef.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-12 h-14 text-center text-2xl font-bold border-2 focus:border-[var(--mahfal-primary)]"
                  />
                ))}
              </div>

              {/* العداد التنازلي */}
              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-gray-500">
                    صالح لمدة <span className="font-bold text-[var(--mahfal-primary)]">{countdown}</span> ثانية
                  </p>
                ) : (
                  <p className="text-red-500">انتهت صلاحية الرمز</p>
                )}
              </div>

              {/* أزرار */}
              <div className="space-y-3">
                <Button
                  onClick={handleVerifyOtp}
                  disabled={verifyOtpMutation.isPending || otp.join("").length !== 6}
                  className="w-full h-12 text-lg bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]"
                >
                  {verifyOtpMutation.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin ml-2" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 ml-2" />
                  )}
                  تأكيد
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleResend}
                    disabled={countdown > 0 || sendOtpMutation.isPending}
                    className="flex-1"
                  >
                    <RefreshCw className="h-4 w-4 ml-2" />
                    إعادة الإرسال
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleBack}
                    className="flex-1"
                  >
                    تغيير الرقم
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* معلومات إضافية */}
          <div className="text-center text-xs text-gray-400 pt-4 border-t">
            <p>بتسجيل الدخول، أنت توافق على</p>
            <p>
              <a href="/terms" className="text-[var(--mahfal-primary)] hover:underline">شروط الاستخدام</a>
              {" و "}
              <a href="/privacy" className="text-[var(--mahfal-primary)] hover:underline">سياسة الخصوصية</a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
