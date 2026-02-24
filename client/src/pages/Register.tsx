import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getCurrentPortalId } from "@/themes/applyTheme";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "user" as const,
  });
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const portalId = getCurrentPortalId() || "mahfal";

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      toast({
        title: "تم إنشاء الحساب بنجاح",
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
        title: "خطأ في التسجيل",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(formData);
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
          إنشاء حساب جديد
        </h1>
        <p className="text-center text-gray-600 mb-6">انضم إلينا الآن</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">الاسم</label>
            <Input
              type="text"
              name="name"
              placeholder="أحمد محمد"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">البريد الإلكتروني</label>
            <Input
              type="email"
              name="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">كلمة المرور</label>
            <Input
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">رقم الجوال (اختياري)</label>
            <Input
              type="tel"
              name="phone"
              placeholder="+966 50 000 0000"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">نوع الحساب</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="user">عميل</option>
              <option value="vendor">مورد</option>
            </select>
          </div>

          <Button
            type="submit"
            className={`w-full text-white ${buttonClass}`}
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? "جاري الإنشاء..." : "إنشاء حساب"}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          لديك حساب بالفعل؟{" "}
          <button
            onClick={() => setLocation("/login")}
            className={`${primaryColor} hover:underline font-medium`}
          >
            دخول
          </button>
        </p>
      </Card>
    </div>
  );
}
