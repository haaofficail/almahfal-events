import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { AlertCircle, CheckCircle, Loader2, Star } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const VendorSubscription = () => {
  const { toast } = useToast();

  const { data: currentSubscription, isLoading: isLoadingSubscription, error: subscriptionError, refetch: refetchSubscription } = trpc.subscriptions.getMySubscription.useQuery();
  const { data: plans, isLoading: isLoadingPlans, error: plansError, refetch: refetchPlans } = trpc.subscriptions.getPlans.useQuery({});

  const createSubscription = trpc.subscriptions.createSubscription.useMutation({
    onSuccess: () => {
      toast({
        title: "تم إنشاء الطلب",
        description: "تم إنشاء الاشتراك بنجاح وهو الآن بانتظار تأكيد الدفع.",
      });
      refetchSubscription();
      refetchPlans();
    },
    onError: (error) => {
      toast({
        title: "تعذر إكمال العملية",
        description: error.message || "حدث خطأ أثناء اختيار الخطة.",
        variant: "destructive",
      });
    },
  });

  const parseFeatures = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const handleUpgrade = (planId: number) => {
    createSubscription.mutate({
      planId,
      billingCycle: "monthly",
      autoRenew: false,
    });
  };

  if (isLoadingSubscription || isLoadingPlans) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mr-4 text-lg">جاري تحميل بيانات الاشتراك...</p>
      </div>
    );
  }

  if (subscriptionError || plansError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>خطأ</AlertTitle>
        <AlertDescription>حدث خطأ أثناء جلب البيانات. يرجى المحاولة مرة أخرى لاحقاً.</AlertDescription>
      </Alert>
    );
  }

  const planName = currentSubscription?.planNameAr || currentSubscription?.planName || "غير محدد";
  const features = parseFeatures(currentSubscription?.planFeatures);
  const endDate = currentSubscription?.endDate ? new Date(currentSubscription.endDate).toLocaleDateString('ar-EG') : "غير محدد";

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">إدارة الاشتراك</h1>

      {currentSubscription ? (
        <Card>
          <CardHeader>
            <CardTitle>خطتك الحالية</CardTitle>
            <CardDescription>تفاصيل اشتراكك الحالي في محفل.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold">الخطة:</span>
              <Badge variant="default" className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]">{planName}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">الحالة:</span>
              <Badge variant={currentSubscription.isActive ? 'default' : 'secondary'}>
                {currentSubscription.isActive ? 'نشط' : currentSubscription.isExpired ? 'منتهي' : 'غير نشط'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">الأيام المتبقية:</span>
              <span>{currentSubscription.daysRemaining} يوم</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">تاريخ الانتهاء:</span>
              <span>{endDate}</span>
            </div>
            {Array.isArray(features) && features.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">المميزات المضمنة:</h4>
                <ul className="space-y-2 text-sm nasaq-text-sec">
                  {features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-center">
                      <CheckCircle className="h-4 w-4 ml-2 text-[var(--nasaq-primary)]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" asChild>
              <Link href="/vendor/invoices">عرض الفواتير</Link>
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Alert>
          <Star className="h-4 w-4" />
          <AlertTitle>لا يوجد اشتراك حالي</AlertTitle>
          <AlertDescription>ليس لديك أي اشتراك نشط. اختر إحدى الخطط أدناه للبدء.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>الخطط المتاحة</CardTitle>
          <CardDescription>اختر الخطة التي تناسب احتياجاتك.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans?.map((plan: any) => (
            <Card key={plan.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{plan.nameAr || plan.name}</span>
                </CardTitle>
                <p className="text-2xl font-bold">{plan.price} ر.س <span className="text-sm font-normal nasaq-text-sec">/{plan.billingCycle === 'monthly' ? 'شهرياً' : 'سنوياً'}</span></p>
              </CardHeader>
              <CardContent className="flex-grow">
                {plan.features && (
                  <ul className="space-y-2 text-sm">
                    {parseFeatures(plan.features).map((feature: string, index: number) => (
                      <li key={index} className="flex items-center">
                        <CheckCircle className="h-4 w-4 ml-2 text-[var(--nasaq-primary)]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white"
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={createSubscription.isPending}
                >
                  {createSubscription.isPending ? "جارٍ التنفيذ..." : "اختر الخطة"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorSubscription;
