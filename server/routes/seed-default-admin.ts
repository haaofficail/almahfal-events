import { Router } from 'express';
import { getDb } from '../db';
import { users } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const router = Router();

/**
 * Seed default admin user
 * This endpoint should be called once after deployment to create the default admin
 * For security, it only works if no admin exists yet
 */
router.post('/seed-default-admin', async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({
        success: false,
        message: 'Database not available',
      });
    }

    // Check if any admin exists
    const existingAdmin = await db
      .select()
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    if (existingAdmin.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Admin already exists. This endpoint can only be used once.',
      });
    }

    // Check if the specific phone exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.phone, '0535334370'))
      .limit(1);

    if (existingUser.length > 0) {
      // Update existing user to admin
      await db
        .update(users)
        .set({
          role: 'admin',
          name: 'مدير النظام',
          email: 'admin@getnasaq.com',
          password: '$2b$10$QNUrZFQIXdsdaj/D3Fbb5udCvJ2Icxrj.uNcDR4Ulnrfd6RRuZ8My',
          phone: '966535334370',
        })
        .where(eq(users.phone, '0535334370'));

      return res.json({
        success: true,
        message: 'Existing user upgraded to admin',
        credentials: {
          phone: '0535334370',
          password: '123456',
        },
      });
    }

    // Create new admin user
    const hashedPassword = '$2b$10$QNUrZFQIXdsdaj/D3Fbb5udCvJ2Icxrj.uNcDR4Ulnrfd6RRuZ8My'; // 123456

    // إضافة المستخدم بالصيغة المحولة (966535334370) لأن formatSaudiPhone يحول 05 إلى 966
    await db.insert(users).values({
      name: 'مدير النظام',
      phone: '966535334370',
      email: 'admin@getnasaq.com',
      role: 'admin',
      password: hashedPassword,
      createdAt: new Date(),
    });

    res.json({
      success: true,
      message: 'Default admin created successfully',
      credentials: {
        phone: '0535334370',
        password: '123456',
      },
    });
  } catch (error: any) {
    console.error('[Seed Admin Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create admin',
      error: error.message,
    });
  }
});

/**
 * Fix admin phone format
 * This endpoint fixes the phone format from 0535334370 to 966535334370
 */
router.post('/fix-admin-phone', async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({
        success: false,
        message: 'Database not available',
      });
    }

    // Delete old format user
    await db.delete(users).where(eq(users.phone, '0535334370'));

    // Check if new format exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.phone, '966535334370'))
      .limit(1);

    if (existing.length > 0) {
      return res.json({
        success: true,
        message: 'User already exists with correct format',
        credentials: {
          phone: '0535334370',
          password: '123456',
        },
      });
    }

    // Create new user with correct format
    const hashedPassword = '$2b$10$QNUrZFQIXdsdaj/D3Fbb5udCvJ2Icxrj.uNcDR4Ulnrfd6RRuZ8My';

    await db.insert(users).values({
      name: 'مدير النظام',
      phone: '966535334370',
      email: 'admin@getnasaq.com',
      role: 'admin',
      password: hashedPassword,
      createdAt: new Date(),
    });

    res.json({
      success: true,
      message: 'Admin user created with correct phone format',
      credentials: {
        phone: '0535334370',
        password: '123456',
      },
    });
  } catch (error: any) {
    console.error('[Fix Admin Phone Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fix admin phone',
      error: error.message,
    });
  }
});

export default router;
