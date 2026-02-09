/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * النموذج المؤسسي للصفحات — Institutional Page Model
 * المرجع: InstitutionalPageModel.md
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { ReactNode, createContext, useContext } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ─── Context ────────────────────────────────────────────────────────────────

interface InstitutionalContextValue {
  currentStep: number;
  totalSteps: number;
  isSubmitting: boolean;
}

const InstitutionalContext = createContext<InstitutionalContextValue>({
  currentStep: 1,
  totalSteps: 1,
  isSubmitting: false,
});

export const useInstitutional = () => useContext(InstitutionalContext);

// ─── InstitutionalHeader ────────────────────────────────────────────────────

interface InstitutionalHeaderProps {
  title: string;
  backHref?: string;
  onBack?: () => void;
}

export function InstitutionalHeader({ title, backHref, onBack }: InstitutionalHeaderProps) {
  const [, navigate] = useLocation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backHref) {
      navigate(backHref);
    } else {
      window.history.back();
    }
  };

  return (
    <header className="bg-white sticky top-0 z-40 border-b border-gray-100">
      <div className="px-5 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center transition-colors hover:bg-gray-100 active:bg-gray-200 shrink-0"
            aria-label="رجوع"
          >
            <ArrowRight className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-lg font-bold text-foreground truncate">{title}</h1>
        </div>
      </div>
    </header>
  );
}

// ─── StepProgress ───────────────────────────────────────────────────────────

interface StepProgressProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export function StepProgress({ currentStep, totalSteps, labels }: StepProgressProps) {
  const progress = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className="px-5 pt-3 pb-1">
      {/* شريط التقدم */}
      <div className="relative h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 right-0 bg-[var(--nasaq-primary)] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* تسميات الخطوات */}
      {labels && labels.length > 0 && (
        <div className="flex justify-between mt-2">
          {labels.map((label, i) => (
            <span
              key={i}
              className={cn(
                "text-xs transition-colors duration-300",
                i + 1 <= currentStep
                  ? "text-[var(--nasaq-primary)] font-medium"
                  : "text-muted-foreground/50"
              )}
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── StickyFooterAction ─────────────────────────────────────────────────────

interface StickyFooterActionProps {
  label: string;
  onClick: () => void;
  isLoading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function StickyFooterAction({
  label,
  onClick,
  isLoading = false,
  loadingLabel,
  disabled = false,
  secondaryLabel,
  onSecondary,
}: StickyFooterActionProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-gray-100 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex gap-3 max-w-lg mx-auto">
        {secondaryLabel && onSecondary && (
          <Button
            variant="outline"
            onClick={onSecondary}
            disabled={isLoading}
            className="rounded-xl px-6 text-muted-foreground border-gray-200"
          >
            {secondaryLabel}
          </Button>
        )}
        <Button
          onClick={onClick}
          disabled={disabled || isLoading}
          className={cn(
            "flex-1 rounded-xl h-12 text-base font-semibold transition-all duration-200",
            "bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] text-white",
            "shadow-[0_2px_8px_rgba(91,155,213,0.25)]",
            "disabled:opacity-50 disabled:shadow-none"
          )}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {loadingLabel || "جاري الحفظ..."}
            </span>
          ) : (
            label
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── SectionCard ────────────────────────────────────────────────────────────

interface SectionCardProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, description, children, className }: SectionCardProps) {
  return (
    <section
      className={cn(
        "bg-white rounded-2xl p-5 md:p-6",
        "shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        className
      )}
    >
      {title && (
        <div className="mb-4">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

// ─── FormField ──────────────────────────────────────────────────────────────

interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  touched?: boolean;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  required = false,
  hint,
  error,
  touched = false,
  children,
  className,
}: FormFieldProps) {
  const showError = touched && error;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="block text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-amber-500 mr-1">*</span>}
      </label>
      {children}
      {showError && (
        <p className="text-xs text-amber-600 animate-in fade-in slide-in-from-top-1 duration-200">
          {error}
        </p>
      )}
      {hint && !showError && (
        <p className="text-xs text-muted-foreground/70">{hint}</p>
      )}
    </div>
  );
}

// ─── PageLoading ────────────────────────────────────────────────────────────

interface PageLoadingProps {
  message?: string;
}

export function PageLoading({ message }: PageLoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="flex gap-2">
        <div
          className="w-2.5 h-2.5 rounded-full bg-[var(--nasaq-primary)] animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <div
          className="w-2.5 h-2.5 rounded-full bg-[var(--nasaq-primary)] animate-bounce"
          style={{ animationDelay: "150ms" }}
        />
        <div
          className="w-2.5 h-2.5 rounded-full bg-[var(--nasaq-primary)] animate-bounce"
          style={{ animationDelay: "300ms" }}
        />
      </div>
      {message && (
        <p className="text-sm text-muted-foreground">{message}</p>
      )}
    </div>
  );
}

// ─── PageEmpty ──────────────────────────────────────────────────────────────

interface PageEmptyProps {
  icon: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function PageEmpty({ icon, title, description, actionLabel, onAction }: PageEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center px-8">
      <div className="text-muted-foreground/30">{icon}</div>
      <div className="space-y-1.5">
        <p className="font-medium text-foreground">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">{description}</p>
        )}
      </div>
      {actionLabel && onAction && (
        <Button
          variant="outline"
          onClick={onAction}
          className="mt-2 rounded-xl border-[var(--nasaq-primary)] text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]/5"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

// ─── PageError ──────────────────────────────────────────────────────────────

interface PageErrorProps {
  message?: string;
  description?: string;
  onRetry?: () => void;
}

export function PageError({
  message = "لم نتمكن من تحميل البيانات",
  description = "تحقق من اتصالك بالإنترنت وحاول مرة أخرى",
  onRetry,
}: PageErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center px-8">
      <AlertCircle className="w-12 h-12 text-muted-foreground/40" />
      <div className="space-y-1.5">
        <p className="font-medium text-foreground">{message}</p>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">{description}</p>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          onClick={onRetry}
          className="mt-2 rounded-xl gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          إعادة المحاولة
        </Button>
      )}
    </div>
  );
}

// ─── InstitutionalPage (Wrapper) ────────────────────────────────────────────

interface InstitutionalPageProps {
  children: ReactNode;
  currentStep?: number;
  totalSteps?: number;
  isSubmitting?: boolean;
}

export function InstitutionalPage({
  children,
  currentStep = 1,
  totalSteps = 1,
  isSubmitting = false,
}: InstitutionalPageProps) {
  return (
    <InstitutionalContext.Provider value={{ currentStep, totalSteps, isSubmitting }}>
      <div className="min-h-screen bg-gray-50 pb-24" dir="rtl">
        {children}
      </div>
    </InstitutionalContext.Provider>
  );
}
