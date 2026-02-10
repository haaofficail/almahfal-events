/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Diagnostics Panel — لوحة التشخيص الذاتي للنظام
 * 
 * تعرض خريطة جاهزية مؤسسية كاملة:
 * - حالة كل feature (جاهز / قريباً / تحت الإعداد)
 * - ربط Route ↔ Page ↔ API ↔ Permission
 * - إحصائيات الجاهزية حسب البوابة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Construction,
  AlertTriangle,
  BarChart3,
  Eye,
  EyeOff,
  Rocket,
  Shield,
  Layers,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  FEATURE_REGISTRY,
  getSortedNavigationGroups,
  STATUS_LABELS,
  type Feature,
  type FeatureStatus,
} from "@/shared/feature-registry";

const FEATURES = FEATURE_REGISTRY;

// ═══ Status Config ═══
const STATUS_CONFIG: Record<FeatureStatus, { icon: typeof CheckCircle2; color: string; bgColor: string }> = {
  ready: { icon: CheckCircle2, color: "text-[var(--admin-primary)]", bgColor: "bg-[var(--admin-primary)]/10" },
  draft: { icon: Clock, color: "text-amber-600", bgColor: "bg-amber-500/10" },
  stub: { icon: Construction, color: "text-[var(--admin-text-muted)]", bgColor: "bg-[var(--admin-accent-tint)]" },
};

const PORTAL_NAMES: Record<string, string> = {
  nasaq: "نسق (المورد)",
  admin: "لوحة الأدمن",
  mahfal: "محفل (العميل)",
  souq: "سوق (السوق)",
  shared: "مشترك",
};

// ═══ Readiness Stats ═══
function useReadinessStats() {
  return useMemo(() => {
    const all = FEATURES;
    const byPortal: Record<string, { total: number; ready: number; draft: number; stub: number }> = {};
    let totalReady = 0;
    let totalDraft = 0;
    let totalStub = 0;

    for (const f of all) {
      const portal = f.portal;
      if (!byPortal[portal]) {
        byPortal[portal] = { total: 0, ready: 0, draft: 0, stub: 0 };
      }
      byPortal[portal].total++;
      if (f.status === "ready") {
        byPortal[portal].ready++;
        totalReady++;
      } else if (f.status === "draft") {
        byPortal[portal].draft++;
        totalDraft++;
      } else {
        byPortal[portal].stub++;
        totalStub++;
      }
    }

    const total = all.length;
    const readinessPercent = total > 0 ? Math.round((totalReady / total) * 100) : 0;

    return { total, totalReady, totalDraft, totalStub, readinessPercent, byPortal };
  }, []);
}

