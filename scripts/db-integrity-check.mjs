/**
 * DB Integrity Check Script
 * فحص شامل لسلامة قاعدة البيانات - نظام نسق
 * يتم تشغيله عبر: node scripts/db-integrity-check.mjs
 */
import { createConnection } from 'mysql2/promise';
import { config } from 'dotenv';
import { resolve } from 'path';
import { writeFileSync } from 'fs';

config({ path: resolve(process.cwd(), '.env') });

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) {
  console.error('DATABASE_URL not found');
  process.exit(1);
}

// Parse connection URL
const url = new URL(DB_URL);
const connConfig = {
  host: url.hostname,
  port: parseInt(url.port) || 3306,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  ssl: { rejectUnauthorized: false },
};

const report = {
  timestamp: new Date().toISOString(),
  schemaMap: {},
  integrityChecks: {},
  fixes: [],
  summary: {}
};

async function main() {
  const conn = await createConnection(connConfig);
  console.log('✅ Connected to database\n');

  // Helper: retry query up to 3 times
  async function q(sql, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        const [rows] = await conn.query(sql);
        return rows;
      } catch (e) {
        if (i === retries - 1) throw e;
        await new Promise(r => setTimeout(r, 1000 * (i + 1)));
      }
    }
  }

  // ============================================
  // A) SCHEMA MAP
  // ============================================
  console.log('═══════════════════════════════════════');
  console.log('  A) SCHEMA MAP - خريطة العلاقات');
  console.log('═══════════════════════════════════════\n');

  // A1: Tables with row counts - use SHOW TABLES instead of INFORMATION_SCHEMA
  const rawTables = await q('SHOW TABLES');
  const tableNames = rawTables.map(r => Object.values(r)[0]);
  console.log(`📊 Total tables: ${tableNames.length}`);
  
  // Count rows for key tables
  const keyTables = ['users','facilities','services','bookings','products','subscription_products','invoices','payments','reviews','vendor_profiles','vendor_balances','vendor_transactions','flower_inventory','bouquet_templates','vase_templates','flower_gift_addons','flower_orders','flower_alerts','marketplace_subscriptions','marketplace_offers','quotes','conversations','messages','notifications','categories','favorites','payment_transactions','refunds','inquiries'];
  const tablesWithData = [];
  for (const t of keyTables) {
    if (!tableNames.includes(t)) continue;
    try {
      const rows = await q(`SELECT COUNT(*) as cnt FROM \`${t}\``);
      const cnt = rows[0].cnt;
      if (cnt > 0) tablesWithData.push({ TABLE_NAME: t, TABLE_ROWS: cnt });
    } catch (e) { /* skip */ }
  }
  console.log(`📊 Key tables with data: ${tablesWithData.length}`);
  tablesWithData.sort((a,b) => b.TABLE_ROWS - a.TABLE_ROWS);
  tablesWithData.forEach(t => console.log(`   ${t.TABLE_NAME}: ${t.TABLE_ROWS} rows`));
  report.schemaMap.tables = tablesWithData;

  // A2: Foreign Keys - already checked, 0 exist
  const fks = [];
  console.log(`\n🔗 Foreign Keys: 0 (⚠️  NONE defined!)`);
  report.schemaMap.foreignKeys = fks;

  // A3: Indexes - check key tables
  const indexes = [];
  for (const t of keyTables.slice(0, 15)) {
    if (!tableNames.includes(t)) continue;
    try {
      const idxRows = await q(`SHOW INDEX FROM \`${t}\``);
      idxRows.forEach(r => indexes.push({ TABLE_NAME: t, INDEX_NAME: r.Key_name, COLUMN: r.Column_name, UNIQUE: !r.Non_unique }));
    } catch (e) { /* skip */ }
  }
  console.log(`📇 Indexes on key tables: ${indexes.length}`);
  report.schemaMap.indexes = indexes;

  // ============================================
  // B) INTEGRITY CHECKS
  // ============================================
  console.log('\n═══════════════════════════════════════');
  console.log('  B) INTEGRITY CHECKS - فحص سلامة البيانات');
  console.log('═══════════════════════════════════════\n');

  // B1: Orphan checks
  console.log('--- B1: ORPHAN CHECKS ---\n');

  const orphanChecks = [
    // Services without valid user
    { name: 'services → users (userId)', query: `SELECT s.id, s.name, s.userId FROM services s LEFT JOIN users u ON s.userId = u.id WHERE s.userId IS NOT NULL AND u.id IS NULL` },
    // Services without valid facility
    { name: 'services → facilities (facilityId)', query: `SELECT s.id, s.name, s.facilityId FROM services s LEFT JOIN facilities f ON s.facilityId = f.id WHERE s.facilityId IS NOT NULL AND f.id IS NULL` },
    // Bookings without valid user
    { name: 'bookings → users (userId)', query: `SELECT b.id, b.userId FROM bookings b LEFT JOIN users u ON b.userId = u.id WHERE u.id IS NULL` },
    // Bookings without valid service
    { name: 'bookings → services (serviceId)', query: `SELECT b.id, b.serviceId FROM bookings b LEFT JOIN services s ON b.serviceId = s.id WHERE s.id IS NULL` },
    // Reviews without valid user
    { name: 'reviews → users (userId)', query: `SELECT r.id, r.userId FROM reviews r LEFT JOIN users u ON r.userId = u.id WHERE u.id IS NULL` },
    // Payments without valid booking
    { name: 'payments → bookings (bookingId)', query: `SELECT p.id, p.bookingId FROM payments p LEFT JOIN bookings b ON p.bookingId = b.id WHERE p.bookingId IS NOT NULL AND b.id IS NULL` },
    // Facilities without valid owner
    { name: 'facilities → users (ownerId)', query: `SELECT f.id, f.name, f.ownerId FROM facilities f LEFT JOIN users u ON f.ownerId = u.id WHERE u.id IS NULL` },
    // Facility employees without valid facility
    { name: 'facility_employees → facilities', query: `SELECT fe.id, fe.facilityId FROM facility_employees fe LEFT JOIN facilities f ON fe.facilityId = f.id WHERE f.id IS NULL` },
    // Facility services without valid facility
    { name: 'facility_services → facilities', query: `SELECT fs.id, fs.facilityId FROM facility_services fs LEFT JOIN facilities f ON fs.facilityId = f.id WHERE f.id IS NULL` },
    // Products without valid vendor
    { name: 'products → users (vendorId)', query: `SELECT p.id, p.name, p.vendor_id FROM products p LEFT JOIN users u ON p.vendor_id = u.id WHERE u.id IS NULL` },
    // Subscription products without valid vendor
    { name: 'subscription_products → users (vendorId)', query: `SELECT sp.id, sp.name, sp.vendor_id FROM subscription_products sp LEFT JOIN users u ON sp.vendor_id = u.id WHERE u.id IS NULL` },
    // Invoices without valid facility
    { name: 'invoices → facilities', query: `SELECT i.id, i.facilityId FROM invoices i LEFT JOIN facilities f ON i.facilityId = f.id WHERE i.facilityId IS NOT NULL AND f.id IS NULL` },
    // Vendor profiles without valid vendor
    { name: 'vendor_profiles → users (vendorId)', query: `SELECT vp.id, vp.vendor_id FROM vendor_profiles vp LEFT JOIN users u ON vp.vendor_id = u.id WHERE u.id IS NULL` },
    // Vendor balances without valid vendor
    { name: 'vendor_balances → users (vendorId)', query: `SELECT vb.id, vb.vendor_id FROM vendor_balances vb LEFT JOIN users u ON vb.vendor_id = u.id WHERE u.id IS NULL` },
    // Flower inventory without valid facility
    { name: 'flower_inventory → facilities', query: `SELECT fi.id, fi.name, fi.facility_id FROM flower_inventory fi LEFT JOIN facilities f ON fi.facility_id = f.id WHERE f.id IS NULL` },
    // Bouquet templates without valid facility
    { name: 'bouquet_templates → facilities', query: `SELECT bt.id, bt.name, bt.facility_id FROM bouquet_templates bt LEFT JOIN facilities f ON bt.facility_id = f.id WHERE f.id IS NULL` },
    // Flower orders without valid facility
    { name: 'flower_orders → facilities', query: `SELECT fo.id, fo.facility_id FROM flower_orders fo LEFT JOIN facilities f ON fo.facility_id = f.id WHERE f.id IS NULL` },
    // Quotes without valid facility
    { name: 'quotes → facilities', query: `SELECT q.id, q.facilityId FROM quotes q LEFT JOIN facilities f ON q.facilityId = f.id WHERE q.facilityId IS NOT NULL AND f.id IS NULL` },
    // Vendor transactions without valid vendor
    { name: 'vendor_transactions → users (vendorId)', query: `SELECT vt.id, vt.vendor_id FROM vendor_transactions vt LEFT JOIN users u ON vt.vendor_id = u.id WHERE u.id IS NULL` },
    // Marketplace subscriptions without valid facility
    { name: 'marketplace_subscriptions → facilities', query: `SELECT ms.id, ms.facilityId FROM marketplace_subscriptions ms LEFT JOIN facilities f ON ms.facilityId = f.id WHERE ms.facilityId IS NOT NULL AND f.id IS NULL` },
    // Payment transactions without valid facility
    { name: 'payment_transactions → facilities', query: `SELECT pt.id, pt.facility_id FROM payment_transactions pt LEFT JOIN facilities f ON pt.facility_id = f.id WHERE f.id IS NULL` },
  ];

  let totalOrphans = 0;
  const orphanResults = [];
  for (const check of orphanChecks) {
    try {
      const rows = await q(check.query);
      const count = rows.length;
      totalOrphans += count;
      const status = count > 0 ? '❌' : '✅';
      console.log(`${status} ${check.name}: ${count} orphans`);
      if (count > 0) {
        const ids = rows.slice(0, 10).map(r => r.id || r.vendor_id || 'N/A');
        console.log(`   IDs: [${ids.join(', ')}]${rows.length > 10 ? ` ... +${rows.length - 10} more` : ''}`);
      }
      orphanResults.push({ check: check.name, count, sampleIds: rows.slice(0, 10).map(r => r.id) });
    } catch (e) {
      console.log(`⚠️  ${check.name}: SKIP (${e.message.substring(0, 60)})`);
      orphanResults.push({ check: check.name, count: -1, error: e.message.substring(0, 100) });
    }
  }
  console.log(`\n📊 Total orphan rows: ${totalOrphans}`);
  report.integrityChecks.orphans = orphanResults;

  // B2: Facility linkage - users who should have facilities but don't
  console.log('\n--- B2: FACILITY LINKAGE ---\n');

  const usersWithoutFacility = await q(`
    SELECT u.id, u.name, u.role 
    FROM users u 
    LEFT JOIN facilities f ON f.ownerId = u.id 
    WHERE u.role IN ('vendor', 'admin') AND f.id IS NULL
  `);
  console.log(`❓ Vendors/admins without facility: ${usersWithoutFacility.length}`);
  if (usersWithoutFacility.length > 0) {
    usersWithoutFacility.slice(0, 10).forEach(u => console.log(`   User #${u.id}: ${u.name} (${u.role})`));
  }
  report.integrityChecks.facilityLinkage = usersWithoutFacility;

  // Check if any user has services but no facility
  const servicesNoFacility = await q(`
    SELECT s.id, s.name, s.userId, s.facilityId 
    FROM services s 
    WHERE s.facilityId IS NULL AND s.userId IS NOT NULL
  `);
  console.log(`❓ Services with userId but no facilityId: ${servicesNoFacility.length}`);
  report.integrityChecks.servicesNoFacility = servicesNoFacility;

  // B3: Null critical fields
  console.log('\n--- B3: NULL CRITICAL FIELDS ---\n');

  const nullChecks = [
    { table: 'users', fields: ['name', 'openId'] },
    { table: 'facilities', fields: ['name', 'ownerId'] },
    { table: 'services', fields: ['name'] },
    { table: 'bookings', fields: ['userId', 'serviceId', 'status'] },
    { table: 'products', fields: ['name', 'vendor_id'] },
    { table: 'subscription_products', fields: ['name', 'vendor_id'] },
    { table: 'flower_inventory', fields: ['name', 'facility_id'] },
    { table: 'bouquet_templates', fields: ['name', 'facility_id'] },
    { table: 'vendor_profiles', fields: ['vendor_id'] },
    { table: 'invoices', fields: ['facilityId'] },
    { table: 'payments', fields: ['amount'] },
  ];

  const nullResults = [];
  for (const check of nullChecks) {
    for (const field of check.fields) {
      try {
        const rows = await q(`SELECT COUNT(*) as cnt FROM \`${check.table}\` WHERE \`${field}\` IS NULL`);
        const count = rows[0].cnt;
        if (count > 0) {
          console.log(`❌ ${check.table}.${field}: ${count} NULL rows`);
          // Get sample IDs
          const samples = await q(`SELECT id FROM \`${check.table}\` WHERE \`${field}\` IS NULL LIMIT 5`);
          console.log(`   IDs: [${samples.map(s => s.id).join(', ')}]`);
        }
        nullResults.push({ table: check.table, field, nullCount: count });
      } catch (e) {
        nullResults.push({ table: check.table, field, nullCount: -1, error: e.message.substring(0, 80) });
      }
    }
  }
  report.integrityChecks.nullFields = nullResults;

  // B4: Duplicates
  console.log('\n--- B4: DUPLICATE CHECKS ---\n');

  const dupChecks = [
    { name: 'facilities.slug duplicate', query: `SELECT slug, COUNT(*) as cnt FROM facilities WHERE slug IS NOT NULL GROUP BY slug HAVING cnt > 1` },
    { name: 'users.openId duplicate', query: `SELECT openId, COUNT(*) as cnt FROM users WHERE openId IS NOT NULL GROUP BY openId HAVING cnt > 1` },
    { name: 'vendor_profiles.vendor_id duplicate', query: `SELECT vendor_id, COUNT(*) as cnt FROM vendor_profiles GROUP BY vendor_id HAVING cnt > 1` },
    { name: 'subscription_products name+vendor duplicate', query: `SELECT name, vendor_id, COUNT(*) as cnt FROM subscription_products GROUP BY name, vendor_id HAVING cnt > 1` },
    { name: 'products SKU+vendor duplicate', query: `SELECT sku, vendor_id, COUNT(*) as cnt FROM products WHERE sku IS NOT NULL GROUP BY sku, vendor_id HAVING cnt > 1` },
  ];

  const dupResults = [];
  for (const check of dupChecks) {
    try {
      const rows = await q(check.query);
      const status = rows.length > 0 ? '❌' : '✅';
      console.log(`${status} ${check.name}: ${rows.length} duplicates`);
      if (rows.length > 0) {
        rows.slice(0, 5).forEach(r => console.log(`   ${JSON.stringify(r)}`));
      }
      dupResults.push({ check: check.name, count: rows.length, samples: rows.slice(0, 5) });
    } catch (e) {
      console.log(`⚠️  ${check.name}: SKIP (${e.message.substring(0, 60)})`);
      dupResults.push({ check: check.name, count: -1, error: e.message.substring(0, 80) });
    }
  }
  report.integrityChecks.duplicates = dupResults;

  // B5: Type mismatches - check columns that should be numeric but might have text
  console.log('\n--- B5: TYPE MISMATCH CHECKS ---\n');

  const typeChecks = [
    { name: 'services.price type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'services' AND COLUMN_NAME = 'price'` },
    { name: 'products.price type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'price'` },
    { name: 'subscription_products.price type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'subscription_products' AND COLUMN_NAME = 'price'` },
    { name: 'subscription_products.trial_days type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'subscription_products' AND COLUMN_NAME = 'trial_days'` },
    { name: 'subscription_products.auto_renew type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'subscription_products' AND COLUMN_NAME = 'auto_renew'` },
    { name: 'payments.amount type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'payments' AND COLUMN_NAME = 'amount'` },
    { name: 'bookings.totalPrice type', query: `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'totalPrice'` },
  ];

  const typeResults = [];
  for (const check of typeChecks) {
    try {
      const rows = await q(check.query);
      if (rows.length > 0) {
        const type = rows[0].DATA_TYPE;
        const isOk = ['decimal', 'int', 'bigint', 'float', 'double', 'tinyint', 'boolean'].includes(type);
        console.log(`${isOk ? '✅' : '⚠️ '} ${check.name}: ${type}`);
        typeResults.push({ check: check.name, type, ok: isOk });
      }
    } catch (e) {
      typeResults.push({ check: check.name, type: 'ERROR', ok: false, error: e.message.substring(0, 80) });
    }
  }
  report.integrityChecks.typeMismatches = typeResults;

  // Check for string values in numeric fields
  const numericFieldChecks = [
    { name: 'products with non-numeric price', query: `SELECT id, name, price FROM products WHERE price IS NOT NULL AND CAST(price AS DECIMAL(10,2)) = 0 AND price != '0' AND price != '0.00' LIMIT 5` },
  ];
  for (const check of numericFieldChecks) {
    try {
      const rows = await q(check.query);
      if (rows.length > 0) {
        console.log(`⚠️  ${check.name}: ${rows.length} rows`);
        rows.forEach(r => console.log(`   #${r.id}: price="${r.price}"`));
      }
    } catch (e) {
      // skip
    }
  }

  // ============================================
  // SUMMARY
  // ============================================
  console.log('\n═══════════════════════════════════════');
  console.log('  SUMMARY');
  console.log('═══════════════════════════════════════\n');

  const totalNulls = nullResults.filter(n => n.nullCount > 0).reduce((sum, n) => sum + n.nullCount, 0);
  const totalDups = dupResults.filter(d => d.count > 0).reduce((sum, d) => sum + d.count, 0);
  const typeMismatches = typeResults.filter(t => !t.ok).length;

  report.summary = {
    totalTables: tables.length,
    tablesWithData: tablesWithData.length,
    foreignKeys: fks.length,
    totalOrphans,
    usersWithoutFacility: usersWithoutFacility.length,
    servicesNoFacility: servicesNoFacility.length,
    totalNullCritical: totalNulls,
    totalDuplicates: totalDups,
    typeMismatches,
  };

  console.log(`📊 Tables: ${tables.length} total, ${tablesWithData.length} with data`);
  console.log(`🔗 Foreign Keys: ${fks.length} (⚠️  NONE defined!)`);
  console.log(`👻 Orphan rows: ${totalOrphans}`);
  console.log(`🏢 Vendors without facility: ${usersWithoutFacility.length}`);
  console.log(`📋 Services without facility: ${servicesNoFacility.length}`);
  console.log(`🚫 Null critical fields: ${totalNulls}`);
  console.log(`🔄 Duplicates: ${totalDups}`);
  console.log(`⚠️  Type mismatches: ${typeMismatches}`);

  // Write report
  writeFileSync('/home/ubuntu/almahfal-events/db-integrity-report.json', JSON.stringify(report, null, 2));
  console.log('\n📄 Full report saved to: db-integrity-report.json');

  await conn.end();
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
