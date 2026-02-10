/**
 * VendorWhatsApp - صفحة واتساب الرئيسية في بوابة نسق
 * تتيح للمورد إدارة حساب واتساب، إرسال رسائل، وعرض الإحصائيات
 */
import { useState, useMemo } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Smartphone, MessageSquare, Send, Users, Bell, FileText,
  Plus, Settings, ChevronLeft, Loader2, CheckCircle2,
  XCircle, Clock, AlertTriangle, BarChart3, Zap,
  Phone, QrCode, RefreshCw, Eye, Pencil, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const NASAQ_BLUE = "var(--nasaq-primary)";

export default function VendorWhatsApp() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Form state for new account
  const [accountName, setAccountName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [provider, setProvider] = useState<string>("whatsapp_cloud");
  const [apiKey, setApiKey] = useState("");
  const [accessToken, setAccessToken] = useState("");

  // Fetch vendor's facility
  // @ts-expect-error auto-fix
  const { data: facility } = trpc.vendor.getMyFacility.useQuery();
  const facilityId = facility?.id;

  // Fetch WhatsApp accounts for this vendor
  const { data: accounts, isLoading: accountsLoading, refetch: refetchAccounts } = 
    trpc.whatsapp.vendorAccounts.list.useQuery(
      { facilityId: facilityId! },
      { enabled: !!facilityId }
    );

  // Fetch templates
  const { data: templates } = trpc.whatsapp.templates.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  // Fetch notification settings
  const { data: notifSettings } = trpc.whatsapp.notificationSettings.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  // Create account mutation
  const createAccount = trpc.whatsapp.vendorAccounts.create.useMutation({
    onSuccess: () => {
      toast({ title: "تم إضافة الحساب بنجاح" });
      setShowAddAccount(false);
      resetForm();
      refetchAccounts();
    },
    onError: (err) => {
      toast({ title: "خطأ", description: err.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setAccountName("");
    setPhoneNumber("");
    setProvider("whatsapp_cloud");
    setApiKey("");
    setAccessToken("");
  };

  const handleCreateAccount = () => {
    if (!facilityId) return;
    createAccount.mutate({
      accountName,
      phoneNumber,
      provider: provider as any,
      facilityId,
      apiKey: apiKey || undefined,
      accessToken: accessToken || undefined,
      isDefault: !accounts?.length,
    });
  };

  const activeAccounts = accounts?.filter((a: any) => a.status === "active") || [];
  const hasActiveAccount = activeAccounts.length > 0;

  // Stats
  const stats = useMemo(() => ({
    totalAccounts: accounts?.length || 0,
    activeAccounts: activeAccounts.length,
    totalTemplates: templates?.length || 0,
    activeNotifications: notifSettings?.filter((n: any) => n.isActive)?.length || 0,
  }), [accounts, templates, notifSettings, activeAccounts]);

  const providerLabels: Record<string, string> = {
    whatsapp_cloud: "WhatsApp Cloud API",
    "360dialog": "360dialog",
    twilio: "Twilio",
    wati: "WATI",
    ultramsg: "UltraMsg",
    green_api: "Green API",
    custom: "مخصص",
  };

  const statusLabels: Record<string, { label: string; color: string }> = {
    active: { label: "نشط", color: "bg-emerald-100 text-emerald-700" },
    inactive: { label: "غير نشط", color: "nasaq-bg-light nasaq-text-sec" },
    pending: { label: "قيد الربط", color: "bg-amber-100 text-amber-700" },
    suspended: { label: "معلق", color: "bg-red-100 text-red-700" },
  };

  if (accountsLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: NASAQ_BLUE }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold nasaq-text-primary flex items-center gap-2">
            <Smartphone className="h-6 w-6" style={{ color: NASAQ_BLUE }} />
            واتساب
          </h1>
          <p className="text-sm nasaq-text-sec mt-1">
            إدارة حسابات واتساب وإرسال الرسائل والإشعارات التلقائية
          </p>
        </div>
        <Dialog open={showAddAccount} onOpenChange={setShowAddAccount}>
          <DialogTrigger asChild>
            <Button style={{ backgroundColor: NASAQ_BLUE }} className="text-white">
              <Plus className="w-4 h-4 ml-2" />
              إضافة حساب
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>إضافة حساب واتساب</DialogTitle>
              <DialogDescription>
                ربط حساب واتساب جديد لإرسال الرسائل والإشعارات
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>اسم الحساب</Label>
                <Input
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="مثال: حساب المنشأة الرئيسي"
                />
              </div>
              <div className="space-y-2">
                <Label>رقم الهاتف</Label>
                <Input
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+966xxxxxxxxx"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>مزود الخدمة</Label>
                <Select value={provider} onValueChange={setProvider}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(providerLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>مفتاح API (اختياري)</Label>
                <Input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="أدخل مفتاح API"
                  dir="ltr"
                  type="password"
                />
              </div>
              <div className="space-y-2">
                <Label>رمز الوصول (اختياري)</Label>
                <Input
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="أدخل رمز الوصول"
                  dir="ltr"
                  type="password"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddAccount(false)}>إلغاء</Button>
              <Button
                onClick={handleCreateAccount}
                disabled={!accountName || !phoneNumber || createAccount.isPending}
                style={{ backgroundColor: NASAQ_BLUE }}
                className="text-white"
              >
                {createAccount.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                ) : (
                  <Plus className="w-4 h-4 ml-2" />
                )}
                إضافة
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "الحسابات", value: stats.totalAccounts, icon: Smartphone, sub: `${stats.activeAccounts} نشط` },
          { label: "القوالب", value: stats.totalTemplates, icon: FileText, sub: "قالب رسالة" },
          { label: "الإشعارات", value: stats.activeNotifications, icon: Bell, sub: "إشعار مفعّل" },
          { label: "الحالة", value: hasActiveAccount ? "متصل" : "غير متصل", icon: hasActiveAccount ? CheckCircle2 : XCircle, sub: hasActiveAccount ? "جاهز للإرسال" : "يرجى ربط حساب" },
        ].map((stat, i) => (
          <Card key={i} className="border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm nasaq-text-sec">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <p className="text-xs nasaq-text-sec mt-1">{stat.sub}</p>
                </div>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `color-mix(in oklch, ${NASAQ_BLUE} 15%, transparent)` }}>
                  <stat.icon className="w-6 h-6" style={{ color: NASAQ_BLUE }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="accounts">الحسابات</TabsTrigger>
          <TabsTrigger value="quick-send">إرسال سريع</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "قوالب الرسائل", desc: "إنشاء وإدارة قوالب الرسائل", icon: FileText, href: "/vendor/whatsapp/templates" },
              { label: "إشعارات تلقائية", desc: "إعداد إشعارات الحجوزات", icon: Bell, href: "/vendor/whatsapp/notifications" },
              { label: "إرسال حملة", desc: "إرسال رسائل جماعية", icon: Send, href: "/vendor/whatsapp/campaign" },
            ].map((action, i) => (
              <Link key={i} href={action.href}>
                <Card className="border hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `color-mix(in oklch, ${NASAQ_BLUE} 15%, transparent)` }}>
                        <action.icon className="w-6 h-6" style={{ color: NASAQ_BLUE }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold nasaq-text-primary group-hover:text-[var(--nasaq-primary)] transition-colors">{action.label}</h3>
                        <p className="text-sm nasaq-text-sec mt-1">{action.desc}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Recent Activity */}
          {!hasActiveAccount && (
            <Card className="border-dashed border-2">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: `color-mix(in oklch, ${NASAQ_BLUE} 10%, transparent)` }}>
                  <Smartphone className="w-8 h-8" style={{ color: NASAQ_BLUE }} />
                </div>
                <h3 className="text-lg font-semibold mb-2">لم يتم ربط حساب واتساب بعد</h3>
                <p className="nasaq-text-sec mb-4">
                  قم بربط حساب واتساب لبدء إرسال الإشعارات والرسائل لعملائك
                </p>
                <Button onClick={() => setShowAddAccount(true)} style={{ backgroundColor: NASAQ_BLUE }} className="text-white">
                  <Plus className="w-4 h-4 ml-2" />
                  ربط حساب واتساب
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Accounts Tab */}
        <TabsContent value="accounts" className="space-y-4 mt-4">
          {accounts?.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="p-8 text-center">
                <p className="nasaq-text-sec">لا توجد حسابات واتساب مربوطة</p>
                <Button onClick={() => setShowAddAccount(true)} className="mt-4" style={{ backgroundColor: NASAQ_BLUE }}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة حساب
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {accounts?.map((account: any) => {
                const status = statusLabels[account.status] || statusLabels.inactive;
                return (
                  <Card key={account.id} className="border">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `color-mix(in oklch, ${NASAQ_BLUE} 15%, transparent)` }}>
                            <Phone className="w-6 h-6" style={{ color: NASAQ_BLUE }} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{account.accountName}</h3>
                              {account.isDefault && (
                                <Badge variant="outline" className="text-xs">افتراضي</Badge>
                              )}
                            </div>
                            <p className="text-sm nasaq-text-sec" dir="ltr">{account.phoneNumber}</p>
                            <p className="text-xs nasaq-text-sec mt-1">
                              {providerLabels[account.provider] || account.provider}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={status.color}>{status.label}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Quick Send Tab */}
        <TabsContent value="quick-send" className="space-y-4 mt-4">
          <QuickSendForm 
            hasActiveAccount={hasActiveAccount} 
            templates={templates || []} 
            facilityId={facilityId}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Quick Send Component
function QuickSendForm({ hasActiveAccount, templates, facilityId }: { 
  hasActiveAccount: boolean; 
  templates: any[]; 
  facilityId?: number;
}) {
  const { toast } = useToast();
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  const sendMessage = trpc.whatsapp.sendMessage.useMutation({
    onSuccess: () => {
      toast({ title: "تم إرسال الرسالة بنجاح" });
      setPhone("");
      setMessage("");
    },
    onError: (err) => {
      toast({ title: "خطأ في الإرسال", description: err.message, variant: "destructive" });
    },
  });

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find((t: any) => t.id.toString() === templateId);
    if (template) {
      setMessage(template.content);
    }
  };

  if (!hasActiveAccount) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
          <h3 className="text-lg font-semibold mb-2">يجب ربط حساب واتساب أولاً</h3>
          <p className="nasaq-text-sec">
            لإرسال الرسائل، يرجى ربط حساب واتساب نشط من تبويب "الحسابات"
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">إرسال رسالة سريعة</CardTitle>
        <CardDescription>إرسال رسالة واتساب مباشرة لعميل</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>رقم الهاتف</Label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+966xxxxxxxxx"
            dir="ltr"
          />
        </div>
        <div className="space-y-2">
          <Label>اختر قالب (اختياري)</Label>
          <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
            <SelectTrigger>
              <SelectValue placeholder="اختر قالب رسالة..." />
            </SelectTrigger>
            <SelectContent>
              {templates.map((t: any) => (
                <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>نص الرسالة</Label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="اكتب رسالتك هنا..."
            className="w-full min-h-[120px] p-3 rounded-lg border bg-background nasaq-text-primary resize-y"
          />
        </div>
        <Button
          onClick={() => {
            if (!phone || !message) {
              toast({ title: "يرجى ملء جميع الحقول", variant: "destructive" });
              return;
            }
            sendMessage.mutate({
              recipientPhone: phone,
              // @ts-expect-error auto-fix
              content: message,
              messageType: "text",
            });
          }}
          disabled={sendMessage.isPending || !phone || !message}
          style={{ backgroundColor: NASAQ_BLUE }}
          className="text-white w-full"
        >
          {sendMessage.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin ml-2" />
          ) : (
            <Send className="w-4 h-4 ml-2" />
          )}
          إرسال الرسالة
        </Button>
      </CardContent>
    </Card>
  );
}
