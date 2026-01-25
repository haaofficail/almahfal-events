import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, Users, Gift, Share2 } from "lucide-react";
import { toast } from "sonner";

export default function Referrals() {
  const [copied, setCopied] = useState(false);
  
  const { data: referralData, isLoading } = trpc.referrals.getMyReferralCode.useQuery();
  const { data: referrals } = trpc.referrals.getMyReferrals.useQuery();

  const copyToClipboard = () => {
    if (referralData?.referralUrl) {
      navigator.clipboard.writeText(referralData.referralUrl);
      setCopied(true);
      toast.success("تم نسخ رابط الإحالة!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareReferral = async () => {
    if (referralData?.referralUrl) {
      if (navigator.share) {
        try {
          await navigator.share({
            title: "انضم إلى منصة المحفل",
            text: "احجز خدمات الفعاليات والمناسبات بسهولة واحصل على نقاط ولاء!",
            url: referralData.referralUrl,
          });
        } catch (error) {
          console.error("Error sharing:", error);
        }
      } else {
        copyToClipboard();
      }
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary">أحِل أصدقاءك واكسب النقاط</h1>
        <p className="text-muted-foreground">
          اكسب 100 نقطة عن كل صديق يسجل عبر رابطك الخاص
        </p>
      </div>

      {/* Referral Link Card */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            رابط الإحالة الخاص بك
          </CardTitle>
          <CardDescription>
            شارك هذا الرابط مع أصدقائك للحصول على مكافآت
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={referralData?.referralUrl || ""}
              readOnly
              className="font-mono text-sm"
              dir="ltr"
            />
            <Button onClick={copyToClipboard} variant="outline" size="icon">
              {copied ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={shareReferral} className="flex-1">
              <Share2 className="w-4 h-4 ml-2" />
              مشاركة الرابط
            </Button>
            <Button onClick={copyToClipboard} variant="outline" className="flex-1">
              <Copy className="w-4 h-4 ml-2" />
              نسخ الرابط
            </Button>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-sm text-center">
              <strong>رمز الإحالة:</strong>{" "}
              <span className="font-mono text-lg text-primary">{referralData?.code}</span>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي الإحالات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-8 h-8 text-primary" />
              <span className="text-3xl font-bold">{referralData?.totalReferrals || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              الإحالات المكتملة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Check className="w-8 h-8 text-green-600" />
              <span className="text-3xl font-bold">{referralData?.completedReferrals || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              النقاط المكتسبة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Gift className="w-8 h-8 text-amber-600" />
              <span className="text-3xl font-bold">
                {(referralData?.rewardedReferrals || 0) * 100}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* How it Works */}
      <Card>
        <CardHeader>
          <CardTitle>كيف يعمل برنامج الإحالة؟</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold mb-1">شارك رابطك الخاص</h3>
                <p className="text-sm text-muted-foreground">
                  أرسل رابط الإحالة لأصدقائك عبر واتساب، تويتر، أو أي وسيلة تواصل
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold mb-1">صديقك يسجل في المنصة</h3>
                <p className="text-sm text-muted-foreground">
                  عندما يسجل صديقك عبر رابطك، سيحصل على 50 نقطة ترحيبية
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold mb-1">احصل على 100 نقطة</h3>
                <p className="text-sm text-muted-foreground">
                  ستحصل فوراً على 100 نقطة يمكنك استخدامها للحصول على خصومات ومكافآت
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List */}
      {referrals && referrals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>إحالاتك</CardTitle>
            <CardDescription>قائمة الأصدقاء الذين سجلوا عبر رابطك</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {referrals.map((referral) => (
                <div
                  key={referral.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{referral.referredUserName || "مستخدم جديد"}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(referral.createdAt).toLocaleDateString("ar-SA")}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    {referral.rewardGiven ? (
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
                        <Check className="w-4 h-4" />
                        تم استلام المكافأة
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">قيد المعالجة</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
