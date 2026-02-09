#!/usr/bin/env node
/**
 * Full Enterprise Inventory Scanner
 * يستخرج برمجياً كل عناصر النظام: Routes, Pages, Components, Modals, APIs, Feature Flags, RBAC, Settings, DB Tables, Tests
 */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'fs';
import { join, relative, extname, basename } from 'path';

const ROOT = '/home/ubuntu/almahfal-events';
const CLIENT = join(ROOT, 'client/src');
const SERVER = join(ROOT, 'server');
const SHARED = join(ROOT, 'shared');
const DRIZZLE = join(ROOT, 'drizzle');

// ─── Helpers ───
function walkDir(dir, ext = ['.ts', '.tsx']) {
  const results = [];
  if (!existsSync(dir)) return results;
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, f.name);
    if (f.isDirectory() && !f.name.startsWith('.') && f.name !== 'node_modules') {
      results.push(...walkDir(full, ext));
    } else if (f.isFile() && ext.some(e => f.name.endsWith(e))) {
      results.push(full);
    }
  }
  return results;
}

function readSafe(path) {
  try { return readFileSync(path, 'utf-8'); } catch { return ''; }
}

function countLines(path) {
  try { return readFileSync(path, 'utf-8').split('\n').length; } catch { return 0; }
}

// ═══════════════════════════════════════════════════════════════
// 1. ROUTES INVENTORY
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 1. ROUTES INVENTORY ═══');
const appTsx = readSafe(join(CLIENT, 'App.tsx'));
const routeMatches = [...appTsx.matchAll(/path=["']([^"']+)["']/g)];
const routes = routeMatches.map(m => m[1]);
const routesByPortal = { public: [], vendor: [], admin: [], souq: [], mahfal: [], nasaq: [], other: [] };
for (const r of routes) {
  if (r.startsWith('/vendor')) routesByPortal.vendor.push(r);
  else if (r.startsWith('/admin')) routesByPortal.admin.push(r);
  else if (r.startsWith('/souq')) routesByPortal.souq.push(r);
  else if (r.startsWith('/mahfal')) routesByPortal.mahfal.push(r);
  else if (r.startsWith('/nasaq')) routesByPortal.nasaq.push(r);
  else if (r === '/' || r.startsWith('/auth') || r.startsWith('/login') || r.startsWith('/profile') || r.startsWith('/settings') || r.startsWith('/notifications')) routesByPortal.public.push(r);
  else routesByPortal.other.push(r);
}
console.log(`Total Routes: ${routes.length}`);
for (const [portal, rs] of Object.entries(routesByPortal)) {
  if (rs.length > 0) console.log(`  ${portal}: ${rs.length} routes`);
  for (const r of rs) console.log(`    ${r}`);
}

// ═══════════════════════════════════════════════════════════════
// 2. PAGES INVENTORY
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 2. PAGES INVENTORY ═══');
const pagesDir = join(CLIENT, 'pages');
const allPages = walkDir(pagesDir, ['.tsx']);
const pagesByDir = {};
for (const p of allPages) {
  const rel = relative(pagesDir, p);
  const dir = rel.includes('/') ? rel.split('/')[0] : 'root';
  if (!pagesByDir[dir]) pagesByDir[dir] = [];
  pagesByDir[dir].push({ file: rel, lines: countLines(p) });
}
let totalPages = 0;
for (const [dir, pages] of Object.entries(pagesByDir).sort()) {
  console.log(`  ${dir}/ (${pages.length} pages)`);
  for (const p of pages.sort((a,b) => a.file.localeCompare(b.file))) {
    console.log(`    ${p.file} (${p.lines} lines)`);
    totalPages++;
  }
}
console.log(`Total Pages: ${totalPages}`);

// ═══════════════════════════════════════════════════════════════
// 3. COMPONENTS INVENTORY
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 3. COMPONENTS INVENTORY ═══');
const compsDir = join(CLIENT, 'components');
const allComps = walkDir(compsDir, ['.tsx']);
const compsByDir = {};
for (const c of allComps) {
  const rel = relative(compsDir, c);
  const dir = rel.includes('/') ? rel.split('/')[0] : 'root';
  if (!compsByDir[dir]) compsByDir[dir] = [];
  compsByDir[dir].push({ file: rel, lines: countLines(c) });
}
let totalComps = 0;
for (const [dir, comps] of Object.entries(compsByDir).sort()) {
  console.log(`  ${dir}/ (${comps.length} components)`);
  for (const c of comps.sort((a,b) => a.file.localeCompare(b.file))) {
    console.log(`    ${c.file} (${c.lines} lines)`);
    totalComps++;
  }
}
console.log(`Total Components: ${totalComps}`);

