/**
 * Seed Admin User
 * 
 * This script creates a default admin user for the production environment.
 * Run with: node seed-admin.mjs
 */

import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is not set');
  process.exit(1);
}

async function seedAdmin() {
  console.log('🌱 Starting admin seed...');
  
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection);

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    
    // Check if admin already exists
    const [existingAdmin] = await connection.execute(
      'SELECT id FROM users WHERE phone = ?',
      ['0535334370']
    );

    if (existingAdmin.length > 0) {
      console.log('✅ Admin user already exists');
      
      // Update password
      await connection.execute(
        'UPDATE users SET password = ?, role = ? WHERE phone = ?',
        [hashedPassword, 'admin', '0535334370']
      );
      console.log('✅ Admin password updated');
    } else {
      // Create new admin
      await connection.execute(
        `INSERT INTO users (name, phone, password, role, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        ['مدير النظام', '0535334370', hashedPassword, 'admin']
      );
      console.log('✅ Admin user created');
    }

    console.log('\n📋 Admin Login Credentials:');
    console.log('   Phone: 0535334370');
    console.log('   Password: Admin@123');
    console.log('   URL: /admin/login');
    
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedAdmin()
  .then(() => {
    console.log('\n✅ Seed completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Seed failed:', error);
    process.exit(1);
  });
