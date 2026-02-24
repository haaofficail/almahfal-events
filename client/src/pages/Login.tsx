import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getCurrentPortalId } from "@/themes/applyTheme";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const portalId = getCurrentPortalId() || "mahfal";

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      toast({
        title: "تم تسجيل الدخول بنجاح",
        description: `مرحباً ${data.user.name}`,
      });
      // إعادة التوجيه حسب الدور
      if (data.user.role === "admin") {
        setLocation("/admin");
      } else if (data.user.role === "vendor") {
        setLocation("/nasaq/dashboard");
      } else {
        setLocation("/");
      }
    },
    onError: (error) => {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  // ألوان مختلفة لكل بوابة
  const bgClass = {
    mahfal: "bg-gradient-to-br from-pink-50 to-rose-100",
    nasaq: "bg-gradient-to-br from-blue-50 to-cyan-100",
    souq: "bg-gradient-to-br from-amber-50 to-orange-100",
    admin: "bg-gradient-to-br from-slate-50 to-slate-100",
  }[portalId];

  const primaryColor = {
    mahfal: "text-rose-600",
    nasaq: "text-blue-600",
    souq: "text-amber-600",
    admin: "text-slate-600",
  }[portalId];

  const buttonClass = {
    mahfal: "bg-rose-600 hover:bg-rose-700",
    nasaq: "bg-blue-600 hover:bg-blue-700",
    souq: "bg-amber-600 hover:bg-amber-700",
    admin: "bg-slate-600 hover:bg-slate-700",
  }[portalId];

  return (
    <div className={`min-h-screen flex items-center justify-center ${bgClass} p-4`}>
      <Card className="w-full max-w-md p-8 shadow-lg">
        <h1 className={`text-3xl font-bold text-center mb-2 ${primaryColor}`}>
          تسجيل الدخول
        </h1>
        <p className="text-center text-gray-600 mb-6">أدخل بيانات حسابك</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">البريد الإلكتروني</label>
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">كلمة المرور</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button
            type="submit"
            className={`w-full text-white ${buttonClass}`}
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "جاري التحميل..." : "دخول"}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          ليس لديك حساب؟{" "}
          <button
            onClick={() => setLocation("/register")}
            className={`${primaryColor} hover:underline font-medium`}
          >
            سجل الآن
          </button>
        </p>
      </Card>
    </div>
  );
}
