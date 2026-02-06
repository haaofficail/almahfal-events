import { useState, useMemo } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowRight, UserCheck, UserX, HelpCircle, Users, Copy, ExternalLink,
  Search, Calendar, MessageSquare, Share2, FileSpreadsheet, Download, Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const statusConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
  attending: { label: "سأحضر", color: "text-green-700", icon: UserCheck, bg: "bg-green-50 dark:bg-green-900/20" },
  declined: { label: "أعتذر", color: "text-red-700", icon: UserX, bg: "bg-red-50 dark:bg-red-900/20" },
  maybe: { label: "ربما", color: "text-amber-700", icon: HelpCircle, bg: "bg-amber-50 dark:bg-amber-900/20" },
};

export default function EventRsvp() {
  const params = useParams<{ eventId: string }>();
  const eventId = Number(params.eventId);
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const { data, isLoading } = trpc.events.getEventRsvps.useQuery({ eventId });
  const { data: website } = trpc.events.getEventWebsite.useQuery({ eventId });

  const exportMutation = trpc.eventShare.exportRsvpExcel.useMutation({
    onSuccess: (result) => {
      // تحويل base64 إلى Blob وتحميل الملف
      const byteCharacters = atob(result.base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "تم تصدير القائمة بنجاح",
        description: `${result.totalRsvps} رد - ${result.attending} سيحضرون - ${result.totalGuests} مرافق`,
      });
    },
    onError: () => {
      toast({ title: "حدث خطأ أثناء التصدير", variant: "destructive" });
    },
  });

  const filteredRsvps = useMemo(() => {
    if (!data?.rsvps) return [];
    return data.rsvps.filter(r => {
      const matchesSearch = !searchQuery ||
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.phone && r.phone.includes(searchQuery)) ||
        (r.email && r.email.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus = filterStatus === "all" || r.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [data?.rsvps, searchQuery, filterStatus]);

  const stats = data?.stats;

  const publicUrl = website?.slug ? `${window.location.origin}/event/${website.slug}` : null;

  const copyLink = () => {
    if (publicUrl) {
      navigator.clipboard.writeText(publicUrl);
      toast({ title: "تم نسخ الرابط" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900" dir="rtl">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href={`/mahfal/events/${eventId}`}>
                <Button variant="ghost" size="icon"><ArrowRight className="h-5 w-5" /></Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">ردود الحضور (RSVP)</h1>
                <p className="text-sm text-muted-foreground">{stats?.total || 0} رد</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {(data?.rsvps?.length ?? 0) > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportMutation.mutate({ eventId })}
                  disabled={exportMutation.isPending}
                  className="gap-1.5"
                >
                  {exportMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                  )}
                  {exportMutation.isPending ? "جاري التصدير..." : "تصدير Excel"}
                </Button>
              )}
              {publicUrl && (
                <>
                  <Button variant="outline" size="sm" onClick={copyLink} className="gap-1.5">
                    <Copy className="h-3.5 w-3.5" /> نسخ رابط الدعوة
                  </Button>
                  <Link href={`/event/${website?.slug}`}>
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5" /> معاينة الصفحة
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="h-8 w-8 mx-auto text-primary mb-2" />
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">إجمالي الردود</div>
              </CardContent>
            </Card>
            <Card className="border-green-200 dark:border-green-800">
              <CardContent className="p-4 text-center">
                <UserCheck className="h-8 w-8 mx-auto text-green-600 mb-2" />
                <div className="text-2xl font-bold text-green-700">{stats.attending}</div>
                <div className="text-sm text-muted-foreground">سيحضرون</div>
              </CardContent>
            </Card>
            <Card className="border-red-200 dark:border-red-800">
              <CardContent className="p-4 text-center">
                <UserX className="h-8 w-8 mx-auto text-red-600 mb-2" />
                <div className="text-2xl font-bold text-red-700">{stats.declined}</div>
                <div className="text-sm text-muted-foreground">معتذرون</div>
              </CardContent>
            </Card>
            <Card className="border-amber-200 dark:border-amber-800">
              <CardContent className="p-4 text-center">
                <HelpCircle className="h-8 w-8 mx-auto text-amber-600 mb-2" />
                <div className="text-2xl font-bold text-amber-700">{stats.maybe}</div>
                <div className="text-sm text-muted-foreground">ربما</div>
              </CardContent>
            </Card>
            <Card className="border-blue-200 dark:border-blue-800">
              <CardContent className="p-4 text-center">
                <Users className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                <div className="text-2xl font-bold text-blue-700">{stats.totalGuests}</div>
                <div className="text-sm text-muted-foreground">إجمالي الحضور + المرافقين</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Visual Progress Bar */}
        {stats && stats.total > 0 && (
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">نسبة الردود</h3>
              <div className="h-6 rounded-full overflow-hidden flex bg-muted">
                {stats.attending > 0 && (
                  <div
                    className="bg-green-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                    style={{ width: `${(stats.attending / stats.total) * 100}%` }}
                  >
                    {Math.round((stats.attending / stats.total) * 100)}%
                  </div>
                )}
                {stats.maybe > 0 && (
                  <div
                    className="bg-amber-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                    style={{ width: `${(stats.maybe / stats.total) * 100}%` }}
                  >
                    {Math.round((stats.maybe / stats.total) * 100)}%
                  </div>
                )}
                {stats.declined > 0 && (
                  <div
                    className="bg-red-500 h-full flex items-center justify-center text-white text-xs font-medium transition-all"
                    style={{ width: `${(stats.declined / stats.total) * 100}%` }}
                  >
                    {Math.round((stats.declined / stats.total) * 100)}%
                  </div>
                )}
              </div>
              <div className="flex items-center gap-6 mt-3 text-sm">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-500" /> سيحضرون</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500" /> ربما</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> معتذرون</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Share Link Card */}
        {publicUrl && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <Share2 className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">شارك رابط الدعوة</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                شارك هذا الرابط مع ضيوفك ليتمكنوا من تأكيد حضورهم عبر نموذج RSVP التفاعلي
              </p>
              <div className="flex items-center gap-2">
                <Input value={publicUrl} readOnly className="bg-white dark:bg-gray-900 text-sm" />
                <Button onClick={copyLink} variant="outline" size="sm" className="shrink-0 gap-1.5">
                  <Copy className="h-3.5 w-3.5" /> نسخ
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filter & Search */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="بحث بالاسم أو الهاتف أو الإيميل..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex items-center gap-2">
            {["all", "attending", "declined", "maybe"].map(status => (
              <Button
                key={status}
                variant={filterStatus === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(status)}
              >
                {status === "all" ? "الكل" : statusConfig[status]?.label}
              </Button>
            ))}
          </div>
        </div>

        {/* RSVP List */}
        <div className="space-y-3">
          {filteredRsvps.map((rsvp: any) => {
            const config = statusConfig[rsvp.status];
            const Icon = config?.icon || HelpCircle;
            return (
              <Card key={rsvp.id} className={`overflow-hidden ${config?.bg || ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config?.bg || "bg-muted"}`}>
                        <Icon className={`h-5 w-5 ${config?.color || ""}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold">{rsvp.name}</h4>
                          <Badge variant="outline" className={config?.color}>
                            {config?.label}
                          </Badge>
                          {rsvp.guestCount > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              +{rsvp.guestCount} مرافق
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-0.5 flex-wrap">
                          {rsvp.phone && <span>{rsvp.phone}</span>}
                          {rsvp.email && <span>{rsvp.email}</span>}
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(rsvp.createdAt).toLocaleDateString("ar-SA")}
                          </span>
                        </div>
                        {rsvp.notes && (
                          <p className="text-sm text-muted-foreground mt-1 flex items-start gap-1">
                            <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                            {rsvp.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filteredRsvps.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {data?.rsvps?.length === 0 ? "لا توجد ردود بعد" : "لا توجد نتائج"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {data?.rsvps?.length === 0
                    ? "شارك رابط صفحة المناسبة مع ضيوفك ليتمكنوا من تأكيد حضورهم"
                    : "جرب تغيير معايير البحث أو التصفية"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
