import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Crown, 
  Calendar, 
  Clock, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  XCircle,
  ArrowLeft,
  Sparkles,
  Shield,
  Zap,
  Star,
  RefreshCw
} from "lucide-react";

export default function MySubscription() {
  const { user } = useAuth();
  const [isRenewing, setIsRenewing] = useState(false);

  const { data: subscription, isLoading } = trpc.subscriptions.getMySubscription.useQuery();
  const { data: plans } = trpc.subscriptions.getPlans.useQuery();
  const payments: any[] = [];

  const renewMutation = trpc.subscriptions.createSubscription.useMutation({
    onSuccess: () => {
      setIsRenewing(false);
      window.location.reload();
    },
  });

  // حساب الوقت المتبقي بدقة - يجب أن يكون قبل أي return
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalMs: 0,
  });

  useEffect(() => {
    if (!subscription?.endDate) return;

    const calculateTimeRemaining = () => {
      const end = new Date(subscription.endDate).getTime();
      const now = Date.now();
      const diff = Math.max(0, end - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining({ days, hours, minutes, seconds, totalMs: diff });
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, timeRemaining.days === 0 ? 1000 : 60000);

    return () => clearInterval(interval);
  }, [subscription?.endDate, timeRemaining.days]);

  const getDaysRemaining = () => timeRemaining.days;

  const getProgressPercentage = () => {
    if (!subscription?.startDate || !subscription?.endDate) return 0;
    const start = new Date(subscription.startDate).getTime();
    const end = new Date(subscription.endDate).getTime();
    const now = Date.now();
    const total = end - start;
    const elapsed = now - start;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  const daysRemaining = getDaysRemaining();
  const progressPercentage = getProgressPercentage();

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">يجب تسجيل الدخول</h2>
            <p className="text-gray-600 mb-4">يرجى تسجيل الدخول لعرض اشتراكك</p>
            <Link href="/auth/login">
              <Button className="w-full">تسجيل الدخول</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle2 className="w-3 h-3 ml-1" /> نشط</Badge>;
      case "trial":
        return <Badge className="bg-blue-500 hover:bg-blue-600"><Sparkles className="w-3 h-3 ml-1" /> تجريبي</Badge>;
      case "pending":
        return <Badge className="bg-amber-500 hover:bg-amber-600"><Clock className="w-3 h-3 ml-1" /> في انتظار الدفع</Badge>;
      case "expired":
        return <Badge className="bg-red-500 hover:bg-red-600"><XCircle className="w-3 h-3 ml-1" /> منتهي</Badge>;
      case "cancelled":
        return <Badge variant="secondary"><XCircle className="w-3 h-3 ml-1" /> ملغي</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // تم نقل حساب الوقت المتبقي لأعلى المكون

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" dir="rtl">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">اشتراكي</h1>
              <p className="text-sm text-gray-500">إدارة اشتراكك وعرض المدفوعات</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Subscription Card */}
          <div className="lg:col-span-2 space-y-6">
            {subscription ? (
              <>
                {/* Current Subscription */}
                <Card className="overflow-hidden">
                  <div className={`h-2 ${
                    subscription.status === "active" ? "bg-green-500" :
                    subscription.status === "trial" ? "bg-blue-500" :
                    subscription.status === "pending" ? "bg-amber-500" :
                    "bg-red-500"
                  }`} />
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-full ${
                          subscription.status === "active" ? "bg-green-100" :
                          subscription.status === "trial" ? "bg-blue-100" :
                          subscription.status === "pending" ? "bg-amber-100" :
                          "bg-red-100"
                        }`}>
                          <Crown className={`w-6 h-6 ${
                            subscription.status === "active" ? "text-green-600" :
                            subscription.status === "trial" ? "text-blue-600" :
                            subscription.status === "pending" ? "text-amber-600" :
                            "text-red-600"
                          }`} />
                        </div>
                        <div>
                          <CardTitle>{subscription.plan?.nameAr || "الخطة الأساسية"}</CardTitle>
                          <CardDescription>اشتراكك الحالي</CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(subscription.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Time Progress */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">المدة المتبقية</span>
                        <div className="font-medium text-left">
                          {timeRemaining.totalMs === 0 ? (
                            <span className="text-red-600">منتهي</span>
                          ) : timeRemaining.days > 0 ? (
                            <span>{timeRemaining.days} يوم و {timeRemaining.hours} ساعة</span>
                          ) : (
                            <span className="text-amber-600 font-bold">
                              {timeRemaining.hours}:{String(timeRemaining.minutes).padStart(2, '0')}:{String(timeRemaining.seconds).padStart(2, '0')}
                            </span>
                          )}
                        </div>
                      </div>
                      <Progress value={100 - progressPercentage} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>بداية: {new Date(subscription.startDate).toLocaleDateString("ar-SA")}</span>
                        <span>نهاية: {new Date(subscription.endDate).toLocaleDateString("ar-SA")}</span>
                      </div>
                    </div>

                    <Separator />

                    {/* Subscription Details */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">تاريخ البدء</p>
                          <p className="font-medium">{new Date(subscription.startDate).toLocaleDateString("ar-SA")}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">تاريخ الانتهاء</p>
                          <p className="font-medium">{new Date(subscription.endDate).toLocaleDateString("ar-SA")}</p>
                        </div>
                      </div>
                    </div>

                    {/* Warning for expiring soon */}
                    {daysRemaining > 0 && daysRemaining <= 7 && subscription.status === "active" && (
                      <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                        <div>
                          <p className="font-medium text-amber-800">اشتراكك على وشك الانتهاء!</p>
                          <p className="text-sm text-amber-600">متبقي {daysRemaining} يوم فقط. جدد الآن للاستمرار في الاستفادة من الميزات.</p>
                        </div>
                      </div>
                    )}

                    {/* Expired Warning */}
                    {(subscription.status === "expired" || daysRemaining === 0) && (
                      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <div>
                          <p className="font-medium text-red-800">انتهى اشتراكك</p>
                          <p className="text-sm text-red-600">جدد اشتراكك الآن لاستعادة الوصول إلى جميع الميزات.</p>
                        </div>
                      </div>
                    )}

                    {/* Pending Warning */}
                    {subscription.status === "pending" && (
                      <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <Clock className="w-5 h-5 text-amber-600" />
                        <div>
                          <p className="font-medium text-amber-800">في انتظار تأكيد الدفع</p>
                          <p className="text-sm text-amber-600">سيتم تفعيل اشتراكك تلقائياً بعد تأكيد الدفع.</p>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3">
                      {(subscription.status === "expired" || daysRemaining <= 7) && (
                        <Button 
                          className="flex-1"
                          onClick={() => {
                            setIsRenewing(true);
                            renewMutation.mutate({ planId: subscription.planId });
                          }}
                          disabled={isRenewing}
                        >
                          {isRenewing ? (
                            <>
                              <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                              جاري التجديد...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-4 h-4 ml-2" />
                              تجديد الاشتراك
                            </>
                          )}
                        </Button>
                      )}
                      <Link href="/subscriptions" className="flex-1">
                        <Button variant="outline" className="w-full">
                          <Zap className="w-4 h-4 ml-2" />
                          ترقية الخطة
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                {/* Features */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      مميزات اشتراكك
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { icon: CheckCircle2, text: "إضافة خدمات غير محدودة", active: subscription.status === "active" },
                        { icon: CheckCircle2, text: "استقبال حجوزات", active: subscription.status === "active" },
                        { icon: CheckCircle2, text: "الظهور في نتائج البحث", active: subscription.status === "active" },
                        { icon: CheckCircle2, text: "إحصائيات متقدمة", active: subscription.status === "active" },
                        { icon: CheckCircle2, text: "دعم فني أولوية", active: subscription.status === "active" },
                        { icon: CheckCircle2, text: "تقارير شهرية", active: subscription.status === "active" },
                      ].map((feature, index) => (
                        <div 
                          key={index}
                          className={`flex items-center gap-2 p-2 rounded-lg ${
                            feature.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <feature.icon className="w-4 h-4" />
                          <span className="text-sm">{feature.text}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              /* No Subscription */
              <Card>
                <CardContent className="pt-6 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Crown className="w-8 h-8 text-gray-400" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">لا يوجد اشتراك</h2>
                  <p className="text-gray-600 mb-6">اشترك الآن للوصول إلى جميع الميزات</p>
                  <Link href="/subscriptions">
                    <Button size="lg" className="w-full max-w-xs">
                      <Sparkles className="w-4 h-4 ml-2" />
                      اختر خطتك الآن
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Payment History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  سجل المدفوعات
                </CardTitle>
                <CardDescription>جميع عمليات الدفع الخاصة بك</CardDescription>
              </CardHeader>
              <CardContent>
                {payments && payments.length > 0 ? (
                  <div className="space-y-3">
                    {payments.map((payment: any) => (
                      <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${
                            payment.status === "completed" ? "bg-green-100" :
                            payment.status === "pending" ? "bg-amber-100" :
                            "bg-red-100"
                          }`}>
                            <CreditCard className={`w-4 h-4 ${
                              payment.status === "completed" ? "text-green-600" :
                              payment.status === "pending" ? "text-amber-600" :
                              "text-red-600"
                            }`} />
                          </div>
                          <div>
                            <p className="font-medium">{payment.planName || "اشتراك"}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(payment.createdAt).toLocaleDateString("ar-SA")}
                            </p>
                          </div>
                        </div>
                        <div className="text-left">
                          <p className="font-bold">{payment.amount} ر.س</p>
                          <Badge variant={
                            payment.status === "completed" ? "default" :
                            payment.status === "pending" ? "secondary" :
                            "destructive"
                          } className="text-xs">
                            {payment.status === "completed" ? "مكتمل" :
                             payment.status === "pending" ? "معلق" : "فشل"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>لا توجد مدفوعات سابقة</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">ملخص سريع</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">الحالة</span>
                  {subscription ? getStatusBadge(subscription.status) : <Badge variant="outline">غير مشترك</Badge>}
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">الوقت المتبقي</span>
                  <div className="text-left">
                    {timeRemaining.totalMs === 0 ? (
                      <span className="font-bold text-lg text-red-600">0</span>
                    ) : timeRemaining.days > 0 ? (
                      <div>
                        <span className="font-bold text-lg">{timeRemaining.days}</span>
                        <span className="text-sm text-gray-500 mr-1">يوم</span>
                      </div>
                    ) : (
                      <div className="text-amber-600">
                        <span className="font-bold">{timeRemaining.hours}</span>
                        <span className="text-xs">س</span>
                        <span className="font-bold mr-1">{timeRemaining.minutes}</span>
                        <span className="text-xs">د</span>
                      </div>
                    )}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">الخطة</span>
                  <span className="font-medium">{subscription?.plan?.nameAr || "-"}</span>
                </div>
              </CardContent>
            </Card>

            {/* Upgrade Promo */}
            {subscription && subscription.status === "active" && (
              <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                <CardContent className="pt-6">
                  <Star className="w-8 h-8 mb-3" />
                  <h3 className="font-bold text-lg mb-2">ترقية للخطة المميزة</h3>
                  <p className="text-sm opacity-90 mb-4">احصل على مميزات إضافية وظهور أفضل في السوق</p>
                  <Link href="/subscriptions">
                    <Button variant="secondary" className="w-full">
                      اكتشف المزيد
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Help */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-bold mb-2">تحتاج مساعدة؟</h3>
                <p className="text-sm text-gray-500 mb-4">فريق الدعم متاح لمساعدتك في أي وقت</p>
                <Button variant="outline" className="w-full">
                  تواصل معنا
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
