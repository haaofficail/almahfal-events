/**
 * ═══════════════════════════════════════════════════════════════
 * 📱 لوحة تحكم واتساب — الصفحة الرئيسية
 * ═══════════════════════════════════════════════════════════════
 */
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import {
  Phone, MessageSquare, Send, Users, FileText, Bell, BarChart3,
  CheckCircle2, XCircle, Clock, Zap, ArrowUpRight, Plus,
  RefreshCw, Settings2
} from "lucide-react";
import { toast } from "sonner";

export default function AdminWhatsApp() {
  const [, navigate] = useLocation();
  const { data: dashboard, isLoading, refetch } = trpc.whatsapp.dashboard.useQuery();

  const stats = dashboard?.stats;
  const recentMessages = dashboard?.recentMessages || [];

  const statCards = [
    { label: "الحسابات المربوطة", value: stats?.activeAccounts || 0, total: stats?.totalAccounts || 0, icon: Phone, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "إجمالي الرسائل", value: stats?.totalMessages || 0, icon: MessageSquare, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "رسائل مرسلة", value: stats?.sentMessages || 0, icon: Send, color: "text-violet-600", bg: "bg-violet-50" },
    { label: "رسائل فاشلة", value: stats?.failedMessages || 0, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
    { label: "القوالب", value: stats?.totalTemplates || 0, icon: FileText, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "الحملات", value: stats?.totalCampaigns || 0, icon: BarChart3, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "جهات الاتصال", value: stats?.totalContacts || 0, icon: Users, color: "text-teal-600", bg: "bg-teal-50" },
  ];

  const quickActions = [
    { label: "ربط حساب جديد", icon: Plus, path: "/admin/whatsapp/accounts", color: "bg-emerald-600 hover:bg-emerald-700" },
    { label: "إرسال حملة جديدة", icon: Send, path: "/admin/whatsapp/campaigns", color: "bg-blue-600 hover:bg-blue-700" },
    { label: "إعدادات الإشعارات", icon: Bell, path: "/admin/whatsapp/notifications", color: "bg-violet-600 hover:bg-violet-700" },
    { label: "إدارة القوالب", icon: FileText, path: "/admin/whatsapp/templates", color: "bg-amber-600 hover:bg-amber-700" },
  ];

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      queued: { label: "في الانتظار", variant: "secondary" },
      sent: { label: "مرسلة", variant: "default" },
      delivered: { label: "تم التسليم", variant: "default" },
      read: { label: "مقروءة", variant: "default" },
      failed: { label: "فشلت", variant: "destructive" },
      rejected: { label: "مرفوضة", variant: "destructive" },
    };
    const s = map[status] || { label: status, variant: "secondary" as const };
    return <Badge variant={s.variant}>{s.label}</Badge>;
  };

  const getContextLabel = (ctx: string) => {
    const map: Record<string, string> = {
      manual: "يدوي",
      auto_notification: "إشعار تلقائي",
      campaign: "حملة",
      reminder: "تذكير",
      system: "نظام",
    };
    return map[ctx] || ctx;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="admin-card p-4 animate-pulse">
              <div className="h-4 bg-[var(--admin-border)] rounded w-20 mb-2"></div>
              <div className="h-8 bg-[var(--admin-border)] rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">واتساب المؤسسي</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">إدارة حسابات واتساب والرسائل والحملات</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          تحديث
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {statCards.map((stat, i) => (
          <div key={i} className="admin-card p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-1.5 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-[var(--admin-text)]">{stat.value}</div>
            <div className="text-xs text-[var(--admin-text-muted)] mt-0.5">{stat.label}</div>
            {"total" in stat && stat.total !== undefined && stat.total > 0 && (
              <div className="text-xs text-[var(--admin-text-muted)]">من {stat.total}</div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="admin-card p-5">
        <h2 className="text-lg font-semibold text-[var(--admin-text)] mb-4">إجراءات سريعة</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((action, i) => (
            <Button
              key={i}
              onClick={() => navigate(action.path)}
              className={`${action.color} text-white h-auto py-3 flex flex-col items-center gap-2`}
            >
              <action.icon className="w-5 h-5" />
              <span className="text-sm">{action.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Recent Messages */}
      <div className="admin-card">
        <div className="p-5 border-b border-[var(--admin-border)] flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--admin-text)]">آخر الرسائل</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin/whatsapp/messages")} className="gap-1 text-[var(--admin-primary)]">
            عرض الكل
            <ArrowUpRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="divide-y divide-[var(--admin-border)]">
          {recentMessages.length === 0 ? (
            <div className="p-8 text-center text-[var(--admin-text-muted)]">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>لا توجد رسائل بعد</p>
              <p className="text-sm mt-1">ابدأ بربط حساب واتساب وإرسال أول رسالة</p>
            </div>
          ) : (
            recentMessages.map((msg) => (
              <div key={msg.id} className="p-4 flex items-center gap-4 hover:bg-[var(--admin-surface)] transition-colors">
                <div className={`p-2 rounded-full ${msg.status === "sent" || msg.status === "delivered" || msg.status === "read" ? "bg-emerald-50" : msg.status === "failed" ? "bg-red-50" : "bg-gray-50"}`}>
                  {msg.status === "sent" || msg.status === "delivered" || msg.status === "read" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : msg.status === "failed" ? (
                    <XCircle className="w-4 h-4 text-red-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-[var(--admin-text)]">{msg.recipientName || msg.recipientPhone}</span>
                    {getStatusBadge(msg.status)}
                  </div>
                  <p className="text-sm text-[var(--admin-text-muted)] truncate mt-0.5">{msg.messageBody}</p>
                </div>
                <div className="text-left shrink-0">
                  <div className="text-xs text-[var(--admin-text-muted)]">{getContextLabel(msg.context)}</div>
                  <div className="text-xs text-[var(--admin-text-muted)] mt-0.5">
                    {new Date(msg.createdAt).toLocaleDateString("ar-SA")}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
