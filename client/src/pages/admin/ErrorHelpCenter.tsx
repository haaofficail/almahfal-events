/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Error Help Center — مركز مساعدة الأخطاء التشخيصي
 * 
 * صفحة أدمن تعرض كتالوج الأخطاء الكامل (225+ كود)
 * مع بحث وتصفية وإحصائيات وتشخيص
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  AlertTriangle,
  ShieldAlert,
  Bug,
  Database,
  Globe,
  Palette,
  Users,
  FileText,
  Server,
  ChevronDown,
  ChevronUp,
  Copy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  BarChart3,
  BookOpen,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ERROR_CATALOG,
  getErrorsByCategory,
  getErrorsByPortal,
  getErrorsBySeverity,
  getErrorStats,
  searchErrors,
  validateCatalog,
  type ErrorEntry,
  type ErrorCategory,
  type ErrorPortal,
  type ErrorSeverity,
} from "../../../../shared/errors/errorCatalog";
import { useToast } from "@/hooks/use-toast";

// ═══ Category Icons ═══
const CATEGORY_ICONS: Record<ErrorCategory, typeof AlertTriangle> = {
  AUTH: ShieldAlert,
  NAV: Globe,
  FEATURE: FileText,
  UI: Palette,
  DB: Database,
  API: Server,
  THEME: Palette,
  RBAC: Users,
  IMPORT: FileText,
  SYSTEM: Bug,
};

const CATEGORY_LABELS: Record<ErrorCategory, string> = {
  AUTH: "المصادقة والحسابات",
  NAV: "التنقل والمسارات",
  FEATURE: "الميزات",
  UI: "واجهة المستخدم",
  DB: "قاعدة البيانات",
  API: "واجهة البرمجة",
  THEME: "الثيم والتصميم",
  RBAC: "الصلاحيات",
  IMPORT: "الاستيراد",
  SYSTEM: "النظام العام",
};

const PORTAL_LABELS: Record<ErrorPortal, string> = {
  NSQ: "نسق",
  SOQ: "سوق",
  MHF: "محفل",
  SYS: "مشترك",
};

const PORTAL_COLORS: Record<ErrorPortal, string> = {
  NSQ: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-emerald-500/20",
  SOQ: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-blue-500/20",
  MHF: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-purple-500/20",
  SYS: "bg-[var(--admin-accent-tint)] text-[var(--admin-text-secondary)] border-[var(--admin-border)]",
};

