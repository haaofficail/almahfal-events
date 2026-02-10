/**
 * VendorWhatsAppCampaign - إنشاء حملة واتساب جديدة للمورد
 */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Send, ChevronLeft, Loader2, Users, FileText,
  Calendar, Clock, CheckCircle2, AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const NASAQ_BLUE = "var(--nasaq-primary)";

export default function VendorWhatsAppCampaign() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [targetAudience, setTargetAudience] = useState("customers");
  const [scheduleType, setScheduleType] = useState<"now" | "scheduled">("now");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  // @ts-expect-error auto-fix
  const { data: facility } = trpc.vendor.getMyFacility.useQuery();
  const facilityId = facility?.id;

  const { data: templates } = trpc.whatsapp.templates.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const { data: accounts } = trpc.whatsapp.vendorAccounts.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const createCampaign = trpc.whatsapp.campaigns.create.useMutation({
    onSuccess: () => {
      toast({ title: "تم إنشاء الحملة بنجاح", description: scheduleType === "now" ? "سيتم إرسال الرسائل الآن" : "تم جدولة الحملة" });
      setLocation("/vendor/whatsapp");
    },
    onError: (err) => toast({ title: "خطأ", description: err.message, variant: "destructive" }),
  });

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = (templates || []).find((t: any) => t.id.toString() === templateId);
    if (template) {
      // @ts-expect-error auto-fix
      setMessage(template.content);
    }
  };

  const handleSubmit = () => {
    if (!facilityId || !name || !message) {
      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }

    const scheduledAt = scheduleType === "scheduled" && scheduledDate && scheduledTime
      ? new Date(`${scheduledDate}T${scheduledTime}`).getTime()
      : undefined;

    createCampaign.mutate({
      name,
      message,
      templateId: selectedTemplate ? parseInt(selectedTemplate) : undefined,
      targetAudience: targetAudience as any,
      facilityId,
      // @ts-expect-error auto-fix
      scheduledAt,
      status: scheduleType === "now" ? "sending" : "scheduled",
    });
  };

  const hasActiveAccount = (accounts || []).some((a: any) => a.status === "active");

  if (!hasActiveAccount) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/vendor/whatsapp">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">حملة واتساب جديدة</h1>
        </div>
        <Card className="border-dashed border-2">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
            <h3 className="text-lg font-semibold mb-2">يجب ربط حساب واتساب أولاً</h3>
            <p className="nasaq-text-sec mb-4">لإنشاء حملة، يرجى ربط حساب واتساب نشط</p>
            <Link href="/vendor/whatsapp">
              <Button style={{ backgroundColor: NASAQ_BLUE }} className="text-white">
                العودة لإعداد الحساب
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/vendor/whatsapp">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold nasaq-text-primary flex items-center gap-2">
              <Send className="h-6 w-6" style={{ color: NASAQ_BLUE }} />
              حملة واتساب جديدة
            </h1>
            <p className="text-sm nasaq-text-sec mt-1">
              إرسال رسائل جماعية لعملائك عبر واتساب
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Campaign Details */}
          <Card className="border">
            <CardHeader>
              <CardTitle className="text-lg">تفاصيل الحملة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الحملة *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: عرض نهاية الأسبوع"
                />
              </div>

              <div className="space-y-2">
                <Label>الجمهور المستهدف</Label>
                <Select value={targetAudience} onValueChange={setTargetAudience}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customers">جميع العملاء</SelectItem>
                    <SelectItem value="all">الكل</SelectItem>
                    <SelectItem value="custom">مخصص</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Message */}
          <Card className="border">
            <CardHeader>
              <CardTitle className="text-lg">الرسالة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>اختر قالب (اختياري)</Label>
                <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                  <SelectTrigger><SelectValue placeholder="اختر قالب رسالة..." /></SelectTrigger>
                  <SelectContent>
                    {(templates || []).map((t: any) => (
                      <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>نص الرسالة *</Label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="اكتب رسالة الحملة هنا..."
                  className="min-h-[150px]"
                />
                <p className="text-xs nasaq-text-sec">{message.length} حرف</p>
              </div>
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card className="border">
            <CardHeader>
              <CardTitle className="text-lg">الجدولة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setScheduleType("now")}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    scheduleType === "now"
                      ? "border-[var(--nasaq-primary)] nasaq-bg-light/50"
                      : "nasaq-border-default hover:border-muted-foreground/30"
                  }`}
                >
                  <Send className="w-6 h-6 mx-auto mb-2" style={{ color: scheduleType === "now" ? NASAQ_BLUE : undefined }} />
                  <p className="font-medium text-sm">إرسال الآن</p>
                  <p className="text-xs nasaq-text-sec mt-1">إرسال فوري</p>
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleType("scheduled")}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    scheduleType === "scheduled"
                      ? "border-[var(--nasaq-primary)] nasaq-bg-light/50"
                      : "nasaq-border-default hover:border-muted-foreground/30"
                  }`}
                >
                  <Calendar className="w-6 h-6 mx-auto mb-2" style={{ color: scheduleType === "scheduled" ? NASAQ_BLUE : undefined }} />
                  <p className="font-medium text-sm">جدولة</p>
                  <p className="text-xs nasaq-text-sec mt-1">تحديد موعد</p>
                </button>
              </div>

              {scheduleType === "scheduled" && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <Label>التاريخ</Label>
                    <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>الوقت</Label>
                    <Input type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Preview Sidebar */}
        <div className="space-y-4">
          <Card className="border sticky top-4">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5" style={{ color: NASAQ_BLUE }} />
                معاينة
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* WhatsApp Preview */}
              <div className="bg-[var(--color-bg)] rounded-xl p-3 min-h-[200px]">
                {message ? (
                  <div className="bg-[var(--color-bg)] rounded-lg p-3 max-w-[90%] mr-auto shadow-sm">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap nasaq-text-primary">{message}</p>
                    <p className="text-[10px] nasaq-text-sec text-left mt-1">
                      {scheduleType === "scheduled" && scheduledTime ? scheduledTime : "الآن"}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[180px]">
                    <p className="text-sm nasaq-text-sec">اكتب رسالة لمعاينتها</p>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="nasaq-text-sec">الجمهور:</span>
                  <span className="font-medium">
                    {targetAudience === "customers" ? "جميع العملاء" : targetAudience === "all" ? "الكل" : "مخصص"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="nasaq-text-sec">الإرسال:</span>
                  <span className="font-medium">
                    {scheduleType === "now" ? "فوري" : scheduledDate ? `${scheduledDate} ${scheduledTime}` : "غير محدد"}
                  </span>
                </div>
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={!name || !message || createCampaign.isPending}
                style={{ backgroundColor: NASAQ_BLUE }}
                className="text-white w-full mt-4"
              >
                {createCampaign.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                ) : (
                  <Send className="w-4 h-4 ml-2" />
                )}
                {scheduleType === "now" ? "إرسال الحملة الآن" : "جدولة الحملة"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
