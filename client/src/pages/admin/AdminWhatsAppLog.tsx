/**
 * ═══════════════════════════════════════════════════════════════
 * 📋 سجل رسائل واتساب — عرض وتتبع جميع الرسائل المرسلة
 * ═══════════════════════════════════════════════════════════════
 */
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  MessageSquare, Search, Phone, Clock, CheckCircle2, XCircle,
  Send, Eye, AlertTriangle, RefreshCw, BarChart3,
  ArrowDownRight, ArrowUpRight, Filter,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  queued: { label: "في الانتظار", color: "bg-gray-100 text-gray-600", icon: Clock },
  sent: { label: "مرسلة", color: "bg-blue-100 text-blue-600", icon: Send },
  delivered: { label: "تم التسليم", color: "bg-emerald-100 text-emerald-600", icon: CheckCircle2 },
  read: { label: "مقروءة", color: "bg-green-100 text-green-700", icon: Eye },
  failed: { label: "فشلت", color: "bg-red-100 text-red-600", icon: XCircle },
  rejected: { label: "مرفوضة", color: "bg-orange-100 text-orange-600", icon: AlertTriangle },
};

const CONTEXT_MAP: Record<string, string> = {
  manual: "يدوي",
  auto_notification: "إشعار تلقائي",
  campaign: "حملة",
  reminder: "تذكير",
  system: "نظام",
};

