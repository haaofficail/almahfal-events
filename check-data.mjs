import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;
const connection = await mysql.createConnection(DATABASE_URL);

console.log('📋 التصنيفات الموجودة:\n');
const [categories] = await connection.execute('SELECT id, nameAr, slug FROM categories ORDER BY id');
categories.forEach(cat => {
  console.log(`${cat.id}. ${cat.nameAr} (${cat.slug})`);
});

console.log('\n📋 الخدمات الموجودة:\n');
const [services] = await connection.execute('SELECT id, title, categoryId FROM services ORDER BY id');
services.forEach(svc => {
  console.log(`${svc.id}. ${svc.title} [categoryId: ${svc.categoryId}]`);
});

await connection.end();
