import { getDb } from '../server/db.ts';
import { sql } from 'drizzle-orm';

async function main() {
  const db = await getDb();
  if (!db) { console.log('No DB'); process.exit(1); }
  const r1 = await db.execute(sql`SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'bookings' AND COLUMN_NAME LIKE '%quarantin%'`);
  console.log('bookings columns:', JSON.stringify(r1[0]));
  const r2 = await db.execute(sql`SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'services' AND COLUMN_NAME LIKE '%quarantin%'`);
  console.log('services columns:', JSON.stringify(r2[0]));
  process.exit(0);
}
main();
