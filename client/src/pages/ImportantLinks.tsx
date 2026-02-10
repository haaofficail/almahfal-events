/**
 * صفحة الروابط المهمة - Important Links Page
 * تحتوي على جميع روابط البوابات وبيانات الدخول
 */
import { Link } from "wouter";
import { ExternalLink, Home, ShoppingBag, Calendar, Briefcase, Shield, Key, ArrowRight, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react";

const LINKS = [
  {
    id: "main",
    title: "الصفحة الرئيسية",
    url: "/",
    icon: Home,
    color: "var(--mahfal-primary)",
    description: "منصة محفل المتكاملة",
    internal: true,
  },
  {
    id: "mahfal",
    title: "محفل",
    url: "/mahfal",
    icon: Calendar,
    color: "var(--mahfal-primary)",
    description: "نظام تخطيط المناسبات الذكي للعملاء",
    internal: true,
  },
  {
    id: "souq",
    title: "السوق",
    url: "/souq",
    icon: ShoppingBag,
    color: "var(--color-primary)",
    description: "سوق الخدمات والمنتجات المتكامل",
    internal: true,
  },
  {
    id: "nasaq",
    title: "نسق",
    url: "/nasaq",
    icon: Briefcase,
    color: "var(--color-warning)",
    description: "نظام إدارة احترافي للموردين",
    internal: true,
  },
  {
    id: "admin",
    title: "لوحة الأدمن",
    url: "/admin",
    icon: Shield,
    color: "var(--color-text)",
    description: "لوحة التحكم الإدارية",
    internal: true,
  },
];

const AUTH_INFO = [
  {
    title: "طريقة الدخول الأساسية",
    icon: Key,
    items: [
      "تسجيل الدخول عبر Manus OAuth (حساب Manus)",
      "المالك يحصل تلقائياً على صلاحيات Admin",
    ],
  },
  {
    title: "طرق التسجيل البديلة",
    icon: Key,
    items: [
      "تسجيل برقم الهاتف + رمز التحقق (OTP)",
      "تسجيل بالبريد الإلكتروني + كلمة مرور (6 أحرف على الأقل)",
    ],
  },
];

export default function ImportantLinks() {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const copyToClipboard = (url: string, id: string) => {
    const fullUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrl(id);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" 
              alt="محفل" 
              className="h-20 md:h-24 w-auto object-contain transition-all duration-300 ease-out group-hover:scale-110 group-hover:brightness-110 cursor-pointer" 
            />
            <span className="text-2xl font-bold text-slate-800 transition-all duration-300 group-hover:scale-105">
              منصة محفل
            </span>
          </Link>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowRight className="h-4 w-4 ml-2" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            {/* Title */}
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-slate-800">
                الروابط المهمة
              </h1>
              <p className="text-lg text-slate-600">
                جميع روابط البوابات ومعلومات الدخول في مكان واحد
              </p>
            </div>

            {/* Links Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-12">
              {LINKS.map((link) => (
                <Card 
                  key={link.id}
                  className="p-6 hover:shadow-xl transition-all duration-300 group border-2 hover:border-slate-300"
                >
                  <div className="flex items-start gap-4">
                    <div 
                      className="p-4 rounded-2xl group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: `${link.color}20` }}
                    >
                      <link.icon className="h-8 w-8" style={{ color: link.color }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-800 mb-2">
                        {link.title}
                      </h3>
                      <p className="text-sm text-slate-600 mb-4">
                        {link.description}
                      </p>
                      <div className="flex items-center gap-2">
                        {link.internal ? (
                          <Link href={link.url}>
                            <Button 
                              size="sm" 
                              className="text-white"
                              style={{ backgroundColor: link.color }}
                            >
                              <ExternalLink className="h-4 w-4 ml-2" />
                              فتح الرابط
                            </Button>
                          </Link>
                        ) : (
                          <a href={link.url} target="_blank" rel="noopener noreferrer">
                            <Button 
                              size="sm" 
                              className="text-white"
                              style={{ backgroundColor: link.color }}
                            >
                              <ExternalLink className="h-4 w-4 ml-2" />
                              فتح الرابط
                            </Button>
                          </a>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(link.url, link.id)}
                        >
                          {copiedUrl === link.id ? (
                            <>
                              <Check className="h-4 w-4 ml-2 text-green-600" />
                              تم النسخ
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 ml-2" />
                              نسخ الرابط
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-slate-500 mt-3 font-mono bg-slate-100 px-3 py-2 rounded">
                        {link.url.startsWith("http") ? link.url : `${window.location.origin}${link.url}`}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Auth Info */}
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <Key className="h-7 w-7 text-slate-700" />
                معلومات تسجيل الدخول
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {AUTH_INFO.map((section, idx) => (
                  <div key={idx} className="space-y-3">
                    <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                      <section.icon className="h-5 w-5 text-slate-600" />
                      {section.title}
                    </h3>
                    <ul className="space-y-2">
                      {section.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-slate-600">
                          <span className="text-slate-400 mt-1">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>ملاحظة:</strong> النظام مصمم للعمل مع Manus OAuth، لذلك لا يحتاج إلى بيانات دخول تقليدية (username/password). المالك يدخل تلقائياً عبر حساب Manus ويحصل على صلاحيات Admin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
