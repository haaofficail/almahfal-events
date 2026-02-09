import { getDb } from "../server/db.js";
import { sql } from "drizzle-orm";

async function main() {
  const db = await getDb();
  if (!db) { console.error("No DB"); process.exit(1); }
  try {
    const rows = await db.execute(sql`SELECT * FROM __drizzle_migrations ORDER BY created_at`);
    console.log(JSON.stringify(rows[0], null, 2));
  } catch (e) {
    console.error("Error:", e.message);
  }
  process.exit(0);
}
main();
