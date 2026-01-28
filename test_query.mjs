import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

try {
  const [reviews] = await conn.execute(`
    SELECT 
      r.*,
      u.name as user_name,
      u.email as user_email,
      u.avatar as user_avatar,
      s.title as service_title,
      s.id as service_id,
      v.name as vendor_name
    FROM reviews r
    LEFT JOIN users u ON r.userId = u.id
    LEFT JOIN services s ON r.serviceId = s.id
    LEFT JOIN users v ON s.userId = v.id
    ORDER BY r.createdAt DESC
    LIMIT 5
  `);
  console.log('Reviews found:', reviews.length);
  console.log(JSON.stringify(reviews, null, 2));
} catch (error) {
  console.error('Error:', error.message);
}

await conn.end();
