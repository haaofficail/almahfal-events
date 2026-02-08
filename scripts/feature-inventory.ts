/**
 * Feature Inventory Script
 * الهدف: استخراج كل ما تم بناؤه فعليًا في النظام
 * Admin / Routes / Pages / Components
 */

import fs from "fs";
import path from "path";

const SRC_DIR = path.resolve(process.cwd(), "client/src");

// helpers
const walk = (dir: string, files: string[] = []) => {
  fs.readdirSync(dir).forEach((file) => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      walk(full, files);
    } else {
      files.push(full);
    }
  });
  return files;
};

const allFiles = walk(SRC_DIR);

// 1️⃣ Pages (Admin)
const adminPages = allFiles.filter(
  (f) =>
    f.includes("/admin/") &&
    (f.endsWith(".tsx") || f.endsWith(".ts")) &&
    !f.includes("layout") &&
    !f.includes("index")
);

// 2️⃣ Routes (Wouter)
const routeFiles = allFiles.filter(
  (f) =>
    f.includes("App.tsx") ||
    f.includes("routes") ||
    f.includes("router")
);

const routeContent = routeFiles
  .map((f) => fs.readFileSync(f, "utf-8"))
  .join("\n");

const routeMatches = [
  ...routeContent.matchAll(/path\s*=\s*["'`](\/admin\/[a-zA-Z0-9\-\/]*)["'`]/g),
].map((m) => m[1]);

// 3️⃣ Sidebar navigationGroups
const dashboardLayoutFile = allFiles.find((f) => f.includes("DashboardLayout.tsx"));
let navRoutes: string[] = [];

if (dashboardLayoutFile) {
  const navContent = fs.readFileSync(dashboardLayoutFile, "utf-8");
  navRoutes = [
    ...navContent.matchAll(/path:\s*["'`](\/admin\/[a-zA-Z0-9\-\/]*)["'`]/g),
  ].map((m) => m[1]);
}

// 4️⃣ Inventory
const inventory = adminPages.map((file) => {
  const basename = path.basename(file).replace(".tsx", "").replace(".ts", "");
  const routeGuess = "/admin/" + basename.toLowerCase();

  const hasRoute = routeMatches.includes(routeGuess);
  const inSidebar = navRoutes.includes(routeGuess);

  let status: "ready" | "hidden" | "orphan" = "orphan";

  if (hasRoute && inSidebar) status = "ready";
  else if (hasRoute && !inSidebar) status = "hidden";

  return {
    feature: basename,
    file: file.replace(process.cwd(), ""),
    route: hasRoute ? routeGuess : "—",
    sidebar: inSidebar ? "yes" : "no",
    status,
  };
});

// 5️⃣ Output
console.log("\n=== FEATURE INVENTORY ===\n");
console.table(inventory);

console.log("\nSummary:");
console.log("Ready:", inventory.filter((i) => i.status === "ready").length);
console.log("Hidden:", inventory.filter((i) => i.status === "hidden").length);
console.log("Orphan:", inventory.filter((i) => i.status === "orphan").length);

console.log("\n=== ROUTES ===");
console.log("Defined Routes:", routeMatches);

console.log("\n=== SIDEBAR ===");
console.log("Sidebar Links:", navRoutes);
