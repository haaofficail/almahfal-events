/**
 * نظام الإشعارات الفورية (Push Notifications)
 * محفل® - منصة تنظيم المناسبات
 */

// حالة الإشعارات
export type NotificationPermission = 'default' | 'granted' | 'denied';

/**
 * التحقق من دعم الإشعارات
 */
export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * الحصول على حالة إذن الإشعارات
 */
export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission as NotificationPermission;
}

/**
 * طلب إذن الإشعارات
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) {
    console.warn('[Notifications] غير مدعوم في هذا المتصفح');
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    console.log('[Notifications] Permission:', permission);
    return permission as NotificationPermission;
  } catch (error) {
    console.error('[Notifications] Error requesting permission:', error);
    return 'denied';
  }
}

/**
 * إرسال إشعار محلي
 */
export async function sendLocalNotification(
  title: string,
  options?: NotificationOptions & { url?: string }
): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    const registration = await navigator.serviceWorker.ready;
    
    await registration.showNotification(title, {
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      dir: 'rtl',
      lang: 'ar',
      // @ts-ignore - vibrate is supported in most browsers
      tag: 'mahfal-notification',
      ...options,
      data: {
        url: options?.url || '/',
        ...options?.data
      }
    });
    
    return true;
  } catch (error) {
    console.error('[Notifications] Error sending notification:', error);
    return false;
  }
}

/**
 * إشعارات جاهزة للاستخدام
 */
export const NotificationTemplates = {
  // إشعار حجز جديد (للمورد)
  newBooking: (customerName: string, serviceName: string) => ({
    title: 'حجز جديد! 🎉',
    body: `${customerName} قام بحجز ${serviceName}`,
    url: '/vendor/bookings'
  }),

  // إشعار تأكيد الحجز (للعميل)
  bookingConfirmed: (facilityName: string) => ({
    title: 'تم تأكيد حجزك ✅',
    body: `تم تأكيد حجزك في ${facilityName}`,
    url: '/my-projects'
  }),

  // إشعار تذكير بالمناسبة
  eventReminder: (eventName: string, daysLeft: number) => ({
    title: `تذكير: ${eventName}`,
    body: daysLeft === 0 
      ? 'مناسبتك اليوم! نتمنى لك يوماً سعيداً 🌟'
      : `باقي ${daysLeft} ${daysLeft === 1 ? 'يوم' : 'أيام'} على مناسبتك`,
    url: '/my-events'
  }),

  // إشعار انتهاء الاشتراك
  subscriptionExpiring: (daysLeft: number) => ({
    title: 'تنبيه الاشتراك ⚠️',
    body: `اشتراكك ينتهي خلال ${daysLeft} ${daysLeft === 1 ? 'يوم' : 'أيام'}`,
    url: '/my-subscription'
  }),

  // إشعار رسالة جديدة
  newMessage: (senderName: string) => ({
    title: 'رسالة جديدة 💬',
    body: `لديك رسالة جديدة من ${senderName}`,
    url: '/vendor/messages'
  }),

  // إشعار تقييم جديد
  newReview: (rating: number) => ({
    title: 'تقييم جديد ⭐',
    body: `حصلت على تقييم ${rating} نجوم`,
    url: '/vendor/reviews'
  }),

  // إشعار عرض جديد
  newOffer: (offerTitle: string) => ({
    title: 'عرض جديد! 🔥',
    body: offerTitle,
    url: '/marketplace/offers'
  })
};

/**
 * Hook لإدارة الإشعارات في React
 */
export function useNotifications() {
  const permission = getNotificationPermission();
  const isSupported = isNotificationSupported();

  const requestPermission = async () => {
    return await requestNotificationPermission();
  };

  const send = async (
    title: string,
    options?: NotificationOptions & { url?: string }
  ) => {
    return await sendLocalNotification(title, options);
  };

  const sendTemplate = async (
    template: { title: string; body: string; url: string }
  ) => {
    return await sendLocalNotification(template.title, {
      body: template.body,
      url: template.url
    });
  };

  return {
    isSupported,
    permission,
    requestPermission,
    send,
    sendTemplate,
    templates: NotificationTemplates
  };
}

export default useNotifications;
