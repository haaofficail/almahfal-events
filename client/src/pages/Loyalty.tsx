import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Gift, TrendingUp, Award, Clock, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function Loyalty() {
  const [selectedReward, setSelectedReward] = useState<number | null>(null);

  const { data: pointsData, isLoading: pointsLoading } = trpc.loyalty.getMyPoints.useQuery();
  const { data: transactions, isLoading: transactionsLoading } = trpc.loyalty.getMyTransactions.useQuery();
  const { data: rewards, isLoading: rewardsLoading } = trpc.loyalty.getActiveRewards.useQuery();
  const { data: myRewards, isLoading: myRewardsLoading } = trpc.loyalty.getMyRewards.useQuery();

  const redeemMutation = trpc.loyalty.redeemReward.useMutation({
    onSuccess: (data) => {
      toast.success(`تم استبدال المكافأة بنجاح! رمز الاستخدام: ${data.code}`);
      setSelectedReward(null);
    },
    onError: (error) => {
      toast.error(error.message || "فشل استبدال المكافأة");
    },
  });

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "platinum": return "bg-gradient-to-r from-gray-400 to-gray-600 text-white";
      case "gold": return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white";
      case "silver": return "bg-gradient-to-r from-gray-300 to-gray-500 text-white";
      default: return "bg-gradient-to-r from-amber-700 to-amber-900 text-white";
    }
  };

  const getTierName = (tier: string) => {
    switch (tier) {
      case "platinum": return "بلاتيني";
      case "gold": return "ذهبي";
      case "silver": return "فضي";
      default: return "برونزي";
    }
  };

  const getRewardTypeName = (type: string) => {
    switch (type) {
      case "discount_percentage": return "خصم نسبة مئوية";
      case "discount_fixed": return "خصم ثابت";
      case "free_service": return "خدمة مجانية";
      case "upgrade": return "ترقية";
      default: return type;
    }
  };

  const handleRedeemReward = (rewardId: number) => {
    if (!pointsData || pointsData.points < (rewards?.find(r => r.id === rewardId)?.pointsCost || 0)) {
      toast.error("نقاطك غير كافية لاستبدال هذه المكافأة");
      return;
    }
    
    redeemMutation.mutate({ rewardId });
  };

  if (pointsLoading) {
    return (
      <div className="container py-8">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">برنامج الولاء</h1>
        <p className="text-muted-foreground">اكسب نقاطاً مع كل حجز واستبدلها بمكافآت رائعة</p>
      </div>

      {/* Points Overview */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className={getTierColor(pointsData?.tier || "bronze")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              مستواك
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{getTierName(pointsData?.tier || "bronze")}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              النقاط المتاحة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{pointsData?.points || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">نقطة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5" />
              إجمالي النقاط المكتسبة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pointsData?.lifetimePoints || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">نقطة</p>
          </CardContent>
        </Card>
      </div>

      {/* Tier Progress */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>تقدمك نحو المستوى التالي</CardTitle>
          <CardDescription>اكسب المزيد من النقاط للوصول إلى المستوى التالي</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>برونزي (0)</span>
              <span>فضي (2,000)</span>
              <span>ذهبي (5,000)</span>
              <span>بلاتيني (10,000)</span>
            </div>
            <div className="w-full bg-secondary h-3 rounded-full overflow-hidden">
              <div
                className="bg-primary h-full transition-all"
                style={{
                  width: `${Math.min(((pointsData?.lifetimePoints || 0) / 10000) * 100, 100)}%`,
                }}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {pointsData?.tier === "platinum"
                ? "لقد وصلت إلى أعلى مستوى! 🎉"
                : `${
                    pointsData?.tier === "gold"
                      ? 10000 - (pointsData?.lifetimePoints || 0)
                      : pointsData?.tier === "silver"
                      ? 5000 - (pointsData?.lifetimePoints || 0)
                      : 2000 - (pointsData?.lifetimePoints || 0)
                  } نقطة متبقية للمستوى التالي`}
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="rewards" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="rewards">المكافآت المتاحة</TabsTrigger>
          <TabsTrigger value="my-rewards">مكافآتي</TabsTrigger>
          <TabsTrigger value="history">سجل النقاط</TabsTrigger>
        </TabsList>

        {/* Available Rewards */}
        <TabsContent value="rewards" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewardsLoading ? (
              <div className="col-span-full text-center py-8">جاري التحميل...</div>
            ) : rewards && rewards.length > 0 ? (
              rewards.map((reward) => (
                <Card key={reward.id} className="relative overflow-hidden">
                  {reward.minTierLevel && reward.minTierLevel !== "bronze" && (
                    <Badge className="absolute top-2 left-2" variant="secondary">
                      {getTierName(reward.minTierLevel)}+
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="text-lg">{reward.titleAr}</CardTitle>
                    {reward.description && (
                      <CardDescription>{reward.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">النوع:</span>
                      <span className="text-sm font-medium">{getRewardTypeName(reward.rewardType)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">القيمة:</span>
                      <span className="text-sm font-medium">
                        {reward.rewardType === "discount_percentage"
                          ? `${reward.rewardValue}%`
                          : reward.rewardType === "discount_fixed"
                          ? `${reward.rewardValue} ر.س`
                          : reward.rewardValue}
                      </span>
                    </div>
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-primary">{reward.pointsCost} نقطة</span>
                        <Button
                          size="sm"
                          onClick={() => handleRedeemReward(reward.id)}
                          disabled={
                            !pointsData ||
                            pointsData.points < reward.pointsCost ||
                            redeemMutation.isPending
                          }
                        >
                          {redeemMutation.isPending ? "جاري الاستبدال..." : "استبدال"}
                        </Button>
                      </div>
                      {pointsData && pointsData.points < reward.pointsCost && (
                        <p className="text-xs text-destructive">
                          تحتاج {reward.pointsCost - pointsData.points} نقطة إضافية
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                لا توجد مكافآت متاحة حالياً
              </div>
            )}
          </div>
        </TabsContent>

        {/* My Rewards */}
        <TabsContent value="my-rewards" className="space-y-4">
          {myRewardsLoading ? (
            <div className="text-center py-8">جاري التحميل...</div>
          ) : myRewards && myRewards.length > 0 ? (
            <div className="space-y-3">
              {myRewards.map((reward) => (
                <Card key={reward.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex-1">
                      <div className="font-semibold">{reward.rewardTitle}</div>
                      <div className="text-sm text-muted-foreground">رمز الاستخدام: {reward.code}</div>
                      {reward.expiresAt && (
                        <div className="text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3 inline ml-1" />
                          ينتهي في: {new Date(reward.expiresAt).toLocaleDateString("ar-SA")}
                        </div>
                      )}
                    </div>
                    <div>
                      {reward.status === "active" ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle className="w-3 h-3" />
                          نشط
                        </Badge>
                      ) : reward.status === "used" ? (
                        <Badge variant="secondary" className="gap-1">
                          <CheckCircle className="w-3 h-3" />
                          مستخدم
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <XCircle className="w-3 h-3" />
                          منتهي
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لم تقم باستبدال أي مكافآت بعد
            </div>
          )}
        </TabsContent>

        {/* Transaction History */}
        <TabsContent value="history" className="space-y-4">
          {transactionsLoading ? (
            <div className="text-center py-8">جاري التحميل...</div>
          ) : transactions && transactions.length > 0 ? (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4">
                      <div className="flex-1">
                        <div className="font-medium">{transaction.description || transaction.source}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(transaction.createdAt).toLocaleString("ar-SA")}
                        </div>
                      </div>
                      <div
                        className={`text-lg font-bold ${
                          transaction.points > 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {transaction.points > 0 ? "+" : ""}
                        {transaction.points}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              لا يوجد سجل نقاط بعد
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* How to Earn Points */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>كيف تكسب النقاط؟</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4">
              <div className="text-3xl mb-2">🎉</div>
              <div className="font-semibold mb-1">احجز خدمة</div>
              <div className="text-sm text-muted-foreground">نقطة واحدة لكل 10 ر.س</div>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">⭐</div>
              <div className="font-semibold mb-1">اكتب تقييم</div>
              <div className="text-sm text-muted-foreground">50 نقطة لكل تقييم</div>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">👥</div>
              <div className="font-semibold mb-1">أحل صديق</div>
              <div className="text-sm text-muted-foreground">100 نقطة لكل إحالة</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
