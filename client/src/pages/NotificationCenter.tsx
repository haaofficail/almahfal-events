/**
 * مركز الإشعارات المحسن - منصة محفل
 * يعرض الإشعارات مع فلترة Unread/Read والتذكيرات
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  Bell, 
  ArrowLeft,
  CheckCheck,
  Check,
  Trash2,
  Calendar,
  CreditCard,
  MessageSquare,
  Star,
  Store,
  AlertTriangle,
  Clock,
  Timer,
  Loader2,
  RefreshCw
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { toast } from "sonner";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// أيقونات حسب نوع الإشعار
const notificationIcons: Record<string, any> = {
  booking_created: Calendar,
  booking_confirmed: Calendar,
  booking_cancelled: Calendar,
  booking_reminder: Timer,
  payment_success: CreditCard,
  payment_failed: CreditCard,
  payment_refund: CreditCard,
  review_request: Star,
  review_reply: MessageSquare,
  promotion: Store,
  announcement: Bell,
  system: Bell,
  custom: Bell,
};

// ألوان حسب نوع الإشعار
const notificationColors: Record<string, string> = {
  booking_created: "bg-blue-100 text-blue-600",
  booking_confirmed: "bg-green-100 text-green-600",
  booking_cancelled: "bg-red-100 text-red-600",
  booking_reminder: "bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]",
  payment_success: "bg-green-100 text-green-600",
  payment_failed: "bg-red-100 text-red-600",
  payment_refund: "bg-yellow-100 text-yellow-600",
  review_request: "bg-yellow-100 text-yellow-600",
  review_reply: "bg-[var(--nasaq-bg-light)] text-[var(--nasaq-primary)]",
  promotion: "bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]",
  announcement: "bg-blue-100 text-blue-600",
  system: "bg-gray-100 text-gray-600",
  custom: "bg-gray-100 text-gray-600",
};

// ألوان الأولوية
const priorityColors: Record<string, string> = {
  urgent: "bg-red-500 text-white",
  high: "bg-orange-500 text-white",
  medium: "bg-yellow-500 text-white",
  low: "bg-gray-400 text-white",
};

export default function NotificationCenter() {
  const { user } = useAuth();
  const utils = trpc.useUtils();

  // جلب الإشعارات
  const { data: notifications, isLoading, refetch } = trpc.notifications.getMyNotifications.useQuery(
    {},
    { enabled: !!user }
  );

  // جلب عدد غير المقروءة
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery(
    undefined,
    { enabled: !!user }
  );

  // تعليم كمقروء
  const markAsRead = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.getMyNotifications.invalidate();
      utils.notifications.getUnreadCount.invalidate();
    },
  });

  // تعليم الكل كمقروء
  const markAllAsRead = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.getMyNotifications.invalidate();
      utils.notifications.getUnreadCount.invalidate();
      toast.success("تم تعليم جميع الإشعارات كمقروءة");
    },
  });

  // حذف إشعار
  const deleteNotification = trpc.notifications.deleteNotification.useMutation({
    onSuccess: () => {
      utils.notifications.getMyNotifications.invalidate();
      utils.notifications.getUnreadCount.invalidate();
      toast.success("تم حذف الإشعار");
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg text-muted-foreground mb-4">يجب تسجيل الدخول لعرض الإشعارات</p>
            <a href={getLoginUrl()}>
              <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]">تسجيل الدخول</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  // فلترة الإشعارات
  const unreadNotifications = notifications?.filter((n: any) => !n.isRead) || [];
  const readNotifications = notifications?.filter((n: any) => n.isRead) || [];
  const reminderNotifications = notifications?.filter((n: any) => n.type === 'booking_reminder') || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-[var(--mahfal-primary)] text-white sticky top-0 z-40">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" className="text-white hover:bg-white/10 p-2">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">مركز الإشعارات</h1>
                {unreadCount?.count ? (
                  <p className="text-white/80 text-sm">
                    {toArabicNumber(unreadCount.count)} إشعار غير مقروء
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={() => refetch()}
              >
                <RefreshCw className="w-5 h-5" />
              </Button>
              {unreadNotifications.length > 0 && (
                <Button 
                  variant="ghost" 
                  className="text-white hover:bg-white/10"
                  onClick={() => markAllAsRead.mutate()}
                  disabled={markAllAsRead.isPending}
                >
                  <CheckCheck className="w-4 h-4 ml-2" />
                  قراءة الكل
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container py-6">
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-muted/50 p-1 rounded-xl w-full">
            <TabsTrigger value="all" className="flex-1 rounded-lg">
              الكل ({toArabicNumber(notifications?.length || 0)})
            </TabsTrigger>
            <TabsTrigger value="unread" className="flex-1 rounded-lg">
              غير مقروء ({toArabicNumber(unreadNotifications.length)})
            </TabsTrigger>
            <TabsTrigger value="reminders" className="flex-1 rounded-lg">
              تذكيرات ({toArabicNumber(reminderNotifications.length)})
            </TabsTrigger>
          </TabsList>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
            </div>
          ) : (
            <>
              <TabsContent value="all">
                <NotificationList 
                  notifications={notifications || []} 
                  onMarkAsRead={(id) => markAsRead.mutate({ id })}
                  onDelete={(id) => deleteNotification.mutate({ id })}
                />
              </TabsContent>
              <TabsContent value="unread">
                <NotificationList 
                  notifications={unreadNotifications} 
                  onMarkAsRead={(id) => markAsRead.mutate({ id })}
                  onDelete={(id) => deleteNotification.mutate({ id })}
                  emptyMessage="لا توجد إشعارات غير مقروءة"
                />
              </TabsContent>
              <TabsContent value="reminders">
                <NotificationList 
                  notifications={reminderNotifications} 
                  onMarkAsRead={(id) => markAsRead.mutate({ id })}
                  onDelete={(id) => deleteNotification.mutate({ id })}
                  emptyMessage="لا توجد تذكيرات"
                />
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}

// مكون قائمة الإشعارات
function NotificationList({ 
  notifications, 
  onMarkAsRead, 
  onDelete,
  emptyMessage = "لا توجد إشعارات"
}: { 
  notifications: any[]; 
  onMarkAsRead: (id: number) => void;
  onDelete: (id: number) => void;
  emptyMessage?: string;
}) {
  if (notifications.length === 0) {
    return (
      <Card className="border-0 shadow-md">
        <CardContent className="py-12 text-center">
          <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <p className="text-lg text-muted-foreground">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification: any) => (
        <NotificationCard 
          key={notification.id} 
          notification={notification}
          onMarkAsRead={onMarkAsRead}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

// مكون بطاقة الإشعار
function NotificationCard({ 
  notification, 
  onMarkAsRead, 
  onDelete 
}: { 
  notification: any;
  onMarkAsRead: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const Icon = notificationIcons[notification.type] || Bell;
  const colorClass = notificationColors[notification.type] || notificationColors.system;
  const priorityClass = priorityColors[notification.priority] || priorityColors.medium;
  
  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), { 
    locale: ar, 
    addSuffix: true 
  });

  return (
    <Card className={`border-0 shadow-md transition-all ${!notification.isRead ? 'ring-2 ring-[var(--mahfal-primary)]/20 bg-[var(--mahfal-primary)]/5' : ''}`}>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className={`w-12 h-12 rounded-full ${colorClass} flex items-center justify-center flex-shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-bold ${!notification.isRead ? 'text-[var(--mahfal-primary)]' : 'text-foreground'}`}>
                    {notification.title}
                  </h3>
                  {notification.priority === 'urgent' || notification.priority === 'high' ? (
                    <Badge className={priorityClass} variant="secondary">
                      {notification.priority === 'urgent' ? 'عاجل' : 'مهم'}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {notification.message}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-muted-foreground">{timeAgo}</span>
                  {!notification.isRead && (
                    <Badge variant="secondary" className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">
                      جديد
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                {!notification.isRead && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:bg-green-100"
                    onClick={() => onMarkAsRead(notification.id)}
                    title="تعليم كمقروء"
                  >
                    <Check className="w-4 h-4 text-green-600" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-red-100"
                  onClick={() => onDelete(notification.id)}
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </div>
            
            {notification.actionUrl && (
              <Link href={notification.actionUrl}>
                <Button variant="link" className="p-0 h-auto text-[var(--mahfal-primary)] mt-2">
                  عرض التفاصيل
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
