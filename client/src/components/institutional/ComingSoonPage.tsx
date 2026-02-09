/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ComingSoonPage — صفحة "قريباً" المؤسسية
 * 
 * تُستخدم للأقسام التي لم تكتمل بعد (draft/stub)
 * تعرض رسالة واضحة مع أيقونة وزر رجوع
 * جميع الألوان من CSS Variables — لا ألوان مباشرة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useLocation } from "wouter";
import { Clock, ArrowRight, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getFeatureByRoute, type FeatureStatus } from "@/shared/feature-registry";
import { AutoFeatureBanner } from "@/components/institutional/FeatureInlineBanner";
import type { LucideIcon } from "lucide-react";

interface ComingSoonPageProps {
  /** Override the title (otherwise auto-detected from feature-registry) */
  title?: string;
  /** Override the description */
  description?: string;
  /** Override the icon */
  icon?: LucideIcon;
  /** Override the status */
  status?: FeatureStatus;
}

export default function ComingSoonPage({
  title: titleOverride,
  description: descOverride,
  icon: IconOverride,
  status: statusOverride,
}: ComingSoonPageProps) {
  const [location] = useLocation();
  
  // Auto-detect feature from route
  const feature = getFeatureByRoute(location);
  
  const title = titleOverride || feature?.label || "قسم جديد";
  const status = statusOverride || feature?.status || "draft";
  const FeatureIcon = IconOverride || feature?.icon || Clock;
  
  const isStub = status === "stub";
  
  const description = descOverride || (
    isStub
      ? "هذا القسم تحت الإعداد وسيتوفر في تحديث قادم."
      : "هذا القسم قيد التطوير وسيكون متاحاً قريباً."
  );
  
  const statusLabel = isStub ? "تحت الإعداد" : "قريباً";
  const StatusIcon = isStub ? Construction : Clock;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6" dir="rtl">
      <div className="max-w-md w-full text-center">
        {/* Inline diagnostic banner */}
        <AutoFeatureBanner featureKey={feature?.key || ''} status={status} label={title} />
        {/* Icon — uses portal gradient from CSS variables */}
        <div
          className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-sm"
          style={{ background: 'var(--portal-gradient, var(--portal-primary))' }}
        >
          <FeatureIcon className="w-10 h-10 text-white" />
        </div>
        
        {/* Status Badge — uses semantic Tailwind classes only */}
        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full mb-4 text-sm font-medium ${
          isStub
            ? 'bg-muted text-muted-foreground'
            : 'bg-accent text-accent-foreground'
        }`}>
          <StatusIcon className="w-3.5 h-3.5" />
          {statusLabel}
        </div>
        
        {/* Title */}
        <h1 className="text-2xl font-bold text-foreground mb-3">
          {title}
        </h1>
        
        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-8">
          {description}
        </p>
        
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => window.history.back()}
          className="gap-2"
        >
          <ArrowRight className="w-4 h-4" />
          العودة
        </Button>
      </div>
    </div>
  );
}
