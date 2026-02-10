import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { 
  Activity, Search, Filter, Download, Eye, Clock,
  User, FileText, Edit, Trash2, Plus, Shield,
  AlertCircle, CheckCircle, Calendar, Globe
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ACTIVITY_CATEGORIES = [
  { value: "user_management", label: "إدارة المستخدمين", icon: User, color: "bg-[var(--admin-primary)]" },
  { value: "service_management", label: "إدارة الخدمات", icon: FileText, color: "bg-[var(--admin-primary)]" },
  { value: "booking_management", label: "إدارة الحجوزات", icon: Calendar, color: "bg-[var(--admin-primary)]" },
  { value: "financial", label: "مالية", icon: Shield, color: "bg-[var(--admin-primary)]" },
  { value: "system", label: "نظام", icon: Globe, color: "bg-[var(--admin-primary)]" },
  { value: "security", label: "أمان", icon: Shield, color: "bg-[var(--admin-primary)]" },
];

const ACTIVITY_TYPES_LABELS: Record<string, string> = {
  create: "إنشاء",
  update: "تعديل",
  delete: "حذف",
  approve: "موافقة",
  reject: "رفض",
  suspend: "تعليق",
  activate: "تفعيل",
  login: "تسجيل دخول",
  logout: "تسجيل خروج",
};

export default function AdminActivityLog() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [detailsDialog, setDetailsDialog] = useState<{ open: boolean; activity: any | null }>({ 
    open: false, 
    activity: null 
  });

  // Queries
  const { data: activities, isLoading, refetch } = trpc.admin.getActivityLog.useQuery();
  const { data: stats } = trpc.admin.getActivityStats.useQuery();

  // Filter activities
  const filteredActivities = activities?.filter((activity) => {
    const matchesSearch = activity.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         activity.activityType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || activity.activityCategory === categoryFilter;
    
    let matchesDate = true;
    if (dateFilter !== "all") {
      const activityDate = new Date(activity.createdAt);
      const now = new Date();
      
      if (dateFilter === "today") {
        matchesDate = activityDate.toDateString() === now.toDateString();
      } else if (dateFilter === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = activityDate >= weekAgo;
      } else if (dateFilter === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        matchesDate = activityDate >= monthAgo;
      }
    }
    
    return matchesSearch && matchesCategory && matchesDate;
  });

  const handleExport = () => {
    if (!filteredActivities || filteredActivities.length === 0) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }

    const csv = [
      ["ID", "الأدمن", "النوع", "الفئة", "الوصف", "الكيان", "IP", "التاريخ"].join(","),
      ...filteredActivities.map(a => [
        a.id,
        a.adminId,
        a.activityType,
        a.activityCategory,
        `"${a.description}"`,
        a.entityType || "-",
        a.ipAddress || "-",
        new Date(a.createdAt).toLocaleString('ar-SA')
      ].join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `activity_log_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success("تم تصدير البيانات بنجاح");
  };

  const viewDetails = (activity: any) => {
    setDetailsDialog({ open: true, activity });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-spin mx-auto mb-4 text-[var(--admin-primary)]" />
          <p className="text-[var(--admin-text-muted)]">جارٍ تحميل سجل النشاط...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">سجل نشاط الأدمن</h1>
        <p className="text-[var(--admin-text-muted)] mt-2">
          تتبع جميع العمليات والتغييرات التي قام بها المدراء
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">إجمالي العمليات</p>
                <p className="text-2xl font-bold mt-1">{toArabicNumber(stats.total)}</p>
              </div>
              <Activity className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">اليوم</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.today)}</p>
              </div>
              <Calendar className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">هذا الأسبوع</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.week)}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>

          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--admin-text-muted)]">مدراء نشطون</p>
                <p className="text-2xl font-bold mt-1 text-[var(--admin-primary)]">{toArabicNumber(stats.activeAdmins)}</p>
              </div>
              <User className="w-10 h-10 text-[var(--admin-primary)] opacity-20" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-card rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="بحث في السجل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger>
              <SelectValue placeholder="الفئة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الفئات</SelectItem>
              {ACTIVITY_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger>
              <SelectValue placeholder="الفترة الزمنية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الفترات</SelectItem>
              <SelectItem value="today">اليوم</SelectItem>
              <SelectItem value="week">آخر 7 أيام</SelectItem>
              <SelectItem value="month">آخر 30 يوم</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <p className="text-sm text-[var(--admin-text-muted)]">
            عرض {toArabicNumber(filteredActivities?.length || 0)} من {toArabicNumber(activities?.length || 0)} عملية
          </p>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="w-4 h-4 ml-2" />
            تصدير CSV
          </Button>
        </div>
      </div>

      {/* Activity Timeline */}
      {filteredActivities && filteredActivities.length > 0 ? (
        <div className="space-y-4">
          {filteredActivities.map((activity, index) => {
            const categoryInfo = ACTIVITY_CATEGORIES.find(c => c.value === activity.activityCategory);
            const Icon = categoryInfo?.icon || Activity;
            const activityTypeLabel = ACTIVITY_TYPES_LABELS[activity.activityType] || activity.activityType;
            
            return (
              <div key={activity.id} className="bg-card rounded-lg border p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-full ${categoryInfo?.color || 'bg-[var(--admin-primary)]'} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{activity.description}</h3>
                      {categoryInfo && (
                        <Badge variant="outline">{categoryInfo.label}</Badge>
                      )}
                      <Badge variant="secondary">{activityTypeLabel}</Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-[var(--admin-text-muted)] mt-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>أدمن #{toArabicNumber(activity.adminId)}</span>
                      </div>
                      
                      {activity.entityType && (
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          <span>{activity.entityType} #{toArabicNumber(activity.entityId || 0)}</span>
                        </div>
                      )}
                      
                      {activity.ipAddress && (
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          <span dir="ltr">{activity.ipAddress}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(activity.createdAt).toLocaleString('ar-SA', { 
                          dateStyle: 'short', 
                          timeStyle: 'short' 
                        })}</span>
                      </div>
                    </div>

                    {(activity.oldData || activity.newData) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => viewDetails(activity)}
                        className="mt-2"
                      >
                        <Eye className="w-4 h-4 ml-2" />
                        عرض التفاصيل
                      </Button>
                    )}
                  </div>
                </div>

                {/* Timeline connector */}
                {index < filteredActivities.length - 1 && (
                  <div className="mr-5 mt-2 mb-2 h-4 border-r-2 border-dashed border-muted" />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-card rounded-lg border">
          <Activity className="w-16 h-16 mx-auto mb-4 text-[var(--admin-text-muted)] opacity-20" />
          <h3 className="text-lg font-semibold mb-2">لا توجد عمليات</h3>
          <p className="text-[var(--admin-text-muted)]">
            {searchQuery || categoryFilter !== "all" || dateFilter !== "all"
              ? "لم يتم العثور على نتائج مطابقة للفلاتر المحددة"
              : "لا توجد عمليات مسجلة في السجل حالياً"}
          </p>
        </div>
      )}

      {/* Details Dialog */}
      <Dialog open={detailsDialog.open} onOpenChange={(open) => setDetailsDialog({ ...detailsDialog, open })}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل العملية</DialogTitle>
            <DialogDescription>
              عرض البيانات القديمة والجديدة للعملية
            </DialogDescription>
          </DialogHeader>

          {detailsDialog.activity && (
            <div className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">نوع العملية</p>
                  <p className="font-semibold">{ACTIVITY_TYPES_LABELS[detailsDialog.activity.activityType] || detailsDialog.activity.activityType}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">الفئة</p>
                  <p className="font-semibold">
                    {ACTIVITY_CATEGORIES.find(c => c.value === detailsDialog.activity.activityCategory)?.label || detailsDialog.activity.activityCategory}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">الأدمن</p>
                  <p className="font-semibold">#{toArabicNumber(detailsDialog.activity.adminId)}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--admin-text-muted)]">التاريخ</p>
                  <p className="font-semibold">{new Date(detailsDialog.activity.createdAt).toLocaleString('ar-SA')}</p>
                </div>
              </div>

              {/* Old Data */}
              {detailsDialog.activity.oldData && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[var(--admin-primary)]" />
                    البيانات القديمة
                  </h4>
                  <pre className="p-4 bg-[var(--admin-primary)] dark:bg-[var(--admin-primary)]/20 rounded-lg text-sm overflow-x-auto">
                    {JSON.stringify(detailsDialog.activity.oldData, null, 2)}
                  </pre>
                </div>
              )}

              {/* New Data */}
              {detailsDialog.activity.newData && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[var(--admin-primary)]" />
                    البيانات الجديدة
                  </h4>
                  <pre className="p-4 bg-[var(--admin-primary)] dark:bg-[var(--admin-primary)]/20 rounded-lg text-sm overflow-x-auto">
                    {JSON.stringify(detailsDialog.activity.newData, null, 2)}
                  </pre>
                </div>
              )}

              {/* User Agent */}
              {detailsDialog.activity.userAgent && (
                <div>
                  <h4 className="font-semibold mb-2">معلومات المتصفح</h4>
                  <p className="text-sm text-[var(--admin-text-muted)] p-3 bg-muted rounded-lg">
                    {detailsDialog.activity.userAgent}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
