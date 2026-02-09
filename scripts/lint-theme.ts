/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Lint Theme Script
 *
 * يحصر المخالفات في استخدام الألوان (hardcoded colors خارج tokens)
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
  type: "hex" | "rgb" | "rgba";
  value: string;
}

const violations: ColorViolation[] = [];

/**
 * فحص ملف واحد
 */
function lintFile(filePath: string) {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");

  lines.forEach((line, index) => {
    // تجاهل CSS Variables
    if (line.includes("--") || line.includes("var(")) {
      return;
    }

    // Hex colors
    const hexRegex = /#[0-9A-Fa-f]{3,8}/g;
    const hexMatches = line.match(hexRegex);
    if (hexMatches) {
      hexMatches.forEach((match) => {
        violations.push({
          file: path.relative(CLIENT_SRC, filePath),
          line: index + 1,
          type: "hex",
          value: match,
        });
      });
    }

    // RGB/RGBA colors
    const rgbRegex = /rgba?\\([^)]+\\)/g;
    const rgbMatches = line.match(rgbRegex);
    if (rgbMatches) {
      rgbMatches.forEach((match) => {
        violations.push({
          file: path.relative(CLIENT_SRC, filePath),
          line: index + 1,
          type: match.startsWith("rgba") ? "rgba" : "rgb",
          value: match,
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
      if (/\\.(tsx?|css)$/.test(entry.name)) {
        lintFile(fullPath);
      }
    }
  }
}

// تشغيل الفحص
console.log("═══════════════════════════════════════════════════════════════");
console.log("🎨 Theme Linter");
console.log("═══════════════════════════════════════════════════════════════\n");
console.log("Scanning for hardcoded colors...\n");

lintDirectory(CLIENT_SRC);

if (violations.length === 0) {
  console.log("✅ No hardcoded colors found. All good!");
  process.exit(0);
} else {
  console.log(`⚠️  Found ${violations.length} hardcoded color(s):\n`);

  // تجميع حسب الملف
  const byFile = violations.reduce((acc, v) => {
    if (!acc[v.file]) acc[v.file] = [];
    acc[v.file].push(v);
    return acc;
  }, {} as Record<string, ColorViolation[]>);

  Object.entries(byFile).forEach(([file, fileViolations]) => {
    console.log(`📄 ${file}:`);
    fileViolations.forEach((v) => {
      console.log(`   Line ${v.line}: ${v.type} → ${v.value}`);
    });
    console.log("");
  });

  console.log("💡 Suggestion: Use CSS Variables from /themes instead of hardcoded colors.");
  console.log("═══════════════════════════════════════════════════════════════\n");

  // لا نفشل البناء، فقط تحذير
  process.exit(0);
}
