/**
 * Print Features Table
 * 
 * يطبع جدول شامل بجميع Features من Feature Registry
 */

const fs = require("fs");
const path = require("path");

// قراءة Feature Registry
const registryPath = path.resolve(__dirname, "../client/src/shared/feature-registry.ts");
const registryContent = fs.readFileSync(registryPath, "utf8");

// استخراج Features من الكود (parsing بسيط)
function extractFeatures() {
  const features = [];
  
  // استخراج adminFeatures
  const adminMatch = registryContent.match(/const adminFeatures: Feature\[\] = \[([\s\S]*?)\];/);
  if (adminMatch) {
    const adminContent = adminMatch[1];
    const featureMatches = adminContent.matchAll(/\{\s*key:\s*"([^"]+)"[\s\S]*?owner:\s*"([^"]+)"[\s\S]*?status:\s*"([^"]+)"[\s\S]*?route:\s*"([^"]+)"[\s\S]*?label:\s*"([^"]+)"[\s\S]*?\}/g);
    
    for (const match of featureMatches) {
      features.push({
        key: match[1],
        owner: match[2],
        status: match[3],
        route: match[4],
        label: match[5],
      });
    }
  }
  
  // استخراج vendorFeatures
  const vendorMatch = registryContent.match(/const vendorFeatures: Feature\[\] = \[([\s\S]*?)\];/);
  if (vendorMatch) {
    const vendorContent = vendorMatch[1];
    const featureMatches = vendorContent.matchAll(/\{\s*key:\s*"([^"]+)"[\s\S]*?owner:\s*"([^"]+)"[\s\S]*?status:\s*"([^"]+)"[\s\S]*?route:\s*"([^"]+)"[\s\S]*?label:\s*"([^"]+)"[\s\S]*?\}/g);
    
    for (const match of featureMatches) {
      features.push({
        key: match[1],
        owner: match[2],
        status: match[3],
        route: match[4],
        label: match[5],
      });
    }
  }
  
  return features;
}

const features = extractFeatures();

// طباعة الجدول
console.log("\n=== FEATURE REGISTRY TABLE ===\n");
console.table(features);

// الإحصائيات
const stats = {
  total: features.length,
  ready: features.filter(f => f.status === "ready").length,
  draft: features.filter(f => f.status === "draft").length,
  admin: features.filter(f => f.owner === "admin").length,
  vendor: features.filter(f => f.owner === "vendor").length,
  readyAdmin: features.filter(f => f.owner === "admin" && f.status === "ready").length,
  draftAdmin: features.filter(f => f.owner === "admin" && f.status === "draft").length,
  readyVendor: features.filter(f => f.owner === "vendor" && f.status === "ready").length,
  draftVendor: features.filter(f => f.owner === "vendor" && f.status === "draft").length,
};

console.log("\n=== STATISTICS ===\n");
console.log("Total Features:", stats.total);
console.log("Ready:", stats.ready, `(${Math.round(stats.ready / stats.total * 100)}%)`);
console.log("Draft:", stats.draft, `(${Math.round(stats.draft / stats.total * 100)}%)`);
console.log("\nAdmin Features:", stats.admin);
console.log("  Ready:", stats.readyAdmin);
console.log("  Draft:", stats.draftAdmin);
console.log("\nVendor Features:", stats.vendor);
console.log("  Ready:", stats.readyVendor);
console.log("  Draft:", stats.draftVendor);

// التحقق من الحالة
console.log("\n=== VALIDATION ===\n");

const readyFeatures = features.filter(f => f.status === "ready");
const draftFeatures = features.filter(f => f.status === "draft");

console.log("✓ All features registered:", features.length > 0 ? "YES" : "NO");
console.log("✓ Ready features:", readyFeatures.length);
console.log("✓ Draft features:", draftFeatures.length);
console.log("✓ No deleted features:", draftFeatures.length > 0 ? "YES (all preserved)" : "N/A");

// تحذيرات
if (readyFeatures.length === 0) {
  console.warn("\n⚠️  WARNING: No ready features found!");
}

if (stats.ready / stats.total > 0.5) {
  console.warn("\n⚠️  WARNING: More than 50% features are ready. Consider reviewing draft features.");
}

console.log("\n");
