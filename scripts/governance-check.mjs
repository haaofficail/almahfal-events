#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Governance Check Script — فحص الحوكمة والتناسق في المشروع
 *
 * يفحص:
 * 1. lint:nav — كل route في feature-registry له Route مسجل في App.tsx
 * 2. lint:theme — لا ألوان hex مباشرة في المكونات الأساسية
 * 3. audit:inventory — كل feature مسجل ومصنف
 * 4. audit:errors — كل error code فريد ومتسق
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { readFileSync, readdirSync, statSync } from "fs";
import { join, relative } from "path";

const ROOT = process.cwd();
const RESULTS = { pass: 0, warn: 0, fail: 0, checks: [] };

function log(status, msg) {
  const icon = status === "PASS" ? "✅" : status === "WARN" ? "⚠️" : "❌";
  RESULTS.checks.push({ status, msg });
  if (status === "PASS") RESULTS.pass++;
  else if (status === "WARN") RESULTS.warn++;
  else RESULTS.fail++;
  console.log(`  ${icon} ${msg}`);
}

// ═══ Utility: Recursively find files ═══
function findFiles(dir, ext, results = []) {
  try {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = join(dir, entry);
      try {
        const stat = statSync(full);
        if (stat.isDirectory() && !entry.startsWith(".") && entry !== "node_modules" && entry !== "_core") {
          findFiles(full, ext, results);
        } else if (stat.isFile() && full.endsWith(ext)) {
          results.push(full);
        }
      } catch {}
    }
  } catch {}
  return results;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK 1: lint:nav — Route ↔ Feature Registry consistency
