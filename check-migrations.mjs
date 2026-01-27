import mysql from 'mysql2/promise';
import fs from 'fs';
import crypto from 'crypto';

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  // Get existing migrations
  const [existing] = await conn.query('SELECT hash FROM __drizzle_migrations');
  const existingHashes = new Set(existing.map(r => r.hash));
  
  // Get all migration files
  const files = fs.readdirSync('./drizzle').filter(f => f.endsWith('.sql')).sort();
  
  for (const file of files) {
    const content = fs.readFileSync('./drizzle/' + file, 'utf8');
    const hash = crypto.createHash('sha256').update(content).digest('hex');
    
    if (!existingHashes.has(hash)) {
      console.log('Missing: ' + file);
    }
  }
  
  await conn.end();
}
main();
