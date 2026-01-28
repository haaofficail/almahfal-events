import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);
const [rows] = await conn.execute('SELECT id, name, phone, role, password IS NOT NULL as has_password FROM users WHERE role IN ("provider", "admin") OR phone LIKE "%5000%" LIMIT 10');
console.log(JSON.stringify(rows, null, 2));
await conn.end();