export default function AdminWhatsAppLog() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [contextFilter, setContextFilter] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState<any>(null);

  // ─── Data ───
  const { data: messages = [], isLoading, refetch } = trpc.whatsapp.messages.list.useQuery({
    status: statusFilter !== "all" ? statusFilter as any : undefined,
    context: contextFilter !== "all" ? contextFilter as any : undefined,
    search: search || undefined,
  });
  const { data: stats = [] } = trpc.whatsapp.messages.stats.useQuery();

  // ─── Stats ───
  const statsSummary = useMemo(() => {
    const map: Record<string, number> = {};
    stats.forEach((s: any) => { map[s.status] = s.count; });
    return {
      total: Object.values(map).reduce((a: number, b: number) => a + b, 0),
      sent: (map.sent || 0) + (map.delivered || 0) + (map.read || 0),
      failed: map.failed || 0,
      queued: map.queued || 0,
      delivered: map.delivered || 0,
      read: map.read || 0,
    };
  }, [stats]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-[var(--admin-surface)] rounded animate-pulse" />
        {[1,2,3,4,5,6,7,8].map(i => (
          <div key={i} className="h-16 bg-[var(--admin-surface)] rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* ═══ Header ═══ */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">سجل الرسائل</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">
            تتبع جميع رسائل واتساب المرسلة مع حالتها
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}
          className="border-[var(--admin-border)] text-[var(--admin-text-muted)]">
          <RefreshCw className="w-4 h-4 ml-1.5" />
          تحديث
        </Button>
      </div>

      {/* ═══ Stats ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {[
          { label: "الإجمالي", value: statsSummary.total, icon: MessageSquare, color: "text-[var(--admin-primary)]" },
          { label: "نجحت", value: statsSummary.sent, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "تم التسليم", value: statsSummary.delivered, icon: ArrowDownRight, color: "text-blue-600" },
          { label: "مقروءة", value: statsSummary.read, icon: Eye, color: "text-green-600" },
          { label: "فشلت", value: statsSummary.failed, icon: XCircle, color: "text-red-600" },
          { label: "في الانتظار", value: statsSummary.queued, icon: Clock, color: "text-amber-600" },
        ].map((s, i) => (
          <div key={i} className="admin-card p-3 text-center">
            <s.icon className={`w-4 h-4 mx-auto mb-1 ${s.color}`} />
            <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
            <div className="text-[10px] text-[var(--admin-text-muted)]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ═══ Filters ═══ */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
          <Input
            placeholder="بحث برقم الهاتف أو اسم المستلم..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 bg-[var(--admin-bg)] border-[var(--admin-border)]"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] bg-[var(--admin-bg)] border-[var(--admin-border)]">
            <SelectValue placeholder="جميع الحالات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            {Object.entries(STATUS_MAP).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={contextFilter} onValueChange={setContextFilter}>
          <SelectTrigger className="w-[160px] bg-[var(--admin-bg)] border-[var(--admin-border)]">
            <SelectValue placeholder="جميع الأنواع" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الأنواع</SelectItem>
            {Object.entries(CONTEXT_MAP).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ═══ Messages List ═══ */}
      {messages.length === 0 ? (
        <Card className="admin-card">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <MessageSquare className="w-12 h-12 text-[var(--admin-text-muted)] mb-4" />
            <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">لا توجد رسائل</h3>
            <p className="text-sm text-[var(--admin-text-muted)]">لم يتم إرسال أي رسائل واتساب بعد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {messages.map((msg: any) => {
            const status = STATUS_MAP[msg.status] || STATUS_MAP.queued;
            const StatusIcon = status.icon;
            return (
              <Card
                key={msg.id}
                className="admin-card hover:shadow-sm transition-all cursor-pointer"
                onClick={() => setSelectedMessage(msg)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    {/* Status Icon */}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${status.color}`}>
                      <StatusIcon className="w-4 h-4" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium text-sm text-[var(--admin-text)] truncate">
                          {msg.recipientName || msg.recipientPhone}
                        </span>
                        <Badge variant="outline" className={`text-[10px] shrink-0 ${status.color}`}>
                          {status.label}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] shrink-0 bg-[var(--admin-surface)]">
                          {CONTEXT_MAP[msg.context] || msg.context}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--admin-text-muted)] line-clamp-1">
                        {msg.messageBody}
                      </p>
                    </div>

                    {/* Meta */}
                    <div className="text-left shrink-0">
                      <div className="text-[11px] text-[var(--admin-text-muted)] flex items-center gap-1" dir="ltr">
                        <Phone className="w-3 h-3" />
                        {msg.recipientPhone}
                      </div>
                      <div className="text-[10px] text-[var(--admin-text-muted)] flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {new Date(msg.createdAt).toLocaleString("ar-SA", { dateStyle: "short", timeStyle: "short" })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ═══ Message Detail Dialog ═══ */}
      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل الرسالة</DialogTitle>
            <DialogDescription>
              {selectedMessage?.recipientName || selectedMessage?.recipientPhone}
            </DialogDescription>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4 mt-2">
              {/* Status & Meta */}
              <div className="grid grid-cols-2 gap-3">
                <div className="admin-card p-3">
                  <div className="text-xs text-[var(--admin-text-muted)] mb-1">الحالة</div>
                  <Badge className={STATUS_MAP[selectedMessage.status]?.color || ""}>
                    {STATUS_MAP[selectedMessage.status]?.label || selectedMessage.status}
                  </Badge>
                </div>
                <div className="admin-card p-3">
                  <div className="text-xs text-[var(--admin-text-muted)] mb-1">النوع</div>
                  <span className="text-sm font-medium text-[var(--admin-text)]">
                    {CONTEXT_MAP[selectedMessage.context] || selectedMessage.context}
                  </span>
                </div>
              </div>

              {/* Phone */}
              <div className="admin-card p-3">
                <div className="text-xs text-[var(--admin-text-muted)] mb-1">رقم المستلم</div>
                <span className="text-sm font-mono" dir="ltr">{selectedMessage.recipientPhone}</span>
              </div>

              {/* Message Preview */}
              <div className="p-4 bg-[var(--admin-surface)] rounded-xl border border-[var(--admin-border)]">
                <div className="flex justify-end">
                  <div className="bg-emerald-50 rounded-lg rounded-tr-none p-3 max-w-[90%] shadow-sm border border-emerald-100">
                    <div className="text-sm text-gray-800 whitespace-pre-wrap">{selectedMessage.messageBody}</div>
                    <div className="text-[10px] text-gray-400 text-left mt-1" dir="ltr">
                      {selectedMessage.sentAt
                        ? new Date(selectedMessage.sentAt).toLocaleTimeString("ar-SA")
                        : "—"
                      }
                      {selectedMessage.status === "read" ? " ✓✓" : selectedMessage.status === "delivered" ? " ✓✓" : selectedMessage.status === "sent" ? " ✓" : ""}
                    </div>
                  </div>
                </div>
              </div>

              {/* Error */}
              {selectedMessage.errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-xs font-medium text-red-600 mb-1">رسالة الخطأ</div>
                  <p className="text-sm text-red-700">{selectedMessage.errorMessage}</p>
                  {selectedMessage.errorCode && (
                    <span className="text-xs text-red-500 font-mono">كود: {selectedMessage.errorCode}</span>
                  )}
                </div>
              )}

              {/* Timeline */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--admin-text-muted)]">التوقيت</div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-[var(--admin-text-muted)]" />
                    <span className="text-[var(--admin-text-muted)]">الإنشاء:</span>
                    <span className="text-[var(--admin-text)]">{new Date(selectedMessage.createdAt).toLocaleString("ar-SA")}</span>
                  </div>
                  {selectedMessage.sentAt && (
                    <div className="flex items-center gap-2">
                      <Send className="w-3 h-3 text-blue-500" />
                      <span className="text-[var(--admin-text-muted)]">الإرسال:</span>
                      <span className="text-[var(--admin-text)]">{new Date(selectedMessage.sentAt).toLocaleString("ar-SA")}</span>
                    </div>
                  )}
                  {selectedMessage.deliveredAt && (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      <span className="text-[var(--admin-text-muted)]">التسليم:</span>
                      <span className="text-[var(--admin-text)]">{new Date(selectedMessage.deliveredAt).toLocaleString("ar-SA")}</span>
                    </div>
                  )}
                  {selectedMessage.readAt && (
                    <div className="flex items-center gap-2">
                      <Eye className="w-3 h-3 text-green-500" />
                      <span className="text-[var(--admin-text-muted)]">القراءة:</span>
                      <span className="text-[var(--admin-text)]">{new Date(selectedMessage.readAt).toLocaleString("ar-SA")}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
