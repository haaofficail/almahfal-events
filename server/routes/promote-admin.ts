import { Router } from 'express';
import { getDb } from '../db';
import { users } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

const router = Router();

/**
 * Promote a user to admin by email or phone.
 *
 * POST /api/admin/promote-me
 * Body: { email: string } | { phone: string }
 *
 * Security: This endpoint only works when no admin user exists yet in the
 * database, similar to the seed-default-admin endpoint.  Once an admin is
 * present the route returns 403.
 */
router.post('/admin/promote-me', async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({
        success: false,
        message: 'Database not available',
      });
    }

    // Safety check – only allow promotion when no admin exists
    const existingAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    if (existingAdmins.length > 0) {
      return res.status(403).json({
        success: false,
        message:
          'An admin already exists. This endpoint is disabled for security. Use the admin dashboard to manage roles.',
      });
    }

    const { email, phone } = req.body as { email?: string; phone?: string };

    if (!email && !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either "email" or "phone" in the request body.',
      });
    }

    // Find the user by email or phone
    const condition = email
      ? eq(users.email, email)
      : eq(users.phone, phone!);

    const [targetUser] = await db
      .select()
      .from(users)
      .where(condition)
      .limit(1);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: `No user found with ${email ? `email: ${email}` : `phone: ${phone}`}`,
      });
    }

    if (targetUser.role === 'admin') {
      return res.json({
        success: true,
        message: 'User is already an admin.',
      });
    }

    // Promote the user
    await db
      .update(users)
      .set({ role: 'admin' })
      .where(eq(users.id, targetUser.id));

    return res.json({
      success: true,
      message: `User "${targetUser.name || targetUser.email || targetUser.phone}" has been promoted to admin.`,
      user: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        phone: targetUser.phone,
        previousRole: targetUser.role,
        newRole: 'admin',
      },
    });
  } catch (error: any) {
    console.error('[Promote Admin Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to promote user',
      error: error.message,
    });
  }
});

export default router;