// ═══ Feature Card ═══
function FeatureCard({ feature }: { feature: Feature }) {
  const config = STATUS_CONFIG[feature.status];
  const StatusIcon = config.icon;

  return (
    <div className={`border border-border/50 rounded-lg p-3 transition-all hover:border-border ${config.bgColor}`}>
      <div className="flex items-start gap-3">
        <div className={`p-1.5 rounded-md ${config.bgColor}`}>
          <feature.icon className={`h-4 w-4 ${config.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium truncate">{feature.label}</span>
            <Badge variant="outline" className={`text-[9px] ${config.color} border-current/20`}>
              <StatusIcon className="h-2.5 w-2.5 ml-0.5" />
              {STATUS_LABELS[feature.status]}
            </Badge>
          </div>
          <code className="text-[10px] text-[var(--admin-text-muted)] font-mono block mt-0.5">
            {feature.route}
          </code>
        </div>
      </div>
    </div>
  );
}

// ═══ Portal Readiness Card ═══
function PortalReadinessCard({ portal, stats }: {
  portal: string;
  stats: { total: number; ready: number; draft: number; stub: number };
}) {
  const percent = stats.total > 0 ? Math.round((stats.ready / stats.total) * 100) : 0;

  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">{PORTAL_NAMES[portal] || portal}</h3>
          <span className="text-lg font-bold">{percent}%</span>
        </div>
        {/* Progress bar */}
        <div className="h-2 bg-muted rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-[var(--admin-primary)] rounded-full transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-lg font-bold text-[var(--admin-primary)]">{stats.ready}</p>
            <p className="text-[10px] text-[var(--admin-text-muted)]">جاهز</p>
          </div>
          <div>
            <p className="text-lg font-bold text-amber-600">{stats.draft}</p>
            <p className="text-[10px] text-[var(--admin-text-muted)]">قريباً</p>
          </div>
          <div>
            <p className="text-lg font-bold text-[var(--admin-text-muted)]">{stats.stub}</p>
            <p className="text-[10px] text-[var(--admin-text-muted)]">تحت الإعداد</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ═══ Main Component ═══
export default function DiagnosticsPanel() {
  const stats = useReadinessStats();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FeatureStatus | "all">("all");
  const [portalFilter, setPortalFilter] = useState<string>("all");
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["all"]));

  // Filter features
  const filteredFeatures = useMemo(() => {
    let results = [...FEATURES];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (f) =>
          f.label.includes(searchQuery) ||
          f.key.toLowerCase().includes(q) ||
          f.route.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      results = results.filter((f) => f.status === statusFilter);
    }
    if (portalFilter !== "all") {
      results = results.filter((f) => f.portal === portalFilter);
    }
    return results;
  }, [searchQuery, statusFilter, portalFilter]);

  // Group by portal
  const groupedByPortal = useMemo(() => {
    const groups: Record<string, Feature[]> = {};
    for (const f of filteredFeatures) {
      if (!groups[f.portal]) groups[f.portal] = [];
      groups[f.portal].push(f);
    }
    return groups;
  }, [filteredFeatures]);

  const toggleGroup = (group: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  // Launchable = ready features
  const launchable = FEATURES.filter((f) => f.status === "ready");
  // Visible but incomplete
  const visibleIncomplete = FEATURES.filter((f) => f.status === "draft");
  // Hidden/stub
  const hidden = FEATURES.filter((f) => f.status === "stub");

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="h-6 w-6 text-[var(--admin-primary)]" />
          لوحة التشخيص وخريطة الجاهزية
        </h1>
        <p className="text-sm text-[var(--admin-text-muted)] mt-1">
          نظرة شاملة على حالة جميع الأقسام والميزات في النظام
        </p>
      </div>

      {/* Overall Readiness */}
      <Card className="border-border/50 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="relative h-24 w-24 shrink-0">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 36 36">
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
                  className="text-[var(--admin-primary)]"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold">{stats.readinessPercent}%</span>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold mb-2">نسبة الجاهزية الإجمالية</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--admin-primary)]" />
                  <div>
                    <p className="text-lg font-bold">{stats.totalReady}</p>
                    <p className="text-xs text-[var(--admin-text-muted)]">جاهز للإطلاق</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-lg font-bold">{stats.totalDraft}</p>
                    <p className="text-xs text-[var(--admin-text-muted)]">قريباً</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Construction className="h-4 w-4 text-[var(--admin-text-muted)]" />
                  <div>
                    <p className="text-lg font-bold">{stats.totalStub}</p>
                    <p className="text-xs text-[var(--admin-text-muted)]">تحت الإعداد</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Portal Readiness */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[var(--admin-primary)]" />
          جاهزية البوابات
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(stats.byPortal).map(([portal, portalStats]) => (
            <PortalReadinessCard key={portal} portal={portal} stats={portalStats} />
          ))}
        </div>
      </div>

      {/* Readiness Map: 3 columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Launchable */}
        <Card className="border-emerald-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Rocket className="h-4 w-4 text-[var(--admin-primary)]" />
              قابل للإطلاق ({launchable.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 max-h-64 overflow-y-auto">
            {launchable.map((f) => (
              <div key={f.key} className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-3 w-3 text-[var(--admin-primary)] shrink-0" />
                <span className="truncate">{f.label}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Visible but incomplete */}
        <Card className="border-amber-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Eye className="h-4 w-4 text-amber-500" />
              ظاهر لكن ناقص ({visibleIncomplete.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 max-h-64 overflow-y-auto">
            {visibleIncomplete.map((f) => (
              <div key={f.key} className="flex items-center gap-2 text-xs">
                <Clock className="h-3 w-3 text-amber-500 shrink-0" />
                <span className="truncate">{f.label}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Hidden/stub */}
        <Card className="border-[var(--admin-border)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <EyeOff className="h-4 w-4 text-[var(--admin-text-muted)]" />
              مخفي / تحت الإعداد ({hidden.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 max-h-64 overflow-y-auto">
            {hidden.map((f) => (
              <div key={f.key} className="flex items-center gap-2 text-xs">
                <Construction className="h-3 w-3 text-[var(--admin-text-muted)] shrink-0" />
                <span className="truncate">{f.label}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
            <Input
              placeholder="ابحث عن ميزة بالاسم أو المسار..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("all")}
              className="text-xs h-7"
            >
              الكل ({FEATURES.length})
            </Button>
            <Button
              variant={statusFilter === "ready" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(statusFilter === "ready" ? "all" : "ready")}
              className="text-xs h-7 gap-1"
            >
              <CheckCircle2 className="h-3 w-3" />
              جاهز ({stats.totalReady})
            </Button>
            <Button
              variant={statusFilter === "draft" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(statusFilter === "draft" ? "all" : "draft")}
              className="text-xs h-7 gap-1"
            >
              <Clock className="h-3 w-3" />
              قريباً ({stats.totalDraft})
            </Button>
            <Button
              variant={statusFilter === "stub" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(statusFilter === "stub" ? "all" : "stub")}
              className="text-xs h-7 gap-1"
            >
              <Construction className="h-3 w-3" />
              تحت الإعداد ({stats.totalStub})
            </Button>
            <span className="border-r border-border mx-1" />
            <Button
              variant={portalFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setPortalFilter("all")}
              className="text-xs h-7"
            >
              كل البوابات
            </Button>
            {Object.keys(stats.byPortal).map((p) => (
              <Button
                key={p}
                variant={portalFilter === p ? "default" : "outline"}
                size="sm"
                onClick={() => setPortalFilter(portalFilter === p ? "all" : p)}
                className="text-xs h-7"
              >
                {PORTAL_NAMES[p] || p}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Feature Grid by Portal */}
      <div className="space-y-4">
        {Object.entries(groupedByPortal).map(([portal, features]) => (
          <Card key={portal} className="border-border/50">
            <button
              onClick={() => toggleGroup(portal)}
              className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[var(--admin-primary)]" />
                <span className="font-semibold">{PORTAL_NAMES[portal] || portal}</span>
                <Badge variant="outline" className="text-[10px]">
                  {features.length} ميزة
                </Badge>
              </div>
              {expandedGroups.has(portal) ? (
                <ChevronUp className="h-4 w-4 text-[var(--admin-text-muted)]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--admin-text-muted)]" />
              )}
            </button>
            {expandedGroups.has(portal) && (
              <CardContent className="pt-0 pb-4 px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {features.map((f) => (
                    <FeatureCard key={f.key} feature={f} />
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Results count */}
      <p className="text-xs text-[var(--admin-text-muted)] text-center">
        عرض {filteredFeatures.length} من {FEATURES.length} ميزة مسجلة في النظام
      </p>
    </div>
  );
}
