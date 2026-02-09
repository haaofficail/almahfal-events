import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

export default function BookingSettings() {
  const { toast } = useToast();
  const { data: profile, isLoading: isLoadingProfile, isError } = trpc.vendor.getProfile.useQuery();

  const [cancellationPolicy, setCancellationPolicy] = useState("flexible");
  const [depositPercentage, setDepositPercentage] = useState(50);
  const [preparationTime, setPreparationTime] = useState(24);

  useEffect(() => {
    if (profile) {
      setCancellationPolicy((profile as any).cancellationPolicy ?? "flexible");
      setDepositPercentage((profile as any).depositPercentage ?? 50);
      setPreparationTime((profile as any).preparationTime ?? 24);
    }
  }, [profile]);

  const updateProfileMutation = trpc.vendor.updateProfile.useMutation({
    onSuccess: () => {
      toast({ title: "تم بنجاح", description: "تم تحديث إعدادات الحجز بنجاح." });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message || "حدث خطأ أثناء تحديث الإعدادات.", variant: "destructive" });
    },
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateProfileMutation.mutate({
      cancellationPolicy,
      depositPercentage,
      preparationTime,
    } as any);
  }

  if (isLoadingProfile) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (isError) {
    return <div className="flex items-center justify-center h-full"><p className="text-[var(--nasaq-primary)]">حدث خطأ أثناء جلب بيانات الملف الشخصي.</p></div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[var(--nasaq-primary)]" />
          <CardTitle>إعدادات الحجز</CardTitle>
        </div>
        <CardDescription>تحكم في سياسات الحجز والإلغاء والعربون.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>سياسة الإلغاء</Label>
            <Select value={cancellationPolicy} onValueChange={setCancellationPolicy}>
              <SelectTrigger>
                <SelectValue placeholder="اختر سياسة الإلغاء" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="flexible">مرن - إلغاء مجاني قبل 24 ساعة</SelectItem>
                <SelectItem value="moderate">معتدل - إلغاء مجاني قبل 48 ساعة</SelectItem>
                <SelectItem value="strict">صارم - لا يمكن الإلغاء</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">حدد سياسة الإلغاء المناسبة لخدماتك.</p>
          </div>

          <div className="space-y-2">
            <Label>نسبة العربون (%)</Label>
            <Input type="number" min={0} max={100} value={depositPercentage} onChange={(e) => setDepositPercentage(Number(e.target.value))} />
            <p className="text-sm text-muted-foreground">نسبة العربون المطلوبة عند الحجز.</p>
          </div>

          <div className="space-y-2">
            <Label>وقت التحضير (بالساعات)</Label>
            <Input type="number" min={0} value={preparationTime} onChange={(e) => setPreparationTime(Number(e.target.value))} />
            <p className="text-sm text-muted-foreground">الوقت اللازم للتحضير قبل بدء الحجز.</p>
          </div>

          <Button type="submit" disabled={updateProfileMutation.isPending} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]">
            {updateProfileMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            حفظ الإعدادات
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
