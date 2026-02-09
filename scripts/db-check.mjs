import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../almahfal-events/.env') });

const conn = await mysql.createConnection(process.env.DATABASE_URL);

const checks = [
  ["orphan_services (facilityId → facilities)", "SELECT COUNT(*) as cnt FROM services s LEFT JOIN facilities f ON s.facilityId = f.id WHERE s.facilityId IS NOT NULL AND f.id IS NULL"],
  ["orphan_bookings (serviceId → services)", "SELECT COUNT(*) as cnt FROM bookings b LEFT JOIN services s ON b.serviceId = s.id WHERE s.id IS NULL"],
  ["null_facility_services", "SELECT COUNT(*) as cnt FROM services WHERE facilityId IS NULL"],
  ["null_userId_services", "SELECT COUNT(*) as cnt FROM services WHERE userId IS NULL"],
  ["total_users", "SELECT COUNT(*) as cnt FROM users"],
  ["total_facilities", "SELECT COUNT(*) as cnt FROM facilities"],
  ["total_services", "SELECT COUNT(*) as cnt FROM services"],
  ["total_bookings", "SELECT COUNT(*) as cnt FROM bookings"],
  ["total_vendor_profiles", "SELECT COUNT(*) as cnt FROM vendor_profiles"],
  ["orphan_vendor_profiles (userId → users)", "SELECT COUNT(*) as cnt FROM vendor_profiles vp LEFT JOIN users u ON vp.user_id = u.id WHERE u.id IS NULL"],
  ["duplicate_slugs_facilities", "SELECT COUNT(*) as cnt FROM (SELECT slug, COUNT(*) as c FROM facilities WHERE slug IS NOT NULL GROUP BY slug HAVING c > 1) t"],
  ["null_price_services", "SELECT COUNT(*) as cnt FROM services WHERE pricePerDay IS NULL AND pricePerHour IS NULL"],
];

console.log("=== DB Integrity Check ===\n");
for (const [name, sql] of checks) {
  try {
    const [rows] = await conn.query(sql);
    console.log(`${name}: ${rows[0].cnt}`);
  } catch (e) {
    console.log(`${name}: ERROR - ${e.message.slice(0, 80)}`);
  }
}

await conn.end();
