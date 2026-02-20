#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "unit";
const workspaceRoot = process.cwd();
const testsRoot = join(workspaceRoot, "server");

const FORCE_INTEGRATION = new Set([
  "server/security-features.test.ts",
  "server/production-features.test.ts",
]);

function isSafeTestDbUrl(dbUrl) {
  try {
    const parsed = new URL(dbUrl);
    const dbName = parsed.pathname.replace(/^\//, "").toLowerCase();
    return dbName.includes("test") || dbName.includes("_ci") || process.env.ALLOW_TEST_DB_RESET === "1";
  } catch {
    return false;
  }
}

function walk(dir) {
  const entries = readdirSync(dir);
  const files = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...walk(fullPath));
      continue;
    }
    if (fullPath.endsWith(".test.ts") || fullPath.endsWith(".spec.ts")) {
      files.push(fullPath);
    }
  }
  return files;
}

function isE2E(filePath, content) {
  const normalized = filePath.toLowerCase();
  return (
    normalized.includes("e2e") ||
    normalized.includes("acceptance") ||
    /describe\(["'`]e2e/i.test(content) ||
    /describe\(["'`]acceptance/i.test(content)
  );
}

function isIntegration(content) {
  return (
    /\bgetDb\s*\(/.test(content) ||
    /Database not available/.test(content) ||
    /from\s+["']\.\/routers["']/.test(content) ||
    /\bappRouter\b/.test(content) ||
    /\.createCaller\s*\(/.test(content)
  );
}

function classify(filePath) {
  const content = readFileSync(filePath, "utf8");
  const relativePath = relative(workspaceRoot, filePath).replaceAll("\\", "/");

  if (FORCE_INTEGRATION.has(relativePath)) return "integration";

  if (isE2E(filePath, content)) return "e2e";
  if (isIntegration(content)) return "integration";
  return "unit";
}

const allTests = walk(testsRoot);
const grouped = {
  unit: [],
  integration: [],
  e2e: [],
};

for (const testFile of allTests) {
  grouped[classify(testFile)].push(relative(workspaceRoot, testFile));
}

let selected = [];
if (mode === "unit") selected = grouped.unit;
if (mode === "integration") selected = grouped.integration;
if (mode === "e2e") selected = grouped.e2e;
if (mode === "all") selected = [...grouped.unit, ...grouped.integration, ...grouped.e2e];

if (!selected.length) {
  console.log(`[tests] لا توجد ملفات ضمن suite: ${mode}`);
  process.exit(0);
}

if (mode === "integration" || mode === "e2e" || mode === "all") {
  const dbUrl = process.env.TEST_DATABASE_URL;
  if (!dbUrl) {
    console.error("[tests] TEST_DATABASE_URL مطلوب لتشغيل integration/e2e/all");
    process.exit(1);
  }
  if (!isSafeTestDbUrl(dbUrl)) {
    console.error("[tests] TEST_DATABASE_URL غير آمن (ليس قاعدة اختبارية). استخدم اسم قاعدة يحتوي test أو _ci");
    process.exit(1);
  }
}

if (mode === "all") {
  console.log(`[tests] unit=${grouped.unit.length}, integration=${grouped.integration.length}, e2e=${grouped.e2e.length}`);
}

console.log(`[tests] تشغيل suite=${mode} بعدد ملفات ${selected.length}`);
const testEnv = {
  ...process.env,
};

if (mode === "integration" || mode === "all" || mode === "e2e") {
  testEnv.DATABASE_URL = testEnv.TEST_DATABASE_URL;
}

const result = spawnSync("npx", ["vitest", "run", ...selected], {
  stdio: "inherit",
  env: testEnv,
  shell: process.platform === "win32",
});

process.exit(result.status ?? 1);
