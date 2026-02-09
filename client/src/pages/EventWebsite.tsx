import { useState, useEffect } from "react";
import { ArrowLeft, Globe, Eye, EyeOff, Save, ExternalLink, Calendar, MapPin, Mail, Users, Copy, Share2, MessageCircle, QrCode, UserCheck, UserX, HelpCircle, Link2 } from "lucide-react";
import { useLocation, useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { trpc } from "@/lib/trpc";

export default function EventWebsite() {
  const [, setLocation] = useLocation();
  const { eventId } = useParams<{ eventId: string }>();
  const { toast } = useToast();
  const numericEventId = parseInt(eventId || "0");

  // جلب بيانات صفحة الويب (eventWebsites)
  const { data: websiteData, isLoading, refetch } = trpc.events.getEventWebsite.useQuery(
    { eventId: numericEventId },
    { enabled: numericEventId > 0 }
  );

  // جلب إعدادات المشاركة (eventShareSettings)
  const { data: shareSettings, refetch: refetchShare } = trpc.eventShare.getSettings.useQuery(
    { eventId: numericEventId },
    { enabled: numericEventId > 0 }
  );

  // جلب إحصائيات RSVP
  const { data: rsvpStats } = trpc.eventShare.getRsvpStats.useQuery(
    { eventId: numericEventId },
    { enabled: numericEventId > 0 }
  );

  const saveWebsiteMutation = trpc.events.saveEventWebsite.useMutation({
    onSuccess: () => {
      refetch();
      toast({ title: "تم الحفظ بنجاح", description: "تم حفظ تغييرات صفحة الويب" });
    },
    onError: () => {
      toast({ title: "خطأ", description: "فشل في حفظ التغييرات", variant: "destructive" });
    },
  });

  const togglePublicMutation = trpc.eventShare.togglePublic.useMutation({
    onSuccess: (data) => {
      refetchShare();
      toast({
        title: data.isPublic ? "تم نشر الصفحة" : "تم إلغاء النشر",
        description: data.isPublic ? `رابط المشاركة: /e/${data.shareSlug}` : "الصفحة أصبحت خاصة",
      });
    },
    onError: () => {
      toast({ title: "خطأ", description: "فشل في تغيير حالة النشر", variant: "destructive" });
    },
  });

  const upsertSettingsMutation = trpc.eventShare.upsertSettings.useMutation({
    onSuccess: () => {
      refetchShare();
      toast({ title: "تم الحفظ", description: "تم حفظ إعدادات المشاركة" });
    },
  });

  const [website, setWebsite] = useState({
    title: "",
    subtitle: "",
    description: "",
    theme: "elegant",
    primaryColor: "var(--mahfal-primary)",
    coverImage: "",
    welcomeMessage: "",
    showGuestList: false,
    showTimeline: true,
    showLocation: true,
    showRSVP: true,
    isPublished: false,
  });

  const [shareData, setShareData] = useState({
    customMessage: "",
    themeColor: "var(--mahfal-primary)",
    showCountdown: true,
    showLocation: true,
  });

  useEffect(() => {
    if (websiteData) {
      setWebsite({
        title: websiteData.title || "",
        subtitle: websiteData.subtitle || "",
        description: websiteData.description || "",
        theme: websiteData.theme || "elegant",
        primaryColor: websiteData.primaryColor || "var(--mahfal-primary)",
        coverImage: websiteData.coverImage || "",
        welcomeMessage: websiteData.welcomeMessage || "",
        showGuestList: websiteData.showGuestList ?? false,
        showTimeline: websiteData.showTimeline ?? true,
        showLocation: websiteData.showLocation ?? true,
        showRSVP: websiteData.showRSVP ?? true,
        isPublished: websiteData.isPublished ?? false,
      });
    }
  }, [websiteData]);

  useEffect(() => {
    if (shareSettings) {
      setShareData({
        customMessage: shareSettings.customMessage || "",
        themeColor: shareSettings.themeColor || "var(--mahfal-primary)",
        showCountdown: shareSettings.showCountdown ?? true,
        showLocation: shareSettings.showLocation ?? true,
      });
    }
  }, [shareSettings]);

  const handleSave = () => {
    saveWebsiteMutation.mutate({
      eventId: numericEventId,
      ...website,
    });
  };

  const handleTogglePublish = () => {
    togglePublicMutation.mutate({ eventId: numericEventId });
  };

  const handleSaveShareSettings = () => {
    upsertSettingsMutation.mutate({
      eventId: numericEventId,
      ...shareData,
    });
  };

  const publicUrl = shareSettings?.shareSlug ? `${window.location.origin}/e/${shareSettings.shareSlug}` : null;
  const isPublic = shareSettings?.isPublic ?? false;

  const copyLink = () => {
    if (publicUrl) {
      navigator.clipboard.writeText(publicUrl);
      toast({ title: "تم نسخ الرابط", description: "يمكنك مشاركته مع ضيوفك" });
    }
  };

  const shareWhatsApp = () => {
    if (publicUrl) {
      const text = `🎉 ${website.title || "دعوة لمناسبة"}\n\n${website.subtitle || ""}\n\n🔗 ${publicUrl}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--mahfal-primary)]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <Button variant="ghost" onClick={() => setLocation(`/mahfal/events/${eventId}`)} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبة
        </Button>

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">صفحة الويب والمشاركة</h1>
              <p className="text-gray-600">أنشئ صفحة مشاركة جميلة لمناسبتك مع نموذج RSVP</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={handleTogglePublish} className="gap-2" disabled={togglePublicMutation.isPending}>
              {isPublic ? (
                <><EyeOff className="w-4 h-4" />إلغاء النشر</>
              ) : (
                <><Eye className="w-4 h-4" />نشر الصفحة</>
              )}
            </Button>
            <Button onClick={handleSave} disabled={saveWebsiteMutation.isPending} className="gap-2 bg-[var(--mahfal-primary)]">
              <Save className="w-4 h-4" />
              {saveWebsiteMutation.isPending ? "جاري الحفظ..." : "حفظ"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Share Link Card - الأهم */}
        {isPublic && publicUrl && (
          <Card className="border-green-200 bg-green-50/50 dark:bg-green-900/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Link2 className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <h3 className="font-bold text-green-800">الصفحة منشورة</h3>
                  <p className="text-sm text-green-600">شارك هذا الرابط مع ضيوفك ليتمكنوا من تأكيد حضورهم</p>
                </div>
                <Badge className="mr-auto bg-green-600">عامة</Badge>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <Input value={publicUrl} readOnly className="bg-white text-sm font-mono" />
                <Button onClick={copyLink} variant="outline" size="sm" className="shrink-0 gap-1.5">
                  <Copy className="h-3.5 w-3.5" /> نسخ
                </Button>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <ExternalLink className="h-3.5 w-3.5" /> معاينة الصفحة
                  </Button>
                </a>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={shareWhatsApp}>
                  <MessageCircle className="h-3.5 w-3.5" /> مشاركة واتساب
                </Button>
                <Link href={`/mahfal/events/${eventId}/rsvp`}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Users className="h-3.5 w-3.5" /> عرض ردود الحضور ({rsvpStats?.total || 0})
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* RSVP Stats */}
        {rsvpStats && rsvpStats.total > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="h-6 w-6 mx-auto text-primary mb-1" />
                <div className="text-xl font-bold">{rsvpStats.total}</div>
                <div className="text-xs text-muted-foreground">إجمالي الردود</div>
              </CardContent>
            </Card>
            <Card className="border-green-200">
              <CardContent className="p-4 text-center">
                <UserCheck className="h-6 w-6 mx-auto text-green-600 mb-1" />
                <div className="text-xl font-bold text-green-700">{rsvpStats.attending}</div>
                <div className="text-xs text-muted-foreground">سيحضرون</div>
              </CardContent>
            </Card>
            <Card className="border-red-200">
              <CardContent className="p-4 text-center">
                <UserX className="h-6 w-6 mx-auto text-red-600 mb-1" />
                <div className="text-xl font-bold text-red-700">{rsvpStats.declined}</div>
                <div className="text-xs text-muted-foreground">معتذرون</div>
              </CardContent>
            </Card>
            <Card className="border-amber-200">
              <CardContent className="p-4 text-center">
                <HelpCircle className="h-6 w-6 mx-auto text-amber-600 mb-1" />
                <div className="text-xl font-bold text-amber-700">{rsvpStats.maybe}</div>
                <div className="text-xs text-muted-foreground">ربما</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Settings Panel */}
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">المعلومات الأساسية</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">عنوان المناسبة *</Label>
                  <Input id="title" value={website.title} onChange={(e) => setWebsite({ ...website, title: e.target.value })} placeholder="حفل زفاف أحمد وسارة" />
                </div>
                <div>
                  <Label htmlFor="subtitle">العنوان الفرعي</Label>
                  <Input id="subtitle" value={website.subtitle} onChange={(e) => setWebsite({ ...website, subtitle: e.target.value })} placeholder="نسعد بحضوركم" />
                </div>
                <div>
                  <Label htmlFor="description">الوصف</Label>
                  <Textarea id="description" value={website.description} onChange={(e) => setWebsite({ ...website, description: e.target.value })} placeholder="يسرنا دعوتكم..." rows={3} />
                </div>
                <div>
                  <Label htmlFor="welcomeMessage">رسالة الترحيب</Label>
                  <Textarea id="welcomeMessage" value={website.welcomeMessage} onChange={(e) => setWebsite({ ...website, welcomeMessage: e.target.value })} placeholder="أهلاً وسهلاً بكم..." rows={2} />
                </div>
                <div>
                  <Label htmlFor="primaryColor">اللون الأساسي</Label>
                  <div className="flex gap-2">
                    <Input id="primaryColor" type="color" value={website.primaryColor} onChange={(e) => setWebsite({ ...website, primaryColor: e.target.value })} className="w-20 h-10" />
                    <Input value={website.primaryColor} onChange={(e) => setWebsite({ ...website, primaryColor: e.target.value })} placeholder="var(--mahfal-primary)" />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">خيارات العرض</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="showTimeline">عرض الجدول الزمني</Label>
                  <Switch id="showTimeline" checked={website.showTimeline} onCheckedChange={(checked) => setWebsite({ ...website, showTimeline: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="showLocation">عرض الموقع</Label>
                  <Switch id="showLocation" checked={website.showLocation} onCheckedChange={(checked) => setWebsite({ ...website, showLocation: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="showRSVP">عرض نموذج تأكيد الحضور (RSVP)</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">يتيح للضيوف تأكيد حضورهم مباشرة من صفحة المناسبة</p>
                  </div>
                  <Switch id="showRSVP" checked={website.showRSVP} onCheckedChange={(checked) => setWebsite({ ...website, showRSVP: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="showGuestList">عرض قائمة المدعوين</Label>
                  <Switch id="showGuestList" checked={website.showGuestList} onCheckedChange={(checked) => setWebsite({ ...website, showGuestList: checked })} />
                </div>
              </div>
            </Card>

            {/* Share Settings */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">إعدادات صفحة المشاركة</h2>
              <p className="text-sm text-muted-foreground mb-4">هذه الإعدادات تتحكم في شكل صفحة المشاركة العامة التي يراها الضيوف</p>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="customMessage">رسالة الدعوة</Label>
                  <Textarea
                    id="customMessage"
                    value={shareData.customMessage}
                    onChange={(e) => setShareData({ ...shareData, customMessage: e.target.value })}
                    placeholder="بسم الله الرحمن الرحيم..."
                    rows={3}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>عرض العداد التنازلي</Label>
                  <Switch checked={shareData.showCountdown} onCheckedChange={(checked) => setShareData({ ...shareData, showCountdown: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <Label>عرض الموقع في صفحة المشاركة</Label>
                  <Switch checked={shareData.showLocation} onCheckedChange={(checked) => setShareData({ ...shareData, showLocation: checked })} />
                </div>
                <Button onClick={handleSaveShareSettings} variant="outline" className="w-full gap-2" disabled={upsertSettingsMutation.isPending}>
                  <Save className="w-4 h-4" />
                  {upsertSettingsMutation.isPending ? "جاري الحفظ..." : "حفظ إعدادات المشاركة"}
                </Button>
              </div>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">معاينة الصفحة</h2>
                {isPublic && publicUrl && (
                  <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <ExternalLink className="w-4 h-4" />
                      فتح الموقع
                    </Button>
                  </a>
                )}
              </div>

              {/* Preview */}
              <div className="border-2 border-gray-200 rounded-lg overflow-hidden shadow-sm">
                <div className="p-8 text-center text-white relative" style={{ backgroundColor: website.primaryColor }}>
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="relative z-10">
                    <h1 className="text-2xl font-bold mb-2">{website.title || "عنوان المناسبة"}</h1>
                    {website.subtitle && <p className="text-lg opacity-90">{website.subtitle}</p>}
                  </div>
                </div>
                <div className="p-6 bg-white space-y-4">
                  {website.welcomeMessage && (
                    <div className="text-center">
                      <p className="text-gray-700">{website.welcomeMessage}</p>
                    </div>
                  )}
                  {website.description && (
                    <div className="text-center">
                      <p className="text-gray-600 text-sm">{website.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {website.showTimeline && (
                      <div className="p-3 bg-gray-50 rounded-lg text-center text-sm flex items-center justify-center gap-2">
                        <Calendar className="w-4 h-4" style={{ color: website.primaryColor }} />
                        الجدول الزمني
                      </div>
                    )}
                    {website.showLocation && (
                      <div className="p-3 bg-gray-50 rounded-lg text-center text-sm flex items-center justify-center gap-2">
                        <MapPin className="w-4 h-4" style={{ color: website.primaryColor }} />
                        الموقع
                      </div>
                    )}
                    {website.showRSVP && (
                      <div className="p-3 rounded-lg text-center text-sm flex items-center justify-center gap-2 border-2 border-dashed" style={{ borderColor: website.primaryColor, color: website.primaryColor }}>
                        <Mail className="w-4 h-4" />
                        نموذج تأكيد الحضور
                      </div>
                    )}
                    {website.showGuestList && (
                      <div className="p-3 bg-gray-50 rounded-lg text-center text-sm flex items-center justify-center gap-2">
                        <Users className="w-4 h-4" style={{ color: website.primaryColor }} />
                        المدعوين
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">الحالة:</span>
                  <Badge variant={isPublic ? "default" : "secondary"} className={isPublic ? "bg-green-600" : ""}>
                    {isPublic ? "منشور" : "مسودة"}
                  </Badge>
                </div>
                {shareSettings?.viewCount != null && (
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Eye className="w-3.5 h-3.5" />
                    {shareSettings.viewCount} مشاهدة
                  </div>
                )}
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">إجراءات سريعة</h2>
              <div className="space-y-3">
                <Link href={`/mahfal/events/${eventId}/rsvp`}>
                  <Button variant="outline" className="w-full justify-start gap-3 h-12">
                    <UserCheck className="w-5 h-5 text-green-600" />
                    <div className="text-right">
                      <div className="font-medium">ردود الحضور (RSVP)</div>
                      <div className="text-xs text-muted-foreground">{rsvpStats?.total || 0} رد - {rsvpStats?.attending || 0} مؤكد</div>
                    </div>
                  </Button>
                </Link>
                <Link href={`/mahfal/events/${eventId}/guests`}>
                  <Button variant="outline" className="w-full justify-start gap-3 h-12">
                    <Users className="w-5 h-5 text-blue-600" />
                    <div className="text-right">
                      <div className="font-medium">إدارة الضيوف</div>
                      <div className="text-xs text-muted-foreground">عرض وإدارة قائمة الضيوف</div>
                    </div>
                  </Button>
                </Link>
                <Link href={`/mahfal/events/${eventId}/members`}>
                  <Button variant="outline" className="w-full justify-start gap-3 h-12">
                    <Users className="w-5 h-5 text-[var(--nasaq-primary)]" />
                    <div className="text-right">
                      <div className="font-medium">فريق التنظيم</div>
                      <div className="text-xs text-muted-foreground">إدارة أعضاء فريق التنظيم</div>
                    </div>
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
