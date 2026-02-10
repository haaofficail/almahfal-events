import { useState } from "react";
import { AlertTriangle, CheckCircle2, XCircle, Download, RefreshCw, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";

type Severity = "critical" | "high" | "medium" | "low";
type IssueStatus = "open" | "in_progress" | "resolved";

interface DiagnosticIssue {
  id: string;
  category: "routes" | "ux_states" | "unwired_actions" | "feature_completeness" | "settings_baseline";
  severity: Severity;
  status: IssueStatus;
  title: string;
  description: string;
  evidence: string;
  actionSteps: string[];
  file?: string;
  line?: number;
  featureKey?: string;
}

export default function AdminDiagnostics() {
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);

  // Simulated diagnostics data (في الواقع سيأتي من API)
  const mockIssues: DiagnosticIssue[] = [
    {
      id: "route-1",
      category: "routes",
      severity: "critical",
      status: "open",
      title: "Broken Route: /vendor/projects",
      description: "Route exists but component throws error",
      evidence: "TypeError: Cannot read property 'map' of undefined",
      actionSteps: [
        "Check VendorProjects.tsx for null checks",
        "Add Loading state",
        "Add Error boundary"
      ],
      file: "client/src/pages/vendor/VendorProjects.tsx",
      line: 45,
      featureKey: "vendor.projects"
    },
    {
      id: "ux-1",
      category: "ux_states",
      severity: "high",
      status: "open",
      title: "Missing Empty State: AdminServices",
      description: "Page doesn't show empty state when no services exist",
      evidence: "No <EmptyState> component found",
      actionSteps: [
        "Add EmptyState component",
        "Show when services.length === 0",
        "Include CTA to add first service"
      ],
      file: "client/src/pages/admin/AdminServices.tsx",
      featureKey: "admin.services"
    },
    {
      id: "action-1",
      category: "unwired_actions",
      severity: "medium",
      status: "open",
      title: "Unwired Button: 'Save Settings'",
      description: "Button exists but onClick handler is empty",
      evidence: "onClick={() => {}} found",
      actionSteps: [
        "Implement saveSettings mutation",
        "Add loading state",
        "Add success toast"
      ],
      file: "client/src/pages/vendor/VendorSettings.tsx",
      line: 123,
      featureKey: "vendor.settings"
    },
    {
      id: "feature-1",
      category: "feature_completeness",
      severity: "high",
      status: "open",
      title: "Incomplete Feature: vendor.reports",
      description: "Page exists but missing required APIs",
      evidence: "vendor.getRevenueChart not found in routers",
      actionSteps: [
        "Create vendor.getRevenueChart procedure",
        "Add database query",
        "Wire to frontend"
      ],
      featureKey: "vendor.reports"
    },
    {
      id: "settings-1",
      category: "settings_baseline",
      severity: "medium",
      status: "open",
      title: "Missing Role: 'moderator'",
      description: "System references moderator role but it doesn't exist in DB",
      evidence: "No 'moderator' role in roles table",
      actionSteps: [
        "Add moderator role to DB",
        "Define permissions",
        "Update RBAC logic"
      ]
    }
  ];

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case "critical": return "destructive";
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
    }
  };

  const getSeverityIcon = (severity: Severity) => {
    switch (severity) {
      case "critical": return <XCircle className="h-5 w-5 text-[var(--admin-primary)]" />;
      case "high": return <AlertTriangle className="h-5 w-5 text-[var(--admin-primary)]" />;
      case "medium": return <AlertTriangle className="h-5 w-5 text-[var(--admin-primary)]" />;
      case "low": return <CheckCircle2 className="h-5 w-5 text-[var(--admin-primary)]" />;
    }
  };

  const getCategoryLabel = (category: DiagnosticIssue["category"]) => {
    switch (category) {
      case "routes": return "Routes/Links";
      case "ux_states": return "UX States";
      case "unwired_actions": return "Unwired Actions";
      case "feature_completeness": return "Feature Completeness";
      case "settings_baseline": return "Settings Baseline";
    }
  };

  const issuesByCategory = {
    routes: mockIssues.filter(i => i.category === "routes"),
    ux_states: mockIssues.filter(i => i.category === "ux_states"),
    unwired_actions: mockIssues.filter(i => i.category === "unwired_actions"),
    feature_completeness: mockIssues.filter(i => i.category === "feature_completeness"),
    settings_baseline: mockIssues.filter(i => i.category === "settings_baseline"),
  };

  const stats = {
    total: mockIssues.length,
    critical: mockIssues.filter(i => i.severity === "critical").length,
    high: mockIssues.filter(i => i.severity === "high").length,
    medium: mockIssues.filter(i => i.severity === "medium").length,
    low: mockIssues.filter(i => i.severity === "low").length,
  };

  const handleScan = async () => {
    setIsScanning(true);
    // Simulate scanning
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsScanning(false);
    toast({
      title: "Scan Complete",
      description: `Found ${stats.total} issues (${stats.critical} critical, ${stats.high} high)`,
    });
  };

  const handleExportMarkdown = () => {
    const markdown = `# Diagnostics Report
Generated: ${new Date().toISOString()}

## Summary
- Total Issues: ${stats.total}
- Critical: ${stats.critical}
- High: ${stats.high}
- Medium: ${stats.medium}
- Low: ${stats.low}

## Issues by Category

${Object.entries(issuesByCategory).map(([category, issues]) => `
### ${getCategoryLabel(category as DiagnosticIssue["category"])} (${issues.length})

${issues.map(issue => `
#### ${issue.title}
- **Severity:** ${issue.severity}
- **Status:** ${issue.status}
- **Description:** ${issue.description}
- **Evidence:** ${issue.evidence}
${issue.file ? `- **File:** ${issue.file}${issue.line ? `:${issue.line}` : ''}` : ''}
${issue.featureKey ? `- **Feature:** ${issue.featureKey}` : ''}

**Action Steps:**
${issue.actionSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}
`).join('\n')}
`).join('\n')}
`;

    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DIAGNOSTICS_REPORT_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Report Exported",
      description: "DIAGNOSTICS_REPORT.md downloaded successfully",
    });
  };

  const handleExportJSON = () => {
    const data = {
      generated: new Date().toISOString(),
      stats,
      issues: mockIssues,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `diagnostics_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Report Exported",
      description: "diagnostics.json downloaded successfully",
    });
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Diagnostics Center</h1>
          <p className="text-[var(--admin-text-muted)] mt-1">
            مركز التشخيص الذاتي - Self-Audit System
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleScan}
            disabled={isScanning}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isScanning ? 'animate-spin' : ''}`} />
            {isScanning ? "Scanning..." : "Run Scan"}
          </Button>
          <Button variant="outline" onClick={handleExportMarkdown}>
            <FileText className="h-4 w-4 mr-2" />
            Export MD
          </Button>
          <Button variant="outline" onClick={handleExportJSON}>
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              Total Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              Critical
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.critical}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              High
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.high}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              Medium
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.medium}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              Low
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.low}</div>
          </CardContent>
        </Card>
      </div>

      {/* Issues by Category */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
          <TabsTrigger value="routes">Routes ({issuesByCategory.routes.length})</TabsTrigger>
          <TabsTrigger value="ux_states">UX States ({issuesByCategory.ux_states.length})</TabsTrigger>
          <TabsTrigger value="unwired_actions">Actions ({issuesByCategory.unwired_actions.length})</TabsTrigger>
          <TabsTrigger value="feature_completeness">Features ({issuesByCategory.feature_completeness.length})</TabsTrigger>
          <TabsTrigger value="settings_baseline">Settings ({issuesByCategory.settings_baseline.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-4">
          {mockIssues.map(issue => (
            <Card key={issue.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {getSeverityIcon(issue.severity)}
                    <div>
                      <CardTitle className="text-lg">{issue.title}</CardTitle>
                      <CardDescription className="mt-1">{issue.description}</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={getSeverityColor(issue.severity)}>
                      {issue.severity}
                    </Badge>
                    <Badge variant="outline">{getCategoryLabel(issue.category)}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-1">Evidence:</p>
                  <code className="text-sm bg-muted px-2 py-1 rounded">{issue.evidence}</code>
                </div>
                {issue.file && (
                  <div>
                    <p className="text-sm font-medium mb-1">File:</p>
                    <code className="text-sm bg-muted px-2 py-1 rounded">
                      {issue.file}{issue.line ? `:${issue.line}` : ''}
                    </code>
                  </div>
                )}
                {issue.featureKey && (
                  <div>
                    <p className="text-sm font-medium mb-1">Feature:</p>
                    <Badge variant="secondary">{issue.featureKey}</Badge>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium mb-2">Action Steps:</p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--admin-text-muted)]">
                    {issue.actionSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {Object.entries(issuesByCategory).map(([category, issues]) => (
          <TabsContent key={category} value={category} className="space-y-4 mt-4">
            {issues.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <CheckCircle2 className="h-12 w-12 text-[var(--admin-primary)] mx-auto mb-2" />
                  <p className="text-lg font-medium">No issues found in this category</p>
                  <p className="text-sm text-[var(--admin-text-muted)] mt-1">
                    All {getCategoryLabel(category as DiagnosticIssue["category"])} checks passed
                  </p>
                </CardContent>
              </Card>
            ) : (
              issues.map(issue => (
                <Card key={issue.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(issue.severity)}
                        <div>
                          <CardTitle className="text-lg">{issue.title}</CardTitle>
                          <CardDescription className="mt-1">{issue.description}</CardDescription>
                        </div>
                      </div>
                      <Badge variant={getSeverityColor(issue.severity)}>
                        {issue.severity}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-1">Evidence:</p>
                      <code className="text-sm bg-muted px-2 py-1 rounded">{issue.evidence}</code>
                    </div>
                    {issue.file && (
                      <div>
                        <p className="text-sm font-medium mb-1">File:</p>
                        <code className="text-sm bg-muted px-2 py-1 rounded">
                          {issue.file}{issue.line ? `:${issue.line}` : ''}
                        </code>
                      </div>
                    )}
                    {issue.featureKey && (
                      <div>
                        <p className="text-sm font-medium mb-1">Feature:</p>
                        <Badge variant="secondary">{issue.featureKey}</Badge>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium mb-2">Action Steps:</p>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--admin-text-muted)]">
                        {issue.actionSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
