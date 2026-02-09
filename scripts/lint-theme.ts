/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Lint Theme Script - Admin Mint Theme Enforcer
 *
 * يمنع أي ألوان ثابتة (hex/rgb/oklch) في admin components
 * Usage: pnpm lint:theme
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_SRC = path.join(__dirname, "../client/src");

interface ColorViolation {
  file: string;
  line: number;
  type: "hex" | "rgb" | "rgba" | "oklch";
  value: string;
  severity: "error" | "warning";
}

const violations: ColorViolation[] = [];

/**
 * قائمة الملفات المستثناة (theme files فقط)
 */
const ALLOWED_FILES = [
  "themes/portals/admin-mint-theme.ts",
  "admin-theme.css",
  "themes/portals/nasaq.ts",
  "themes/portals/souq.ts",
  "themes/portals/mahfal.ts",
  "themes/tokens.ts",
  "index.css",
];

/**
 * فحص ملف واحد
 */
function lintFile(filePath: string) {
  const relativePath = path.relative(CLIENT_SRC, filePath);
  
  // تجاهل الملفات المستثناة
  if (ALLOWED_FILES.some(allowed => relativePath.includes(allowed))) {
    return;
  }
  
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  
  // تحديد severity حسب المسار
  const isAdminFile = relativePath.includes("pages/admin/") || 
                      relativePath.includes("components/admin/") ||
                      relativePath.includes("layouts/Admin");
  const severity: "error" | "warning" = isAdminFile ? "error" : "warning";

  lines.forEach((line, index) => {
    // تجاهل CSS Variables
    if (line.includes("--") || line.includes("var(")) {
      return;
    }
    
    // تجاهل التعليقات
    if (line.trim().startsWith("//") || line.trim().startsWith("/*") || line.trim().startsWith("*")) {
      return;
    }

    // Hex colors
    const hexRegex = /#[0-9A-Fa-f]{3,8}/g;
    const hexMatches = line.match(hexRegex);
    if (hexMatches) {
      hexMatches.forEach((match) => {
        violations.push({
          file: relativePath,
          line: index + 1,
          type: "hex",
          value: match,
          severity,
        });
      });
    }

    // RGB/RGBA colors
    const rgbRegex = /rgba?\([^)]+\)/g;
    const rgbMatches = line.match(rgbRegex);
    if (rgbMatches) {
      rgbMatches.forEach((match) => {
        violations.push({
          file: relativePath,
          line: index + 1,
          type: match.startsWith("rgba") ? "rgba" : "rgb",
          value: match,
          severity,
        });
      });
    }
    
    // OKLCH colors
    const oklchRegex = /oklch\([^)]+\)/g;
    const oklchMatches = line.match(oklchRegex);
    if (oklchMatches) {
      oklchMatches.forEach((match) => {
        violations.push({
          file: relativePath,
          line: index + 1,
          type: "oklch",
          value: match,
          severity,
        });
      });
    }
  });
}

/**
 * فحص مجلد بشكل recursive
 */
function lintDirectory(dir: string) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      // تجاهل node_modules, dist, build
      if (["node_modules", "dist", "build", ".git"].includes(entry.name)) {
        continue;
      }
      lintDirectory(fullPath);
    } else if (entry.isFile()) {
      // فحص ملفات .tsx, .ts, .css فقط
      if (/\.(tsx?|css)$/.test(entry.name)) {
        lintFile(fullPath);
      }
    }
  }
}

// تشغيل الفحص
console.log("═══════════════════════════════════════════════════════════════");
console.log("🎨 Admin Mint Theme Enforcer");
console.log("═══════════════════════════════════════════════════════════════\n");
console.log("Scanning for hardcoded colors...\n");

lintDirectory(CLIENT_SRC);

if (violations.length === 0) {
  console.log("✅ No hardcoded colors found. All good!");
  process.exit(0);
} else {
  // فصل Errors و Warnings
  const errors = violations.filter(v => v.severity === "error");
  const warnings = violations.filter(v => v.severity === "warning");
  
  console.log(`Found ${violations.length} hardcoded color(s):`);
  console.log(`  🔴 ${errors.length} ERRORS (Admin files - MUST FIX)`);
  console.log(`  ⚠️  ${warnings.length} WARNINGS (Other files)\n`);

  // عرض Errors أولاً
  if (errors.length > 0) {
    console.log("🔴 ERRORS (Admin files - blocking):\n");
    
    const errorsByFile = errors.reduce((acc, v) => {
      if (!acc[v.file]) acc[v.file] = [];
      acc[v.file].push(v);
      return acc;
    }, {} as Record<string, ColorViolation[]>);

    Object.entries(errorsByFile).forEach(([file, fileViolations]) => {
      console.log(`📄 ${file}:`);
      fileViolations.forEach((v) => {
        console.log(`   Line ${v.line}: ${v.type} → ${v.value}`);
      });
      console.log("");
    });
  }
  
  // عرض Warnings
  if (warnings.length > 0) {
    console.log("⚠️  WARNINGS (Non-admin files):\n");
    
    const warningsByFile = warnings.reduce((acc, v) => {
      if (!acc[v.file]) acc[v.file] = [];
      acc[v.file].push(v);
      return acc;
    }, {} as Record<string, ColorViolation[]>);

    Object.entries(warningsByFile).forEach(([file, fileViolations]) => {
      console.log(`📄 ${file}:`);
      fileViolations.forEach((v) => {
        console.log(`   Line ${v.line}: ${v.type} → ${v.value}`);
      });
      console.log("");
    });
  }

  console.log("💡 Suggestion:");
  console.log("   - Admin files: Use var(--admin-primary), var(--admin-hover), etc.");
  console.log("   - Other files: Use CSS Variables from /themes");
  console.log("═══════════════════════════════════════════════════════════════\n");

  // فشل البناء إذا وجدت Errors في ملفات الأدمن
  if (errors.length > 0) {
    console.error("❌ Build FAILED: Hardcoded colors found in Admin files.");
    console.error("   Fix all ERRORS before continuing.\n");
    process.exit(1);
  } else {
    // Warnings فقط - لا نفشل البناء
    console.log("⚠️  Build passed with warnings. Consider fixing them.\n");
    process.exit(0);
  }
}
