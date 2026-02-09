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
    ['orphan_bookings_no_service', sql`SELECT COUNT(*) as cnt FROM bookings b LEFT JOIN services s ON b.serviceId = s.id WHERE s.id IS NULL`],
    ['orphan_bookings_no_user', sql`SELECT COUNT(*) as cnt FROM bookings b LEFT JOIN users u ON b.userId = u.id WHERE u.id IS NULL`],
    ['vendors_no_facility', sql`SELECT COUNT(*) as cnt FROM users u LEFT JOIN facilities f ON u.id = f.ownerId WHERE u.role = 'provider' AND f.id IS NULL`],
    ['services_null_userId', sql`SELECT COUNT(*) as cnt FROM services WHERE userId IS NULL`],
    ['services_null_facilityId', sql`SELECT COUNT(*) as cnt FROM services WHERE facilityId IS NULL`],
    ['bookings_null_providerId', sql`SELECT COUNT(*) as cnt FROM bookings WHERE providerId IS NULL`],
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
