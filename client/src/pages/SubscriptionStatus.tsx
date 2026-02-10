import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  CheckCircle, XCircle, Clock, Crown, Zap, 
  Calendar, TrendingUp, ArrowRight, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";

export default function SubscriptionStatus() {
  const { user } = useAuth();
  
  // جلب حالة الاشتراك
  const { data: subscription, isLoading } = trpc.subscriptions.getMySubscription.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[var(--mahfal-primary)] mx-auto mb-4" />
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const isActive = subscription?.isActive || false;
  const isTrial = subscription?.status === "trial";
  const isExpired = subscription?.isExpired || false;
  const daysRemaining = subscription?.daysRemaining || 0;

  const statusConfig = {
    trial: {
      icon: Zap,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      label: "تجربة مجانية",
    },
    active: {
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      label: "نشط",
    },
    expired: {
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      label: "منتهي",
    },
  };

  const currentStatus = isExpired ? "expired" : (isTrial ? "trial" : "active");
  const StatusIcon = statusConfig[currentStatus].icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" dir="rtl">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">حالة الاشتراك</h1>
              <p className="text-gray-600 mt-1">مرحباً، {user?.name}</p>
            </div>
            <Link href="/">
              <Button variant="outline" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Status Card */}
          <Card className={`border-2 ${statusConfig[currentStatus].borderColor}`}>
            <CardHeader className={statusConfig[currentStatus].bgColor}>
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-full ${statusConfig[currentStatus].bgColor} border-2 ${statusConfig[currentStatus].borderColor} flex items-center justify-center`}>
                  <StatusIcon className={`w-8 h-8 ${statusConfig[currentStatus].color}`} />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-2xl">
                    {statusConfig[currentStatus].label}
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    {isExpired 
                      ? "انتهت صلاحية اشتراكك. قم بالترقية للاستمرار."
                      : isTrial
                      ? `لديك ${toArabicNumber(daysRemaining)} ${daysRemaining === 1 ? 'يوم' : 'أيام'} متبقية في التجربة المجانية`
                      : `اشتراكك نشط. ${toArabicNumber(daysRemaining)} ${daysRemaining === 1 ? 'يوم' : 'أيام'} متبقية`
                    }
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              <div className="grid md:grid-cols-3 gap-6">
                {/* Plan Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Crown className="w-4 h-4" />
                    <span className="text-sm font-medium">الباقة</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {subscription?.planNameAr || subscription?.planName || "غير محدد"}
                  </p>
                </div>

                {/* Start Date */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm font-medium">تاريخ البدء</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {subscription?.startDate 
                      ? new Date(subscription.startDate).toLocaleDateString('ar-SA', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })
                      : "-"
                    }
                  </p>
                </div>

                {/* End Date */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-medium">تاريخ الانتهاء</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {subscription?.endDate 
                      ? new Date(subscription.endDate).toLocaleDateString('ar-SA', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })
                      : "-"
                    }
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              {!isExpired && subscription?.trialDurationDays && (
                <div className="mt-6">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>التقدم</span>
                    <span>{toArabicNumber(Math.round((daysRemaining / subscription.trialDurationDays) * 100))}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${
                        daysRemaining > 7 ? 'bg-green-500' : 
                        daysRemaining > 3 ? 'bg-yellow-500' : 
                        'bg-red-500'
                      }`}
                      style={{ width: `${Math.round((daysRemaining / subscription.trialDurationDays) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upgrade CTA */}
          {(isTrial || isExpired) && (
            <Card className="border-2 border-[var(--mahfal-primary)] bg-gradient-to-br from-[var(--mahfal-primary)]/5 to-[var(--mahfal-primary)]/10">
              <CardContent className="pt-6">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {isExpired ? "قم بتجديد اشتراكك" : "ترقية إلى باقة مدفوعة"}
                    </h3>
                    <p className="text-gray-600">
                      {isExpired 
                        ? "اشتراكك منتهي. قم بالترقية للوصول الكامل لجميع الميزات."
                        : "استمتع بجميع الميزات المتقدمة بدون حدود."
                      }
                    </p>
                  </div>
                  <Button 
                    size="lg" 
                    className="bg-[var(--mahfal-primary)] hover:bg-[var(--color-primary)] flex-shrink-0"
                    onClick={() => {
                      // TODO: Redirect to pricing/upgrade page
                      alert("سيتم إضافة صفحة الترقية قريباً");
                    }}
                  >
                    <Crown className="w-5 h-5 ml-2" />
                    ترقية الآن
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Features List */}
          {subscription?.planFeatures && (
            <Card>
              <CardHeader>
                <CardTitle>ميزات الباقة</CardTitle>
                <CardDescription>الميزات المتاحة في باقتك الحالية</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {JSON.parse(subscription.planFeatures).map((feature: string, index: number) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* No Subscription */}
          {!subscription && (
            <Card className="border-2 border-yellow-200 bg-yellow-50">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <XCircle className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    لا يوجد اشتراك نشط
                  </h3>
                  <p className="text-gray-600 mb-6">
                    يرجى التواصل مع الإدارة لتفعيل اشتراكك
                  </p>
                  <Link href="/">
                    <Button variant="outline">
                      العودة للرئيسية
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
