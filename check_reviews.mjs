import mysql from 'mysql2/promise';

const conn = await mysql.createConnection({
  host: process.env.DATABASE_HOST || 'gateway01.eu-central-1.prod.aws.tidbcloud.com',
  port: 4000,
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME || 'almahfal_events',
  ssl: { rejectUnauthorized: true }
});

const [reviews] = await conn.execute('SELECT id, userId, serviceId, rating, comment, status FROM reviews LIMIT 10');
console.log('Reviews:', JSON.stringify(reviews, null, 2));

const [count] = await conn.execute('SELECT COUNT(*) as total FROM reviews');
console.log('Total reviews:', count[0].total);

await conn.end();
