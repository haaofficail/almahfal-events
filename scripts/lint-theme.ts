/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Lint Theme Script - Theme Boundary Enforcer
 *
 * يمنع أي ألوان ثابتة (hex/rgb/oklch) في admin components
 * يمنع استيراد tokens عبر البوابات (cross-portal token imports)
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

interface CrossPortalViolation {
  file: string;
  line: number;
  portal: string;
  importedPortal: string;
  importPath: string;
  severity: "error";
}

interface CrossPortalVarViolation {
  file: string;
  line: number;
  portal: string;
  usedPortalVar: string;
  code: string;
  severity: "error";
}

const violations: ColorViolation[] = [];
const crossPortalViolations: CrossPortalViolation[] = [];
const crossPortalVarViolations: CrossPortalVarViolation[] = [];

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
 * خريطة البوابات لملفات tokens المسموحة
 * Vendor pages → nasaq tokens only
 * Admin pages → admin tokens only
 * Client/Mahfal pages → mahfal tokens only
 */
const PORTAL_TOKEN_MAP: Record<string, string[]> = {
  "pages/admin/": ["admin", "neutral"],
  "components/admin/": ["admin", "neutral"],
  "layouts/Admin": ["admin", "neutral"],
  "pages/vendor/": ["nasaq", "neutral"],
  "pages/nasaq/": ["nasaq", "neutral"],
  "components/vendor/": ["nasaq", "neutral"],
  "layouts/Vendor": ["nasaq", "neutral"],
  "layouts/Nasaq": ["nasaq", "neutral"],
  "pages/mahfal/": ["mahfal", "neutral"],
  "pages/client/": ["mahfal", "neutral"],
  "components/mahfal/": ["mahfal", "neutral"],
  "layouts/Mahfal": ["mahfal", "neutral"],
  "layouts/Client": ["mahfal", "neutral"],
  "pages/souq/": ["souq", "neutral"],
  "pages/marketplace/": ["souq", "neutral"],
  "components/souq/": ["souq", "neutral"],
  "layouts/Souq": ["souq", "neutral"],
  "layouts/Marketplace": ["souq", "neutral"],
};

const PORTAL_THEME_IMPORTS = ["nasaq", "souq", "mahfal", "admin"];

// Pre-compiled regex patterns for cross-portal theme imports
const THEME_IMPORT_PATTERNS: Record<string, RegExp> = {};
for (const theme of PORTAL_THEME_IMPORTS) {
  THEME_IMPORT_PATTERNS[theme] = new RegExp(`themes/portals/${theme}|themes/${theme}|design-system/${theme}`, 'i');
}

const PORTAL_VAR_PATTERN = /--(nasaq|souq|mahfal|admin)-[a-z0-9-]+/gi;

/**
 * فحص ملف واحد للألوان الثابتة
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

  // فحص cross-portal token imports
  lintCrossPortalImports(relativePath, lines);
  // فحص cross-portal CSS variables
  lintCrossPortalVariables(relativePath, lines);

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
 * فحص استيرادات cross-portal tokens
 */
function lintCrossPortalImports(relativePath: string, lines: string[]) {
  // تحديد البوابة من المسار
  let filePortal: string | null = null;
  let allowedThemes: string[] | null = null;
  
  for (const [pathPattern, allowed] of Object.entries(PORTAL_TOKEN_MAP)) {
    if (relativePath.includes(pathPattern)) {
      filePortal = pathPattern;
      allowedThemes = allowed;
      break;
    }
  }
  
  // إذا لم يكن ملف بوابة محددة، لا نفحص
  if (!filePortal || !allowedThemes) return;
  
  // الملفات المشتركة (themes/, design-system/) مستثناة
  if (relativePath.includes("themes/") || relativePath.includes("design-system/")) return;
  
  lines.forEach((line, index) => {
    // فحص import statements فقط
    if (!line.includes("import") || !line.includes("from")) return;
    
    for (const theme of PORTAL_THEME_IMPORTS) {
      if (!allowedThemes!.includes(theme)) {
        // تحقق من استيراد theme خاص ببوابة أخرى
        const themeImportPattern = THEME_IMPORT_PATTERNS[theme];
        if (themeImportPattern.test(line)) {
          crossPortalViolations.push({
            file: relativePath,
            line: index + 1,
            portal: filePortal!,
            importedPortal: theme,
            importPath: line.trim(),
            severity: "error",
          });
        }
      }
    }
  });
}

