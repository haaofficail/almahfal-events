import { useState, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/lib/notifications';

/**
 * مكون طلب إذن الإشعارات
 * يظهر مرة واحدة للمستخدم لطلب تفعيل الإشعارات
 */
export function NotificationPrompt() {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isSupported, permission, requestPermission } = useNotifications();

  useEffect(() => {
    // التحقق من عرض الطلب سابقاً
    const hasAsked = localStorage.getItem('notification-prompt-shown');
    
    // إظهار الطلب فقط إذا:
    // 1. الإشعارات مدعومة
    // 2. لم يتم طلب الإذن من قبل
    // 3. الإذن لم يُمنح أو يُرفض بعد
    if (isSupported && !hasAsked && permission === 'default') {
      // تأخير الظهور قليلاً لتجربة أفضل
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [isSupported, permission]);

  const handleEnable = async () => {
    setIsLoading(true);
    try {
      const result = await requestPermission();
      if (result === 'granted') {
        // إرسال إشعار ترحيبي
        const { sendLocalNotification } = await import('@/lib/notifications');
        await sendLocalNotification('مرحباً بك في محفل® 🎉', {
          body: 'ستصلك الإشعارات المهمة عن حجوزاتك ومناسباتك',
        });
      }
    } finally {
      setIsLoading(false);
      localStorage.setItem('notification-prompt-shown', 'true');
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('notification-prompt-shown', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-in slide-in-from-bottom-4 duration-300"
      role="dialog"
      aria-labelledby="notification-prompt-title"
    >
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 
              id="notification-prompt-title"
              className="font-semibold text-gray-900 dark:text-white"
            >
              تفعيل الإشعارات
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              احصل على تنبيهات فورية عن حجوزاتك ومناسباتك القادمة
            </p>
            
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                onClick={handleEnable}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? 'جاري التفعيل...' : 'تفعيل'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                className="text-gray-500"
              >
                لاحقاً
              </Button>
            </div>
          </div>
          
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotificationPrompt;
