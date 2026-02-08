
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Banknote, Loader2 } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

const paymentMethodsFormSchema = z.object({
  bankName: z.string().min(2, "يجب أن يكون اسم البنك حرفين على الأقل."),
  accountHolderName: z.string().min(2, "يجب أن يكون اسم صاحب الحساب حرفين على الأقل."),
  accountNumber: z.string().min(5, "يجب أن يكون رقم الحساب 5 أرقام على الأقل."),
  iban: z.string().optional(),
  swiftCode: z.string().optional(),
});

type PaymentMethodsFormValues = z.infer<typeof paymentMethodsFormSchema>;

export default function PaymentMethodsSettings() {
  const { data: profile, isLoading, isError } = trpc.vendor.getProfile.useQuery();

  const form = useForm<PaymentMethodsFormValues>({
    resolver: zodResolver(paymentMethodsFormSchema),
    defaultValues: {
      bankName: profile?.bankName || "",
      accountHolderName: profile?.bankAccountName || "",
      accountNumber: profile?.bankAccountNumber || "",
      iban: profile?.iban || "",
      swiftCode: profile?.swiftCode || "",
    },
    values: profile ? {
      bankName: profile.bankName || "",
      accountHolderName: profile.bankAccountName || "",
      accountNumber: profile.bankAccountNumber || "",
      iban: profile.iban || "",
      swiftCode: profile.swiftCode || "",
    } : undefined,
  });

  const updateProfileMutation = trpc.vendor.updateProfile.useMutation({
    onSuccess: () => {
      toast({
        title: "تم تحديث طرق الدفع بنجاح",
        description: "تم حفظ معلومات حسابك البنكي الجديدة.",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في تحديث الملف الشخصي",
        description: error.message || "فشل تحديث معلومات الدفع. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    },
  });

  function onSubmit(data: PaymentMethodsFormValues) {
    updateProfileMutation.mutate(data);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <Banknote className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold">حدث خطأ</h2>
        <p className="text-muted-foreground">لم نتمكن من تحميل معلومات الدفع الخاصة بك. يرجى المحاولة مرة أخرى لاحقًا.</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle>طرق الدفع</CardTitle>
            <Badge variant={profile.bankVerified ? "default" : "secondary"}>
                {profile.bankVerified ? "تم التحقق" : "بانتظار التحقق"}
            </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>اسم البنك</FormLabel>
                    <FormControl>
                        <Input placeholder="بنك الراجحي" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="accountHolderName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>اسم صاحب الحساب</FormLabel>
                    <FormControl>
                        <Input placeholder="محمد عبدالله" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="accountNumber"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>رقم الحساب</FormLabel>
                    <FormControl>
                        <Input placeholder="1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="iban"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>IBAN</FormLabel>
                    <FormControl>
                        <Input placeholder="SA..." {...field} />
                    </FormControl>
                     <FormDescription>
                        اختياري. يساعد في التحويلات الدولية.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="swiftCode"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>رمز SWIFT</FormLabel>
                    <FormControl>
                        <Input placeholder="RJHISARI" {...field} />
                    </FormControl>
                    <FormDescription>
                        اختياري. يستخدم للتحويلات الدولية.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <div className="flex justify-end">
                <Button type="submit" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                حفظ التغييرات
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
