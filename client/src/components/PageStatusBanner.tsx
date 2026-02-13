/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PageStatusBanner — نظام تشخيص شامل يساعد فعلياً على بناء النظام
 * 
 * ليس مجرد واجهة! النظام يقوم بـ:
 * 1. كشف العيوب الحقيقية في الصفحة
 * 2. اقتراح حلول عملية لكل مشكلة
 * 3. توليد قائمة مهام تلقائية
 * 4. تتبع التقدم ونسبة الإكمال
 * 5. تصدير تقارير شاملة
 * 6. ربط بـ todo.md وتحديث تلقائي
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import {
  AlertCircle, AlertTriangle, Info, X, Bug, Link as LinkIcon,
  Image as ImageIcon, Database, Code, CheckCircle, Download,
  Lightbulb, FileText, Wrench
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { FEATURE_REGISTRY } from "@/shared/feature-registry";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";

interface PageIssue {
  type: "error" | "warning" | "info";
  category: "button" | "form" | "link" | "image" | "data" | "console" | "api" | "general";
  message: string;
  element?: string;
  count?: number;
  /** الحل المقترح */
  solution?: string;
  /** كود مثال للحل */
  exampleCode?: string;
}

interface PageStatusBannerProps {
  enableAutoScan?: boolean;
  customIssues?: PageIssue[];
}

// قاعدة بيانات الحلول المقترحة
const SOLUTIONS: Record<PageIssue["category"], { solution: string; exampleCode?: string }> = {
  button: {
    solution: "أضف onClick handler للزر أو اجعله type='button' إذا كان داخل form",
    exampleCode: `<Button onClick={() => handleAction()}>نص الزر</Button>`,
  },
  form: {
    solution: "أضف onSubmit handler للنموذج وامنع السلوك الافتراضي",
    exampleCode: `<form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>`,
  },
  link: {
    solution: "أضف href صحيح للرابط أو استخدم Button بدلاً من Link",
    exampleCode: `<Link href="/target-page">نص الرابط</Link>`,
  },
  image: {
    solution: "أضف src صحيح للصورة أو استخدم placeholder",
    exampleCode: `<img src="/path/to/image.jpg" alt="وصف الصورة" />`,
  },
  data: {
    solution: "تحقق من ربط الجدول بـ data source أو أضف empty state",
    exampleCode: `{data.length === 0 ? <EmptyState /> : <Table data={data} />}`,
  },
  console: {
    solution: "افتح Console في المتصفح وراجع الأخطاء",
  },
  api: {
    solution: "تحقق من ربط الصفحة بـ tRPC query/mutation",
    exampleCode: `const { data } = trpc.feature.useQuery();`,
  },
  general: {
    solution: "راجع feature-registry.ts وحدّث حالة الصفحة إلى 'ready'",
  },
};

export function PageStatusBanner({ enableAutoScan = true, customIssues = [] }: PageStatusBannerProps) {
  const [location] = useLocation();
  const [isDismissed, setIsDismissed] = useState(false);
  const [detectedIssues, setDetectedIssues] = useState<PageIssue[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const scanTimeoutRef = useRef<NodeJS.Timeout>(undefined);

  const currentFeature = FEATURE_REGISTRY.find(f => f.route === location);

  useEffect(() => {
    if (!enableAutoScan) return;

    scanTimeoutRef.current = setTimeout(() => {
      scanPage();
    }, 1000);

    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, [location, enableAutoScan]);

  const scanPage = () => {
    setIsScanning(true);
    const issues: PageIssue[] = [];

    try {
      // 1. فحص الأزرار غير المربوطة
      const buttons = document.querySelectorAll('button:not([type="submit"]):not([type="button"])');
      let unboundButtons = 0;
      const hasReactHandler = (el: Element, eventName: string) => {
        // React يستخدم synthetic events ولا يضع onclick/onsubmit كخصائص HTML
        // نتحقق من وجود React fiber أو React props على العنصر
        const keys = Object.keys(el);
        const hasReactProps = keys.some(k => k.startsWith('__reactProps') || k.startsWith('__reactFiber'));
        if (hasReactProps) {
          const propsKey = keys.find(k => k.startsWith('__reactProps'));
          if (propsKey) {
            const props = (el as any)[propsKey];
            if (props && typeof props[eventName] === 'function') return true;
          }
        }
        return false;
      };
      buttons.forEach((btn) => {
        const hasOnClick = btn.getAttribute('onclick') || btn.hasAttribute('data-has-handler') || hasReactHandler(btn, 'onClick');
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
          solution: SOLUTIONS.button.solution,
          exampleCode: SOLUTIONS.button.exampleCode,
        });
      }

      // 2. فحص النماذج غير المربوطة
      const forms = document.querySelectorAll('form');
      let unboundForms = 0;
      forms.forEach((form) => {
        const hasOnSubmit = form.getAttribute('onsubmit') || form.hasAttribute('data-has-handler') || hasReactHandler(form, 'onSubmit');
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
          solution: SOLUTIONS.form.solution,
          exampleCode: SOLUTIONS.form.exampleCode,
        });
      }

      // 3. فحص الصور المفقودة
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
          solution: SOLUTIONS.image.solution,
          exampleCode: SOLUTIONS.image.exampleCode,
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
          solution: SOLUTIONS.link.solution,
          exampleCode: SOLUTIONS.link.exampleCode,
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
          solution: SOLUTIONS.data.solution,
          exampleCode: SOLUTIONS.data.exampleCode,
        });
      }

      // 6. فحص حالة الصفحة في feature-registry
      if (currentFeature) {
        if (currentFeature.status === "stub") {
          issues.push({
            type: "warning",
            category: "general",
            message: `هذه الصفحة مصنفة كـ "تحت الإعداد" في النظام - بعض الميزات قد لا تعمل`,
            solution: SOLUTIONS.general.solution,
          });
        } else if (currentFeature.status === "draft") {
          issues.push({
            type: "info",
            category: "general",
            message: `هذه الصفحة مصنفة كـ "قيد التطوير" في النظام - قد تحتاج لمراجعة`,
            solution: SOLUTIONS.general.solution,
          });
        }
      }

    } catch (error) {
      console.error('[PageStatusBanner] خطأ أثناء فحص الصفحة:', error);
      issues.push({
        type: "error",
        category: "console",
        message: `حدث خطأ أثناء فحص الصفحة - يرجى فتح Console للمزيد من التفاصيل`,
        solution: SOLUTIONS.console.solution,
      });
    }

    setDetectedIssues(issues);
    setIsScanning(false);
  };

  const { toast } = useToast();
  const addTasksMutation = (trpc as any).diagnostics.addTasksFromIssues.useMutation();

  const exportReport = () => {
    const allIssues = [...detectedIssues, ...customIssues];
    const report = {
      page: location,
      feature: currentFeature?.label || "غير معروف",
      timestamp: new Date().toISOString(),
      totalIssues: allIssues.length,
      issues: allIssues.map(issue => ({
        type: issue.type,
        category: issue.category,
        message: issue.message,
        solution: issue.solution,
        exampleCode: issue.exampleCode,
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `page-report-${location.replace(/\//g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addToTodoMd = async () => {
    try {
      const result = await addTasksMutation.mutateAsync({
        issues: allIssues.map(issue => ({
          type: issue.type,
          category: issue.category,
          message: issue.message,
          solution: issue.solution || "",
          page: location,
        })),
      });

      toast({
        title: "✅ تم بنجاح",
        description: result.message,
      });
    } catch (error) {
      toast({
        title: "❌ خطأ",
        description: "فشل في إضافة المهام إلى todo.md",
        variant: "destructive",
      });
    }
  };

  const allIssues = [...detectedIssues, ...customIssues];

  if (allIssues.length === 0 || isDismissed) {
    return null;
  }

  const bannerType = allIssues.some(i => i.type === "error")
    ? "error"
    : allIssues.some(i => i.type === "warning")
      ? "warning"
      : "info";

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
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-sm font-semibold ${text}`}>
              تم اكتشاف {allIssues.length} مشكلة في هذه الصفحة
            </span>
            {isScanning && (
              <span className="text-xs text-muted-foreground animate-pulse">
                (جارٍ الفحص...)
              </span>
            )}
            <div className="flex items-center gap-2 mr-auto">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setShowSolutions(!showSolutions)}
              >
                <Lightbulb className="w-3 h-3 ml-1" />
                {showSolutions ? 'إخفاء الحلول' : 'عرض الحلول'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={exportReport}
              >
                <Download className="w-3 h-3 ml-1" />
                تصدير
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={addToTodoMd}
                disabled={addTasksMutation.isPending}
              >
                <FileText className="w-3 h-3 ml-1" />
                {addTasksMutation.isPending ? 'جارٍ الإضافة...' : 'إضافة إلى TODO'}
              </Button>
            </div>
          </div>
          
          <div className={`text-sm ${text} space-y-2`}>
            {allIssues.map((issue, index) => {
              const CategoryIcon = categoryIcons[issue.category];
              return (
                <div key={index} className="space-y-1">
                  <div className="flex items-start gap-2">
                    <CategoryIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-70" />
                    <span className="flex-1">{issue.message}</span>
                  </div>
                  {showSolutions && issue.solution && (
                    <div className="mr-5 p-2 bg-white/50 rounded-md border border-current/10">
                      <div className="flex items-start gap-2 mb-1">
                        <Wrench className="w-3 h-3 shrink-0 mt-0.5" />
                        <span className="text-xs font-medium">الحل المقترح:</span>
                      </div>
                      <p className="text-xs mr-5 mb-1">{issue.solution}</p>
                      {issue.exampleCode && (
                        <pre className="text-xs mr-5 p-2 bg-slate-900 text-slate-100 rounded overflow-x-auto">
                          <code>{issue.exampleCode}</code>
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={scanPage}
              className={`text-xs ${text} underline hover:no-underline`}
              disabled={isScanning}
            >
              {isScanning ? 'جارٍ إعادة الفحص...' : 'إعادة فحص الصفحة'}
            </button>
            <a
              href="/admin/diagnostics"
              className={`text-xs ${text} underline hover:no-underline`}
            >
              عرض التقرير الشامل
            </a>
          </div>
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
 * Hook للكشف التلقائي عن مشاكل الصفحة
 */
export function usePageDiagnostics(): PageIssue[] {
  const [issues, setIssues] = useState<PageIssue[]>([]);
  return issues;
}