// ═══════════════════════════════════════════════════════════════════════════════
function checkNavConsistency() {
  console.log("\n📍 lint:nav — Route ↔ Feature Registry Consistency");
  console.log("─".repeat(60));

  try {
    const registryFile = readFileSync(join(ROOT, "client/src/shared/feature-registry.ts"), "utf-8");
    const appFile = readFileSync(join(ROOT, "client/src/App.tsx"), "utf-8");

    // Extract routes from feature-registry
    const routeMatches = registryFile.match(/route:\s*"([^"]+)"/g) || [];
    const registryRoutes = routeMatches.map(m => m.match(/"([^"]+)"/)[1]);

    // Extract routes from App.tsx
    const appRouteMatches = appFile.match(/path=\{?"([^"]+)"/g) || [];
    const appRoutes = appRouteMatches.map(m => m.match(/"([^"]+)"/)[1]);

    let missingCount = 0;
    for (const route of registryRoutes) {
      if (route.includes(":")) continue; // Skip dynamic routes
      const found = appRoutes.some(ar => ar === route || ar.startsWith(route));
      if (!found) {
        log("WARN", `Route "${route}" in feature-registry but not in App.tsx`);
        missingCount++;
      }
    }

    if (missingCount === 0) {
      log("PASS", `All ${registryRoutes.length} registry routes have matching App.tsx routes`);
    } else {
      log("WARN", `${missingCount}/${registryRoutes.length} routes missing from App.tsx`);
    }

    // Check for orphan routes (in App.tsx but not in registry)
    let orphanCount = 0;
    for (const route of appRoutes) {
      if (route === "/404" || route === "*") continue;
      const found = registryRoutes.some(rr => rr === route || route.startsWith(rr));
      if (!found) {
        orphanCount++;
      }
    }
    if (orphanCount > 0) {
      log("WARN", `${orphanCount} routes in App.tsx not tracked in feature-registry`);
    } else {
      log("PASS", "No orphan routes in App.tsx");
    }
  } catch (err) {
    log("FAIL", `Cannot read files: ${err.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK 2: lint:theme — No hardcoded hex colors in core components
// ═══════════════════════════════════════════════════════════════════════════════
function checkThemeConsistency() {
  console.log("\n🎨 lint:theme — Theme Governance (no hardcoded colors)");
  console.log("─".repeat(60));

  const dirs = [
    join(ROOT, "client/src/layouts"),
    join(ROOT, "client/src/components/institutional"),
  ];

  const hexPattern = /(?:bg|text|border|shadow|from|to|via)-\[#[0-9a-fA-F]{3,8}\]/g;
  let totalViolations = 0;

  for (const dir of dirs) {
    const files = findFiles(dir, ".tsx");
    for (const file of files) {
      const content = readFileSync(file, "utf-8");
      const matches = content.match(hexPattern) || [];
      if (matches.length > 0) {
        const rel = relative(ROOT, file);
        log("WARN", `${rel}: ${matches.length} hardcoded color(s) — ${matches.slice(0, 3).join(", ")}`);
        totalViolations += matches.length;
      }
    }
  }

  if (totalViolations === 0) {
    log("PASS", "No hardcoded hex colors in layouts and institutional components");
  }

  // Check for inline hex in style attributes
  const styleHexPattern = /style=\{[^}]*#[0-9a-fA-F]{3,8}/g;
  let styleViolations = 0;
  for (const dir of dirs) {
    const files = findFiles(dir, ".tsx");
    for (const file of files) {
      const content = readFileSync(file, "utf-8");
      const matches = content.match(styleHexPattern) || [];
      if (matches.length > 0) {
        const rel = relative(ROOT, file);
        log("WARN", `${rel}: ${matches.length} inline style hex color(s)`);
        styleViolations += matches.length;
      }
    }
  }

  if (styleViolations === 0) {
    log("PASS", "No inline style hex colors in core components");
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK 3: audit:inventory — Feature Registry completeness
// ═══════════════════════════════════════════════════════════════════════════════
function checkInventory() {
  console.log("\n📦 audit:inventory — Feature Registry Completeness");
  console.log("─".repeat(60));

  try {
    const registryFile = readFileSync(join(ROOT, "client/src/shared/feature-registry.ts"), "utf-8");

    // Count features by status
    const statusCounts = {};
    const statusMatches = registryFile.match(/status:\s*"([^"]+)"/g) || [];
    for (const m of statusMatches) {
      const status = m.match(/"([^"]+)"/)[1];
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    }

    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);
    log("PASS", `Total features: ${total}`);

    for (const [status, count] of Object.entries(statusCounts)) {
      const pct = ((count / total) * 100).toFixed(1);
      if (status === "ready") {
        log("PASS", `  ${status}: ${count} (${pct}%)`);
      } else {
        log("WARN", `  ${status}: ${count} (${pct}%)`);
      }
    }

    // Check for features without routes
    const noRouteCount = (registryFile.match(/route:\s*""/g) || []).length;
    if (noRouteCount > 0) {
      log("WARN", `${noRouteCount} features have empty routes`);
    } else {
      log("PASS", "All features have routes defined");
    }

    // Count by portal
    const portalCounts = {};
    const portalMatches = registryFile.match(/portal:\s*"([^"]+)"/g) || [];
    for (const m of portalMatches) {
      const portal = m.match(/"([^"]+)"/)[1];
      portalCounts[portal] = (portalCounts[portal] || 0) + 1;
    }
    for (const [portal, count] of Object.entries(portalCounts)) {
      log("PASS", `  Portal ${portal}: ${count} features`);
    }
  } catch (err) {
    log("FAIL", `Cannot read feature-registry: ${err.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK 4: audit:errors — Error Catalog consistency
// ═══════════════════════════════════════════════════════════════════════════════
function checkErrorCatalog() {
  console.log("\n🔴 audit:errors — Error Catalog Consistency");
  console.log("─".repeat(60));

  try {
    const catalogFile = readFileSync(join(ROOT, "shared/errors/errorCatalog.ts"), "utf-8");

    // Count error codes
    const codeMatches = catalogFile.match(/e\(\s*"([^"]+)"/g) || [];
    const codes = codeMatches.map(m => m.match(/"([^"]+)"/)[1]);

    log("PASS", `Total error codes: ${codes.length}`);

    // Check for duplicates
    const seen = new Set();
    const duplicates = [];
    for (const code of codes) {
      if (seen.has(code)) duplicates.push(code);
      seen.add(code);
    }

    if (duplicates.length > 0) {
      log("FAIL", `${duplicates.length} duplicate error codes: ${duplicates.join(", ")}`);
    } else {
      log("PASS", "No duplicate error codes");
    }

    // Check code format consistency
    const codePattern = /^[A-Z]{2,5}-[A-Z]{2,5}-\d{3}-\d{3}$/;
    let invalidCodes = 0;
    for (const code of codes) {
      if (!codePattern.test(code)) {
        invalidCodes++;
      }
    }

    if (invalidCodes > 0) {
      log("WARN", `${invalidCodes} codes don't match standard pattern (CAT-SUB-HTTP-SEQ)`);
    } else {
      log("PASS", "All codes follow standard pattern");
    }

    // Count by category
    const categories = {};
    for (const code of codes) {
      const cat = code.split("-")[0];
      categories[cat] = (categories[cat] || 0) + 1;
    }
    for (const [cat, count] of Object.entries(categories)) {
      log("PASS", `  Category ${cat}: ${count} codes`);
    }
  } catch (err) {
    log("FAIL", `Cannot read error catalog: ${err.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK 5: audit:docs — Documentation completeness
// ═══════════════════════════════════════════════════════════════════════════════
function checkDocumentation() {
  console.log("\n📄 audit:docs — Documentation Completeness");
  console.log("─".repeat(60));

  const requiredDocs = [
    "INVENTORY.md",
    "INVENTORY_V2.md",
    "SIDEBAR_MODEL.md",
    "FEATURE_REGISTRY.md",
    "GOVERNANCE_RULES.md",
    "ERROR_CATALOG.md",
    "RUNBOOK.md",
    "BACKLOG.md",
    "todo.md",
  ];

  for (const doc of requiredDocs) {
    try {
      const content = readFileSync(join(ROOT, doc), "utf-8");
      const lines = content.split("\n").length;
      log("PASS", `${doc} exists (${lines} lines)`);
    } catch {
      log("FAIL", `${doc} is MISSING`);
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK 6: audit:tests — Test coverage
// ═══════════════════════════════════════════════════════════════════════════════
function checkTests() {
  console.log("\n🧪 audit:tests — Test Coverage");
  console.log("─".repeat(60));

  const testFiles = findFiles(join(ROOT, "server"), ".test.ts");
  log("PASS", `Test files found: ${testFiles.length}`);

  for (const file of testFiles) {
    const content = readFileSync(file, "utf-8");
    const testCount = (content.match(/\bit\s*\(/g) || []).length;
    const rel = relative(ROOT, file);
    log("PASS", `  ${rel}: ${testCount} tests`);
  }
}

// ═══ Run all checks ═══
console.log("╔══════════════════════════════════════════════════════════════╗");
console.log("║           🏛️  Governance Check — منصة محفل                  ║");
console.log("╚══════════════════════════════════════════════════════════════╝");

checkNavConsistency();
checkThemeConsistency();
checkInventory();
checkErrorCatalog();
checkDocumentation();
checkTests();

// ═══ Summary ═══
console.log("\n" + "═".repeat(60));
console.log(`📊 Summary: ✅ ${RESULTS.pass} PASS | ⚠️ ${RESULTS.warn} WARN | ❌ ${RESULTS.fail} FAIL`);
console.log("═".repeat(60));

if (RESULTS.fail > 0) {
  console.log("\n❌ Governance check FAILED — fix the issues above before proceeding.");
  process.exit(1);
} else if (RESULTS.warn > 0) {
  console.log("\n⚠️ Governance check PASSED with warnings.");
  process.exit(0);
} else {
  console.log("\n✅ All governance checks PASSED!");
  process.exit(0);
}
