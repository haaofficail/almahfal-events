import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bell, Check, CheckCheck, Trash2, Calendar, Store, CreditCard, MessageSquare, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toArabicNumber } from "@/lib/arabicNumbers";

// أيقونات حسب نوع الإشعار
const notificationIcons: Record<string, any> = {
  booking: Calendar,
  payment: CreditCard,
  message: MessageSquare,
  review: Star,
  facility: Store,
  system: Bell,
};

// ألوان حسب نوع الإشعار
const notificationColors: Record<string, string> = {
  booking: "bg-blue-100 text-blue-600",
  payment: "bg-green-100 text-green-600",
  message: "bg-[var(--nasaq-bg-light)] text-[var(--nasaq-primary)]",
  review: "bg-yellow-100 text-yellow-600",
  facility: "bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]",
  system: "bg-gray-100 text-gray-600",
};

// تنسيق التاريخ بالعربية
function formatDate(date: Date | string) {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "الآن";
  if (minutes < 60) return `منذ ${toArabicNumber(minutes)} دقيقة`;
  if (hours < 24) return `منذ ${toArabicNumber(hours)} ساعة`;
  if (days < 7) return `منذ ${toArabicNumber(days)} يوم`;
  
  return d.toLocaleDateString('ar-SA');
}

export default function Notifications() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  
  const { data: notifications, isLoading } = trpc.notifications.getMyNotifications.useQuery({});
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery();
  
  const markAsRead = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.getMyNotifications.invalidate();
      utils.notifications.getUnreadCount.invalidate();
    }
  });
  
  const markAllAsRead = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.getMyNotifications.invalidate();
      utils.notifications.getUnreadCount.invalidate();
    }
  });
  
  const deleteNotification = trpc.notifications.deleteNotification.useMutation({
    onSuccess: () => {
      utils.notifications.getMyNotifications.invalidate();
      utils.notifications.getUnreadCount.invalidate();
    }
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <Bell className="w-16 h-16 text-[var(--mahfal-primary)]/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">سجل دخولك</h2>
          <p className="text-[#666] mb-4">لعرض الإشعارات الخاصة بك</p>
          <Link href="/">
            <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--color-primary)]">
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <button className="flex items-center gap-2 text-[#666] hover:text-[var(--mahfal-primary)] transition-colors">
                <ArrowRight className="w-5 h-5" />
                <span>رجوع</span>
              </button>
            </Link>
            <h1 className="text-lg font-bold text-foreground">الإشعارات</h1>
            <div className="w-16" />
          </div>
        </div>
      </header>

      {/* Actions */}
      {notifications && notifications.length > 0 && (unreadCount?.count || 0) > 0 && (
        <div className="px-5 py-3 bg-white border-b">
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/10"
            onClick={() => markAllAsRead.mutate()}
            disabled={markAllAsRead.isPending}
          >
            <CheckCheck className="w-4 h-4 ml-2" />
            تعليم الكل كمقروء
          </Button>
        </div>
      )}

      {/* Content */}
      <div className="p-5">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-200" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notification: any) => {
              const Icon = notificationIcons[notification.type] || Bell;
              const colorClass = notificationColors[notification.type] || notificationColors.system;
              
              return (
                <div
                  key={notification.id}
                  className={`
                    bg-white rounded-2xl p-4 shadow-sm transition-all
                    ${!notification.isRead ? 'ring-2 ring-[var(--mahfal-primary)]/20' : ''}
                  `}
                >
                  <div className="flex gap-3">
                    <div className={`w-12 h-12 rounded-full ${colorClass} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className={`font-bold text-foreground ${!notification.isRead ? '' : 'font-medium'}`}>
                            {notification.title}
                          </h3>
                          <p className="text-sm text-[#666] mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <span className="text-xs text-[#999] mt-2 block">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {!notification.isRead && (
                            <button
                              onClick={() => markAsRead.mutate({ id: notification.id })}
                              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                              title="تعليم كمقروء"
                            >
                              <Check className="w-4 h-4 text-[var(--mahfal-primary)]" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteNotification.mutate({ id: notification.id })}
                            className="p-2 hover:bg-red-50 rounded-full transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* نقطة غير مقروء */}
                  {!notification.isRead && (
                    <div className="absolute top-4 left-4 w-2 h-2 bg-[var(--mahfal-primary)] rounded-full" />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center mx-auto mb-4">
              <Bell className="w-10 h-10 text-[var(--mahfal-primary)]/50" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">لا توجد إشعارات</h3>
            <p className="text-[#666]">ستظهر هنا الإشعارات الجديدة</p>
          </div>
        )}
      </div>
    </div>
  );
}
