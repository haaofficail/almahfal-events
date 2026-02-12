import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";

export default function MahfalLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("login");

  const urlParams = new URLSearchParams(window.location.search);
  const returnTo = urlParams.get("returnTo") || "";

  // Login state
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register state
  const [registerName, setRegisterName] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  const loginMutation = trpc.mahfalAuth.loginWithPassword.useMutation({
    onSuccess: () => {
      toast({
        title: "تم تسجيل الدخول بنجاح",
        description: "مرحباً بك في محفل",
      });
      setLocation(returnTo || "/mahfal/events");
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = trpc.mahfalAuth.register.useMutation({
    onSuccess: () => {
      toast({
        title: "تم إنشاء الحساب بنجاح",
        description: "مرحباً بك في محفل",
      });
      setLocation(returnTo || "/mahfal/events");
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في إنشاء الحساب",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ phone: loginPhone, password: loginPassword });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({
      name: registerName,
      phone: registerPhone,
      password: registerPassword,
    });
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12" dir="rtl">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] mb-4 shadow-lg">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">مرحباً بك في محفل</h1>
          <p className="text-gray-600">نظّم مناسباتك بكل سهولة واحترافية</p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">تسجيل الدخول</TabsTrigger>
            <TabsTrigger value="register">إنشاء حساب</TabsTrigger>
          </TabsList>

          {/* Login Tab */}
          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-phone">رقم الجوال</Label>
                <Input
                  id="login-phone"
                  type="tel"
                  placeholder="05xxxxxxxx"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  required
                  className="text-right"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">كلمة المرور</Label>
                <Input
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="text-right"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] hover:shadow-xl transition-all duration-300"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
                <ArrowRight className="w-4 h-4 mr-2" />
              </Button>
            </form>
          </TabsContent>

          {/* Register Tab */}
          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-name">الاسم الكامل</Label>
                <Input
                  id="register-name"
                  type="text"
                  placeholder="الاسم الكامل"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  required
                  className="text-right"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-phone">رقم الجوال</Label>
                <Input
                  id="register-phone"
                  type="tel"
                  placeholder="05xxxxxxxx"
                  value={registerPhone}
                  onChange={(e) => setRegisterPhone(e.target.value)}
                  required
                  className="text-right"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password">كلمة المرور</Label>
                <Input
                  id="register-password"
                  type="password"
                  placeholder="••••••••"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  required
                  className="text-right"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] hover:shadow-xl transition-all duration-300"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
                <ArrowRight className="w-4 h-4 mr-2" />
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-8 text-center">
          <Link href="/mahfal">
            <a className="text-sm text-gray-600 hover:text-[var(--mahfal-primary)] transition-colors">
              ← العودة إلى الصفحة الرئيسية
            </a>
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>© 2026 محفل. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </div>
  );
}
