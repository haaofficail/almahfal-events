import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * نظام إدارة التقييمات والشكاوى والنزاعات للأدمن
 * Reviews, Complaints & Disputes Management System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { sql } from "drizzle-orm";

// دالة تسجيل نشاط الأدمن
async function logAdminActivity(
  adminId: number,
  activityType: string,
  activityCategory: string,
  description: string,
  entityType?: string,
  entityId?: number,
  oldData?: any,
  newData?: any
) {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    INSERT INTO admin_activity_log 
    (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data)
    VALUES (${adminId}, ${activityType}, ${activityCategory}, ${description}, ${entityType || null}, ${entityId || null}, 
            ${oldData ? JSON.stringify(oldData) : null}, ${newData ? JSON.stringify(newData) : null})
  `);
}

export const adminReviewsRouter = router({
  /**
   * قائمة التقييمات
   */
  listReviews: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      status: z.enum(['all', 'pending', 'approved', 'rejected', 'flagged']).default('all'),
      minRating: zLocalizedNumber().optional(),
      maxRating: zLocalizedNumber().optional(),
      search: z.string().optional(),
      sortBy: z.enum(['newest', 'oldest', 'rating_high', 'rating_low']).default('newest'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, status = 'all', minRating, maxRating, search, sortBy = 'newest' } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND r.status = ${status}`;
      }
      if (minRating) {
        whereClause = sql`${whereClause} AND r.rating >= ${minRating}`;
      }
      if (maxRating) {
        whereClause = sql`${whereClause} AND r.rating <= ${maxRating}`;
      }
      if (search) {
        whereClause = sql`${whereClause} AND (r.comment LIKE ${`%${search}%`} OR u.name LIKE ${`%${search}%`} OR s.title LIKE ${`%${search}%`})`;
      }
      
      let orderBy = 'r.createdAt DESC';
      switch (sortBy) {
        case 'oldest': orderBy = 'r.createdAt ASC'; break;
        case 'rating_high': orderBy = 'r.rating DESC'; break;
        case 'rating_low': orderBy = 'r.rating ASC'; break;
      }
      
      const reviews = await db.execute(sql`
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
        WHERE ${whereClause}
        ORDER BY ${sql.raw(orderBy)}
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count
        FROM reviews r
        LEFT JOIN users u ON r.userId = u.id
        LEFT JOIN services s ON r.serviceId = s.id
        WHERE ${whereClause}
      `);
      
      return {
        reviews: (reviews as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل تقييم
   */
  getReviewById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [review] = await db.execute(sql`
        SELECT 
          r.*,
          u.name as user_name,
          u.email as user_email,
          u.avatar as user_avatar,
          u.phone as user_phone,
          s.title as service_title,
          s.id as service_id,
          v.name as vendor_name,
          v.email as vendor_email,
          b.id as booking_id,
          b.start_date as booking_date,
          b.total_price as booking_amount
        FROM reviews r
        LEFT JOIN users u ON r.userId = u.id
        LEFT JOIN services s ON r.serviceId = s.id
        LEFT JOIN users v ON s.userId = v.id
        LEFT JOIN bookings b ON r.bookingId = b.id
        WHERE r.id = ${input.id}
      `);
      
      if (!(review as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'التقييم غير موجود' });
      }
      
      // جلب التقييمات الأخرى من نفس المستخدم
      const userReviews = await db.execute(sql`
        SELECT id, rating, comment, created_at
        FROM reviews
        WHERE userId = ${(review as any)[0].user_id} AND id != ${input.id}
        ORDER BY created_at DESC
        LIMIT 5
      `);
      
      return {
        review: (review as any)[0],
        userReviews: (userReviews as any)[0] || [],
      };
    }),

  /**
   * الموافقة على تقييم
   */
  approveReview: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [review] = await db.execute(sql`
        SELECT r.*, u.name as user_name FROM reviews r
        LEFT JOIN users u ON r.userId = u.id
        WHERE r.id = ${input.id}
      `);
      
      if (!(review as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'التقييم غير موجود' });
      }
      
      await db.execute(sql`
        UPDATE reviews SET status = 'approved', moderated_by = ${ctx.user.id}, moderated_at = NOW()
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'review_approved',
        'reviews',
        `الموافقة على تقييم #${input.id} من المستخدم: ${(review as any)[0].user_name}`,
        'review',
        input.id,
        { status: (review as any)[0].status },
        { status: 'approved' }
      );
      
      return { success: true };
    }),

  /**
   * رفض تقييم
   */
  rejectReview: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [review] = await db.execute(sql`
        SELECT r.*, u.name as user_name FROM reviews r
        LEFT JOIN users u ON r.userId = u.id
        WHERE r.id = ${input.id}
      `);
      
      if (!(review as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'التقييم غير موجود' });
      }
      
      await db.execute(sql`
        UPDATE reviews SET status = 'rejected', rejection_reason = ${input.reason}, moderated_by = ${ctx.user.id}, moderated_at = NOW()
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'review_rejected',
        'reviews',
        `رفض تقييم #${input.id} من المستخدم: ${(review as any)[0].user_name} - السبب: ${input.reason}`,
        'review',
        input.id,
        { status: (review as any)[0].status },
        { status: 'rejected', reason: input.reason }
      );
      
      return { success: true };
    }),

  /**
   * حذف تقييم
   */
  deleteReview: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [review] = await db.execute(sql`
        SELECT r.*, u.name as user_name, s.id as service_id FROM reviews r
        LEFT JOIN users u ON r.userId = u.id
        LEFT JOIN services s ON r.serviceId = s.id
        WHERE r.id = ${input.id}
      `);
      
      if (!(review as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'التقييم غير موجود' });
      }
      
      // حذف التقييم
      await db.execute(sql`DELETE FROM reviews WHERE id = ${input.id}`);
      
      // تحديث إحصائيات الخدمة
      await db.execute(sql`
        UPDATE services s
        SET 
          rating = COALESCE((SELECT AVG(rating) FROM reviews WHERE serviceId = s.id), 0),
          total_reviews = (SELECT COUNT(*) FROM reviews WHERE serviceId = s.id)
        WHERE s.id = ${(review as any)[0].service_id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'review_deleted',
        'reviews',
        `حذف تقييم #${input.id} من المستخدم: ${(review as any)[0].user_name} - السبب: ${input.reason}`,
        'review',
        input.id,
        (review as any)[0],
        { deleted: true, reason: input.reason }
      );
      
      return { success: true };
    }),

  /**
   * الإبلاغ عن تقييم
   */
  flagReview: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        UPDATE reviews SET status = 'flagged', flag_reason = ${input.reason}, flagged_by = ${ctx.user.id}, flagged_at = NOW()
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'review_flagged',
        'reviews',
        `الإبلاغ عن تقييم #${input.id} - السبب: ${input.reason}`,
        'review',
        input.id,
        undefined,
        { status: 'flagged', reason: input.reason }
      );
      
      return { success: true };
    }),

  /**
   * إحصائيات التقييمات
   */
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // إحصائيات التقييمات
    const [reviewStats] = await db.execute(sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        AVG(rating) as avg_rating
      FROM reviews
    `);
    
    // إحصائيات الشكاوى
    const [complaintStats] = await db.execute(sql`
      SELECT COUNT(*) as open_complaints
      FROM complaints
      WHERE status = 'open'
    `);
    
    const stats = (reviewStats as any)[0] || {};
    const complaints = (complaintStats as any)[0] || {};
    
    return {
      totalReviews: Number(stats.total) || 0,
      pendingReviews: Number(stats.pending) || 0,
      approvedReviews: Number(stats.approved) || 0,
      rejectedReviews: Number(stats.rejected) || 0,
      averageRating: Number(stats.avg_rating) || 0,
      openComplaints: Number(complaints.open_complaints) || 0,
    };
  }),

  // ===================== الشكاوى =====================

  /**
   * قائمة الشكاوى
   */
  listComplaints: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      status: z.enum(['all', 'open', 'in_progress', 'resolved', 'closed']).default('all'),
      priority: z.enum(['all', 'low', 'medium', 'high', 'urgent']).default('all'),
      type: z.enum(['all', 'service', 'payment', 'vendor', 'booking', 'other']).default('all'),
      search: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, status = 'all', priority = 'all', type = 'all', search } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND c.status = ${status}`;
      }
      if (priority !== 'all') {
        whereClause = sql`${whereClause} AND c.priority = ${priority}`;
      }
      if (type !== 'all') {
        whereClause = sql`${whereClause} AND c.type = ${type}`;
      }
      if (search) {
        whereClause = sql`${whereClause} AND (c.subject LIKE ${`%${search}%`} OR c.description LIKE ${`%${search}%`} OR u.name LIKE ${`%${search}%`})`;
      }
      
      const complaints = await db.execute(sql`
        SELECT 
          c.*,
          u.name as user_name,
          u.email as user_email,
          a.name as assigned_admin_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN users a ON c.assigned_to = a.id
        WHERE ${whereClause}
        ORDER BY 
          CASE c.priority 
            WHEN 'urgent' THEN 1 
            WHEN 'high' THEN 2 
            WHEN 'medium' THEN 3 
            ELSE 4 
          END,
          c.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE ${whereClause}
      `);
      
      return {
        complaints: (complaints as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل شكوى
   */
  getComplaintById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [complaint] = await db.execute(sql`
        SELECT 
          c.*,
          u.name as user_name,
          u.email as user_email,
          u.phone as user_phone,
          a.name as assigned_admin_name,
          b.id as booking_id,
          b.start_date as booking_date,
          s.title as service_title,
          v.name as vendor_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN users a ON c.assigned_to = a.id
        LEFT JOIN bookings b ON c.booking_id = b.id
        LEFT JOIN services s ON b.serviceId = s.id
        LEFT JOIN users v ON s.userId = v.id
        WHERE c.id = ${input.id}
      `);
      
      if (!(complaint as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الشكوى غير موجودة' });
      }
      
      // جلب الردود
      const responses = await db.execute(sql`
        SELECT cr.*, u.name as responder_name, u.role as responder_role
        FROM complaint_responses cr
        LEFT JOIN users u ON cr.responder_id = u.id
        WHERE cr.complaint_id = ${input.id}
        ORDER BY cr.created_at ASC
      `);
      
      return {
        complaint: (complaint as any)[0],
        responses: (responses as any)[0] || [],
      };
    }),

  /**
   * تحديث حالة شكوى
   */
  updateComplaintStatus: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      status: z.enum(['open', 'in_progress', 'resolved', 'closed']),
      resolution: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [complaint] = await db.execute(sql`
        SELECT c.*, u.name as user_name FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.id = ${input.id}
      `);
      
      if (!(complaint as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الشكوى غير موجودة' });
      }
      
      const updateFields: any = { status: input.status };
      if (input.status === 'resolved' || input.status === 'closed') {
        updateFields.resolved_at = 'NOW()';
        updateFields.resolved_by = ctx.user.id;
        if (input.resolution) {
          updateFields.resolution = input.resolution;
        }
      }
      
      await db.execute(sql`
        UPDATE complaints 
        SET status = ${input.status}, 
            resolved_at = ${input.status === 'resolved' || input.status === 'closed' ? sql`NOW()` : sql`resolved_at`},
            resolved_by = ${input.status === 'resolved' || input.status === 'closed' ? ctx.user.id : sql`resolved_by`},
            resolution = ${input.resolution || sql`resolution`}
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'complaint_status_updated',
        'complaints',
        `تحديث حالة الشكوى #${input.id} إلى ${input.status}`,
        'complaint',
        input.id,
        { status: (complaint as any)[0].status },
        { status: input.status, resolution: input.resolution }
      );
      
      return { success: true };
    }),

  /**
   * تعيين شكوى لمسؤول
   */
  assignComplaint: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      adminId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        UPDATE complaints SET assigned_to = ${input.adminId}, status = 'in_progress'
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'complaint_assigned',
        'complaints',
        `تعيين الشكوى #${input.id} للمسؤول #${input.adminId}`,
        'complaint',
        input.id,
        undefined,
        { assignedTo: input.adminId }
      );
      
      return { success: true };
    }),

  /**
   * الرد على شكوى
   */
  respondToComplaint: adminProcedure
    .input(z.object({
      complaintId: zLocalizedNumber(),
      message: z.string(),
      isInternal: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO complaint_responses (complaint_id, responder_id, message, is_internal)
        VALUES (${input.complaintId}, ${ctx.user.id}, ${input.message}, ${input.isInternal})
      `);
      
      // تحديث حالة الشكوى إذا كانت مفتوحة
      await db.execute(sql`
        UPDATE complaints SET status = 'in_progress', last_response_at = NOW()
        WHERE id = ${input.complaintId} AND status = 'open'
      `);
      
      return { success: true };
    }),

  /**
   * تغيير أولوية شكوى
   */
  updateComplaintPriority: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        UPDATE complaints SET priority = ${input.priority}
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'complaint_priority_updated',
        'complaints',
        `تغيير أولوية الشكوى #${input.id} إلى ${input.priority}`,
        'complaint',
        input.id,
        undefined,
        { priority: input.priority }
      );
      
      return { success: true };
    }),

  /**
   * إحصائيات الشكاوى
   */
  getComplaintStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const stats = await db.execute(sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed,
        SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority,
        AVG(TIMESTAMPDIFF(HOUR, created_at, COALESCE(resolved_at, NOW()))) as avg_resolution_hours
      FROM complaints
    `);
    
    return (stats as any)[0]?.[0] || {};
  }),

  // ===================== النزاعات =====================

  /**
   * قائمة النزاعات
   */
  listDisputes: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      status: z.enum(['all', 'open', 'under_review', 'resolved', 'escalated']).default('all'),
      type: z.enum(['all', 'refund', 'service_quality', 'cancellation', 'payment', 'other']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, status = 'all', type = 'all' } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND d.status = ${status}`;
      }
      if (type !== 'all') {
        whereClause = sql`${whereClause} AND d.type = ${type}`;
      }
      
      const disputes = await db.execute(sql`
        SELECT 
          d.*,
          c.name as customer_name,
          c.email as customer_email,
          v.name as vendor_name,
          v.email as vendor_email,
          b.id as booking_id,
          b.total_price as booking_amount,
          s.title as service_title
        FROM disputes d
        LEFT JOIN users c ON d.customer_id = c.id
        LEFT JOIN users v ON d.vendor_id = v.id
        LEFT JOIN bookings b ON d.booking_id = b.id
        LEFT JOIN services s ON b.serviceId = s.id
        WHERE ${whereClause}
        ORDER BY d.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM disputes d WHERE ${whereClause}
      `);
      
      return {
        disputes: (disputes as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل نزاع
   */
  getDisputeById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [dispute] = await db.execute(sql`
        SELECT 
          d.*,
          c.name as customer_name,
          c.email as customer_email,
          c.phone as customer_phone,
          v.name as vendor_name,
          v.email as vendor_email,
          v.phone as vendor_phone,
          b.id as booking_id,
          b.total_price as booking_amount,
          b.start_date as booking_date,
          b.status as booking_status,
          s.title as service_title,
          s.id as service_id
        FROM disputes d
        LEFT JOIN users c ON d.customer_id = c.id
        LEFT JOIN users v ON d.vendor_id = v.id
        LEFT JOIN bookings b ON d.booking_id = b.id
        LEFT JOIN services s ON b.serviceId = s.id
        WHERE d.id = ${input.id}
      `);
      
      if (!(dispute as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'النزاع غير موجود' });
      }
      
      // جلب الرسائل
      const messages = await db.execute(sql`
        SELECT dm.*, u.name as sender_name, u.role as sender_role
        FROM dispute_messages dm
        LEFT JOIN users u ON dm.sender_id = u.id
        WHERE dm.dispute_id = ${input.id}
        ORDER BY dm.created_at ASC
      `);
      
      return {
        dispute: (dispute as any)[0],
        messages: (messages as any)[0] || [],
      };
    }),

  /**
   * حل نزاع
   */
  resolveDispute: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      resolution: z.enum(['favor_customer', 'favor_vendor', 'partial_refund', 'no_action']),
      refundAmount: zLocalizedNumber().optional(),
      notes: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [dispute] = await db.execute(sql`
        SELECT d.*, c.name as customer_name, v.name as vendor_name
        FROM disputes d
        LEFT JOIN users c ON d.customer_id = c.id
        LEFT JOIN users v ON d.vendor_id = v.id
        WHERE d.id = ${input.id}
      `);
      
      if (!(dispute as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'النزاع غير موجود' });
      }
      
      await db.execute(sql`
        UPDATE disputes 
        SET status = 'resolved', 
            resolution = ${input.resolution}, 
            refund_amount = ${input.refundAmount || 0},
            admin_notes = ${input.notes},
            resolved_by = ${ctx.user.id},
            resolved_at = NOW()
        WHERE id = ${input.id}
      `);
      
      // إذا كان القرار لصالح العميل مع استرداد
      if ((input.resolution === 'favor_customer' || input.resolution === 'partial_refund') && input.refundAmount) {
        // تسجيل عملية الاسترداد
        await db.execute(sql`
          INSERT INTO refund_requests (dispute_id, amount, status, approved_by, approved_at)
          VALUES (${input.id}, ${input.refundAmount}, 'approved', ${ctx.user.id}, NOW())
        `);
      }
      
      await logAdminActivity(
        ctx.user.id,
        'dispute_resolved',
        'disputes',
        `حل النزاع #${input.id} - القرار: ${input.resolution}`,
        'dispute',
        input.id,
        { status: (dispute as any)[0].status },
        { status: 'resolved', resolution: input.resolution, refundAmount: input.refundAmount }
      );
      
      return { success: true };
    }),

  /**
   * تصعيد نزاع
   */
  escalateDispute: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        UPDATE disputes 
        SET status = 'escalated', escalation_reason = ${input.reason}, escalated_by = ${ctx.user.id}, escalated_at = NOW()
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'dispute_escalated',
        'disputes',
        `تصعيد النزاع #${input.id} - السبب: ${input.reason}`,
        'dispute',
        input.id,
        undefined,
        { status: 'escalated', reason: input.reason }
      );
      
      return { success: true };
    }),

  /**
   * إضافة رسالة للنزاع
   */
  addDisputeMessage: adminProcedure
    .input(z.object({
      disputeId: zLocalizedNumber(),
      message: z.string(),
      isInternal: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO dispute_messages (dispute_id, sender_id, message, is_internal)
        VALUES (${input.disputeId}, ${ctx.user.id}, ${input.message}, ${input.isInternal})
      `);
      
      return { success: true };
    }),

  /**
   * إحصائيات النزاعات
   */
  getDisputeStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const stats = await db.execute(sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count,
        SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) as under_review,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'escalated' THEN 1 ELSE 0 END) as escalated,
        SUM(CASE WHEN resolution = 'favor_customer' THEN 1 ELSE 0 END) as favor_customer,
        SUM(CASE WHEN resolution = 'favor_vendor' THEN 1 ELSE 0 END) as favor_vendor,
        SUM(refund_amount) as total_refunded
      FROM disputes
    `);
    
    return (stats as any)[0]?.[0] || {};
  }),
});
