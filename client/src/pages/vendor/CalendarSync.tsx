import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar, 
  Link2, 
  RefreshCw, 
  Copy, 
  Check, 
  Trash2,
  Plus,
  Clock,
  AlertCircle,
  Home,
  Plane
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

// Types
interface ExportToken {
  token: string;
}

interface ImportFeed {
  id: number;
  name: string;
  feedUrl: string;
  serviceId: number | null;
  isActive: boolean;
  lastSyncAt: Date | null;
  lastSyncStatus: string | null;
  lastSyncError: string | null;
  syncCount: number | null;
  createdAt: Date;
}

export default function CalendarSync() {
  const { toast } = useToast();
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [newFeedName, setNewFeedName] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [exportToken, setExportToken] = useState<string | null>(null);

  // جلب روابط iCal للمورد
  const { data: importFeeds, isLoading: loadingImport, refetch: refetchImport } = trpc.ical.listFeeds.useQuery();

  // Mutations
  const getExportToken = trpc.ical.getExportToken.useMutation({
    onSuccess: (data: ExportToken) => {
      setExportToken(data.token);
      toast({ title: "تم إنشاء رابط التصدير بنجاح" });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const regenerateToken = trpc.ical.regenerateExportToken.useMutation({
    onSuccess: (data: ExportToken) => {
      setExportToken(data.token);
      toast({ title: "تم تجديد رابط التصدير" });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const addFeed = trpc.ical.addFeed.useMutation({
    onSuccess: () => {
      toast({ title: "تم إضافة التقويم الخارجي بنجاح" });
      setNewFeedUrl("");
      setNewFeedName("");
      setIsAddDialogOpen(false);
      refetchImport();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const deleteFeed = trpc.ical.deleteFeed.useMutation({
    onSuccess: () => {
      toast({ title: "تم حذف التقويم" });
      refetchImport();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const syncFeed = trpc.ical.syncFeed.useMutation({
    onSuccess: (data) => {
      toast({ 
        title: "تم المزامنة بنجاح", 
        description: `تم استيراد ${data.eventsCount} حدث`
      });
      refetchImport();
    },
    onError: (error) => {
      toast({ title: "خطأ في المزامنة", description: error.message, variant: "destructive" });
    }
  });

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      toast({ title: "تم نسخ الرابط" });
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch (err) {
      toast({ title: "فشل نسخ الرابط", variant: "destructive" });
    }
  };

  const getSourceFromUrl = (url: string): string => {
    if (url.includes("airbnb")) return "airbnb";
    if (url.includes("gathern")) return "gathern";
    return "other";
  };

  const getSourceIcon = (url: string) => {
    const source = getSourceFromUrl(url);
    switch (source) {
      case "airbnb":
        return <Plane className="h-4 w-4" />;
      case "gathern":
        return <Home className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const getSourceLabel = (url: string) => {
    const source = getSourceFromUrl(url);
    switch (source) {
      case "airbnb":
        return "Airbnb";
      case "gathern":
        return "قذرن";
      default:
        return "أخرى";
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "لم تتم المزامنة بعد";
    return new Date(date).toLocaleString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Build export URL
  const getExportUrl = () => {
    if (!exportToken) return "";
    const baseUrl = window.location.origin;
    return `${baseUrl}/api/ical/export/${exportToken}`;
  };

  return (
    <div className="p-5 max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="text-right">
        <h1 className="text-2xl font-bold nasaq-text-primary">مزامنة التقويم</h1>
        <p className="nasaq-text-sec mt-1">
          قم بربط تقويمك مع Airbnb وقذرن لتجنب الحجوزات المتضاربة
        </p>
      </div>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="text-right">
              <CardTitle className="flex items-center gap-2 justify-end">
                <span>تصدير التقويم</span>
                <Link2 className="h-5 w-5 text-[var(--nasaq-primary)]" />
              </CardTitle>
              <CardDescription>
                شارك رابط iCal الخاص بك مع منصات أخرى لعرض حجوزاتك
              </CardDescription>
            </div>
            {!exportToken ? (
              <Button 
                onClick={() => getExportToken.mutate({})}
                disabled={getExportToken.isPending}
                className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
              >
                <Plus className="h-4 w-4 ml-2" />
                إنشاء رابط
              </Button>
            ) : (
              <Button 
                variant="outline"
                onClick={() => regenerateToken.mutate({})}
                disabled={regenerateToken.isPending}
              >
                <RefreshCw className="h-4 w-4 ml-2" />
                تجديد الرابط
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {exportToken ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 nasaq-bg-page rounded-lg">
                <div className="flex-1 text-right">
                  <p className="text-sm font-medium">رابط iCal للتصدير</p>
                  <p className="text-xs nasaq-text-sec font-mono truncate" dir="ltr">
                    {getExportUrl()}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(getExportUrl())}
                >
                  {copiedUrl === getExportUrl() ? (
                    <Check className="h-4 w-4 text-[var(--nasaq-primary)]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              
              <div className="mt-4 p-4 bg-[var(--nasaq-primary)] rounded-lg text-right">
                <h4 className="font-medium text-[color:var(--nasaq-primary-dark)] mb-2">كيفية الاستخدام:</h4>
                <ol className="text-sm text-[var(--nasaq-primary)] space-y-1 list-decimal list-inside">
                  <li>انسخ الرابط أعلاه</li>
                  <li>اذهب إلى إعدادات التقويم في Airbnb أو قذرن</li>
                  <li>ابحث عن خيار "استيراد تقويم" أو "Import Calendar"</li>
                  <li>الصق الرابط واحفظ</li>
                </ol>
              </div>
            </div>
          ) : (
            <div className="text-center py-5 nasaq-text-sec">
              <Calendar className="h-12 w-12 mx-auto mb-3 nasaq-text-muted" />
              <p>لم يتم إنشاء رابط تصدير بعد</p>
              <p className="text-sm">أنشئ رابطاً لمشاركة حجوزاتك مع منصات أخرى</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Import Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="text-right">
              <CardTitle className="flex items-center gap-2 justify-end">
                <span>استيراد التقويمات</span>
                <RefreshCw className="h-5 w-5 text-[var(--nasaq-primary)]" />
              </CardTitle>
              <CardDescription>
                أضف روابط iCal من Airbnb وقذرن لمزامنة الحجوزات تلقائياً
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة تقويم
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة تقويم خارجي</DialogTitle>
                  <DialogDescription>
                    أدخل رابط iCal من المنصة الخارجية
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>اسم التقويم</Label>
                    <Input
                      placeholder="مثال: شاليه الرياض - Airbnb"
                      value={newFeedName}
                      onChange={(e) => setNewFeedName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>رابط iCal</Label>
                    <Input
                      placeholder="https://..."
                      value={newFeedUrl}
                      onChange={(e) => setNewFeedUrl(e.target.value)}
                      dir="ltr"
                    />
                  </div>
                  
                  <div className="p-3 bg-[var(--nasaq-primary)] rounded-lg text-sm text-right">
                    <p className="font-medium text-[var(--nasaq-primary)] mb-1">كيفية الحصول على الرابط من Airbnb:</p>
                    <ol className="text-[var(--nasaq-primary)] space-y-1 list-decimal list-inside">
                      <li>اذهب إلى Calendar في لوحة التحكم</li>
                      <li>اضغط على Availability settings</li>
                      <li>انسخ رابط Export calendar</li>
                    </ol>
                  </div>
                  
                  <div className="p-3 bg-[var(--nasaq-primary)] rounded-lg text-sm text-right">
                    <p className="font-medium text-[var(--nasaq-primary)] mb-1">كيفية الحصول على الرابط من قذرن:</p>
                    <ol className="text-[var(--nasaq-primary)] space-y-1 list-decimal list-inside">
                      <li>اذهب إلى إعدادات العقار</li>
                      <li>ابحث عن قسم التقويم</li>
                      <li>انسخ رابط iCal</li>
                    </ol>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={() => addFeed.mutate({
                      name: newFeedName,
                      feedUrl: newFeedUrl,
                    })}
                    disabled={!newFeedUrl || !newFeedName || addFeed.isPending}
                    className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                  >
                    {addFeed.isPending ? "جاري الإضافة..." : "إضافة"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loadingImport ? (
            <div className="text-center py-4 nasaq-text-sec">جاري التحميل...</div>
          ) : importFeeds && importFeeds.length > 0 ? (
            <div className="space-y-3">
              {(importFeeds as any[]).map((feed: ImportFeed) => (
                <div key={feed.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteFeed.mutate({ feedId: feed.id })}
                        className="text-[var(--nasaq-primary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => syncFeed.mutate({ feedId: feed.id })}
                        disabled={syncFeed.isPending}
                      >
                        <RefreshCw className={`h-4 w-4 ${syncFeed.isPending ? 'animate-spin' : ''}`} />
                      </Button>
                    </div>
                    <div className="text-right flex-1">
                      <div className="flex items-center gap-2 justify-end">
                        <span className="font-medium">{feed.name}</span>
                        {getSourceIcon(feed.feedUrl)}
                        <Badge variant="secondary" className="text-xs">
                          {getSourceLabel(feed.feedUrl)}
                        </Badge>
                      </div>
                      <p className="text-xs nasaq-text-sec font-mono truncate mt-1" dir="ltr">
                        {feed.feedUrl}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs nasaq-text-sec justify-end">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          آخر مزامنة: {formatDate(feed.lastSyncAt)}
                        </span>
                        {feed.lastSyncStatus === "failed" && (
                          <span className="flex items-center gap-1 text-[var(--nasaq-primary)]">
                            <AlertCircle className="h-3 w-3" />
                            خطأ في المزامنة
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-5 nasaq-text-sec">
              <RefreshCw className="h-12 w-12 mx-auto mb-3 nasaq-text-muted" />
              <p>لم يتم إضافة تقويمات خارجية بعد</p>
              <p className="text-sm">أضف روابط iCal من Airbnb أو قذرن لمزامنة الحجوزات</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="bg-gradient-to-br from-[var(--nasaq-primary)]/5 to-[var(--nasaq-primary)]/10 border-[var(--nasaq-primary)]/20">
        <CardContent className="pt-6">
          <div className="text-right space-y-3">
            <h3 className="font-semibold text-[var(--nasaq-primary)]">ما هي مزامنة iCal؟</h3>
            <p className="text-sm nasaq-text-primary">
              مزامنة iCal تتيح لك ربط تقويمات الحجز من منصات مختلفة (مثل Airbnb وقذرن) 
              لتجنب الحجوزات المتضاربة. عند حجز عقارك في منصة واحدة، ستظهر هذه الفترة 
              محجوزة تلقائياً في المنصات الأخرى.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="p-3 nasaq-bg-surface rounded-lg">
                <h4 className="font-medium text-sm mb-1">التصدير (Export)</h4>
                <p className="text-xs nasaq-text-sec">
                  شارك حجوزاتك من هذه المنصة مع Airbnb وقذرن
                </p>
              </div>
              <div className="p-3 nasaq-bg-surface rounded-lg">
                <h4 className="font-medium text-sm mb-1">الاستيراد (Import)</h4>
                <p className="text-xs nasaq-text-sec">
                  استقبل الحجوزات من Airbnb وقذرن في هذه المنصة
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
