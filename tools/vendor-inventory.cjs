const fs = require("fs");
const path = require("path");

const SRC_DIR = path.resolve(process.cwd(), "client/src");

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const allFiles = walk(SRC_DIR);

// 👇 عدّل الكلمات المفتاحية هنا لو عندك اسم مختلف لبوابة المورد
const VENDOR_HINTS = ["/vendor/", "/portal/", "/nasaq/", "/merchant/", "/supplier/"];

// 1) Vendor pages/components candidates
const vendorFiles = allFiles.filter(f =>
  (f.endsWith(".tsx") || f.endsWith(".ts")) &&
  VENDOR_HINTS.some(h => f.includes(h))
);

// 2) Routes (Wouter) from App.tsx (or similar)
const appFiles = allFiles.filter(f => f.endsWith("App.tsx") || f.includes("/routes/") || f.includes("router"));
const appContent = appFiles.map(f => fs.readFileSync(f, "utf8")).join("\n");

// Extract all path="..."
const allRoutePaths = [...appContent.matchAll(/path\s*=\s*["'`](\/[a-zA-Z0-9\-\/:]*)["`]/g)].map(m => m[1]);

// 3) Navigation links (best-effort): look for href:"/..."
const navCandidates = allFiles.filter(f =>
  (f.includes("navigation") || f.includes("menu") || f.includes("sidebar")) &&
  (f.endsWith(".ts") || f.endsWith(".tsx"))
);
const navContent = navCandidates.map(f => fs.readFileSync(f, "utf8")).join("\n");
const navLinks = [...navContent.matchAll(/href:\s*["'`](\/[a-zA-Z0-9\-\/]*)["`]/g)].map(m => m[1]);

// helper: best-effort route guess from filename (not perfect)
function guessRoute(file) {
  const base = path.basename(file).replace(/\.(ts|tsx)$/, "").toLowerCase();
  // حاول يلتقط مسارات شائعة للمورد
  // مثال: VendorBookings -> /vendor/bookings
  const cleaned = base
    .replace(/^vendor/, "")
    .replace(/^admin/, "")
    .replace(/^page/, "")
    .replace(/settings$/, "settings")
    .replace(/dashboard$/, "dashboard");
  if (!cleaned) return null;
  // default vendor prefix
  return "/vendor/" + cleaned;
}

const inventory = vendorFiles.map(file => {
  const rel = file.replace(process.cwd(), "");
  const name = path.basename(file).replace(/\.(ts|tsx)$/, "");

  // status by existence in routes or nav links (loose)
  const guessed = guessRoute(file);
  const hasAnyRouteMatch =
    (guessed && allRoutePaths.includes(guessed)) ||
    allRoutePaths.some(r => r.includes("/vendor") && r.toLowerCase().includes(name.toLowerCase().replace(/^vendor/i,"")));

  const inNav = navLinks.some(l =>
    l.includes("/vendor") && l.toLowerCase().includes(name.toLowerCase().replace(/^vendor/i,""))
  );

  let status = "orphan";
  if (hasAnyRouteMatch && inNav) status = "ready";
  else if (hasAnyRouteMatch && !inNav) status = "hidden";

  return {
    feature: name,
    file: rel,
    routeDetected: hasAnyRouteMatch ? "yes" : "no",
    navDetected: inNav ? "yes" : "no",
    status
  };
});

console.log("\n=== VENDOR INVENTORY (best-effort) ===\n");
console.table(inventory);

console.log("\nHints used:", VENDOR_HINTS.join(", "));
console.log("Routes scanned from:", appFiles.map(f => f.replace(process.cwd(),"")).join(", ") || "none");
console.log("Nav scanned from:", navCandidates.map(f => f.replace(process.cwd(),"")).join(", ") || "none");

console.log("\nSummary:");
console.log("Ready :", inventory.filter(i => i.status === "ready").length);
console.log("Hidden:", inventory.filter(i => i.status === "hidden").length);
console.log("Orphan:", inventory.filter(i => i.status === "orphan").length);

console.log("\nNOTE:");
console.log("- هذا تقرير best-effort لأن أسماء المسارات للمورد تختلف من مشروع لثاني.");
console.log("- لو طلع Orphan كثير، غالبًا المسارات مو تحت /vendor أو أسماء الصفحات مختلفة. عدّل VENDOR_HINTS فوق.");