function lintCrossPortalVariables(relativePath: string, lines: string[]) {
  let filePortal: string | null = null;
  let allowedThemes: string[] | null = null;

  for (const [pathPattern, allowed] of Object.entries(PORTAL_TOKEN_MAP)) {
    if (relativePath.includes(pathPattern)) {
      filePortal = pathPattern;
      allowedThemes = allowed;
      break;
    }
  }

  if (!filePortal || !allowedThemes) return;
  if (relativePath.includes("themes/") || relativePath.includes("design-system/")) return;

  lines.forEach((line, index) => {
    const matches = line.match(PORTAL_VAR_PATTERN);
    if (!matches) return;

    for (const rawVar of matches) {
      const normalized = rawVar.toLowerCase();
      const usedPortal = normalized.split("-")[1];
      if (!usedPortal) continue;

      if (!allowedThemes.includes(usedPortal)) {
        crossPortalVarViolations.push({
          file: relativePath,
          line: index + 1,
          portal: filePortal,
          usedPortalVar: normalized,
          code: line.trim(),
          severity: "error",
        });
      }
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
console.log("🎨 Theme Boundary Enforcer");
console.log("═══════════════════════════════════════════════════════════════\n");
console.log("Scanning for hardcoded colors and cross-portal token imports...\n");

lintDirectory(CLIENT_SRC);

// عرض نتائج cross-portal violations
if (crossPortalViolations.length > 0) {
  console.log("🚫 CROSS-PORTAL TOKEN VIOLATIONS:\n");
  for (const v of crossPortalViolations) {
    console.log(`  ❌ ${v.file}:${v.line}`);
    console.log(`     Portal: ${v.portal} importing ${v.importedPortal} tokens`);
    console.log(`     ${v.importPath}\n`);
  }
}

if (crossPortalVarViolations.length > 0) {
  console.log("🧩 CROSS-PORTAL CSS VARIABLE VIOLATIONS:\n");
  for (const v of crossPortalVarViolations) {
    console.log(`  ❌ ${v.file}:${v.line}`);
    console.log(`     Portal: ${v.portal} using foreign variable ${v.usedPortalVar}`);
    console.log(`     ${v.code}\n`);
  }
}

if (violations.length === 0 && crossPortalViolations.length === 0 && crossPortalVarViolations.length === 0) {
  console.log("✅ No hardcoded colors or cross-portal violations found. All good!");
  process.exit(0);
} else {
  // فصل Errors و Warnings
  const errors = violations.filter(v => v.severity === "error");
  const warnings = violations.filter(v => v.severity === "warning");
  
  console.log(`Found ${violations.length} hardcoded color(s):`);
  console.log(`  🔴 ${errors.length} ERRORS (Admin files - MUST FIX)`);
  console.log(`  ⚠️  ${warnings.length} WARNINGS (Other files)`);
  if (crossPortalViolations.length > 0) {
    console.log(`  🚫 ${crossPortalViolations.length} CROSS-PORTAL VIOLATIONS`);
  }
  if (crossPortalVarViolations.length > 0) {
    console.log(`  🧩 ${crossPortalVarViolations.length} CROSS-PORTAL CSS VAR VIOLATIONS`);
  }
  console.log("");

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
  console.log("   - Vendor files: Use Nasaq tokens only");
  console.log("   - Client files: Use Mahfal tokens only");
  console.log("   - Never reference --<other-portal>-* variables across portals");
  console.log("   - Other files: Use CSS Variables from /themes");
  console.log("═══════════════════════════════════════════════════════════════\n");

  // فشل البناء إذا وجدت Errors في ملفات الأدمن أو cross-portal violations
  if (errors.length > 0 || crossPortalViolations.length > 0 || crossPortalVarViolations.length > 0) {
    console.error("❌ Build FAILED: Theme boundary violations found.");
    console.error("   Fix all ERRORS before continuing.\n");
    process.exit(1);
  } else {
    // Warnings فقط - لا نفشل البناء
    console.log("⚠️  Build passed with warnings. Consider fixing them.\n");
    process.exit(0);
  }
}
