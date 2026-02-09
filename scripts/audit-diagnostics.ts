/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Audit Diagnostics Script
 *
 * يطبع ملخص التشخيص + يفشل إذا critical فقط
 * Usage: pnpm audit:diagnostics
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { generateDiagnosticsReport } from "../client/src/lib/diagnostics/diagnosticsEngine";

const report = generateDiagnosticsReport();

console.log("═══════════════════════════════════════════════════════════════");
console.log("📊 Diagnostics Audit Report");
console.log("═══════════════════════════════════════════════════════════════\n");

// Summary
console.log("📈 Readiness Summary:");
console.log(`   Total Features: ${report.summary.totalFeatures}`);
console.log(`   Ready: ${report.summary.readyFeatures} (${report.summary.readinessPercentage}%)`);
console.log(`   Draft: ${report.summary.draftFeatures}`);
console.log(`   Stub: ${report.summary.stubFeatures}\n`);

// Critical Issues
const allIssues = [
  ...report.lists.routesLinks.issues,
  ...report.lists.pageUXStates.issues,
  ...report.lists.unwiredActions.issues,
  ...report.lists.featureCompleteness.issues,
  ...report.lists.settingsOrgBaseline.issues,
];

const criticalIssues = allIssues.filter((i) => i.severity === "critical");
const errorIssues = allIssues.filter((i) => i.severity === "error");
const warnIssues = allIssues.filter((i) => i.severity === "warn");

console.log("🚨 Issues Summary:");
console.log(`   Critical: ${criticalIssues.length}`);
console.log(`   Error: ${errorIssues.length}`);
console.log(`   Warn: ${warnIssues.length}\n`);

// Top Blockers
if (report.topBlockers.length > 0) {
  console.log("🔴 Top Blockers:");
  report.topBlockers.slice(0, 5).forEach((blocker, index) => {
    console.log(`   ${index + 1}. [${blocker.severity.toUpperCase()}] ${blocker.title}`);
  });
  console.log("");
}

console.log("═══════════════════════════════════════════════════════════════\n");

// Exit with error if critical issues found
if (criticalIssues.length > 0) {
  console.error(`❌ Found ${criticalIssues.length} critical issue(s). Build failed.`);
  process.exit(1);
} else {
  console.log("✅ No critical issues found. Build passed.");
  process.exit(0);
}
