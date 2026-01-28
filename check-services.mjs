import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || 'gateway01.eu-central-1.prod.aws.tidbcloud.com',
  port: 4000,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'almahfal',
  ssl: { rejectUnauthorized: true }
});

const [services] = await connection.query('SELECT id, title, pricePerDay, city, isAvailable, facilityId FROM services ORDER BY id DESC LIMIT 10');
console.log('=== الخدمات في قاعدة البيانات ===');
console.table(services);

const [facilities] = await connection.query('SELECT id, name, ownerId FROM facilities LIMIT 5');
console.log('\n=== المنشآت ===');
console.table(facilities);

await connection.end();
