/**
 * Generate detailed feature status table
 */

const fs = require("fs");
const path = require("path");

// Read feature registry
const registryPath = path.resolve(__dirname, "../client/src/shared/feature-registry.ts");
const registryContent = fs.readFileSync(registryPath, "utf8");

// Extract features
const featuresMatch = registryContent.match(/export const FEATURES: Feature\[\] = \[([\s\S]*?)\];/);
if (!featuresMatch) {
  console.error("Could not extract features from registry");
  process.exit(1);
}

const featuresStr = featuresMatch[1];
const featureBlocks = featuresStr.split(/},\s*{/).map((block, i, arr) => {
  if (i === 0) return block + "}";
  if (i === arr.length - 1) return "{" + block;
  return "{" + block + "}";
});

const features = featureBlocks.map(block => {
  const keyMatch = block.match(/key:\s*["']([^"']+)["']/);
  const ownerMatch = block.match(/owner:\s*["']([^"']+)["']/);
  const statusMatch = block.match(/status:\s*["']([^"']+)["']/);
  const routeMatch = block.match(/route:\s*["']([^"']+)["']/);
  const labelMatch = block.match(/label:\s*["']([^"']+)["']/);
  const groupMatch = block.match(/group:\s*["']([^"']+)["']/);

  return {
    key: keyMatch ? keyMatch[1] : "unknown",
    owner: ownerMatch ? ownerMatch[1] : "unknown",
    status: statusMatch ? statusMatch[1] : "unknown",
    route: routeMatch ? routeMatch[1] : "unknown",
    label: labelMatch ? labelMatch[1] : "unknown",
    group: groupMatch ? groupMatch[1] : "unknown"
  };
});

// Group by owner and status
const adminReady = features.filter(f => f.owner === "admin" && f.status === "ready");
const adminDraft = features.filter(f => f.owner === "admin" && f.status === "draft");
const vendorReady = features.filter(f => f.owner === "vendor" && f.status === "ready");
const vendorDraft = features.filter(f => f.owner === "vendor" && f.status === "draft");

console.log("\n=== ADMIN FEATURES (READY) ===\n");
console.table(adminReady.map(f => ({ Route: f.route, Label: f.label, Group: f.group })));

console.log("\n=== ADMIN FEATURES (DRAFT) ===\n");
console.table(adminDraft.map(f => ({ Route: f.route, Label: f.label, Group: f.group })));

console.log("\n=== VENDOR FEATURES (READY) ===\n");
console.table(vendorReady.map(f => ({ Route: f.route, Label: f.label, Group: f.group })));

console.log("\n=== VENDOR FEATURES (DRAFT) ===\n");
console.table(vendorDraft.map(f => ({ Route: f.route, Label: f.label, Group: f.group })));

console.log("\n=== SUMMARY ===");
console.log(`Admin Ready: ${adminReady.length}`);
console.log(`Admin Draft: ${adminDraft.length}`);
console.log(`Vendor Ready: ${vendorReady.length}`);
console.log(`Vendor Draft: ${vendorDraft.length}`);
console.log(`Total: ${features.length}`);
