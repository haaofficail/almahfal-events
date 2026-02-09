import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

console.log("=== Orphan Service Details ===");
const [orphanSvc] = await conn.query("SELECT s.id, s.facilityId, s.title FROM services s LEFT JOIN facilities f ON s.facilityId = f.id WHERE s.facilityId IS NOT NULL AND f.id IS NULL LIMIT 5");
console.table(orphanSvc);

console.log("\n=== Orphan Bookings Sample ===");
const [orphanBook] = await conn.query("SELECT b.id, b.serviceId, b.userId, b.status, b.createdAt FROM bookings b LEFT JOIN services s ON b.serviceId = s.id WHERE s.id IS NULL LIMIT 10");
console.table(orphanBook);

console.log("\n=== Null Facility Services Sample ===");
const [nullFac] = await conn.query("SELECT id, userId, title, createdAt FROM services WHERE facilityId IS NULL ORDER BY createdAt DESC LIMIT 5");
console.table(nullFac);

console.log("\n=== Cron-related: iCal feeds ===");
try {
  const [ical] = await conn.query("SELECT COUNT(*) as cnt FROM ical_feeds");
  console.log("iCal feeds count:", ical[0].cnt);
} catch(e) { console.log("iCal feeds: table error -", e.message.slice(0,60)); }

await conn.end();
