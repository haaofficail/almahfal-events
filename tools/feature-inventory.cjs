/**
 * Feature Inventory – One-Shot Script
 * يطلع جرد كامل لكل ما تم بناؤه فعليًا في النظام
 * بدون أي تعديل على الكود
 */

const fs = require("fs");
const path = require("path");

const SRC_DIR = path.resolve(process.cwd(), "client/src");

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  fs.readdirSync(dir).forEach((file) => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      walk(full, files);
    } else {
      files.push(full);
    }
  });
  return files;
}

const allFiles = walk(SRC_DIR);

// Admin pages
const adminPages = allFiles.filter(
  (f) =>
    f.includes("/admin/") &&
    (f.endsWith(".tsx") || f.endsWith(".ts")) &&
    !f.includes("layout")
);

// Routes (Wouter)
const routeFiles = allFiles.filter((f) =>
  f.includes("App.tsx")
);

let routes = [];
routeFiles.forEach((f) => {
  const c = fs.readFileSync(f, "utf8");
  const matches = [...c.matchAll(/path\s*=\s*["'`](\/admin\/[a-zA-Z0-9\-\/]*)["'`]/g)];
  matches.forEach((m) => routes.push(m[1]));
});

// Sidebar (navigationGroups)
let sidebarRoutes = [];
const dashboardLayoutFile = allFiles.find((f) => f.includes("DashboardLayout.tsx"));
if (dashboardLayoutFile) {
  const c = fs.readFileSync(dashboardLayoutFile, "utf8");
  const matches = [...c.matchAll(/path:\s*["'`](\/admin\/[a-zA-Z0-9\-\/]*)["'`]/g)];
  matches.forEach((m) => sidebarRoutes.push(m[1]));
}

// Inventory
const inventory = adminPages.map((file) => {
  const name = path.basename(file).replace(/\.(ts|tsx)/, "");
  
  // محاولة إيجاد route مطابق
  let matchedRoute = null;
  const guessedRoute = "/admin/" + name.toLowerCase();
  
  // البحث عن route مطابق
  if (routes.includes(guessedRoute)) {
    matchedRoute = guessedRoute;
  } else {
    // محاولة مطابقة أخرى (مثلاً AdminLogin → /admin/login)
    const alternativeRoute = "/admin/" + name.replace(/^Admin/, "").toLowerCase();
    if (routes.includes(alternativeRoute)) {
      matchedRoute = alternativeRoute;
    }
  }
  
  const hasRoute = matchedRoute !== null;
  const inSidebar = matchedRoute ? sidebarRoutes.includes(matchedRoute) : false;

  let status = "orphan";
  if (hasRoute && inSidebar) status = "ready";
  else if (hasRoute && !inSidebar) status = "hidden";

  return {
    feature: name,
    file: file.replace(process.cwd(), ""),
    route: matchedRoute || "—",
    sidebar: inSidebar ? "yes" : "no",
    status,
  };
});

console.log("\n=== FEATURE INVENTORY (Admin) ===\n");
console.table(inventory);

console.log("\nSummary:");
console.log("Ready :", inventory.filter(i => i.status === "ready").length);
console.log("Hidden:", inventory.filter(i => i.status === "hidden").length);
console.log("Orphan:", inventory.filter(i => i.status === "orphan").length);

console.log("\n=== ROUTES ===");
console.log("Defined Routes:", routes);

console.log("\n=== SIDEBAR ===");
console.log("Sidebar Links:", sidebarRoutes);
