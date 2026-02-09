/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * FeatureInlineBanner — بانر تشخيصي ذكي يظهر داخل الصفحات
 *
 * يعرض حالة الميزة الحالية مع سبب وإجراء مقترح.
 * يُستخدم في ComingSoonPage وأي صفحة draft/stub.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { AlertCircle, Clock, Construction, Info, ArrowRight, X } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

type BannerType = "info" | "warning" | "error" | "success";

interface BannerAction {
  label: string;
  href?: string;
  action?: string;
}

interface FeatureInlineBannerProps {
  type: BannerType;
  title: string;
  description: string;
  actions?: BannerAction[];
  dismissible?: boolean;
  featureKey?: string;
}

const BANNER_STYLES: Record<BannerType, { bg: string; border: string; icon: typeof Info; iconColor: string }> = {
  info: {
    bg: "bg-blue-50/80 dark:bg-blue-950/20",
    border: "border-blue-200 dark:border-blue-800",
    icon: Info,
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  warning: {
    bg: "bg-amber-50/80 dark:bg-amber-950/20",
    border: "border-amber-200 dark:border-amber-800",
    icon: Clock,
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  error: {
    bg: "bg-red-50/80 dark:bg-red-950/20",
    border: "border-red-200 dark:border-red-800",
    icon: AlertCircle,
    iconColor: "text-red-600 dark:text-red-400",
  },
  success: {
    bg: "bg-emerald-50/80 dark:bg-emerald-950/20",
    border: "border-emerald-200 dark:border-emerald-800",
    icon: Construction,
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
};

export default function FeatureInlineBanner({
  type,
  title,
  description,
  actions = [],
  dismissible = true,
  featureKey,
}: FeatureInlineBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const style = BANNER_STYLES[type];
  const Icon = style.icon;

  return (
    <div
      className={`rounded-lg border ${style.border} ${style.bg} p-4 mb-4`}
      role="alert"
      data-feature-key={featureKey}
    >
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${style.iconColor}`} />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {actions.map((action, i) => (
                action.href ? (
                  <Link key={i} href={action.href}>
                    <Button variant="outline" size="sm" className="text-xs h-7 gap-1">
                      {action.label}
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                ) : (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => {
                      // Handle custom actions
                      if (action.action === "showDiagnostics") {
                        window.location.href = "/admin/diagnostics";
                      }
                    }}
                  >
                    {action.label}
                  </Button>
                )
              ))}
            </div>
          )}
        </div>
        {dismissible && (
          <button
            onClick={() => setDismissed(true)}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 -m-1"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Auto-generate banner for a feature based on its status
 */
export function AutoFeatureBanner({ featureKey, status, label }: {
  featureKey: string;
  status: "ready" | "draft" | "stub";
  label: string;
}) {
  if (status === "ready") return null;

  if (status === "stub") {
    return (
      <FeatureInlineBanner
        type="info"
        title="هذا القسم قيد التخطيط"
        description={`${label} سيتم إطلاقه في تحديث قادم. ترقّب الجديد!`}
        actions={[{ label: "عودة للرئيسية", href: "/" }]}
        featureKey={featureKey}
      />
    );
  }

  // draft
  return (
    <FeatureInlineBanner
      type="warning"
      title="هذا القسم تحت الإعداد"
      description={`${label} قيد التطوير حالياً. بعض الوظائف قد لا تعمل بشكل كامل.`}
      actions={[{ label: "عودة للرئيسية", href: "/" }]}
      featureKey={featureKey}
    />
  );
}
