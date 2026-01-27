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
      console.log('Applying: ' + file);
      
      // Split by statements and execute each
      const statements = content.split(';').filter(s => s.trim());
      
      for (const stmt of statements) {
        const trimmed = stmt.trim();
        if (!trimmed) continue;
        
        try {
          await conn.query(trimmed);
        } catch (err) {
          // Ignore duplicate column/table errors
          if (err.code === 'ER_DUP_FIELDNAME' || err.code === 'ER_TABLE_EXISTS_ERROR' || err.code === 'ER_DUP_KEYNAME') {
            console.log('  Skipping (already exists): ' + err.sqlMessage);
          } else {
            console.error('  Error: ' + err.sqlMessage);
            // Continue anyway
          }
        }
      }
      
      // Record migration as applied
      await conn.query(
        'INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)',
        [hash, Date.now()]
      );
      console.log('  Recorded as applied');
    }
  }
  
  await conn.end();
  console.log('Done!');
}
main().catch(console.error);
