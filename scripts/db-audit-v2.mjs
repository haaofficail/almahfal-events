import { getDb } from "../server/db.js";
import { sql } from "drizzle-orm";

async function audit() {
  const db = await getDb();
  if (!db) { console.error("No DB connection"); process.exit(1); }

  const metrics = [
    ['total_bookings', sql`SELECT COUNT(*) as cnt FROM bookings`],
    ['total_services', sql`SELECT COUNT(*) as cnt FROM services`],
    ['total_users', sql`SELECT COUNT(*) as cnt FROM users`],
    ['total_facilities', sql`SELECT COUNT(*) as cnt FROM facilities`],
    ['quarantined_bookings', sql`SELECT COUNT(*) as cnt FROM bookings WHERE isQuarantined = 1`],
    ['quarantined_services', sql`SELECT COUNT(*) as cnt FROM services WHERE isQuarantined = 1`],
    ['quarantine_records', sql`SELECT COUNT(*) as cnt FROM quarantine_records`],
    ['active_orphan_bookings', sql`SELECT COUNT(*) as cnt FROM bookings b LEFT JOIN services s ON b.serviceId = s.id WHERE s.id IS NULL AND b.isQuarantined = 0`],
    ['active_services_null_userId', sql`SELECT COUNT(*) as cnt FROM services WHERE userId IS NULL AND isQuarantined = 0`],
    ['services_null_facilityId', sql`SELECT COUNT(*) as cnt FROM services WHERE facilityId IS NULL AND isQuarantined = 0`],
    ['vendors_no_facility', sql`SELECT COUNT(*) as cnt FROM users u LEFT JOIN facilities f ON u.id = f.ownerId WHERE u.role = 'provider' AND f.id IS NULL`],
    ['bookings_null_providerId', sql`SELECT COUNT(*) as cnt FROM bookings WHERE providerId IS NULL AND isQuarantined = 0`],
  ];

  const results = {};
  for (const [key, q] of metrics) {
    try {
      const rows = await db.execute(q);
      results[key] = rows[0]?.[0]?.cnt ?? rows[0]?.cnt ?? 'N/A';
    } catch (e) {
      results[key] = `ERROR: ${e.message?.slice(0,80)}`;
    }
  }
  console.log(JSON.stringify(results, null, 2));
  process.exit(0);
}
audit();
