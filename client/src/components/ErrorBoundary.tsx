/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Unified Error Boundary UI
 *
 * يعرض واجهة مؤسسية موحدة لجميع الأخطاء في التطبيق.
 * - بدون stack trace للمستخدم (prod)
 * - مع requestId دائماً
 * - مع زر "فتح التشخيص" للأدمن
 * - يربط الأخطاء بـ Feature Registry
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import React, { Component, type ReactNode } from "react";
import { AlertCircle, RefreshCw, ExternalLink, Code } from "lucide-react";
import { AppError, toAppError } from "@/lib/errors/AppError";
import { FEATURE_REGISTRY, STATUS_LABELS } from "@/shared/feature-registry";

const FEATURES = FEATURE_REGISTRY;
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props {
  children: ReactNode;
  portal?: "admin" | "nasaq" | "souq" | "mahfal";
  route?: string;
  featureKey?: string;
}

interface State {
  error: AppError | null;
  showTechnicalDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      error: null,
      showTechnicalDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      error: toAppError(error),
      showTechnicalDetails: false,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] Caught error:", error, errorInfo);

    const appError = toAppError(error, {
      portal: this.props.portal,
      route: this.props.route,
      featureKey: this.props.featureKey,
    });

    this.setState({ error: appError });
  }

  handleReset = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  handleGoBack = () => {
    this.setState({ error: null });
    window.history.back();
  };

  toggleTechnicalDetails = () => {
    this.setState((prev) => ({ showTechnicalDetails: !prev.showTechnicalDetails }));
  };

  render() {
    const { error, showTechnicalDetails } = this.state;
    const { children, featureKey } = this.props;

    if (!error) {
      return children;
    }

    // البحث عن Feature في Registry (إن وُجد)
    const feature = featureKey ? FEATURES.find((f) => f.key === featureKey) : undefined;

    // تحديد ما إذا كان الخطأ بسبب feature غير جاهز
    const isFeatureNotReady = feature && feature.status !== "ready";

    // تحديد ما إذا كان المستخدم أدمن (للعرض التقني)
    const isAdmin = false; // TODO: استبدل بـ useAuth().user?.role === 'admin'
    const isDev = import.meta.env.DEV;

    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "var(--background)" }}>
        <Card className="max-w-2xl w-full p-8 space-y-6">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full" style={{ backgroundColor: "var(--destructive-light, var(--status-error-light))", color: "var(--destructive, var(--status-error))" }}>
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--foreground)" }}>
                {isFeatureNotReady ? "هذه الميزة غير متاحة حالياً" : "حدث خطأ"}
              </h1>
              <p className="text-lg" style={{ color: "var(--muted-foreground)" }}>
                {error.userMessage}
              </p>
            </div>
          </div>

          {/* Feature Status (إذا كان الخطأ بسبب feature غير جاهز) */}
          {isFeatureNotReady && feature && (
            <div className="p-4 rounded-lg" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                  حالة الميزة:
                </span>
                <span className="text-sm px-2 py-1 rounded" style={{ backgroundColor: "var(--warning-light, var(--status-warning-light))", color: "var(--warning, var(--status-warning))" }}>
                  {STATUS_LABELS[feature.status]}
                </span>
              </div>
              {feature.description && (
                <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                  {feature.description}
                </p>
              )}
            </div>
          )}

          {/* Error Details */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span style={{ color: "var(--muted-foreground)" }}>كود الخطأ:</span>
              <code className="font-mono px-2 py-1 rounded" style={{ backgroundColor: "var(--muted)", color: "var(--foreground)" }}>
                {error.errorCode}
              </code>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--muted-foreground)" }}>معرف الطلب:</span>
              <code className="font-mono px-2 py-1 rounded" style={{ backgroundColor: "var(--muted)", color: "var(--foreground)" }}>
                {error.requestId}
              </code>
            </div>
            {error.route && (
              <div className="flex justify-between">
                <span style={{ color: "var(--muted-foreground)" }}>المسار:</span>
                <code className="font-mono px-2 py-1 rounded" style={{ backgroundColor: "var(--muted)", color: "var(--foreground)" }}>
                  {error.route}
                </code>
              </div>
            )}
          </div>

          {/* Admin Hint (للأدمن فقط) */}
          {(isAdmin || isDev) && error.adminHint && (
            <div className="p-4 rounded-lg" style={{ backgroundColor: "var(--muted)", border: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-4 h-4" style={{ color: "var(--muted-foreground)" }} />
                <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                  تلميح تقني:
                </span>
              </div>
              <p className="text-sm font-mono" style={{ color: "var(--muted-foreground)" }}>
                {error.adminHint}
              </p>
            </div>
          )}

          {/* Technical Details (للأدمن في بيئة التطوير فقط) */}
          {(isAdmin || isDev) && error.cause && (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={this.toggleTechnicalDetails}
                className="mb-2"
              >
                {showTechnicalDetails ? "إخفاء" : "عرض"} التفاصيل التقنية
              </Button>
              {showTechnicalDetails && (
                <pre className="p-4 rounded-lg overflow-auto text-xs" style={{ backgroundColor: "var(--muted)", color: "var(--foreground)" }}>
                  {error.cause.stack || error.cause.message}
                </pre>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={this.handleReset} className="flex-1">
              <RefreshCw className="w-4 h-4 ml-2" />
              تحديث الصفحة
            </Button>
            <Button onClick={this.handleGoBack} variant="outline" className="flex-1">
              رجوع
            </Button>
            {(isAdmin || isDev) && (
              <Button
                variant="outline"
                onClick={() => window.open("/admin/diagnostics", "_blank")}
              >
                <ExternalLink className="w-4 h-4 ml-2" />
                التشخيص
              </Button>
            )}
          </div>

          {/* Footer */}
          <p className="text-xs text-center" style={{ color: "var(--muted-foreground)" }}>
            إذا استمرت المشكلة، يرجى الاتصال بالدعم الفني مع معرف الطلب أعلاه.
          </p>
        </Card>
      </div>
    );
  }
}

/**
 * ErrorBoundary خفيف للاستخدام في أجزاء صغيرة من التطبيق
 */
export function ErrorFallback({ error, resetError }: { error: AppError; resetError: () => void }) {
  return (
    <div className="p-4 rounded-lg" style={{ backgroundColor: "var(--destructive-light, var(--status-error-light))", border: "1px solid var(--destructive, var(--status-error))" }}>
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: "var(--destructive)" }} />
        <div className="flex-1">
          <p className="font-medium mb-1" style={{ color: "var(--destructive)" }}>
            {error.userMessage}
          </p>
          <p className="text-sm" style={{ color: "var(--destructive)" }}>
            {error.errorCode} • {error.requestId}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={resetError}>
          إعادة المحاولة
        </Button>
      </div>
    </div>
  );
}

// Export default for backward compatibility
export default ErrorBoundary;
