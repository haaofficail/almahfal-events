import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  CheckCircle, 
  Crown, 
  Sparkles, 
  Zap, 
  ArrowRight,
  Calendar,
  CreditCard,
  AlertCircle,
  Clock,
  RefreshCw
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function Subscriptions() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [autoRenew, setAutoRenew] = useState(false);
  
  // Queries
  const { data: plans, isLoading: plansLoading } = trpc.subscriptions.getPlans.useQuery({
    targetRole: user?.role === "provider" ? "provider" : "user",
  });
  const { data: mySubscription, refetch: refetchSubscription } = trpc.subscriptions.getMySubscription.useQuery();
  const { data: subscriptionStatus } = trpc.subscriptions.checkSubscriptionStatus.useQuery();
  
  // Mutations
  const createSubscription = trpc.subscriptions.createSubscription.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchSubscription();
      setShowConfirmDialog(false);
      // سيتم التوجيه لبوابة الدفع عند تفعيل Stripe
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const cancelSubscription = trpc.subscriptions.cancelSubscription.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchSubscription();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const handleSelectPlan = (plan: any) => {
    setSelectedPlan(plan);
    setShowConfirmDialog(true);
  };
  
  const handleConfirmSubscription = () => {
    if (!selectedPlan) return;
    
    createSubscription.mutate({
      planId: selectedPlan.id,
      billingCycle,
      autoRenew,
      // paymentId سيتم إضافته بعد الدفع من بوابة الدفع
    });
  };
  
  const getPlanIcon = (index: number) => {
    const icons = [Zap, Crown, Sparkles];
    return icons[index % icons.length];
  };
  
  const getPrice = (plan: any) => {
    if (billingCycle === "yearly" && plan.yearlyPrice) {
      return parseFloat(plan.yearlyPrice);
    }
    return parseFloat(plan.price);
  };
  
  const getSavings = (plan: any) => {
    if (billingCycle === "yearly" && plan.yearlyPrice) {
      const monthlyTotal = parseFloat(plan.price) * 12;
      const yearlyPrice = parseFloat(plan.yearlyPrice);
      return Math.round(((monthlyTotal - yearlyPrice) / monthlyTotal) * 100);
    }
    return 0;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
            <CardTitle>يرجى تسجيل الدخول</CardTitle>
            <CardDescription>
              يجب تسجيل الدخول لعرض خطط الاشتراك
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => setLocation("/auth/login")}>
              تسجيل الدخول
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4" dir="rtl">
      <div className="container max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            اختر خطتك المناسبة
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            استمتع بجميع مميزات منصة محفل مع خطط اشتراك مرنة تناسب احتياجاتك
          </p>
        </div>
        
        {/* Current Subscription Status */}
        {mySubscription && (
          <Card className="mb-8 border-[var(--mahfal-primary)]/20 bg-[var(--mahfal-primary)]/5">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    subscriptionStatus?.isActive ? "bg-green-100" : "bg-red-100"
                  }`}>
                    {subscriptionStatus?.isActive ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-red-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">اشتراكك الحالي</h3>
                    <p className="text-gray-600">
                      {mySubscription.planNameAr || "غير محدد"}
                      {" - "}
                      <Badge variant={subscriptionStatus?.isActive ? "default" : "destructive"}>
                        {subscriptionStatus?.isActive ? "نشط" : "منتهي"}
                      </Badge>
                    </p>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                  <div className="text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>ينتهي في: {mySubscription.endDate ? new Date(mySubscription.endDate).toLocaleDateString("ar-SA") : "-"}</span>
                    </div>
                    {(subscriptionStatus as any)?.daysRemaining !== undefined && (
                      <p className="mt-1">
                        متبقي: <strong>{(subscriptionStatus as any).daysRemaining}</strong> يوم
                      </p>
                    )}
                  </div>
                  {subscriptionStatus?.isActive && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => cancelSubscription.mutate({})}
                      disabled={cancelSubscription.isPending}
                    >
                      إلغاء الاشتراك
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <span className={`text-sm font-medium ${billingCycle === "monthly" ? "text-[var(--mahfal-primary)]" : "text-gray-500"}`}>
            شهري
          </span>
          <Switch
            checked={billingCycle === "yearly"}
            onCheckedChange={(checked) => setBillingCycle(checked ? "yearly" : "monthly")}
          />
          <span className={`text-sm font-medium ${billingCycle === "yearly" ? "text-[var(--mahfal-primary)]" : "text-gray-500"}`}>
            سنوي
            <Badge variant="secondary" className="mr-2 bg-green-100 text-green-700">
              وفر حتى 17%
            </Badge>
          </span>
        </div>
        
        {/* Plans Grid */}
        {plansLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[var(--mahfal-primary)]" />
            <p className="mt-4 text-gray-600">جاري تحميل الخطط...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans?.map((plan, index) => {
              const Icon = getPlanIcon(index);
              const price = getPrice(plan);
              const savings = getSavings(plan);
              const isCurrentPlan = mySubscription?.planId === plan.id;
              
              return (
                <Card 
                  key={plan.id} 
                  className={`relative overflow-hidden transition-all hover:shadow-lg ${
                    plan.isPopular ? "border-[var(--mahfal-primary)] border-2 shadow-lg" : ""
                  } ${isCurrentPlan ? "ring-2 ring-green-500" : ""}`}
                >
                  {plan.isPopular && (
                    <div className="absolute top-0 left-0 right-0 bg-[var(--mahfal-primary)] text-white text-center py-1 text-sm font-medium">
                      الأكثر شعبية
                    </div>
                  )}
                  {isCurrentPlan && (
                    <div className="absolute top-0 left-0 right-0 bg-green-500 text-white text-center py-1 text-sm font-medium">
                      خطتك الحالية
                    </div>
                  )}
                  
                  <CardHeader className={plan.isPopular || isCurrentPlan ? "pt-10" : ""}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        plan.isPopular ? "bg-[var(--mahfal-primary)] text-white" : "bg-gray-100"
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <CardTitle className="text-xl">{plan.nameAr}</CardTitle>
                    </div>
                    <CardDescription>{plan.descriptionAr}</CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="mb-6">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-bold">{price}</span>
                        <span className="text-gray-500">ر.س</span>
                        <span className="text-gray-400">/{billingCycle === "yearly" ? "سنة" : "شهر"}</span>
                      </div>
                      {savings > 0 && (
                        <Badge variant="secondary" className="mt-2 bg-green-100 text-green-700">
                          وفر {savings}%
                        </Badge>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      {plan.features?.map((feature: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                    
                    {plan.trialDays && plan.trialDays > 0 && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-blue-700">
                          <Clock className="w-4 h-4" />
                          <span>{plan.trialDays} يوم تجربة مجانية</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                  
                  <CardFooter>
                    <Button 
                      className={`w-full ${plan.isPopular ? "bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)]" : ""}`}
                      variant={plan.isPopular ? "default" : "outline"}
                      onClick={() => handleSelectPlan(plan)}
                      disabled={isCurrentPlan && subscriptionStatus?.isActive}
                    >
                      {isCurrentPlan && subscriptionStatus?.isActive ? "خطتك الحالية" : "اشترك الآن"}
                      <ArrowRight className="w-4 h-4 mr-2" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
        
        {/* Features Comparison */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold mb-4">لماذا تشترك في محفل؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <h3 className="font-semibold mb-2">وصول كامل</h3>
                <p className="text-sm text-gray-600">
                  استمتع بجميع مميزات المنصة بدون قيود
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <h3 className="font-semibold mb-2">دعم مميز</h3>
                <p className="text-sm text-gray-600">
                  فريق دعم متخصص لمساعدتك في أي وقت
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                  <RefreshCw className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <h3 className="font-semibold mb-2">تحديثات مستمرة</h3>
                <p className="text-sm text-gray-600">
                  احصل على أحدث الميزات والتحسينات
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الاشتراك</DialogTitle>
            <DialogDescription>
              أنت على وشك الاشتراك في خطة {selectedPlan?.nameAr}
            </DialogDescription>
          </DialogHeader>
          
          {selectedPlan && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">الخطة</span>
                  <span className="font-medium">{selectedPlan.nameAr}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">الدورة</span>
                  <span className="font-medium">{billingCycle === "yearly" ? "سنوية" : "شهرية"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">المبلغ</span>
                  <span className="font-bold text-lg">{getPrice(selectedPlan)} ر.س</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-renew" className="text-sm">
                  تجديد تلقائي
                </Label>
                <Switch
                  id="auto-renew"
                  checked={autoRenew}
                  onCheckedChange={setAutoRenew}
                />
              </div>
              
              {selectedPlan.trialDays && selectedPlan.trialDays > 0 && (
                <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                  ستحصل على {selectedPlan.trialDays} يوم تجربة مجانية قبل بدء الدفع
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleConfirmSubscription}
              disabled={createSubscription.isPending}
              className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)]"
            >
              <CreditCard className="w-4 h-4 ml-2" />
              {createSubscription.isPending ? "جاري المعالجة..." : "متابعة للدفع"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
