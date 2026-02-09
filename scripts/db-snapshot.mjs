import mysql from "mysql2/promise";

const conn = await mysql.createConnection(process.env.DATABASE_URL);

const queries = [
  { metric: 'total_bookings', q: 'SELECT COUNT(*) as cnt FROM bookings' },
  { metric: 'total_services', q: 'SELECT COUNT(*) as cnt FROM services' },
  { metric: 'total_users', q: 'SELECT COUNT(*) as cnt FROM users' },
  { metric: 'total_facilities', q: 'SELECT COUNT(*) as cnt FROM facilities' },
  { metric: 'orphan_bookings_no_service', q: 'SELECT COUNT(*) as cnt FROM bookings b LEFT JOIN services s ON b.serviceId = s.id WHERE s.id IS NULL' },
  { metric: 'orphan_bookings_no_user', q: 'SELECT COUNT(*) as cnt FROM bookings b LEFT JOIN users u ON b.userId = u.id WHERE u.id IS NULL' },
  { metric: 'orphan_services_no_user', q: 'SELECT COUNT(*) as cnt FROM services s LEFT JOIN users u ON s.userId = u.id WHERE s.userId IS NOT NULL AND u.id IS NULL' },
  { metric: 'vendors_no_facility', q: "SELECT COUNT(*) as cnt FROM users u LEFT JOIN facilities f ON u.id = f.ownerId WHERE u.role = 'provider' AND f.id IS NULL" },
  { metric: 'services_null_userId', q: 'SELECT COUNT(*) as cnt FROM services WHERE userId IS NULL' },
  { metric: 'services_null_facilityId', q: 'SELECT COUNT(*) as cnt FROM services WHERE facilityId IS NULL' },
  { metric: 'bookings_null_providerId', q: 'SELECT COUNT(*) as cnt FROM bookings WHERE providerId IS NULL' },
];

const results = {};
for (const { metric, q } of queries) {
  try {
    const [rows] = await conn.execute(q);
    results[metric] = Number(rows[0].cnt);
  } catch (e) {
    results[metric] = `ERROR: ${e.message?.slice(0,100)}`;
  }
}

console.log(JSON.stringify(results, null, 2));
await conn.end();