// ═══════════════════════════════════════════════════════════════
// 4. MODALS / DIALOGS
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 4. MODALS / DIALOGS ═══');
const allClientFiles = walkDir(CLIENT, ['.tsx']);
const modals = [];
for (const f of allClientFiles) {
  const content = readSafe(f);
  const dialogMatches = [...content.matchAll(/<(Dialog|AlertDialog|Sheet|Drawer|Modal)\b/g)];
  if (dialogMatches.length > 0) {
    const rel = relative(CLIENT, f);
    const types = [...new Set(dialogMatches.map(m => m[1]))];
    modals.push({ file: rel, count: dialogMatches.length, types });
  }
}
for (const m of modals.sort((a,b) => b.count - a.count)) {
  console.log(`  ${m.file}: ${m.count}x [${m.types.join(', ')}]`);
}
console.log(`Total files with modals: ${modals.length}, Total modal instances: ${modals.reduce((s,m) => s + m.count, 0)}`);

// ═══════════════════════════════════════════════════════════════
// 5. API ENDPOINTS (tRPC Procedures)
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 5. API ENDPOINTS ═══');
const routerFiles = walkDir(SERVER, ['.ts']).filter(f => f.includes('router'));
const procedures = [];
for (const f of routerFiles) {
  const content = readSafe(f);
  const procMatches = [...content.matchAll(/(\w+):\s*(publicProcedure|protectedProcedure|adminProcedure|adminOnlyProcedure)\b/g)];
  const rel = relative(SERVER, f);
  for (const m of procMatches) {
    procedures.push({ name: m[1], type: m[2], file: rel });
  }
}
const procsByFile = {};
for (const p of procedures) {
  if (!procsByFile[p.file]) procsByFile[p.file] = [];
  procsByFile[p.file].push(p);
}
for (const [file, procs] of Object.entries(procsByFile).sort()) {
  console.log(`  ${file} (${procs.length} procedures)`);
  for (const p of procs) {
    console.log(`    ${p.name} [${p.type}]`);
  }
}
console.log(`Total Procedures: ${procedures.length}`);
console.log(`  public: ${procedures.filter(p => p.type === 'publicProcedure').length}`);
console.log(`  protected: ${procedures.filter(p => p.type === 'protectedProcedure').length}`);
console.log(`  admin: ${procedures.filter(p => p.type.includes('admin')).length}`);

// ═══════════════════════════════════════════════════════════════
// 6. FEATURE FLAGS
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 6. FEATURE FLAGS ═══');
const featureRegistryPath = join(SHARED, 'feature-registry.ts');
if (existsSync(featureRegistryPath)) {
  const frContent = readSafe(featureRegistryPath);
  const featureMatches = [...frContent.matchAll(/id:\s*["']([^"']+)["'].*?status:\s*["']([^"']+)["']/gs)];
  const features = { ready: [], draft: [], beta: [], disabled: [] };
  for (const m of featureMatches) {
    const status = m[2].toLowerCase();
    if (features[status]) features[status].push(m[1]);
    else features.disabled.push(m[1]);
  }
  // Alternative: parse line by line
  const lines = frContent.split('\n');
  let currentId = '';
  let currentStatus = '';
  const featureList = [];
  for (const line of lines) {
    const idMatch = line.match(/id:\s*["']([^"']+)["']/);
    const statusMatch = line.match(/status:\s*["']([^"']+)["']/);
    if (idMatch) currentId = idMatch[1];
    if (statusMatch) currentStatus = statusMatch[1];
    if (currentId && currentStatus) {
      featureList.push({ id: currentId, status: currentStatus });
      currentId = '';
      currentStatus = '';
    }
  }
  const byStatus = {};
  for (const f of featureList) {
    if (!byStatus[f.status]) byStatus[f.status] = [];
    byStatus[f.status].push(f.id);
  }
  for (const [status, ids] of Object.entries(byStatus)) {
    console.log(`  ${status}: ${ids.length}`);
    for (const id of ids) console.log(`    ${id}`);
  }
  console.log(`Total Features: ${featureList.length}`);
} else {
  console.log('  feature-registry.ts NOT FOUND');
}

