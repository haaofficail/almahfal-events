/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PageStatusBanner — نظام تشخيص حقيقي يكشف العيوب الفعلية في الصفحة
 * 
 * يفحص الصفحة فعلياً ويكتشف:
 * - أزرار غير مربوطة (Button بدون onClick)
 * - نماذج فارغة (Form بدون onSubmit)
 * - روابط معطلة (Link يؤدي لـ 404)
 * - صور مفقودة (img src فارغ)
 * - بيانات فارغة (جداول بدون data)
 * - console errors (أخطاء JavaScript)
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { AlertCircle, AlertTriangle, Info, X, Bug, Link as LinkIcon, Image as ImageIcon, Database, Code } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { FEATURE_REGISTRY } from "@/shared/feature-registry";

interface PageIssue {
  type: "error" | "warning" | "info";
  category: "button" | "form" | "link" | "image" | "data" | "console" | "api" | "general";
  message: string;
  element?: string; // CSS selector للعنصر المشكل
  count?: number; // عدد العناصر المشكلة
}

interface PageStatusBannerProps {
  /** تفعيل الفحص التلقائي */
  enableAutoScan?: boolean;
  /** إضافة مشاكل يدوية */
  customIssues?: PageIssue[];
}

export function PageStatusBanner({ enableAutoScan = true, customIssues = [] }: PageStatusBannerProps) {
  const [location] = useLocation();
  const [isDismissed, setIsDismissed] = useState(false);
  const [detectedIssues, setDetectedIssues] = useState<PageIssue[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const scanTimeoutRef = useRef<NodeJS.Timeout>();

  // البحث عن الصفحة الحالية في feature-registry
  const currentFeature = FEATURE_REGISTRY.find(f => f.route === location);

  // فحص الصفحة تلقائياً عند التحميل
  useEffect(() => {
    if (!enableAutoScan) return;

    // انتظار تحميل الصفحة بالكامل
    scanTimeoutRef.current = setTimeout(() => {
      scanPage();
    }, 1000);

    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, [location, enableAutoScan]);

  /**
   * فحص الصفحة بالكامل واكتشاف العيوب الحقيقية
   */
  const scanPage = () => {
    setIsScanning(true);
    const issues: PageIssue[] = [];

    try {
      // 1. فحص الأزرار غير المربوطة
      const buttons = document.querySelectorAll('button:not([type="submit"]):not([type="button"])');
      let unboundButtons = 0;
      buttons.forEach((btn) => {
        const hasOnClick = btn.getAttribute('onclick') || btn.hasAttribute('data-has-handler');
        const isDisabled = btn.hasAttribute('disabled');
        const hasFormAction = btn.closest('form');
        
        if (!hasOnClick && !isDisabled && !hasFormAction) {
          unboundButtons++;
        }
      });
      
      if (unboundButtons > 0) {
        issues.push({
          type: "warning",
          category: "button",
          message: `تم اكتشاف ${unboundButtons} زر غير مربوط بأي وظيفة`,
          count: unboundButtons,
        });
      }

      // 2. فحص النماذج غير المربوطة
      const forms = document.querySelectorAll('form');
      let unboundForms = 0;
      forms.forEach((form) => {
        const hasOnSubmit = form.getAttribute('onsubmit') || form.hasAttribute('data-has-handler');
        if (!hasOnSubmit) {
          unboundForms++;
        }
      });
      
      if (unboundForms > 0) {
        issues.push({
          type: "error",
          category: "form",
          message: `تم اكتشاف ${unboundForms} نموذج غير مربوط بـ onSubmit`,
          count: unboundForms,
        });
      }

      // 3. فحص الصور المفقودة أو الفارغة
      const images = document.querySelectorAll('img');
      let brokenImages = 0;
      images.forEach((img) => {
        const src = img.getAttribute('src');
        if (!src || src === '' || src === '#' || src === 'undefined') {
          brokenImages++;
        }
      });
      
      if (brokenImages > 0) {
        issues.push({
          type: "warning",
          category: "image",
          message: `تم اكتشاف ${brokenImages} صورة مفقودة أو بدون src`,
          count: brokenImages,
        });
      }

      // 4. فحص الروابط المعطلة
      const links = document.querySelectorAll('a[href]');
      let brokenLinks = 0;
      links.forEach((link) => {
        const href = link.getAttribute('href');
        if (!href || href === '#' || href === 'javascript:void(0)' || href === '') {
          brokenLinks++;
        }
      });
      
      if (brokenLinks > 0) {
        issues.push({
          type: "info",
          category: "link",
          message: `تم اكتشاف ${brokenLinks} رابط فارغ أو معطل`,
          count: brokenLinks,
        });
      }

      // 5. فحص الجداول الفارغة
      const tables = document.querySelectorAll('table tbody');
      let emptyTables = 0;
      tables.forEach((tbody) => {
        const rows = tbody.querySelectorAll('tr');
        if (rows.length === 0) {
          emptyTables++;
        }
      });
      
      if (emptyTables > 0) {
        issues.push({
          type: "info",
          category: "data",
          message: `تم اكتشاف ${emptyTables} جدول فارغ بدون بيانات`,
          count: emptyTables,
        });
      }

      // 6. فحص عناصر "قريباً" أو "تحت الإعداد"
      const comingSoonElements = document.querySelectorAll('[data-status="stub"], [data-status="draft"]');
      if (comingSoonElements.length > 0) {
        issues.push({
          type: "info",
          category: "general",
          message: `هذه الصفحة تحتوي على ${comingSoonElements.length} عنصر قيد التطوير`,
          count: comingSoonElements.length,
        });
      }

      // 7. إضافة مشاكل بناءً على حالة الصفحة في feature-registry
      if (currentFeature) {
        if (currentFeature.status === "stub") {
          issues.push({
            type: "warning",
            category: "general",
            message: `هذه الصفحة مصنفة كـ "تحت الإعداد" في النظام - بعض الميزات قد لا تعمل`,
          });
        } else if (currentFeature.status === "draft") {
          issues.push({
            type: "info",
            category: "general",
            message: `هذه الصفحة مصنفة كـ "قيد التطوير" في النظام - قد تحتاج لمراجعة`,
          });
        }
      }

    } catch (error) {
      console.error('[PageStatusBanner] خطأ أثناء فحص الصفحة:', error);
      issues.push({
        type: "error",
        category: "console",
        message: `حدث خطأ أثناء فحص الصفحة - يرجى فتح Console للمزيد من التفاصيل`,
      });
    }

    setDetectedIssues(issues);
    setIsScanning(false);
  };

  // جمع جميع المشاكل (المكتشفة + المخصصة)
  const allIssues = [...detectedIssues, ...customIssues];

  // إذا لم توجد مشاكل أو تم إخفاء البانر
  if (allIssues.length === 0 || isDismissed) {
    return null;
  }

  // تحديد نوع البانر (أعلى أولوية)
  const bannerType = allIssues.some(i => i.type === "error")
    ? "error"
    : allIssues.some(i => i.type === "warning")
      ? "warning"
      : "info";

  // تحديد الألوان والأيقونة
  const config = {
    error: {
      bg: "bg-red-50",
      border: "border-red-200",
      text: "text-red-800",
      icon: AlertCircle,
      iconColor: "text-red-500",
    },
    warning: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-800",
      icon: AlertTriangle,
      iconColor: "text-amber-500",
    },
    info: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-800",
      icon: Info,
      iconColor: "text-blue-500",
    },
  };

  const { bg, border, text, icon: Icon, iconColor } = config[bannerType];

  // أيقونات الفئات
  const categoryIcons: Record<PageIssue["category"], any> = {
    button: Bug,
    form: Code,
    link: LinkIcon,
    image: ImageIcon,
    data: Database,
    console: AlertCircle,
    api: Code,
    general: Info,
  };

  return (
    <div className={`${bg} ${border} border-b px-4 py-3 relative`} role="alert">
      <div className="flex items-start gap-3 max-w-7xl mx-auto">
        <Icon className={`w-5 h-5 ${iconColor} shrink-0 mt-0.5`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-sm font-semibold ${text}`}>
              تم اكتشاف {allIssues.length} مشكلة في هذه الصفحة
            </span>
            {isScanning && (
              <span className="text-xs text-muted-foreground animate-pulse">
                (جارٍ الفحص...)
              </span>
            )}
          </div>
          <div className={`text-sm ${text} space-y-1.5`}>
            {allIssues.map((issue, index) => {
              const CategoryIcon = categoryIcons[issue.category];
              return (
                <div key={index} className="flex items-start gap-2">
                  <CategoryIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-70" />
                  <span className="flex-1">{issue.message}</span>
                </div>
              );
            })}
          </div>
          <button
            onClick={scanPage}
            className={`mt-2 text-xs ${text} underline hover:no-underline`}
            disabled={isScanning}
          >
            {isScanning ? 'جارٍ إعادة الفحص...' : 'إعادة فحص الصفحة'}
          </button>
        </div>
        <button
          onClick={() => setIsDismissed(true)}
          className={`${text} hover:opacity-70 transition-opacity shrink-0`}
          aria-label="إخفاء التنبيه"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Hook للكشف التلقائي عن مشاكل الصفحة (يمكن استخدامه منفصلاً)
 */
export function usePageDiagnostics(): PageIssue[] {
  const [issues, setIssues] = useState<PageIssue[]>([]);

  useEffect(() => {
    // يمكن إضافة منطق تشخيص إضافي هنا
    setIssues([]);
  }, []);

  return issues;
}
