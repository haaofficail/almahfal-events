/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Diagnostics Center V3 — لوحة التشخيص المركزية
 *
 * تولّد 5 قوائم ثابتة جاهزة للتنفيذ:
 * - LIST A: Routes/Links
 * - LIST B: Page UX States
 * - LIST C: Unwired Actions
 * - LIST D: Feature Completeness
 * - LIST E: Settings & Org Baseline
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useMemo } from "react";
import { Download, AlertCircle, CheckCircle, AlertTriangle, Info, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  generateDiagnosticsReport,
  exportReportAsMarkdown,
  exportReportAsJSON,
  type DiagnosticsReport,
  type DiagnosticsList,
  type DiagnosticIssue,
} from "@/lib/diagnostics/diagnosticsEngine";

const SEVERITY_CONFIG = {
  critical: { icon: AlertCircle, color: "text-[var(--admin-primary)]", bgColor: "bg-[var(--admin-primary)]", label: "حرج" },
  error: { icon: AlertCircle, color: "text-[var(--admin-primary)]", bgColor: "bg-[var(--admin-primary)]", label: "خطأ" },
  warn: { icon: AlertTriangle, color: "text-amber-600", bgColor: "bg-amber-50", label: "تحذير" },
  info: { icon: Info, color: "text-[var(--admin-primary)]", bgColor: "bg-[var(--admin-primary)]", label: "معلومة" },
};

const STATUS_CONFIG = {
  ready: { icon: CheckCircle, color: "text-[var(--admin-primary)]", label: "جاهز" },
  incomplete: { icon: AlertCircle, color: "text-[var(--admin-primary)]", label: "غير مكتمل" },
  coming_soon: { icon: AlertTriangle, color: "text-amber-600", label: "قريباً" },
  blocked: { icon: AlertCircle, color: "text-[var(--admin-primary)]", label: "محظور" },
};

export default function DiagnosticsCenter() {
  const [report, setReport] = useState<DiagnosticsReport | null>(null);
  const [expandedLists, setExpandedLists] = useState<Record<string, boolean>>({});

  // توليد التقرير عند تحميل الصفحة
  useMemo(() => {
    const newReport = generateDiagnosticsReport();
    setReport(newReport);
  }, []);

  const handleExportMarkdown = () => {
    if (!report) return;
    const md = exportReportAsMarkdown(report);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `diagnostics_report_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    if (!report) return;
    const json = exportReportAsJSON(report);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `diagnostics_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleList = (listName: string) => {
    setExpandedLists((prev) => ({ ...prev, [listName]: !prev[listName] }));
  };

  if (!report) {
    return (
      <div className="p-8">
        <div className="animate-pulse">جارٍ توليد التقرير...</div>
      </div>
    );
  }

  const { summary, lists, topBlockers } = report;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">مركز التشخيص</h1>
          <p className="text-[var(--admin-text-muted)] mt-1">
            تقرير شامل لجاهزية النظام والمشاكل المكتشفة
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportMarkdown}>
            <Download className="w-4 h-4 ml-2" />
            تصدير Markdown
          </Button>
          <Button variant="outline" onClick={handleExportJSON}>
            <Download className="w-4 h-4 ml-2" />
            تصدير JSON
          </Button>
        </div>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>ملخص الجاهزية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <div className="text-3xl font-bold">{summary.readinessPercentage}%</div>
              <div className="text-sm text-[var(--admin-text-muted)]">نسبة الجاهزية</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[var(--admin-primary)]">{summary.readyFeatures}</div>
              <div className="text-sm text-[var(--admin-text-muted)]">Features جاهزة</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-600">{summary.draftFeatures}</div>
              <div className="text-sm text-[var(--admin-text-muted)]">Features قريباً</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[var(--admin-text-muted)]">{summary.stubFeatures}</div>
              <div className="text-sm text-[var(--admin-text-muted)]">Features تحت الإعداد</div>
            </div>
            <div>
              <div className="text-3xl font-bold">{summary.totalFeatures}</div>
              <div className="text-sm text-[var(--admin-text-muted)]">إجمالي Features</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top 10 Blockers */}
      {topBlockers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[var(--admin-primary)]" />
              Top 10 Blockers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topBlockers.map((blocker, index) => (
                <IssueCard key={blocker.id} issue={blocker} index={index + 1} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lists */}
      <div className="space-y-4">
        {Object.entries(lists).map(([key, list]) => (
          <ListCard
            key={key}
            list={list}
            expanded={expandedLists[key] || false}
            onToggle={() => toggleList(key)}
          />
        ))}
      </div>
    </div>
  );
}

function ListCard({
  list,
  expanded,
  onToggle,
}: {
  list: DiagnosticsList;
  expanded: boolean;
  onToggle: () => void;
}) {
  const totalIssues = list.issues.length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              {list.name}
              <Badge variant="outline">{totalIssues} مشكلة</Badge>
            </CardTitle>
            <p className="text-sm text-[var(--admin-text-muted)] mt-1">{list.description}</p>
          </div>
          <div className="flex items-center gap-4">
            {list.criticalCount > 0 && (
              <Badge variant="destructive">{list.criticalCount} حرج</Badge>
            )}
            {list.errorCount > 0 && (
              <Badge variant="outline" className="text-[var(--admin-primary)] border-orange-600">
                {list.errorCount} خطأ
              </Badge>
            )}
            {list.warnCount > 0 && (
              <Badge variant="outline" className="text-amber-600 border-amber-600">
                {list.warnCount} تحذير
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={onToggle}>
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent>
          {totalIssues === 0 ? (
            <div className="text-center py-8 text-[var(--admin-text-muted)]">
              <CheckCircle className="w-12 h-12 mx-auto mb-2 text-[var(--admin-primary)]" />
              <p>لا توجد مشاكل في هذا القسم</p>
            </div>
          ) : (
            <div className="space-y-3">
              {list.issues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

function IssueCard({ issue, index }: { issue: DiagnosticIssue; index?: number }) {
  const severityConfig = SEVERITY_CONFIG[issue.severity];
  const statusConfig = STATUS_CONFIG[issue.status];
  const SeverityIcon = severityConfig.icon;
  const StatusIcon = statusConfig.icon;

  return (
    <div className={`border rounded-lg p-4 ${severityConfig.bgColor}`}>
      <div className="flex items-start gap-3">
        <SeverityIcon className={`w-5 h-5 flex-shrink-0 ${severityConfig.color}`} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {index && <span className="font-bold text-lg">#{index}</span>}
            <h4 className="font-semibold">{issue.title}</h4>
            <Badge variant="outline" className={statusConfig.color}>
              {statusConfig.label}
            </Badge>
            <Badge variant="outline">{severityConfig.label}</Badge>
          </div>
          <p className="text-sm text-[var(--admin-text-muted)] mb-2">{issue.description}</p>
          {issue.evidence.length > 0 && (
            <div className="text-sm mb-2">
              <span className="font-medium">الدليل:</span>{" "}
              <code className="bg-muted px-1 py-0.5 rounded">{issue.evidence.join(", ")}</code>
            </div>
          )}
          {issue.actions.length > 0 && (
            <div className="text-sm">
              <span className="font-medium">الإجراءات المقترحة:</span>
              <ul className="list-disc list-inside mt-1 space-y-1">
                {issue.actions.map((action, i) => (
                  <li key={i}>{action}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