const SEVERITY_CONFIG: Record<ErrorSeverity, { label: string; color: string; icon: typeof AlertTriangle }> = {
  P0: { label: "حرج", color: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-red-500/20", icon: XCircle },
  P1: { label: "عالي", color: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-orange-500/20", icon: AlertTriangle },
  P2: { label: "متوسط", color: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-yellow-500/20", icon: AlertCircle },
  P3: { label: "منخفض", color: "bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-blue-500/20", icon: Info },
};

// ═══ Error Row Component ═══
function ErrorRow({ error, isExpanded, onToggle }: {
  error: ErrorEntry;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { toast } = useToast();
  const severityConfig = SEVERITY_CONFIG[error.severity];
  const SeverityIcon = severityConfig.icon;
  const CategoryIcon = CATEGORY_ICONS[error.category] || Bug;

  const copyCode = () => {
    navigator.clipboard.writeText(error.errorCode);
    toast({ title: "تم النسخ", description: `تم نسخ الكود: ${error.errorCode}` });
  };

  return (
    <div className="border border-border/50 rounded-lg overflow-hidden transition-all hover:border-border">
      {/* Header Row */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-3 text-right hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <CategoryIcon className="h-4 w-4 text-[var(--admin-text-muted)] shrink-0" />
          <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded shrink-0">
            {error.errorCode}
          </code>
          <span className="text-sm font-medium truncate">{error.title_ar}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className={`text-[10px] ${PORTAL_COLORS[error.portal]}`}>
            {PORTAL_LABELS[error.portal]}
          </Badge>
          <Badge variant="outline" className={`text-[10px] ${severityConfig.color}`}>
            <SeverityIcon className="h-3 w-3 ml-1" />
            {severityConfig.label}
          </Badge>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-[var(--admin-text-muted)]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--admin-text-muted)]" />
          )}
        </div>
      </button>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-border/50 p-4 bg-muted/10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-[var(--admin-text-muted)] mb-1">الوصف</p>
              <p className="text-sm">{error.description_ar}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--admin-text-muted)] mb-1">لماذا يحدث؟</p>
              <p className="text-sm">{error.why_it_happens_ar}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--admin-text-muted)] mb-1">كيفية الإصلاح</p>
            <p className="text-sm text-[var(--admin-primary)]">{error.how_to_fix_ar}</p>
          </div>
          {error.relatedFiles.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[var(--admin-text-muted)] mb-1">الملفات المرتبطة</p>
              <div className="flex flex-wrap gap-1.5">
                {error.relatedFiles.map((f) => (
                  <code key={f} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">
                    {f}
                  </code>
                ))}
              </div>
            </div>
          )}
          {error.exampleUIMessage && (
            <div>
              <p className="text-xs font-semibold text-[var(--admin-text-muted)] mb-1">رسالة المستخدم</p>
              <div className="bg-background border border-border/50 rounded-md p-2.5 text-sm">
                {error.exampleUIMessage}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={copyCode} className="gap-1.5 text-xs">
              <Copy className="h-3 w-3" />
              نسخ الكود
            </Button>
            <span className="text-[10px] text-[var(--admin-text-muted)]">
              HTTP {error.httpStatus} · المالك: {error.owner} · التصنيف: {CATEGORY_LABELS[error.category]}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══ Main Component ═══
export default function ErrorHelpCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ErrorCategory | "all">("all");
  const [selectedPortal, setSelectedPortal] = useState<ErrorPortal | "all">("all");
  const [selectedSeverity, setSelectedSeverity] = useState<ErrorSeverity | "all">("all");
  const [expandedCodes, setExpandedCodes] = useState<Set<string>>(new Set());

  const stats = useMemo(() => getErrorStats(), []);
  const validation = useMemo(() => validateCatalog(), []);

  // Filter errors
  const filteredErrors = useMemo(() => {
    let results: ErrorEntry[] = ERROR_CATALOG;

    if (searchQuery.trim()) {
      results = searchErrors(searchQuery.trim());
    }
    if (selectedCategory !== "all") {
      results = results.filter((e) => e.category === selectedCategory);
    }
    if (selectedPortal !== "all") {
      results = results.filter((e) => e.portal === selectedPortal);
    }
    if (selectedSeverity !== "all") {
      results = results.filter((e) => e.severity === selectedSeverity);
    }

    return results;
  }, [searchQuery, selectedCategory, selectedPortal, selectedSeverity]);

  const toggleExpand = (code: string) => {
    setExpandedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedCodes(new Set(filteredErrors.map((e) => e.errorCode)));
  };

  const collapseAll = () => {
    setExpandedCodes(new Set());
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-[var(--admin-primary)]" />
            مركز مساعدة الأخطاء
          </h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">
            كتالوج شامل لجميع أكواد الأخطاء في النظام مع التشخيص والحلول
          </p>
        </div>
        <div className="flex items-center gap-2">
          {validation.valid ? (
            <Badge variant="outline" className="bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-emerald-500/20 gap-1">
              <CheckCircle2 className="h-3 w-3" />
              الكتالوج سليم
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border-red-500/20 gap-1">
              <XCircle className="h-3 w-3" />
              {validation.issues.length} مشكلة
            </Badge>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <Card className="border-border/50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-[var(--admin-text-muted)]">إجمالي الأكواد</p>
          </CardContent>
        </Card>
        {(Object.entries(stats.bySeverity) as [string, number][])
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([sev, count]) => {
            const config = SEVERITY_CONFIG[sev as ErrorSeverity];
            return (
              <Card key={sev} className="border-border/50">
                <CardContent className="p-3 text-center">
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-xs text-[var(--admin-text-muted)]">{config?.label || sev}</p>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {/* Portal Distribution */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(Object.entries(stats.byPortal) as [string, number][]).map(([portal, count]) => (
          <Card
            key={portal}
            className={`border-border/50 cursor-pointer transition-all hover:shadow-sm ${
              selectedPortal === portal ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedPortal(selectedPortal === portal ? "all" : portal as ErrorPortal)}
          >
            <CardContent className="p-3 flex items-center justify-between">
              <div>
                <p className="text-lg font-bold">{count}</p>
                <p className="text-xs text-[var(--admin-text-muted)]">{PORTAL_LABELS[portal as ErrorPortal]}</p>
              </div>
              <Badge variant="outline" className={PORTAL_COLORS[portal as ErrorPortal]}>
                {portal}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="ابحث بالكود أو العنوان أو الوصف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Button variant="outline" size="sm" onClick={expandAll} className="text-xs gap-1 shrink-0">
              <ChevronDown className="h-3 w-3" />
              فتح الكل
            </Button>
            <Button variant="outline" size="sm" onClick={collapseAll} className="text-xs gap-1 shrink-0">
              <ChevronUp className="h-3 w-3" />
              إغلاق الكل
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-[var(--admin-text-muted)]" />
              <span className="text-xs text-[var(--admin-text-muted)]">التصنيف:</span>
            </div>
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("all")}
              className="text-xs h-7"
            >
              الكل
            </Button>
            {(Object.keys(CATEGORY_LABELS) as ErrorCategory[]).map((cat) => {
              const count = getErrorsByCategory(cat).length;
              if (count === 0) return null;
              return (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(selectedCategory === cat ? "all" : cat)}
                  className="text-xs h-7 gap-1"
                >
                  {CATEGORY_LABELS[cat]}
                  <span className="text-[10px] opacity-60">({count})</span>
                </Button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-[var(--admin-text-muted)]" />
              <span className="text-xs text-[var(--admin-text-muted)]">الأولوية:</span>
            </div>
            <Button
              variant={selectedSeverity === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedSeverity("all")}
              className="text-xs h-7"
            >
              الكل
            </Button>
            {(["P0", "P1", "P2", "P3"] as ErrorSeverity[]).map((sev) => {
              const config = SEVERITY_CONFIG[sev];
              const count = getErrorsBySeverity(sev).length;
              return (
                <Button
                  key={sev}
                  variant={selectedSeverity === sev ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSeverity(selectedSeverity === sev ? "all" : sev)}
                  className="text-xs h-7 gap-1"
                >
                  {config.label}
                  <span className="text-[10px] opacity-60">({count})</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--admin-text-muted)]">
          عرض <span className="font-bold text-foreground">{filteredErrors.length}</span> من {stats.total} كود خطأ
        </p>
      </div>

      {/* Error List */}
      <div className="space-y-2">
        {filteredErrors.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-8 text-center">
              <Search className="h-8 w-8 text-[var(--admin-text-muted)] mx-auto mb-3" />
              <p className="text-sm text-[var(--admin-text-muted)]">لا توجد نتائج مطابقة للبحث</p>
            </CardContent>
          </Card>
        ) : (
          filteredErrors.map((error) => (
            <ErrorRow
              key={error.errorCode}
              error={error}
              isExpanded={expandedCodes.has(error.errorCode)}
              onToggle={() => toggleExpand(error.errorCode)}
            />
          ))
        )}
      </div>
    </div>
  );
}
