/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SystemHealthWidget — ويدجت صحة النظام
 *
 * يُعرض في لوحة التحكم الرئيسية (Admin Dashboard)
 * يعطي نظرة سريعة على جاهزية النظام مع رابط للتفاصيل.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { useMemo } from "react";
import { Link } from "wouter";
import {
  CheckCircle2,
  Clock,
  Construction,
  AlertTriangle,
  ArrowLeft,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FEATURE_REGISTRY,
  getFeaturesByPortal,
  type FeatureStatus,
} from "@/shared/feature-registry";

type HealthLevel = "healthy" | "warning" | "critical";

const HEALTH_CONFIG: Record<HealthLevel, { color: string; bgColor: string; label: string }> = {
  healthy: { color: "text-emerald-600", bgColor: "bg-emerald-500/10", label: "سليم" },
  warning: { color: "text-amber-600", bgColor: "bg-amber-500/10", label: "تحذيرات" },
  critical: { color: "text-red-600", bgColor: "bg-red-500/10", label: "حرج" },
};

export default function SystemHealthWidget() {
  const stats = useMemo(() => {
    const total = FEATURE_REGISTRY.length;
    const ready = FEATURE_REGISTRY.filter((f) => f.status === "ready").length;
    const draft = FEATURE_REGISTRY.filter((f) => f.status === "draft").length;
    const stub = FEATURE_REGISTRY.filter((f) => f.status === "stub").length;
    const readinessPercent = total > 0 ? Math.round((ready / total) * 100) : 0;

    // Determine health level
    let health: HealthLevel = "healthy";
    if (readinessPercent < 50) health = "critical";
    else if (readinessPercent < 75) health = "warning";

    // Portal breakdown
    const portals = ["nasaq", "souq", "mahfal", "admin"].map((p) => {
      const features = getFeaturesByPortal(p as any);
      const pReady = features.filter((f) => f.status === "ready").length;
      return {
        id: p,
        label: p === "nasaq" ? "نسق" : p === "souq" ? "سوق" : p === "mahfal" ? "محفل" : "أدمن",
        total: features.length,
        ready: pReady,
        percent: features.length > 0 ? Math.round((pReady / features.length) * 100) : 0,
      };
    });

    return { total, ready, draft, stub, readinessPercent, health, portals };
  }, []);

  const healthConfig = HEALTH_CONFIG[stats.health];

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            صحة النظام
          </CardTitle>
          <Badge
            variant="outline"
            className={`text-[10px] ${healthConfig.color} border-current/20`}
          >
            {healthConfig.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Circular progress */}
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-muted"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray={`${stats.readinessPercent}, 100`}
                className={healthConfig.color}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold">{stats.readinessPercent}%</span>
            </div>
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              <span className="text-muted-foreground">جاهز:</span>
              <span className="font-medium">{stats.ready}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Clock className="h-3 w-3 text-amber-500" />
              <span className="text-muted-foreground">قريباً:</span>
              <span className="font-medium">{stats.draft}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Construction className="h-3 w-3 text-slate-400" />
              <span className="text-muted-foreground">تحت الإعداد:</span>
              <span className="font-medium">{stats.stub}</span>
            </div>
          </div>
        </div>

        {/* Portal bars */}
        <div className="space-y-2">
          {stats.portals.map((p) => (
            <div key={p.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{p.label}</span>
                <span className="font-medium">{p.percent}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${p.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Link to full diagnostics */}
        <Link href="/admin/diagnostics">
          <Button variant="outline" size="sm" className="w-full text-xs h-8 gap-1">
            عرض التشخيص الكامل
            <ArrowLeft className="h-3 w-3" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