// ═══════════════════════════════════════════════════════════════
// 7. RBAC / PERMISSIONS
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 7. RBAC / PERMISSIONS ═══');
// Check guards
const guardFiles = walkDir(CLIENT, ['.tsx', '.ts']).filter(f => 
  basename(f).toLowerCase().includes('guard') || basename(f).toLowerCase().includes('permission')
);
for (const f of guardFiles) {
  console.log(`  Guard file: ${relative(CLIENT, f)} (${countLines(f)} lines)`);
}
// Check portal-config
const portalConfigPath = join(SHARED, 'portal-config.ts');
if (existsSync(portalConfigPath)) {
  const pcContent = readSafe(portalConfigPath);
  const portalMatches = [...pcContent.matchAll(/id:\s*["']([^"']+)["']/g)];
  console.log(`  Portals defined: ${portalMatches.map(m => m[1]).join(', ')}`);
  // Check roles
  const roleMatches = [...pcContent.matchAll(/role[s]?:\s*["']([^"']+)["']/g)];
  if (roleMatches.length) console.log(`  Roles: ${[...new Set(roleMatches.map(m => m[1]))].join(', ')}`);
}
// Check user roles in schema
const schemaContent = readSafe(join(DRIZZLE, 'schema.ts'));
const roleEnumMatch = schemaContent.match(/role.*?enum.*?\[([^\]]+)\]/s);
if (roleEnumMatch) console.log(`  DB Role enum: ${roleEnumMatch[1].trim()}`);
// Check protectedProcedure usage
const adminProcs = procedures.filter(p => p.type.includes('admin'));
console.log(`  Admin-only procedures: ${adminProcs.length}`);
console.log(`  Protected procedures: ${procedures.filter(p => p.type === 'protectedProcedure').length}`);
console.log(`  Public procedures: ${procedures.filter(p => p.type === 'publicProcedure').length}`);

// ═══════════════════════════════════════════════════════════════
// 8. SETTINGS
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 8. SETTINGS ═══');
const settingsPages = allPages.filter(p => p.toLowerCase().includes('setting'));
for (const s of settingsPages) {
  console.log(`  ${relative(pagesDir, s)} (${countLines(s)} lines)`);
}
// Check for settings in routes
const settingsRoutes = routes.filter(r => r.includes('setting'));
for (const r of settingsRoutes) console.log(`  Route: ${r}`);

