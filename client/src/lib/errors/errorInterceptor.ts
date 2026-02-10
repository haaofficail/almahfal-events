/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Global Error Interceptor
 *
 * يعترض جميع الأخطاء غير المعالجة في التطبيق ويحولها إلى AppError موحد.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { AppError, toAppError, type PortalId } from "./AppError";

type ErrorHandler = (error: AppError) => void;

let errorHandler: ErrorHandler | null = null;
let currentPortal: PortalId | undefined;
let currentRoute: string | undefined;

/**
 * تهيئة Global Error Interceptor
 */
export function initErrorInterceptor(handler: ErrorHandler) {
  errorHandler = handler;

  // 1. window.onerror - يعترض أخطاء JavaScript العادية
  window.onerror = (message, source, lineno, colno, error) => {
    console.error("[ErrorInterceptor] window.onerror:", { message, source, lineno, colno, error });

    const appError = toAppError(error || new Error(String(message)), {
      portal: currentPortal,
      route: currentRoute,
    });

    errorHandler?.(appError);

    // منع عرض الخطأ الافتراضي في Console
    return true;
  };

  // 2. window.onunhandledrejection - يعترض Promise rejections غير المعالجة
  window.onunhandledrejection = (event) => {
    console.error("[ErrorInterceptor] unhandledrejection:", event.reason);

    const appError = toAppError(event.reason, {
      portal: currentPortal,
      route: currentRoute,
    });

    errorHandler?.(appError);

    // منع عرض الخطأ الافتراضي في Console
    event.preventDefault();
  };

  // 3. ChunkLoadError handler - يعترض أخطاء تحميل الـ chunks (Vite/Webpack)
  // هذا يحدث عادة عند:
  // - تحديث التطبيق أثناء استخدام المستخدم له
  // - مشاكل في الشبكة
  // - ملفات مفقودة بعد deployment
  const originalAddEventListener = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (type === "error") {
      const wrappedListener = (event: Event) => {
        if (event.target instanceof HTMLScriptElement || event.target instanceof HTMLLinkElement) {
          // @ts-expect-error auto-fix
          console.error("[ErrorInterceptor] Resource load error:", event.target.src || event.target.href);

          const appError = new AppError({
            errorCode: "ERR_RESOURCE_LOAD_FAILED",
            category: "system",
            severity: "error",
            portal: currentPortal,
            route: currentRoute,
            requestId: `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            userMessage: "فشل تحميل موارد التطبيق. يرجى تحديث الصفحة.",
            adminHint: `Failed to load: ${(event.target as HTMLScriptElement).src || (event.target as HTMLLinkElement).href}`,
          });

          errorHandler?.(appError);
        }

        if (typeof listener === "function") {
          listener.call(this, event);
        } else if (listener && typeof listener.handleEvent === "function") {
          listener.handleEvent(event);
        }
      };

      return originalAddEventListener.call(this, type, wrappedListener, options);
    }

    return originalAddEventListener.call(this, type, listener, options);
  };

  console.log("[ErrorInterceptor] Initialized successfully");
}

/**
 * تحديث السياق الحالي (portal + route)
 * يُستدعى من AutoAppShell أو Router
 */
export function updateErrorContext(portal?: PortalId, route?: string) {
  currentPortal = portal;
  currentRoute = route;
}

/**
 * تسجيل خطأ يدوياً (للاستخدام في catch blocks)
 */
export function reportError(error: unknown, context?: { featureKey?: string }) {
  const appError = toAppError(error, {
    portal: currentPortal,
    route: currentRoute,
    featureKey: context?.featureKey,
  });

  errorHandler?.(appError);
}