// ═══════════════════════════════════════════════════════════════
// 9. DB TABLES
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 9. DB TABLES ═══');
const tableMatches = [...schemaContent.matchAll(/export\s+const\s+(\w+)\s*=\s*mysqlTable\s*\(\s*["']([^"']+)["']/g)];
for (const m of tableMatches) {
  console.log(`  ${m[1]} → "${m[2]}"`);
}
console.log(`Total Tables: ${tableMatches.length}`);

// ═══════════════════════════════════════════════════════════════
// 10. TESTS
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 10. TESTS ═══');
const testFiles = walkDir(ROOT, ['.test.ts', '.test.tsx', '.spec.ts', '.spec.tsx']);
for (const t of testFiles) {
  const content = readSafe(t);
  const itMatches = [...content.matchAll(/\b(it|test)\s*\(/g)];
  console.log(`  ${relative(ROOT, t)} (${countLines(t)} lines, ${itMatches.length} tests)`);
}
console.log(`Total Test Files: ${testFiles.length}`);

// ═══════════════════════════════════════════════════════════════
// 11. CROSS-REFERENCE: Route ↔ Page ↔ API ↔ Permission ↔ FeatureFlag
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 11. CROSS-REFERENCE MAP ═══');
// Extract component imports from App.tsx for each route
const routeComponentMatches = [...appTsx.matchAll(/path=["']([^"']+)["'][^>]*>[\s\S]*?<(\w+)/g)];
// Better: extract Route + component pairs
const routeLines = appTsx.split('\n');
const routeMap = [];
let currentPath = '';
for (const line of routeLines) {
  const pathMatch = line.match(/path=["']([^"']+)["']/);
  if (pathMatch) currentPath = pathMatch[1];
  const compMatch = line.match(/component=\{(\w+)\}|element=\{<(\w+)/);
  if (compMatch && currentPath) {
    routeMap.push({ path: currentPath, component: compMatch[1] || compMatch[2] });
  }
}
// Check which routes have matching API procedures
for (const rm of routeMap.slice(0, 30)) {
  const pathParts = rm.path.split('/').filter(Boolean);
  const portal = pathParts[0] || 'public';
  // Find related procedures by name similarity
  const relatedProcs = procedures.filter(p => {
    const pName = p.name.toLowerCase();
    return pathParts.some(part => pName.includes(part.replace(/[:-]/g, '').toLowerCase()));
  });
  console.log(`  ${rm.path} → ${rm.component || '?'} | APIs: ${relatedProcs.length > 0 ? relatedProcs.map(p => p.name).join(', ') : 'NONE'}`);
}

// ═══════════════════════════════════════════════════════════════
// 12. LAYOUTS INVENTORY
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 12. LAYOUTS ═══');
const layoutsDir = join(CLIENT, 'layouts');
if (existsSync(layoutsDir)) {
  const layouts = walkDir(layoutsDir, ['.tsx']);
  for (const l of layouts) {
    console.log(`  ${relative(layoutsDir, l)} (${countLines(l)} lines)`);
  }
}
// Also check components for layouts
const layoutComps = allComps.filter(c => c.toLowerCase().includes('layout'));
for (const l of layoutComps) {
  console.log(`  ${relative(compsDir, l)} (${countLines(l)} lines)`);
}

// ═══════════════════════════════════════════════════════════════
// 13. THEME / DESIGN SYSTEM
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 13. THEME / DESIGN SYSTEM ═══');
const designFiles = walkDir(CLIENT, ['.ts', '.tsx']).filter(f => 
  basename(f).toLowerCase().includes('theme') || basename(f).toLowerCase().includes('token') || basename(f).toLowerCase().includes('design')
);
for (const f of designFiles) {
  console.log(`  ${relative(CLIENT, f)} (${countLines(f)} lines)`);
}
// Check index.css for CSS variables
const indexCss = readSafe(join(CLIENT, 'index.css'));
const cssVarMatches = [...indexCss.matchAll(/--[\w-]+/g)];
const uniqueVars = [...new Set(cssVarMatches.map(m => m[0]))];
console.log(`  CSS Variables defined: ${uniqueVars.length}`);
// Check data-portal selectors
const portalSelectors = [...indexCss.matchAll(/\[data-portal=["']?(\w+)["']?\]/g)];
console.log(`  Portal-scoped CSS: ${[...new Set(portalSelectors.map(m => m[1]))].join(', ')}`);

// ═══════════════════════════════════════════════════════════════
// 14. HARDCODED COLORS (Governance violations)
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 14. HARDCODED COLORS (violations) ═══');
const colorViolations = [];
for (const f of allClientFiles) {
  const content = readSafe(f);
  // Check for hex colors in className
  const hexInClass = [...content.matchAll(/className=["'][^"']*#[0-9a-fA-F]{3,8}[^"']*["']/g)];
  // Check for inline style colors
  const inlineColors = [...content.matchAll(/style=\{[^}]*color:\s*["']#[0-9a-fA-F]{3,8}["']/g)];
  // Check for bg-[#...] or text-[#...]
  const twHardcoded = [...content.matchAll(/(bg|text|border|ring|shadow)-\[#[0-9a-fA-F]{3,8}\]/g)];
  const total = hexInClass.length + inlineColors.length + twHardcoded.length;
  if (total > 0) {
    colorViolations.push({ file: relative(CLIENT, f), count: total, types: { hex: hexInClass.length, inline: inlineColors.length, tw: twHardcoded.length } });
  }
}
for (const v of colorViolations.sort((a,b) => b.count - a.count).slice(0, 20)) {
  console.log(`  ${v.file}: ${v.count} violations (hex:${v.types.hex} inline:${v.types.inline} tw:${v.types.tw})`);
}
console.log(`Total files with hardcoded colors: ${colorViolations.length}`);

// ═══════════════════════════════════════════════════════════════
// 15. LOADING / EMPTY / ERROR STATES AUDIT
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ 15. STATE HANDLING AUDIT ═══');
const stateAudit = [];
for (const p of allPages) {
  const content = readSafe(p);
  const rel = relative(pagesDir, p);
  const hasLoading = /isLoading|loading|Skeleton|PageLoading|Spinner|NasaqLoadingScreen/.test(content);
  const hasEmpty = /empty|no.*found|لا.*نتائج|PageEmpty|EmptyState/.test(content);
  const hasError = /isError|error|PageError|ErrorState|catch/.test(content);
  const hasQuery = /useQuery|useMutation/.test(content);
  if (hasQuery) {
    stateAudit.push({ file: rel, loading: hasLoading, empty: hasEmpty, error: hasError });
  }
}
const missingStates = stateAudit.filter(s => !s.loading || !s.empty || !s.error);
console.log(`Pages with API calls: ${stateAudit.length}`);
console.log(`Pages with complete states (L+E+Err): ${stateAudit.filter(s => s.loading && s.empty && s.error).length}`);
console.log(`Pages MISSING states:`);
for (const m of missingStates) {
  const missing = [];
  if (!m.loading) missing.push('Loading');
  if (!m.empty) missing.push('Empty');
  if (!m.error) missing.push('Error');
  console.log(`  ${m.file}: missing [${missing.join(', ')}]`);
}

// ═══════════════════════════════════════════════════════════════
// SUMMARY
// ═══════════════════════════════════════════════════════════════
console.log('\n═══ SUMMARY ═══');
console.log(`Routes: ${routes.length}`);
console.log(`Pages: ${totalPages}`);
console.log(`Components: ${totalComps}`);
console.log(`Modals: ${modals.reduce((s,m) => s + m.count, 0)} in ${modals.length} files`);
console.log(`API Procedures: ${procedures.length}`);
console.log(`DB Tables: ${tableMatches.length}`);
console.log(`Test Files: ${testFiles.length}`);
console.log(`CSS Variables: ${uniqueVars.length}`);
console.log(`Color Violations: ${colorViolations.length} files`);
console.log(`Pages missing states: ${missingStates.length}/${stateAudit.length}`);
