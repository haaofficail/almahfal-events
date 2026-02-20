import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, bigint, json, date, time } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  phone: varchar("phone", { length: 20 }).unique(),
  avatar: text("avatar"),
  password: varchar("password", { length: 255 }), // كلمة المرور المشفرة
  isPhoneVerified: boolean("isPhoneVerified").default(false), // هل تم التحقق من الهاتف
  isActive: boolean("isActive").default(true).notNull(), // هل الحساب نشط
  isVerified: boolean("isVerified").default(false).notNull(), // هل الحساب موثق
  loginMethod: varchar("loginMethod", { length: 64 }).default("phone"),
  role: mysqlEnum("role", ["user", "provider", "admin", "moderator"]).default("user").notNull(), // user = عميل, provider = مقدم خدمة, admin = مدير, moderator = مشرف
  // Multi-tenant: current organization context (nullable for backward compatibility)
  currentOrgId: int("currentOrgId"),
  referralCode: varchar("referralCode", { length: 20 }).unique(),
  referredBy: int("referredBy"),
  // تخصيص الأدمن - يتجاوز حدود الباقة
  customMaxFacilities: int("custom_max_facilities"), // تجاوز الأدمن لحد المنشآت (null = يستخدم حد الباقة)
  customMaxServices: int("custom_max_services"), // تجاوز الأدمن لحد الخدمات
  customMaxEmployees: int("custom_max_employees"), // تجاوز الأدمن لحد الموظفين
  adminNotes: text("admin_notes"), // ملاحظات الأدمن على المستخدم
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ==========================================
// RBAC (Permissions / Roles / Templates)
// ==========================================

export const rbacRoles = mysqlTable("rbac_roles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 64 }).notNull().unique(),
  description: text("description"),
  isSystem: boolean("isSystem").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const rbacRolePermissions = mysqlTable("rbac_role_permissions", {
  id: int("id").autoincrement().primaryKey(),
  roleId: int("role_id").notNull(),
  permissionKey: varchar("permission_key", { length: 128 }).notNull(),
});

export const rbacUserRoles = mysqlTable("rbac_user_roles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  roleId: int("role_id").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const rbacUserPermissionOverrides = mysqlTable("rbac_user_permission_overrides", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  permissionKey: varchar("permission_key", { length: 128 }).notNull(),
  effect: mysqlEnum("effect", ["grant", "deny"]).notNull(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const rbacPermissionTemplates = mysqlTable("rbac_permission_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 64 }).notNull().unique(),
  description: text("description"),
  portal: mysqlEnum("portal", ["mahfal", "souq", "vendor", "core", "all"]).default("all").notNull(),
  isSystem: boolean("isSystem").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const rbacTemplatePermissions = mysqlTable("rbac_template_permissions", {
  id: int("id").autoincrement().primaryKey(),
  templateId: int("template_id").notNull(),
  permissionKey: varchar("permission_key", { length: 128 }).notNull(),
});

/**
 * OTP verification codes table
 */
export const otpCodes = mysqlTable("otp_codes", {
  id: int("id").autoincrement().primaryKey(),
  phone: varchar("phone", { length: 20 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  type: mysqlEnum("type", ["register", "login", "reset"]).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  isUsed: boolean("isUsed").default(false),
  attempts: int("attempts").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OtpCode = typeof otpCodes.$inferSelect;
export type InsertOtpCode = typeof otpCodes.$inferInsert;

/**
 * User Sessions table - تتبع جلسات المستخدمين
 */
export const userSessions = mysqlTable("user_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  sessionId: varchar("session_id", { length: 64 }).notNull().unique(), // معرف الجلسة الفريد
  
  // معلومات الجهاز
  deviceFingerprint: varchar("device_fingerprint", { length: 64 }),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 45 }),
  deviceType: varchar("device_type", { length: 50 }), // mobile, desktop, tablet
  
  // حالة الجلسة
  isActive: boolean("is_active").default(true).notNull(),
  lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  
  // معلومات التوكن
  refreshTokenHash: varchar("refresh_token_hash", { length: 64 }), // hash للـ refresh token
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  revokedAt: timestamp("revoked_at"),
});

export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = typeof userSessions.$inferInsert;

/**
 * Revoked Tokens table - التوكنات الملغاة
 */
export const revokedTokens = mysqlTable("revoked_tokens", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("session_id", { length: 64 }).notNull(),
  userId: int("user_id").notNull(),
  reason: varchar("reason", { length: 100 }), // logout, security, admin_revoke
  revokedAt: timestamp("revoked_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(), // متى يمكن حذف السجل
});

export type RevokedToken = typeof revokedTokens.$inferSelect;
export type InsertRevokedToken = typeof revokedTokens.$inferInsert;

// ==========================================
// Multi-tenant Organizations (SaaS foundation)
// ==========================================

export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  ownerUserId: int("ownerUserId").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const organizationMembers = mysqlTable("organization_members", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  userId: int("userId").notNull(),
  memberRole: mysqlEnum("memberRole", ["owner", "admin", "staff"]).default("staff").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const organizationInvites = mysqlTable("organization_invites", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  memberRole: mysqlEnum("memberRole", ["admin", "staff"]).default("staff").notNull(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  acceptedAt: timestamp("acceptedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const organizationDomains = mysqlTable("organization_domains", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  domain: varchar("domain", { length: 255 }).notNull().unique(),
  isVerified: boolean("isVerified").default(false).notNull(),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;
export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type InsertOrganizationMember = typeof organizationMembers.$inferInsert;
export type OrganizationInvite = typeof organizationInvites.$inferSelect;
export type InsertOrganizationInvite = typeof organizationInvites.$inferInsert;
export type OrganizationDomain = typeof organizationDomains.$inferSelect;
export type InsertOrganizationDomain = typeof organizationDomains.$inferInsert;

/**
 * Categories table for service classification
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("nameAr", { length: 100 }).notNull(),
  nameEn: varchar("nameEn", { length: 100 }),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  image: text("image"), // صورة التصنيف
  displayOrder: int("displayOrder").default(0), // ترتيب العرض
  isActive: boolean("isActive").default(true), // نشط/غير نشط
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;



/**
 * Services table for rental items
 */
export const services = mysqlTable("services", {
  id: int("id").autoincrement().primaryKey(),
  // Multi-tenant: organization scope (nullable for legacy records)
  orgId: int("orgId"),
  userId: int("userId"), // معرف مقدم الخدمة (اختياري للتوافق مع البيانات القديمة)
  facilityId: int("facilityId"), // ربط بالمنشأة
  categoryId: int("categoryId").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  supplierName: varchar("supplierName", { length: 100 }).notNull(),
  supplierPhone: varchar("supplierPhone", { length: 20 }).notNull(),
  supplierEmail: varchar("supplierEmail", { length: 320 }),
  pricePerDay: decimal("pricePerDay", { precision: 10, scale: 2 }).notNull(),
  pricePerHour: decimal("pricePerHour", { precision: 10, scale: 2 }),
  deposit: decimal("deposit", { precision: 10, scale: 2 }),
  location: text("location").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  capacity: int("capacity"),
  features: text("features"), // JSON string
  isAvailable: boolean("isAvailable").default(true).notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: int("totalReviews").default(0).notNull(),
  totalBookings: int("totalBookings").default(0).notNull(),
  // نوع البيع: inside_mahfal (يتحول لمهمة) أو outside_mahfal (ينتهي في السوق)
  saleType: varchar("sale_type", { length: 50 }).default("outside_mahfal").notNull(),
  // التثبيت من الأدمن
  isPinned: boolean("isPinned").default(false), // مثبت من الأدمن
  pinnedAt: timestamp("pinnedAt"), // تاريخ التثبيت
  pinnedBy: int("pinnedBy"), // الأدمن الذي ثبت الخدمة
  // إعدادات الحجز الذكي
  allowDailyBooking: boolean("allowDailyBooking").default(true).notNull(), // السماح بالحجز اليومي
  allowHourlyBooking: boolean("allowHourlyBooking").default(false).notNull(), // السماح بالحجز بالساعات
  allowMultipleDays: boolean("allowMultipleDays").default(true).notNull(), // السماح بالحجز لعدة أيام
  minHours: int("minHours").default(2), // الحد الأدنى للساعات (إذا كان hourly مفعل)
  bookingExamples: text("bookingExamples"), // أمثلة جاهزة مخصصة (JSON)
  // نظام الحجر
  isQuarantined: boolean("isQuarantined").default(false).notNull(),
  quarantineReason: varchar("quarantineReason", { length: 255 }),
  quarantinedAt: timestamp("quarantinedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Service = typeof services.$inferSelect;
export type InsertService = typeof services.$inferInsert;

/**
 * Service images table
 */
export const serviceImages = mysqlTable("serviceImages", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  isPrimary: boolean("isPrimary").default(false).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ServiceImage = typeof serviceImages.$inferSelect;
export type InsertServiceImage = typeof serviceImages.$inferInsert;

/**
 * Bookings table
 */
export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId").notNull(),
  userId: int("userId").notNull(),
  providerId: int("providerId"), // مقدم الخدمة المختار (لمنع التدبيل)
  startDate: bigint("startDate", { mode: "number" }).notNull(), // Unix timestamp in milliseconds
  endDate: bigint("endDate", { mode: "number" }).notNull(), // Unix timestamp in milliseconds
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  deposit: decimal("deposit", { precision: 10, scale: 2 }),
  
  // نظام العربون
  depositRequired: boolean("depositRequired").default(false), // هل يتطلب عربون
  depositAmount: decimal("depositAmount", { precision: 10, scale: 2 }), // مبلغ العربون
  depositPercentage: int("depositPercentage"), // نسبة العربون (10, 25, 50, etc)
  depositPaid: boolean("depositPaid").default(false), // هل تم دفع العربون
  depositPaidAt: timestamp("depositPaidAt"), // تاريخ دفع العربون
  depositPaymentId: varchar("depositPaymentId", { length: 100 }), // معرف عملية الدفع للعربون
  remainingAmount: decimal("remainingAmount", { precision: 10, scale: 2 }), // المبلغ المتبقي
  remainingDueDate: timestamp("remainingDueDate"), // موعد سداد المتبقي
  remainingPaid: boolean("remainingPaid").default(false), // هل تم دفع المتبقي
  remainingPaidAt: timestamp("remainingPaidAt"), // تاريخ دفع المتبقي
  remainingPaymentId: varchar("remainingPaymentId", { length: 100 }), // معرف عملية الدفع للمتبقي
  remainingPaymentMethod: mysqlEnum("remainingPaymentMethod", ["online", "cash", "transfer"]), // طريقة دفع المتبقي
  
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled", "completed"]).default("pending").notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "deposit_paid", "paid", "refunded"]).default("pending").notNull(),
  notes: text("notes"),
  cancellationReason: text("cancellationReason"),
  cancelledBy: int("cancelledBy"), // userId who cancelled
  cancelledAt: timestamp("cancelledAt"),
  refundAmount: decimal("refundAmount", { precision: 10, scale: 2 }),
  refundStatus: mysqlEnum("refundStatus", ["none", "pending", "processed", "rejected"]).default("none").notNull(),
  modificationHistory: text("modificationHistory"), // JSON string of changes
  couponId: int("couponId"), // Applied coupon ID
  discountAmount: decimal("discountAmount", { precision: 10, scale: 2 }), // Discount from coupon
  // نظام الحجر
  isQuarantined: boolean("isQuarantined").default(false).notNull(),
  quarantineReason: varchar("quarantineReason", { length: 255 }),
  quarantinedAt: timestamp("quarantinedAt"),
  orgId: int("orgId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = typeof bookings.$inferInsert;

/**
 * Reviews table
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId").notNull(),
  facilityId: int("facilityId"), // المنشأة
  userId: int("userId").notNull(),
  bookingId: int("bookingId"),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  response: text("response"), // Supplier response
  responseAt: timestamp("responseAt"), // تاريخ الرد
  
  // حالة الموافقة
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  moderatedBy: int("moderatedBy"), // الأدمن الذي راجع التقييم
  moderatedAt: timestamp("moderatedAt"), // تاريخ المراجعة
  rejectionReason: text("rejectionReason"), // سبب الرفض
  
  // معلومات إضافية
  isVerifiedPurchase: boolean("isVerifiedPurchase").default(false), // هل تم التحقق من الشراء
  helpfulCount: int("helpfulCount").default(0), // عدد الإعجابات
  reportCount: int("reportCount").default(0), // عدد البلاغات
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * Review images table
 */
export const reviewImages = mysqlTable("reviewImages", {
  id: int("id").autoincrement().primaryKey(),
  reviewId: int("reviewId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReviewImage = typeof reviewImages.$inferSelect;
export type InsertReviewImage = typeof reviewImages.$inferInsert;

/**
 * Payments table
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  userId: int("userId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  method: varchar("method", { length: 50 }).notNull(), // 'mock', 'mada', 'visa', 'mastercard', 'applepay', 'stcpay', etc.
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  transactionId: varchar("transactionId", { length: 255 }), // HyperPay checkout ID
  hyperPayId: varchar("hyperPayId", { length: 255 }), // HyperPay payment ID
  hyperPayStatus: varchar("hyperPayStatus", { length: 100 }), // HyperPay status code
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Notifications table - Enhanced for comprehensive notification system
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  type: mysqlEnum("type", [
    "booking_created", "booking_confirmed", "booking_cancelled", "booking_reminder",
    "payment_success", "payment_failed", "payment_refund",
    "payment_proof_uploaded", "payment_verified", "payment_rejected",
    "review_request", "review_reply",
    "promotion", "announcement", "system", "custom"
  ]).notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium").notNull(),
  channels: text("channels"), // JSON: ["in_app", "email", "whatsapp", "push", "sms"]
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  relatedId: int("relatedId"), // Related booking/payment ID
  metadata: text("metadata"), // JSON for additional data
  actionUrl: text("actionUrl"), // URL to navigate when clicked
  imageUrl: text("imageUrl"), // Optional notification image
  expiresAt: timestamp("expiresAt"), // Auto-delete after this date
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Notification Templates table - Reusable notification templates
 */
export const notificationTemplates = mysqlTable("notificationTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  type: varchar("type", { length: 50 }).notNull(),
  titleAr: varchar("titleAr", { length: 200 }).notNull(),
  titleEn: varchar("titleEn", { length: 200 }),
  bodyAr: text("bodyAr").notNull(),
  bodyEn: text("bodyEn"),
  emailSubject: varchar("emailSubject", { length: 200 }),
  emailHtml: text("emailHtml"),
  whatsappTemplate: text("whatsappTemplate"),
  smsTemplate: text("smsTemplate"),
  variables: text("variables"), // JSON array of variable names
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NotificationTemplate = typeof notificationTemplates.$inferSelect;
export type InsertNotificationTemplate = typeof notificationTemplates.$inferInsert;

/**
 * Notification Preferences table - User notification settings
 */
export const notificationPreferences = mysqlTable("notificationPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  // In-app notifications
  inAppEnabled: boolean("inAppEnabled").default(true).notNull(),
  inAppSound: boolean("inAppSound").default(true).notNull(),
  // Email notifications
  emailEnabled: boolean("emailEnabled").default(true).notNull(),
  emailBookings: boolean("emailBookings").default(true).notNull(),
  emailPayments: boolean("emailPayments").default(true).notNull(),
  emailPromotions: boolean("emailPromotions").default(true).notNull(),
  emailReminders: boolean("emailReminders").default(true).notNull(),
  // WhatsApp notifications
  whatsappEnabled: boolean("whatsappEnabled").default(true).notNull(),
  whatsappBookings: boolean("whatsappBookings").default(true).notNull(),
  whatsappReminders: boolean("whatsappReminders").default(true).notNull(),
  // Push notifications
  pushEnabled: boolean("pushEnabled").default(true).notNull(),
  pushBookings: boolean("pushBookings").default(true).notNull(),
  pushPromotions: boolean("pushPromotions").default(false).notNull(),
  // SMS notifications
  smsEnabled: boolean("smsEnabled").default(false).notNull(),
  smsBookings: boolean("smsBookings").default(false).notNull(),
  smsReminders: boolean("smsReminders").default(false).notNull(),
  // Quiet hours
  quietHoursEnabled: boolean("quietHoursEnabled").default(false).notNull(),
  quietHoursStart: varchar("quietHoursStart", { length: 5 }), // HH:MM format
  quietHoursEnd: varchar("quietHoursEnd", { length: 5 }), // HH:MM format
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;

/**
 * Notification Logs table - Track all sent notifications
 */
export const notificationLogs = mysqlTable("notificationLogs", {
  id: int("id").autoincrement().primaryKey(),
  notificationId: int("notificationId"),
  userId: int("userId").notNull(),
  channel: mysqlEnum("channel", ["in_app", "email", "whatsapp", "push", "sms"]).notNull(),
  status: mysqlEnum("status", ["pending", "sent", "delivered", "failed", "bounced"]).default("pending").notNull(),
  recipient: varchar("recipient", { length: 320 }), // Email/phone number
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  deliveredAt: timestamp("deliveredAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NotificationLog = typeof notificationLogs.$inferSelect;
export type InsertNotificationLog = typeof notificationLogs.$inferInsert;

/**
 * Push Subscriptions table - Store browser push notification subscriptions
 */
export const pushSubscriptions = mysqlTable("pushSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  endpoint: text("endpoint").notNull(),
  keys: text("keys").notNull(), // JSON: {p256dh, auth}
  userAgent: text("userAgent"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  lastUsedAt: timestamp("lastUsedAt").defaultNow().notNull(),
});

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = typeof pushSubscriptions.$inferInsert;

/**
 * Coupons table for discount codes
 */
export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: text("description"),
  discountType: mysqlEnum("discountType", ["percentage", "fixed"]).notNull(),
  discountValue: decimal("discountValue", { precision: 10, scale: 2 }).notNull(),
  minOrderAmount: decimal("minOrderAmount", { precision: 10, scale: 2 }).default("0"),
  maxDiscountAmount: decimal("maxDiscountAmount", { precision: 10, scale: 2 }), // للنسبة المئوية فقط
  usageLimit: int("usageLimit"), // null = unlimited
  usageCount: int("usageCount").default(0).notNull(),
  perUserLimit: int("perUserLimit").default(1), // عدد مرات الاستخدام لكل مستخدم
  validFrom: timestamp("validFrom").notNull(),
  validUntil: timestamp("validUntil").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  // قيود اختيارية
  applicableCategories: json("applicableCategories").$type<number[]>(), // null = all categories
  applicableServices: json("applicableServices").$type<number[]>(), // null = all services
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;

/**
 * Coupon usage tracking
 */
export const couponUsage = mysqlTable("couponUsage", {
  id: int("id").autoincrement().primaryKey(),
  couponId: int("couponId").notNull(),
  userId: int("userId").notNull(),
  bookingId: int("bookingId").notNull(),
  discountAmount: decimal("discountAmount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CouponUsage = typeof couponUsage.$inferSelect;
export type InsertCouponUsage = typeof couponUsage.$inferInsert;

/**
 * Service Add-ons table - الإضافات المرتبطة بالخدمات
 * كل إضافة مرتبطة بخدمة معينة أو تصنيف
 */
export const serviceAddons = mysqlTable("serviceAddons", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId"), // الخدمة المرتبطة (اختياري)
  categoryId: int("categoryId"), // التصنيف المرتبط (اختياري - للإضافات العامة)
  facilityId: int("facilityId"), // المنشأة المالكة
  
  // معلومات الإضافة
  name: varchar("name", { length: 200 }).notNull(),
  nameAr: varchar("nameAr", { length: 200 }),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  
  // التسعير
  pricingType: mysqlEnum("addonPricingType", ["flat", "per_unit", "per_day"]).default("flat").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  
  // حدود الكمية
  minQty: int("minQty").default(0).notNull(),
  maxQty: int("maxQty").default(100).notNull(),
  defaultQty: int("defaultQty").default(0).notNull(),
  
  // الإعدادات
  isRequired: boolean("isRequired").default(false).notNull(), // إلزامية؟
  isAvailable: boolean("isAvailable").default(true).notNull(), // مفعلة؟
  displayOrder: int("displayOrder").default(0).notNull(), // ترتيب العرض
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ServiceAddon = typeof serviceAddons.$inferSelect;
export type InsertServiceAddon = typeof serviceAddons.$inferInsert;

/**
 * Booking Add-ons junction table - اختيارات الإضافات في الحجز
 * يحفظ الإضافات التي اختارها العميل مع الحجز
 */
export const bookingAddons = mysqlTable("bookingAddons", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  addonId: int("addonId").notNull(),
  
  // الكمية والسعر
  quantity: int("quantity").default(1).notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(), // السعر وقت الحجز
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(), // الإجمالي
  price: decimal("price", { precision: 10, scale: 2 }).notNull(), // Price at time of booking (للتوافق)
  
  // معلومات إضافية
  notes: text("notes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BookingAddon = typeof bookingAddons.$inferSelect;
export type InsertBookingAddon = typeof bookingAddons.$inferInsert;

/**
 * Loyalty Points table - tracks user points balance
 */
export const loyaltyPoints = mysqlTable("loyaltyPoints", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  points: int("points").default(0).notNull(),
  lifetimePoints: int("lifetimePoints").default(0).notNull(), // Total points earned ever
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LoyaltyPoints = typeof loyaltyPoints.$inferSelect;
export type InsertLoyaltyPoints = typeof loyaltyPoints.$inferInsert;

/**
 * Loyalty Transactions table - tracks all point movements
 */
export const loyaltyTransactions = mysqlTable("loyaltyTransactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  points: int("points").notNull(), // Positive for earning, negative for spending
  type: mysqlEnum("type", ["earn", "redeem", "expire", "admin_adjust"]).notNull(),
  source: varchar("source", { length: 100 }).notNull(), // 'booking', 'review', 'referral', 'reward', 'admin'
  referenceId: int("referenceId"), // booking_id, review_id, reward_id, etc.
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LoyaltyTransaction = typeof loyaltyTransactions.$inferSelect;
export type InsertLoyaltyTransaction = typeof loyaltyTransactions.$inferInsert;

/**
 * Rewards table - defines available rewards
 */
export const rewards = mysqlTable("rewards", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  titleAr: varchar("titleAr", { length: 200 }).notNull(),
  description: text("description"),
  pointsCost: int("pointsCost").notNull(),
  rewardType: mysqlEnum("rewardType", ["discount_percentage", "discount_fixed", "free_service", "upgrade"]).notNull(),
  rewardValue: varchar("rewardValue", { length: 100 }).notNull(), // '10' for 10%, '50' for 50 SAR, service_id for free service
  minTierLevel: mysqlEnum("minTierLevel", ["bronze", "silver", "gold", "platinum"]).default("bronze"),
  isActive: boolean("isActive").default(true).notNull(),
  expiryDays: int("expiryDays"), // Days until reward expires after redemption
  usageLimit: int("usageLimit"), // How many times can be used (null = unlimited)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Reward = typeof rewards.$inferSelect;
export type InsertReward = typeof rewards.$inferInsert;

/**
 * User Rewards table - tracks redeemed rewards
 */
export const userRewards = mysqlTable("userRewards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  rewardId: int("rewardId").notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(), // Unique redemption code
  status: mysqlEnum("status", ["active", "used", "expired"]).default("active").notNull(),
  usedAt: timestamp("usedAt"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserReward = typeof userRewards.$inferSelect;
export type InsertUserReward = typeof userRewards.$inferInsert;

/**
 * Referrals table for tracking friend referrals
 */
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(), // User who sent the referral
  referredUserId: int("referredUserId").notNull(), // User who signed up
  status: mysqlEnum("status", ["pending", "completed", "rewarded"]).default("pending").notNull(),
  rewardGiven: boolean("rewardGiven").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;


/**
 * Service Tags table - Many-to-Many relationship between services and categories
 * يسمح بربط كل خدمة بعدة تصنيفات
 */
export const serviceTags = mysqlTable("serviceTags", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId").notNull(),
  categoryId: int("categoryId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ServiceTag = typeof serviceTags.$inferSelect;
export type InsertServiceTag = typeof serviceTags.$inferInsert;


/**
 * Conversations table - المحادثات بين العملاء والموردين
 */
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").notNull(), // العميل
  vendorId: int("vendorId").notNull(), // المورد (صاحب المنشأة)
  serviceId: int("serviceId"), // الخدمة المرتبطة (اختياري)
  bookingId: int("bookingId"), // الحجز المرتبط (اختياري)
  subject: varchar("subject", { length: 255 }), // موضوع المحادثة
  status: mysqlEnum("conversationStatus", ["active", "archived", "blocked"]).default("active").notNull(),
  lastMessageAt: timestamp("lastMessageAt").defaultNow().notNull(),
  customerUnreadCount: int("customerUnreadCount").default(0).notNull(),
  vendorUnreadCount: int("vendorUnreadCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages table - الرسائل داخل المحادثات
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  senderType: mysqlEnum("senderType", ["customer", "vendor", "system"]).default("customer").notNull(),
  content: text("content").notNull(),
  messageType: mysqlEnum("messageType", ["text", "image", "file", "booking_request", "booking_confirmed", "booking_cancelled", "system"]).default("text").notNull(),
  fileUrl: varchar("fileUrl", { length: 500 }),
  fileName: varchar("fileName", { length: 255 }),
  referenceId: int("referenceId"), // معرف مرجعي (حجز، خدمة)
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  isDeleted: boolean("isDeleted").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * User Online Status table - tracks if users are currently online
 */
export const userOnlineStatus = mysqlTable("userOnlineStatus", {
  userId: int("userId").primaryKey().notNull(),
  isOnline: boolean("isOnline").default(false).notNull(),
  lastSeenAt: timestamp("lastSeenAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type UserOnlineStatus = typeof userOnlineStatus.$inferSelect;
export type InsertUserOnlineStatus = typeof userOnlineStatus.$inferInsert;


// ============================================
// نظام إدارة المنشآت (B2B)
// ============================================

/**
 * Facilities table - المنشآت
 * كل منشأة مملوكة لصاحب منشأة واحد
 */
export const facilities = mysqlTable("facilities", {
  id: int("id").autoincrement().primaryKey(),
  // Multi-tenant: organization scope (nullable for legacy records)
  orgId: int("orgId"),
  ownerId: int("ownerId").notNull(), // صاحب المنشأة (user)
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }),
  slug: varchar("slug", { length: 255 }).unique(), // رابط مختصر للمنشأة
  description: text("description"),
  shortDescription: varchar("shortDescription", { length: 300 }), // وصف مختصر للبطاقة
  logo: varchar("logo", { length: 500 }),
  coverImage: varchar("coverImage", { length: 500 }),
  gallery: text("gallery"), // JSON array لمعرض الأعمال
  phone: varchar("phone", { length: 20 }),
  whatsapp: varchar("whatsapp", { length: 20 }), // رقم الواتساب
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 255 }),
  instagram: varchar("instagram", { length: 100 }), // حساب انستغرام
  twitter: varchar("twitter", { length: 100 }), // حساب تويتر
  address: text("address"),
  city: varchar("city", { length: 100 }),
  region: varchar("region", { length: 100 }), // المنطقة
  latitude: varchar("latitude", { length: 50 }),
  longitude: varchar("longitude", { length: 50 }),
  // البيانات القانونية
  commercialRegister: varchar("commercialRegister", { length: 50 }),
  commercialRegisterFile: varchar("commercialRegisterFile", { length: 500 }), // ملف السجل التجاري
  activityLicense: varchar("activityLicense", { length: 50 }), // رخصة النشاط
  activityLicenseFile: varchar("activityLicenseFile", { length: 500 }), // ملف رخصة النشاط
  taxNumber: varchar("taxNumber", { length: 50 }),
  taxCertificateFile: varchar("taxCertificateFile", { length: 500 }), // ملف شهادة الضريبة
  ownerIdNumber: varchar("ownerIdNumber", { length: 20 }), // رقم هوية المالك
  ownerIdFile: varchar("ownerIdFile", { length: 500 }), // صورة هوية الما  // حالة التوثيق القانوني
  legalVerificationStatus: mysqlEnum("legalVerificationStatus", ["pending", "verified", "rejected"]).default("pending"),
  verifiedAt: timestamp("verifiedAt"), // تاريخ التوثيق
  verifiedBy: int("verifiedBy"), // الأدمن الذي وثّق
  rejectionReason: text("rejectionReason"), // سبب الرفض (إن وجد)
  
  // نظام الوثائق الذكي مع العداد التنازلي
  documentType: mysqlEnum("documentType", ["commercial_register", "freelance_document"]), // نوع الوثيقة
  commercialRegisterExpiryDate: date("commercialRegisterExpiryDate"), // تاريخ انتهاء السجل التجاري
  freelanceDocumentNumber: varchar("freelanceDocumentNumber", { length: 50 }), // رقم وثيقة العمل الحر
  freelanceDocumentExpiryDate: date("freelanceDocumentExpiryDate"), // تاريخ انتهاء وثيقة العمل الحر
  isTemporarilyClosed: boolean("isTemporarilyClosed").default(false), // إغلاق مؤقت بسبب انتهاء الوثائق
  closureReason: text("closureReason"), // سبب الإغلاق
  categoryId: int("categoryId"), // التصنيف الرئيسي للمنشأة
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"), // التقييم العام
  totalReviews: int("totalReviews").default(0), // عدد التقييمات
  totalBookings: int("totalBookings").default(0), // عدد الحجوزات
  isVerified: boolean("isVerified").default(false), // موثقة
  isFeatured: boolean("isFeatured").default(false), // مميزة
  marketplaceEnabled: boolean("marketplaceEnabled").default(false), // هل يظهر في السوق (يتحكم به الأدمن)
  marketplaceEnabledAt: timestamp("marketplaceEnabledAt"), // تاريخ تفعيل العرض في السوق
  marketplaceEnabledBy: int("marketplaceEnabledBy"), // الأدمن الذي فعل العرض
  isActive: boolean("isActive").default(true).notNull(),
  // بيانات الحساب البنكي
  bankName: varchar("bankName", { length: 100 }),
  bankAccountName: varchar("bankAccountName", { length: 255 }),
  bankAccountNumber: varchar("bankAccountNumber", { length: 50 }),
  iban: varchar("iban", { length: 34 }),
  swiftCode: varchar("swiftCode", { length: 20 }),
  bankVerified: boolean("bankVerified").default(false),
  // إعدادات إضافية
  workingHours: text("workingHours"), // JSON
  socialMedia: text("socialMedia"), // JSON
  
  // طرق الدفع المدعومة
  supportsMada: boolean("supportsMada").default(true), // مدى
  supportsVisa: boolean("supportsVisa").default(true), // فيزا
  supportsMastercard: boolean("supportsMastercard").default(true), // ماستركارد
  supportsApplePay: boolean("supportsApplePay").default(true), // Apple Pay
  supportsTabby: boolean("supportsTabby").default(false), // تابي (اختياري)
  supportsTamara: boolean("supportsTamara").default(false), // تمارا (اختياري)
  supportsCash: boolean("supportsCash").default(true), // نقداً
  supportsBankTransfer: boolean("supportsBankTransfer").default(true), // حوالة بنكية
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Facility = typeof facilities.$inferSelect;
export type InsertFacility = typeof facilities.$inferInsert;

/**
 * Facility Roles table - الأدوار المرنة
 * صاحب المنشأة ينشئ أدوار بأي اسم يريده
 */
export const facilityRoles = mysqlTable("facilityRoles", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  name: varchar("name", { length: 100 }).notNull(), // اسم الدور (مثل: مدير، محاسب، موظف استقبال)
  description: text("description"),
  isDefault: boolean("isDefault").default(false).notNull(), // دور افتراضي للموظفين الجدد
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type FacilityRole = typeof facilityRoles.$inferSelect;
export type InsertFacilityRole = typeof facilityRoles.$inferInsert;

/**
 * Permissions table - الصلاحيات المجزأة
 * قائمة بجميع الصلاحيات المتاحة في النظام
 */
export const permissions = mysqlTable("permissions", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 100 }).notNull().unique(), // مثل: manage_services, view_bookings, edit_prices
  name: varchar("name", { length: 255 }).notNull(),
  nameAr: varchar("nameAr", { length: 255 }),
  category: varchar("category", { length: 100 }), // تصنيف الصلاحية (خدمات، حجوزات، فواتير، إلخ)
  description: text("description"),
});

export type Permission = typeof permissions.$inferSelect;
export type InsertPermission = typeof permissions.$inferInsert;

/**
 * Role Permissions table - ربط الأدوار بالصلاحيات
 */
export const rolePermissions = mysqlTable("rolePermissions", {
  id: int("id").autoincrement().primaryKey(),
  roleId: int("roleId").notNull(),
  permissionId: int("permissionId").notNull(),
});

export type RolePermission = typeof rolePermissions.$inferSelect;
export type InsertRolePermission = typeof rolePermissions.$inferInsert;

/**
 * Facility Employees table - موظفي المنشأة
 */
export const facilityEmployees = mysqlTable("facilityEmployees", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  userId: int("userId").notNull(), // ربط بجدول المستخدمين
  roleId: int("roleId"), // الدور المعين للموظف
  jobTitle: varchar("jobTitle", { length: 100 }),
  isActive: boolean("isActive").default(true).notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type FacilityEmployee = typeof facilityEmployees.$inferSelect;
export type InsertFacilityEmployee = typeof facilityEmployees.$inferInsert;

/**
 * Facility Services table - خدمات/منتجات المنشأة
 * ربط الخدمات بالمنشأة
 */
export const facilityServices = mysqlTable("facilityServices", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  serviceId: int("serviceId").notNull(), // ربط بجدول الخدمات الرئيسي
  customPrice: varchar("customPrice", { length: 20 }), // سعر مخصص للمنشأة
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FacilityService = typeof facilityServices.$inferSelect;
export type InsertFacilityService = typeof facilityServices.$inferInsert;

/**
 * Facility Availability table - توفر المنشأة
 */
export const facilityAvailability = mysqlTable("facilityAvailability", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  serviceId: int("serviceId"), // اختياري: توفر لخدمة معينة
  dayOfWeek: int("dayOfWeek"), // 0-6 (الأحد-السبت)، null = تاريخ محدد
  specificDate: timestamp("specificDate"), // تاريخ محدد
  startTime: varchar("startTime", { length: 10 }), // مثل: "09:00"
  endTime: varchar("endTime", { length: 10 }), // مثل: "17:00"
  isAvailable: boolean("isAvailable").default(true).notNull(),
  maxBookings: int("maxBookings").default(1), // عدد الحجوزات المسموحة
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FacilityAvailability = typeof facilityAvailability.$inferSelect;
export type InsertFacilityAvailability = typeof facilityAvailability.$inferInsert;

/**
 * Quotes table - عروض الأسعار
 */
export const quotes = mysqlTable("quotes", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  customerId: int("customerId").notNull(), // العميل
  quoteNumber: varchar("quoteNumber", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  subtotal: varchar("subtotal", { length: 20 }).notNull(),
  discount: varchar("discount", { length: 20 }).default("0"),
  tax: varchar("tax", { length: 20 }).default("0"),
  total: varchar("total", { length: 20 }).notNull(),
  status: mysqlEnum("status", ["draft", "sent", "accepted", "rejected", "expired"]).default("draft").notNull(),
  validUntil: timestamp("validUntil"),
  notes: text("notes"),
  createdById: int("createdById"), // الموظف الذي أنشأ العرض
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = typeof quotes.$inferInsert;

/**
 * Quote Items table - بنود عرض السعر
 */
export const quoteItems = mysqlTable("quoteItems", {
  id: int("id").autoincrement().primaryKey(),
  quoteId: int("quoteId").notNull(),
  serviceId: int("serviceId"),
  description: text("description").notNull(),
  quantity: int("quantity").default(1).notNull(),
  unitPrice: varchar("unitPrice", { length: 20 }).notNull(),
  total: varchar("total", { length: 20 }).notNull(),
});

export type QuoteItem = typeof quoteItems.$inferSelect;
export type InsertQuoteItem = typeof quoteItems.$inferInsert;

/**
 * Invoices table - الفواتير
 */
export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  customerId: int("customerId").notNull(),
  bookingId: int("bookingId"), // ربط بالحجز إن وجد
  quoteId: int("quoteId"), // ربط بعرض السعر إن وجد
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }),
  subtotal: varchar("subtotal", { length: 20 }).notNull(),
  discount: varchar("discount", { length: 20 }).default("0"),
  tax: varchar("tax", { length: 20 }).default("0"),
  total: varchar("total", { length: 20 }).notNull(),
  paidAmount: varchar("paidAmount", { length: 20 }).default("0"),
  status: mysqlEnum("status", ["draft", "sent", "paid", "partial", "overdue", "cancelled"]).default("draft").notNull(),
  dueDate: timestamp("dueDate"),
  paidAt: timestamp("paidAt"),
  notes: text("notes"),
  createdById: int("createdById"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;

/**
 * Invoice Items table - بنود الفاتورة
 */
export const invoiceItems = mysqlTable("invoiceItems", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(),
  serviceId: int("serviceId"),
  description: text("description").notNull(),
  quantity: int("quantity").default(1).notNull(),
  unitPrice: varchar("unitPrice", { length: 20 }).notNull(),
  total: varchar("total", { length: 20 }).notNull(),
});

export type InvoiceItem = typeof invoiceItems.$inferSelect;
export type InsertInvoiceItem = typeof invoiceItems.$inferInsert;

// ============================================
// Accounting Ledger (Double-Entry)
// ============================================

/**
 * Chart of Accounts — شجرة الحسابات لكل منشأة
 */
export const accountingAccounts = mysqlTable("accounting_accounts", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  code: varchar("code", { length: 30 }).notNull(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }),
  type: mysqlEnum("type", ["asset", "liability", "equity", "income", "expense"]).notNull(),
  normalBalance: mysqlEnum("normalBalance", ["debit", "credit"]).notNull(),
  isSystem: boolean("isSystem").default(false).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AccountingAccount = typeof accountingAccounts.$inferSelect;
export type InsertAccountingAccount = typeof accountingAccounts.$inferInsert;

/**
 * Accounting Settings — ربط حسابات النظام الأساسية
 */
export const accountingSettings = mysqlTable("accounting_settings", {
  facilityId: int("facilityId").primaryKey(),
  currency: varchar("currency", { length: 10 }).default("SAR").notNull(),
  cashAccountId: int("cashAccountId").notNull(),
  receivablesAccountId: int("receivablesAccountId").notNull(),
  revenueAccountId: int("revenueAccountId").notNull(),
  refundsAccountId: int("refundsAccountId").notNull(),
  taxPayableAccountId: int("taxPayableAccountId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AccountingSettings = typeof accountingSettings.$inferSelect;
export type InsertAccountingSettings = typeof accountingSettings.$inferInsert;

/**
 * Journal Entries — قيود اليومية
 */
export const accountingJournalEntries = mysqlTable("accounting_journal_entries", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  entryNumber: varchar("entryNumber", { length: 60 }).notNull(),
  entryDate: timestamp("entryDate").notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  sourceType: mysqlEnum("sourceType", ["invoice", "payment", "refund"]).notNull(),
  sourceId: int("sourceId").notNull(),
  sourceEvent: varchar("sourceEvent", { length: 80 }).notNull(),
  status: mysqlEnum("status", ["posted", "void"]).default("posted").notNull(),
  createdById: int("createdById"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AccountingJournalEntry = typeof accountingJournalEntries.$inferSelect;
export type InsertAccountingJournalEntry = typeof accountingJournalEntries.$inferInsert;

/**
 * Journal Lines — بنود القيد (مدين/دائن)
 */
export const accountingJournalLines = mysqlTable("accounting_journal_lines", {
  id: int("id").autoincrement().primaryKey(),
  entryId: int("entryId").notNull(),
  accountId: int("accountId").notNull(),
  debit: decimal("debit", { precision: 12, scale: 2 }).default("0.00").notNull(),
  credit: decimal("credit", { precision: 12, scale: 2 }).default("0.00").notNull(),
  memo: varchar("memo", { length: 255 }),
});

export type AccountingJournalLine = typeof accountingJournalLines.$inferSelect;
export type InsertAccountingJournalLine = typeof accountingJournalLines.$inferInsert;

/**
 * Message Templates table - قوالب الرسائل المخصصة
 */
export const messageTemplates = mysqlTable("messageTemplates", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  type: mysqlEnum("type", ["sms", "whatsapp", "email"]).notNull(),
  purpose: mysqlEnum("purpose", ["booking_confirmation", "payment_reminder", "task_reminder", "custom"]).notNull(),
  subject: varchar("subject", { length: 255 }), // للبريد الإلكتروني
  content: text("content").notNull(), // المحتوى مع المتغيرات مثل {{customer_name}}, {{booking_date}}
  variables: text("variables"), // JSON: قائمة المتغيرات المتاحة
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertMessageTemplate = typeof messageTemplates.$inferInsert;


// ============================================
// نظام المهام للعميل (B2C)
// ============================================

// قوالب المناسبات (زواج، عزاء، تخرج، إلخ)
export const eventTemplates = mysqlTable("event_templates", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  color: varchar("color", { length: 20 }),
  category: varchar("category", { length: 100 }).default("other"),
  defaultBudget: decimal("default_budget", { precision: 12, scale: 2 }).default("0"),
  defaultGuestCount: int("default_guest_count").default(0),
  defaultDuration: int("default_duration").default(1),
  tasks: json("tasks"),
  checklist: json("checklist"),
  suggestedServices: json("suggested_services"),
  isPublic: boolean("is_public").default(false),
  createdBy: int("created_by"),
  usageCount: int("usage_count").default(0),
  isActive: boolean("is_active").default(true),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// المهام الافتراضية لكل قالب
export const templateTasks = mysqlTable("template_tasks", {
  id: int("id").primaryKey().autoincrement(),
  templateId: int("template_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }), // تصنيف المهمة (ديكور، طعام، ملابس، إلخ)
  defaultDaysBeforeEvent: int("default_days_before_event"), // عدد الأيام قبل المناسبة
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }), // السعر المتوسط (الافتراضي)
  costEconomy: decimal("cost_economy", { precision: 10, scale: 2 }), // السعر الاقتصادي (بسيط)
  costPremium: decimal("cost_premium", { precision: 10, scale: 2 }), // السعر الفاخر
  sortOrder: int("sort_order").default(0),
  isRequired: boolean("is_required").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// مناسبات العميل
export const clientEvents = mysqlTable("client_events", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull(),
  templateId: int("template_id"),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  eventDate: timestamp("event_date"),
  location: varchar("location", { length: 500 }),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  status: varchar("status", { length: 50 }).default("planning"), // planning, in_progress, completed, cancelled
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// مهام العميل
export const clientTasks = mysqlTable("client_tasks", {
  id: int("id").primaryKey().autoincrement(),
  eventId: int("event_id").notNull(),
  userId: int("user_id").notNull(),
  templateTaskId: int("template_task_id"), // إذا كانت من قالب
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  
  // طريقة التنفيذ
  executionType: varchar("execution_type", { length: 50 }).default("manual"), // mahfal, external, manual
  
  // إذا كانت عبر محفل
  mahfalBookingId: int("mahfal_booking_id"),
  mahfalInvoiceId: int("mahfal_invoice_id"),
  
  // إذا كانت جهة خارجية
  externalVendorName: varchar("external_vendor_name", { length: 255 }),
  externalVendorPhone: varchar("external_vendor_phone", { length: 50 }),
  externalVendorEmail: varchar("external_vendor_email", { length: 255 }),
  externalInvoiceNumber: varchar("external_invoice_number", { length: 100 }),
  externalInvoiceImageUrl: varchar("external_invoice_image_url", { length: 500 }),
  
  // التكلفة والدفع
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 10, scale: 2 }),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0"),
  paymentStatus: varchar("payment_status", { length: 50 }).default("unpaid"), // unpaid, partial, paid
  
  // المواعيد
  dueDate: timestamp("due_date"),
  deliveryDate: timestamp("delivery_date"), // تاريخ استلام الطلب من المورد
  completedAt: timestamp("completed_at"),
  
  // الحالة
  status: varchar("status", { length: 50 }).default("pending"), // pending, in_progress, completed, cancelled
  priority: varchar("priority", { length: 20 }).default("medium"), // low, medium, high
  
  // التذكيرات
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderDaysBefore: int("reminder_days_before").default(3),
  lastReminderSentAt: timestamp("last_reminder_sent_at"),
  
  notes: text("notes"),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// فواتير المهام الخارجية
export const taskInvoices = mysqlTable("task_invoices", {
  id: int("id").primaryKey().autoincrement(),
  taskId: int("task_id").notNull(),
  invoiceNumber: varchar("invoice_number", { length: 100 }),
  vendorName: varchar("vendor_name", { length: 255 }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0"),
  dueDate: timestamp("due_date"),
  imageUrl: varchar("image_url", { length: 500 }),
  notes: text("notes"),
  status: varchar("status", { length: 50 }).default("pending"), // pending, paid, overdue
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// تذكيرات المهام
export const taskReminders = mysqlTable("task_reminders", {
  id: int("id").primaryKey().autoincrement(),
  taskId: int("task_id").notNull(),
  reminderDate: timestamp("reminder_date").notNull(),
  reminderType: varchar("reminder_type", { length: 50 }).default("both"), // client, vendor, both
  
  // رسالة العميل
  clientMessageSent: boolean("client_message_sent").default(false),
  clientMessageSentAt: timestamp("client_message_sent_at"),
  clientMessageChannel: varchar("client_message_channel", { length: 50 }), // sms, whatsapp, email, push
  
  // رسالة الجهة الخارجية (بدون صورة فاتورة)
  vendorMessageSent: boolean("vendor_message_sent").default(false),
  vendorMessageSentAt: timestamp("vendor_message_sent_at"),
  vendorMessageChannel: varchar("vendor_message_channel", { length: 50 }),
  
  status: varchar("status", { length: 50 }).default("pending"), // pending, sent, failed
  createdAt: timestamp("created_at").defaultNow(),
});

// تصنيفات المهام
export const taskCategories = mysqlTable("task_categories", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  icon: varchar("icon", { length: 100 }),
  color: varchar("color", { length: 20 }),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});


// أعضاء المناسبة (للإنجاز الجماعي)
export const eventMembers = mysqlTable("event_members", {
  id: int("id").primaryKey().autoincrement(),
  eventId: int("event_id").notNull(),
  userId: int("user_id"), // إذا كان مسجل
  invitedEmail: varchar("invited_email", { length: 320 }),
  invitedPhone: varchar("invited_phone", { length: 20 }),
  invitedName: varchar("invited_name", { length: 255 }),
  role: varchar("role", { length: 50 }).default("member"), // owner, admin, member, viewer
  status: varchar("status", { length: 50 }).default("pending"), // pending, accepted, declined
  invitedAt: timestamp("invited_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
  invitedBy: int("invited_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// إسناد المهام للأعضاء
export const taskAssignments = mysqlTable("task_assignments", {
  id: int("id").primaryKey().autoincrement(),
  taskId: int("task_id").notNull(),
  eventId: int("event_id").notNull(), // المناسبة
  assignedToUserId: int("assigned_to_user_id").notNull(), // المستخدم المسند إليه (بالـ userId)
  memberId: int("member_id"), // عضو الفريق (اختياري - للتوافق)
  assignedBy: int("assigned_by").notNull(), // من قام بالإسناد
  
  // إسناد جزئي
  isPartial: boolean("is_partial").default(false), // هل الإسناد لجزء من المهمة فقط؟
  partialDescription: text("partial_description"), // وصف الجزء المسند
  partialPercentage: int("partial_percentage"), // نسبة الجزء (0-100)
  
  // حالة الإسناد
  status: varchar("status", { length: 50 }).default("pending"), // pending, accepted, in_progress, completed, declined
  completedAt: timestamp("completed_at"),
  
  declineReason: text("decline_reason"), // سبب الرفض
  assignedAt: timestamp("assigned_at").defaultNow(),
  notes: text("notes"),
});

export type TaskAssignment = typeof taskAssignments.$inferSelect;
export type InsertTaskAssignment = typeof taskAssignments.$inferInsert;

// مرفقات المهام
export const taskAttachments = mysqlTable("task_attachments", {
  id: int("id").primaryKey().autoincrement(),
  taskId: int("task_id").notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileUrl: varchar("file_url", { length: 500 }).notNull(),
  fileType: varchar("file_type", { length: 50 }),
  fileSize: int("file_size"),
  uploadedBy: int("uploaded_by"),
  createdAt: timestamp("created_at").defaultNow(),
});


// ============================================
// نظام تقسيم المملكة (مناطق/مدن)
// ============================================

/**
 * Regions table - المناطق الإدارية
 */
export const regions = mysqlTable("regions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }),
  code: varchar("code", { length: 10 }).notNull().unique(), // مثل: RIY, MKK, ASR
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Region = typeof regions.$inferSelect;
export type InsertRegion = typeof regions.$inferInsert;

/**
 * Cities table - المدن
 */
export const cities = mysqlTable("cities", {
  id: int("id").autoincrement().primaryKey(),
  regionId: int("region_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  population: int("population"), // عدد السكان التقريبي
  sortOrder: int("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export type City = typeof cities.$inferSelect;
export type InsertCity = typeof cities.$inferInsert;

// ============================================
// نظام الأسعار المرن
// ============================================

/**
 * Seasonal Pricing - أسعار موسمية
 */
export const seasonalPricing = mysqlTable("seasonal_pricing", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id"),
  serviceId: int("service_id"),
  name: varchar("name", { length: 100 }).notNull(), // مثل: موسم الصيف، رمضان
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  priceMultiplier: decimal("price_multiplier", { precision: 4, scale: 2 }).default("1.00"), // 1.5 = 50% زيادة
  fixedPrice: decimal("fixed_price", { precision: 10, scale: 2 }), // سعر ثابت بدلاً من المضاعف
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export type SeasonalPricing = typeof seasonalPricing.$inferSelect;
export type InsertSeasonalPricing = typeof seasonalPricing.$inferInsert;

/**
 * Weekday Pricing - أسعار حسب اليوم
 */
export const weekdayPricing = mysqlTable("weekday_pricing", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id"),
  serviceId: int("service_id"),
  dayOfWeek: int("day_of_week").notNull(), // 0-6 (الأحد-السبت)
  priceMultiplier: decimal("price_multiplier", { precision: 4, scale: 2 }).default("1.00"),
  fixedPrice: decimal("fixed_price", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export type WeekdayPricing = typeof weekdayPricing.$inferSelect;
export type InsertWeekdayPricing = typeof weekdayPricing.$inferInsert;

/**
 * Peak Hours Pricing - أسعار وقت الذروة
 */
export const peakPricing = mysqlTable("peak_pricing", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id"),
  serviceId: int("service_id"),
  startTime: varchar("start_time", { length: 10 }).notNull(), // مثل: "18:00"
  endTime: varchar("end_time", { length: 10 }).notNull(), // مثل: "22:00"
  priceMultiplier: decimal("price_multiplier", { precision: 4, scale: 2 }).default("1.00"),
  fixedPrice: decimal("fixed_price", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export type PeakPricing = typeof peakPricing.$inferSelect;
export type InsertPeakPricing = typeof peakPricing.$inferInsert;

// ============================================
// تحديث جدول المناسبات للمشاركة
// ============================================

/**
 * Event Share Settings - إعدادات مشاركة المناسبة
 */
export const eventShareSettings = mysqlTable("event_share_settings", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("event_id").notNull().unique(),
  shareSlug: varchar("share_slug", { length: 50 }).notNull().unique(), // رابط قصير فريد
  coverImage: varchar("cover_image", { length: 500 }),
  themeColor: varchar("theme_color", { length: 20 }).default("#7A1B3E"), // لون العنابي الافتراضي
  isPublic: boolean("is_public").default(false), // هل الصفحة عامة؟
  showCountdown: boolean("show_countdown").default(true),
  showLocation: boolean("show_location").default(true),
  showTasks: boolean("show_tasks").default(false), // عرض المهام للزوار
  customMessage: text("custom_message"), // رسالة ترحيبية
  viewCount: int("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type EventShareSettings = typeof eventShareSettings.$inferSelect;
export type InsertEventShareSettings = typeof eventShareSettings.$inferInsert;

/**
 * Task Category Mappings - ربط تصنيفات المهام بتصنيفات الموردين
 */
export const taskCategoryMappings = mysqlTable("task_category_mappings", {
  id: int("id").autoincrement().primaryKey(),
  taskCategoryId: int("task_category_id").notNull(),
  serviceCategoryId: int("service_category_id").notNull(),
  priority: int("priority").default(0), // أولوية الاقتراح
  createdAt: timestamp("created_at").defaultNow(),
});

export type TaskCategoryMapping = typeof taskCategoryMappings.$inferSelect;
export type InsertTaskCategoryMapping = typeof taskCategoryMappings.$inferInsert;


// ============================================
// سجل تعديلات الحجز (Booking History)
// ============================================

/**
 * Booking History table - سجل جميع التعديلات على الحجز
 */
export const bookingHistory = mysqlTable("booking_history", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("booking_id").notNull(),
  
  // نوع الإجراء
  action: mysqlEnum("action", [
    "created",           // إنشاء الحجز
    "confirmed",         // تأكيد تشغيلي من المورد
    "rejected",          // رفض من المورد
    "completed",         // إكمال من المورد
    "cancelled",         // إلغاء
    "modified",          // تعديل بيانات
    "payment_received",  // استلام دفعة
    "payment_refunded",  // استرداد
    "task_added",        // إضافة مهمة
    "task_updated",      // تحديث مهمة
    "note_added",        // إضافة ملاحظة
  ]).notNull(),
  
  // من قام بالإجراء
  performedBy: int("performed_by").notNull(), // userId
  performedByRole: mysqlEnum("performed_by_role", ["user", "provider", "admin"]).notNull(),
  
  // تفاصيل الإجراء
  previousValue: text("previous_value"), // JSON للقيمة السابقة
  newValue: text("new_value"), // JSON للقيمة الجديدة
  notes: text("notes"), // ملاحظات إضافية
  
  // معلومات إضافية
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BookingHistory = typeof bookingHistory.$inferSelect;
export type InsertBookingHistory = typeof bookingHistory.$inferInsert;

// ============================================
// سجل تعديلات المهام (Task History)
// ============================================

/**
 * Task History table - سجل جميع التعديلات على المهام
 */
export const taskHistory = mysqlTable("task_history", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("task_id").notNull(),
  
  // نوع الإجراء
  action: mysqlEnum("action", [
    "created",           // إنشاء المهمة
    "status_changed",    // تغيير الحالة
    "assigned",          // إسناد لشخص
    "unassigned",        // إلغاء الإسناد
    "due_date_changed",  // تغيير تاريخ الاستحقاق
    "note_added",        // إضافة ملاحظة
    "attachment_added",  // إضافة مرفق
    "completed",         // إكمال
    "blocked",           // حظر/تعليق
    "unblocked",         // إلغاء الحظر
  ]).notNull(),
  
  // من قام بالإجراء
  performedBy: int("performed_by").notNull(),
  performedByRole: mysqlEnum("performed_by_role", ["user", "provider", "admin"]).notNull(),
  
  // تفاصيل الإجراء
  previousValue: text("previous_value"),
  newValue: text("new_value"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TaskHistory = typeof taskHistory.$inferSelect;
export type InsertTaskHistory = typeof taskHistory.$inferInsert;


// ===== جداول Webhook =====

// نقاط نهاية Webhook
export const webhookEndpoints = mysqlTable("webhook_endpoints", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  secret: varchar("secret", { length: 100 }).notNull(),
  events: text("events").notNull(), // JSON array of event types
  description: varchar("description", { length: 255 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
export type WebhookEndpoint = typeof webhookEndpoints.$inferSelect;
export type InsertWebhookEndpoint = typeof webhookEndpoints.$inferInsert;

// سجل Webhook
export const webhookLogs = mysqlTable("webhook_logs", {
  id: int("id").autoincrement().primaryKey(),
  endpointId: int("endpoint_id").notNull(),
  eventId: varchar("event_id", { length: 100 }).notNull(),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  payload: text("payload").notNull(),
  statusCode: int("status_code").notNull(),
  responseBody: text("response_body"),
  duration: int("duration").notNull(), // بالميلي ثانية
  success: boolean("success").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type WebhookLog = typeof webhookLogs.$inferSelect;
export type InsertWebhookLog = typeof webhookLogs.$inferInsert;

// ===== جداول API Keys =====

// مفاتيح API
export const apiKeys = mysqlTable("api_keys", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  keyHash: varchar("key_hash", { length: 64 }).notNull(), // SHA-256 hash
  keyPrefix: varchar("key_prefix", { length: 12 }).notNull(), // أول 8 أحرف للعرض
  scopes: text("scopes").notNull(), // JSON array of scopes
  lastUsedAt: timestamp("last_used_at"),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

// ===== جداول Idempotency =====

// مفاتيح Idempotency
export const idempotencyKeys = mysqlTable("idempotency_keys", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  userId: int("user_id").notNull(),
  endpoint: varchar("endpoint", { length: 100 }).notNull(),
  requestHash: varchar("request_hash", { length: 64 }).notNull(),
  responseStatus: int("response_status"),
  responseBody: text("response_body"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});
export type IdempotencyKey = typeof idempotencyKeys.$inferSelect;
export type InsertIdempotencyKey = typeof idempotencyKeys.$inferInsert;

// ===== جداول Audit Log =====

// سجل التدقيق
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),

  // Enterprise append-only critical audit shape
  organizationId: int("organization_id"),
  actorId: int("actor_id"),
  entityType: varchar("entity_type", { length: 80 }),
  entityId: int("entity_id"),
  ipAddress: varchar("ip_address", { length: 45 }),
  
  // من قام بالإجراء
  userId: int("user_id"),
  userRole: varchar("user_role", { length: 20 }),
  userIp: varchar("user_ip", { length: 45 }),
  userAgent: varchar("user_agent", { length: 500 }),
  
  // نوع الإجراء
  action: varchar("action", { length: 50 }).notNull(),
  resource: varchar("resource", { length: 50 }).notNull(), // booking, user, payment, etc.
  resourceId: int("resource_id"),
  
  // التفاصيل
  previousValue: text("previous_value"), // JSON
  newValue: text("new_value"), // JSON
  metadata: text("metadata"), // JSON للمعلومات الإضافية
  
  // النتيجة
  success: boolean("success").default(true).notNull(),
  errorMessage: text("error_message"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

// ===== جداول Rate Limiting =====

// سجل Rate Limiting
export const rateLimitLogs = mysqlTable("rate_limit_logs", {
  id: int("id").autoincrement().primaryKey(),
  identifier: varchar("identifier", { length: 100 }).notNull(), // IP أو userId
  endpoint: varchar("endpoint", { length: 100 }).notNull(),
  requestCount: int("request_count").default(1).notNull(),
  windowStart: timestamp("window_start").notNull(),
  windowEnd: timestamp("window_end").notNull(),
  blocked: boolean("blocked").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type RateLimitLog = typeof rateLimitLogs.$inferSelect;
export type InsertRateLimitLog = typeof rateLimitLogs.$inferInsert;


// ============================================
// نظام الاشتراكات والخطط
// ============================================

/**
 * خطط الاشتراك
 */
export const subscriptionPlans = mysqlTable("subscription_plans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  description: text("description"),
  descriptionAr: text("description_ar"),
  targetRole: mysqlEnum("target_role", ["provider", "user", "all"]).notNull(), // لمن هذه الخطة
  price: decimal("price", { precision: 10, scale: 2 }).notNull(), // السعر الشهري
  yearlyPrice: decimal("yearly_price", { precision: 10, scale: 2 }), // السعر السنوي (خصم)
  currency: varchar("currency", { length: 10 }).default("SAR").notNull(),
  features: text("features"), // JSON: قائمة الميزات
  limits: text("limits"), // JSON: الحدود (عدد الخدمات، عدد الحجوزات، إلخ)
  isPopular: boolean("is_popular").default(false),
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: int("display_order").default(0),
  trialDays: int("trial_days").default(0), // أيام التجربة المجانية
  marketplaceAccess: boolean("marketplace_access").default(false), // هل يسمح بالعرض في السوق
  maxFacilities: int("max_facilities").default(1), // الحد الأقصى للمنشآت (1 = منشأة واحدة، null = غير محدود)
  maxServices: int("max_services").default(10), // الحد الأقصى للخدمات لكل منشأة
  maxEmployees: int("max_employees").default(5), // الحد الأقصى للموظفين لكل منشأة
  maxOffersPerMonth: int("max_offers_per_month").default(3), // الحد الأقصى للعروض الشهرية
  hasAdvancedReports: boolean("has_advanced_reports").default(false), // التقارير المتقدمة
  hasApiAccess: boolean("has_api_access").default(false), // الوصول للـ API
  supportLevel: mysqlEnum("support_level", ["basic", "priority", "vip", "dedicated"]).default("basic"), // مستوى الدعم
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;

/**
 * اشتراكات المستخدمين
 */
export const userSubscriptions = mysqlTable("user_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  planId: int("plan_id").notNull(),
  status: mysqlEnum("status", ["active", "expired", "cancelled", "pending", "trial", "past_due"]).default("pending").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  autoRenew: boolean("auto_renew").default(false),
  billingCycle: mysqlEnum("billing_cycle", ["monthly", "yearly"]).default("monthly").notNull(),
  lastPaymentId: int("last_payment_id"), // آخر عملية دفع
  nextPaymentDate: timestamp("next_payment_date"),
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  
  // Stripe Integration Fields
  stripeCustomerId: varchar("stripe_customer_id", { length: 100 }), // معرف العميل في Stripe
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 100 }), // معرف الاشتراك في Stripe
  
  // Grace Period for past_due
  gracePeriodEnd: timestamp("grace_period_end"), // نهاية فترة السماح
  dunningAttempts: int("dunning_attempts").default(0), // عدد محاولات التحصيل
  lastDunningAt: timestamp("last_dunning_at"), // آخر محاولة تحصيل
  
  // Trial Period Fields
  trialStart: timestamp("trial_start"), // تاريخ بداية التجربة
  trialEnd: timestamp("trial_end"), // تاريخ نهاية التجربة
  trialDurationDays: int("trial_duration_days"), // مدة التجربة بالأيام
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;

/**
 * مدفوعات الاشتراكات
 */
export const subscriptionPayments = mysqlTable("subscription_payments", {
  id: int("id").autoincrement().primaryKey(),
  subscriptionId: int("subscription_id").notNull(),
  userId: int("user_id").notNull(),
  planId: int("plan_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("SAR").notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }),
  transactionId: varchar("transaction_id", { length: 255 }),
  gatewayResponse: text("gateway_response"), // JSON: رد بوابة الدفع
  invoiceNumber: varchar("invoice_number", { length: 50 }),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SubscriptionPayment = typeof subscriptionPayments.$inferSelect;
export type InsertSubscriptionPayment = typeof subscriptionPayments.$inferInsert;

// ============================================
// سوق العروض المدفوع
// ============================================

/**
 * اشتراكات سوق العروض
 */
export const marketplaceSubscriptions = mysqlTable("marketplace_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // مقدم الخدمة
  facilityId: int("facility_id"), // المنشأة (اختياري)
  status: mysqlEnum("status", ["active", "expired", "cancelled", "pending"]).default("pending").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  autoRenew: boolean("auto_renew").default(false),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  lastPaymentId: int("last_payment_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type MarketplaceSubscription = typeof marketplaceSubscriptions.$inferSelect;
export type InsertMarketplaceSubscription = typeof marketplaceSubscriptions.$inferInsert;

/**
 * عروض السوق
 */
export const marketplaceOffers = mysqlTable("marketplace_offers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // مقدم الخدمة
  facilityId: int("facility_id"), // المنشأة
  serviceId: int("service_id"), // الخدمة المرتبطة
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  discountedPrice: decimal("discounted_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: int("discount_percent"),
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until").notNull(),
  maxRedemptions: int("max_redemptions"), // الحد الأقصى للاستخدام
  currentRedemptions: int("current_redemptions").default(0),
  terms: text("terms"), // الشروط والأحكام
  images: text("images"), // JSON: قائمة الصور
  imageUrl: text("image_url"), // صورة العرض الرئيسية
  isActive: boolean("is_active").default(true).notNull(),
  isFeatured: boolean("is_featured").default(false),
  viewCount: int("view_count").default(0),
  // التثبيت من الأدمن
  isPinned: boolean("is_pinned").default(false), // مثبت من الأدمن
  pinnedAt: timestamp("pinned_at"), // تاريخ التثبيت
  pinnedBy: int("pinned_by"), // الأدمن الذي ثبت العرض
  // حالة الموافقة من الأدمن
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  moderatedBy: int("moderated_by"), // الأدمن الذي راجع العرض
  moderatedAt: timestamp("moderated_at"), // تاريخ المراجعة
  rejectionReason: text("rejection_reason"), // سبب الرفض
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type MarketplaceOffer = typeof marketplaceOffers.$inferSelect;
export type InsertMarketplaceOffer = typeof marketplaceOffers.$inferInsert;


// ============================================
// ربط المهام بالعروض المختارة
// ============================================

/**
 * جدول ربط المهام بالعروض المختارة من السوق
 */
export const taskOfferLinks = mysqlTable("task_offer_links", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("task_id").notNull(), // المهمة (client_tasks)
  offerId: int("offer_id").notNull(), // العرض (marketplace_offers)
  eventId: int("event_id").notNull(), // المناسبة (client_events)
  userId: int("user_id").notNull(), // المستخدم الذي اختار العرض
  
  // معلومات العرض وقت الاختيار (للأرشيف)
  offerTitle: varchar("offer_title", { length: 200 }),
  offerPrice: decimal("offer_price", { precision: 10, scale: 2 }),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  discountPercent: int("discount_percent"),
  
  // معلومات المنشأة
  facilityId: int("facility_id"),
  facilityName: varchar("facility_name", { length: 200 }),
  
  // حالة الربط
  status: mysqlEnum("status", ["selected", "booked", "cancelled"]).default("selected").notNull(),
  bookingId: int("booking_id"), // إذا تم الحجز
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type TaskOfferLink = typeof taskOfferLinks.$inferSelect;
export type InsertTaskOfferLink = typeof taskOfferLinks.$inferInsert;


// ============================================
// مسودات الميزانية والتخطيط
// ============================================

/**
 * جدول حفظ مسودات الميزانية والتخطيط
 */
export const budgetDrafts = mysqlTable("budget_drafts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  
  // معلومات المناسبة
  eventName: varchar("event_name", { length: 255 }),
  eventDate: timestamp("event_date"),
  guestCount: int("guest_count").default(50),
  templateId: varchar("template_id", { length: 100 }), // معرف القالب المستخدم
  templateName: varchar("template_name", { length: 255 }),
  
  // إعدادات الميزانية
  budgetMode: mysqlEnum("budget_mode", ["with_budget", "without_budget"]).default("without_budget"),
  budgetLevel: mysqlEnum("budget_level", ["economic", "balanced", "premium"]),
  totalBudget: decimal("total_budget", { precision: 12, scale: 2 }),
  
  // المهام المختارة (JSON)
  selectedTasks: text("selected_tasks"), // JSON array of task IDs and details
  
  // العروض المرتبطة (JSON)
  linkedOffers: text("linked_offers"), // JSON array of offer links
  
  // ملخص التكاليف
  estimatedTotal: decimal("estimated_total", { precision: 12, scale: 2 }),
  costPerGuest: decimal("cost_per_guest", { precision: 10, scale: 2 }),
  
  // الحالة
  status: mysqlEnum("status", ["draft", "converted", "archived"]).default("draft").notNull(),
  convertedEventId: int("converted_event_id"), // إذا تم تحويلها لمناسبة
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type BudgetDraft = typeof budgetDrafts.$inferSelect;
export type InsertBudgetDraft = typeof budgetDrafts.$inferInsert;


/**
 * Vendor Balance table - رصيد المورد
 */
export const vendorBalances = mysqlTable("vendor_balances", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull().unique(), // معرف المورد (من جدول users)
  
  // الأرصدة
  availableBalance: decimal("available_balance", { precision: 12, scale: 2 }).default("0.00").notNull(), // الرصيد المتاح للسحب
  pendingBalance: decimal("pending_balance", { precision: 12, scale: 2 }).default("0.00").notNull(), // رصيد معلق (حجوزات لم تكتمل)
  totalEarnings: decimal("total_earnings", { precision: 12, scale: 2 }).default("0.00").notNull(), // إجمالي الأرباح
  totalWithdrawn: decimal("total_withdrawn", { precision: 12, scale: 2 }).default("0.00").notNull(), // إجمالي المسحوب
  totalCommission: decimal("total_commission", { precision: 12, scale: 2 }).default("0.00").notNull(), // إجمالي العمولات المدفوعة
  
  // إعدادات السحب
  minimumWithdrawal: decimal("minimum_withdrawal", { precision: 10, scale: 2 }).default("100.00"), // الحد الأدنى للسحب
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("10.00"), // نسبة العمولة (%)
  
  // معلومات الحساب البنكي
  bankName: varchar("bank_name", { length: 100 }),
  bankAccountName: varchar("bank_account_name", { length: 255 }),
  bankAccountNumber: varchar("bank_account_number", { length: 50 }),
  bankIban: varchar("bank_iban", { length: 50 }),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type VendorBalance = typeof vendorBalances.$inferSelect;
export type InsertVendorBalance = typeof vendorBalances.$inferInsert;

/**
 * Vendor Transactions table - معاملات المورد المالية
 */
export const vendorTransactions = mysqlTable("vendor_transactions", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull(),
  
  // نوع المعاملة
  type: mysqlEnum("type", [
    "booking_earning",    // أرباح من حجز
    "commission_deducted", // خصم عمولة
    "withdrawal",         // سحب
    "refund",            // استرداد
    "adjustment",        // تعديل يدوي
    "bonus"              // مكافأة
  ]).notNull(),
  
  // المبالغ
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(), // المبلغ (موجب أو سالب)
  balanceBefore: decimal("balance_before", { precision: 12, scale: 2 }).notNull(), // الرصيد قبل المعاملة
  balanceAfter: decimal("balance_after", { precision: 12, scale: 2 }).notNull(), // الرصيد بعد المعاملة
  
  // معلومات إضافية
  bookingId: int("booking_id"), // معرف الحجز (إذا كانت معاملة حجز)
  withdrawalId: int("withdrawal_id"), // معرف طلب السحب
  description: text("description"),
  
  // الحالة
  status: mysqlEnum("status", ["pending", "completed", "failed", "cancelled"]).default("completed").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VendorTransaction = typeof vendorTransactions.$inferSelect;
export type InsertVendorTransaction = typeof vendorTransactions.$inferInsert;

/**
 * Withdrawal Requests table - طلبات السحب
 */
export const withdrawalRequests = mysqlTable("withdrawal_requests", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull(),
  
  // تفاصيل السحب
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  
  // معلومات الحساب البنكي (نسخة من وقت الطلب)
  bankName: varchar("bank_name", { length: 100 }).notNull(),
  bankAccountName: varchar("bank_account_name", { length: 255 }).notNull(),
  bankAccountNumber: varchar("bank_account_number", { length: 50 }).notNull(),
  bankIban: varchar("bank_iban", { length: 50 }),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",    // قيد الانتظار
    "processing", // قيد المعالجة
    "completed",  // مكتمل
    "rejected"    // مرفوض
  ]).default("pending").notNull(),
  
  // معلومات المعالجة
  processedBy: int("processed_by"), // معرف الأدمن الذي عالج الطلب
  processedAt: timestamp("processed_at"),
  rejectionReason: text("rejection_reason"),
  transactionReference: varchar("transaction_reference", { length: 100 }), // رقم مرجع التحويل
  
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;
export type InsertWithdrawalRequest = typeof withdrawalRequests.$inferInsert;


// ============================================
// تكامل iCal (Airbnb, Gathern, etc.)
// ============================================

/**
 * iCal Feeds table - روابط iCal للاستيراد من المنصات الخارجية
 */
export const icalFeeds = mysqlTable("ical_feeds", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // المورد
  serviceId: int("service_id"), // الخدمة (اختياري - null = جميع خدمات المورد)
  
  // معلومات الرابط
  name: varchar("name", { length: 100 }).notNull(), // اسم المنصة (Airbnb, Gathern, أخرى)
  feedUrl: text("feed_url").notNull(), // رابط iCal للاستيراد
  
  // حالة المزامنة
  isActive: boolean("is_active").default(true).notNull(),
  lastSyncAt: timestamp("last_sync_at"),
  lastSyncStatus: mysqlEnum("last_sync_status", ["success", "failed", "pending"]).default("pending"),
  lastSyncError: text("last_sync_error"),
  syncCount: int("sync_count").default(0), // عدد مرات المزامنة
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type IcalFeed = typeof icalFeeds.$inferSelect;
export type InsertIcalFeed = typeof icalFeeds.$inferInsert;

/**
 * iCal Blocked Dates table - التواريخ المحجوزة من المنصات الخارجية
 */
export const icalBlockedDates = mysqlTable("ical_blocked_dates", {
  id: int("id").autoincrement().primaryKey(),
  feedId: int("feed_id").notNull(), // رابط iCal المصدر
  serviceId: int("service_id").notNull(), // الخدمة المحجوزة
  
  // معلومات الحجز الخارجي
  externalUid: varchar("external_uid", { length: 255 }), // UID من ملف iCal
  summary: varchar("summary", { length: 500 }), // عنوان الحدث
  
  // التواريخ
  startDate: bigint("start_date", { mode: "number" }).notNull(), // Unix timestamp
  endDate: bigint("end_date", { mode: "number" }).notNull(), // Unix timestamp
  
  // الحالة
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type IcalBlockedDate = typeof icalBlockedDates.$inferSelect;
export type InsertIcalBlockedDate = typeof icalBlockedDates.$inferInsert;

/**
 * iCal Export Tokens table - رموز التصدير الفريدة لكل مورد/خدمة
 */
export const icalExportTokens = mysqlTable("ical_export_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // المورد
  serviceId: int("service_id"), // الخدمة (اختياري - null = جميع خدمات المورد)
  
  token: varchar("token", { length: 64 }).notNull().unique(), // رمز فريد للرابط
  
  isActive: boolean("is_active").default(true).notNull(),
  accessCount: int("access_count").default(0), // عدد مرات الوصول
  lastAccessAt: timestamp("last_access_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type IcalExportToken = typeof icalExportTokens.$inferSelect;
export type InsertIcalExportToken = typeof icalExportTokens.$inferInsert;


// ============================================
// بروفايلات احترافية متكاملة
// ============================================

/**
 * Vendor Profiles - بروفايل المورد التجاري الاحترافي
 */
export const vendorProfiles = mysqlTable("vendor_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(), // ربط مع جدول المستخدمين
  
  // البيانات التجارية الأساسية
  businessNameAr: varchar("business_name_ar", { length: 200 }).notNull(), // اسم المنشأة بالعربي
  businessNameEn: varchar("business_name_en", { length: 200 }), // اسم المنشأة بالإنجليزي
  businessType: mysqlEnum("business_type", [
    "individual", // فرد
    "establishment", // مؤسسة فردية
    "company", // شركة
    "nonprofit" // جمعية خيرية
  ]).default("individual").notNull(),
  
  // السجل التجاري
  commercialRegNumber: varchar("commercial_reg_number", { length: 20 }), // رقم السجل التجاري
  commercialRegExpiry: timestamp("commercial_reg_expiry"), // تاريخ انتهاء السجل
  commercialRegFile: text("commercial_reg_file"), // رابط ملف السجل
  
  // الرخصة البلدية
  municipalLicenseNumber: varchar("municipal_license_number", { length: 50 }),
  municipalLicenseExpiry: timestamp("municipal_license_expiry"),
  municipalLicenseFile: text("municipal_license_file"),
  
  // بيانات الاتصال التجارية
  businessPhone: varchar("business_phone", { length: 20 }),
  businessEmail: varchar("business_email", { length: 320 }),
  businessWebsite: varchar("business_website", { length: 500 }),
  
  // العنوان التجاري
  businessAddress: text("business_address"),
  businessCity: varchar("business_city", { length: 100 }),
  businessDistrict: varchar("business_district", { length: 100 }),
  businessPostalCode: varchar("business_postal_code", { length: 10 }),
  businessCountry: varchar("business_country", { length: 50 }).default("SA"),
  
  // الموقع الجغرافي
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // ساعات العمل (JSON)
  workingHours: json("working_hours").$type<{
    sunday?: { open: string; close: string; closed?: boolean };
    monday?: { open: string; close: string; closed?: boolean };
    tuesday?: { open: string; close: string; closed?: boolean };
    wednesday?: { open: string; close: string; closed?: boolean };
    thursday?: { open: string; close: string; closed?: boolean };
    friday?: { open: string; close: string; closed?: boolean };
    saturday?: { open: string; close: string; closed?: boolean };
  }>(),
  
  // وسائل التواصل الاجتماعي (JSON)
  socialMedia: json("social_media").$type<{
    instagram?: string;
    twitter?: string;
    snapchat?: string;
    tiktok?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
  }>(),
  
  // الشعار والهوية
  logo: text("logo"),
  coverImage: text("cover_image"),
  brandColors: json("brand_colors").$type<{
    primary?: string;
    secondary?: string;
  }>(),
  
  // نسبة اكتمال البروفايل
  completionPercentage: int("completion_percentage").default(0),
  
  // الحالة
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: int("verified_by"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorProfile = typeof vendorProfiles.$inferSelect;
export type InsertVendorProfile = typeof vendorProfiles.$inferInsert;

/**
 * Vendor Tax Settings - إعدادات ضريبة القيمة المضافة
 */
export const vendorTaxSettings = mysqlTable("vendor_tax_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  
  // التسجيل الضريبي
  isVatRegistered: boolean("is_vat_registered").default(false).notNull(),
  vatNumber: varchar("vat_number", { length: 15 }), // الرقم الضريبي (15 رقم)
  vatCertificateFile: text("vat_certificate_file"), // شهادة التسجيل الضريبي
  vatCertificateExpiry: timestamp("vat_certificate_expiry"),
  
  // إعدادات الضريبة
  vatRate: decimal("vat_rate", { precision: 5, scale: 2 }).default("15.00"), // نسبة الضريبة (15%)
  pricesIncludeVat: boolean("prices_include_vat").default(true), // الأسعار شاملة الضريبة
  
  // ZATCA Integration
  zatcaIntegrationEnabled: boolean("zatca_integration_enabled").default(false),
  zatcaDeviceId: varchar("zatca_device_id", { length: 100 }),
  zatcaSecurityToken: text("zatca_security_token"), // مشفر
  zatcaLastSyncAt: timestamp("zatca_last_sync_at"),
  
  // إعدادات الفاتورة
  invoicePrefix: varchar("invoice_prefix", { length: 10 }).default("INV"),
  invoiceNextNumber: int("invoice_next_number").default(1),
  invoiceNotes: text("invoice_notes"), // ملاحظات تظهر في كل فاتورة
  invoiceTerms: text("invoice_terms"), // شروط الدفع
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorTaxSettings = typeof vendorTaxSettings.$inferSelect;
export type InsertVendorTaxSettings = typeof vendorTaxSettings.$inferInsert;

/**
 * Vendor Bank Accounts - الحسابات البنكية للمورد
 */
export const vendorBankAccounts = mysqlTable("vendor_bank_accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  
  // معلومات البنك
  bankName: varchar("bank_name", { length: 100 }).notNull(),
  bankNameEn: varchar("bank_name_en", { length: 100 }),
  bankCode: varchar("bank_code", { length: 10 }), // رمز البنك (SWIFT/BIC)
  
  // معلومات الحساب
  accountHolderName: varchar("account_holder_name", { length: 200 }).notNull(),
  accountNumber: varchar("account_number", { length: 30 }),
  iban: varchar("iban", { length: 34 }).notNull(), // SA + 22 رقم
  
  // الحالة
  isPrimary: boolean("is_primary").default(false),
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorBankAccount = typeof vendorBankAccounts.$inferSelect;
export type InsertVendorBankAccount = typeof vendorBankAccounts.$inferInsert;

/**
 * Vendor Documents - وثائق المورد
 */
export const vendorDocuments = mysqlTable("vendor_documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  
  // نوع الوثيقة
  documentType: mysqlEnum("document_type", [
    "commercial_register", // السجل التجاري
    "municipal_license", // الرخصة البلدية
    "vat_certificate", // شهادة ضريبة القيمة المضافة
    "national_id", // الهوية الوطنية
    "freelance_certificate", // وثيقة العمل الحر
    "insurance_certificate", // شهادة التأمين
    "health_certificate", // الشهادة الصحية
    "civil_defense_certificate", // شهادة الدفاع المدني
    "other" // أخرى
  ]).notNull(),
  
  // معلومات الوثيقة
  documentName: varchar("document_name", { length: 200 }).notNull(),
  documentNumber: varchar("document_number", { length: 50 }),
  issueDate: timestamp("issue_date"),
  expiryDate: timestamp("expiry_date"),
  issuingAuthority: varchar("issuing_authority", { length: 200 }),
  
  // الملف
  fileUrl: text("file_url").notNull(),
  fileType: varchar("file_type", { length: 50 }), // pdf, jpg, png
  fileSize: int("file_size"), // بالبايت
  
  // الحالة
  status: mysqlEnum("status", ["pending", "approved", "rejected", "expired"]).default("pending").notNull(),
  rejectionReason: text("rejection_reason"),
  reviewedBy: int("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorDocument = typeof vendorDocuments.$inferSelect;
export type InsertVendorDocument = typeof vendorDocuments.$inferInsert;

/**
 * Vendor Integrations - تكاملات المورد مع المنصات الخارجية
 */
export const vendorIntegrations = mysqlTable("vendor_integrations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  
  // نوع التكامل
  integrationType: mysqlEnum("integration_type", [
    "accounting_qoyod", // قيود
    "accounting_daftra", // دفترة
    "accounting_wafeq", // وافق
    "payment_moyasar", // ميسر
    "payment_tap", // تاب
    "payment_hyperpay", // هايبر باي
    "sms_unifonic", // يونيفونك
    "whatsapp_business", // واتساب للأعمال
    "google_calendar", // تقويم جوجل
    "zapier", // زابير
    "other"
  ]).notNull(),
  
  // معلومات التكامل
  integrationName: varchar("integration_name", { length: 100 }).notNull(),
  
  // بيانات الاعتماد (مشفرة)
  credentials: text("credentials"), // JSON مشفر
  
  // إعدادات التكامل
  settings: json("settings").$type<Record<string, any>>(),
  
  // الحالة
  isActive: boolean("is_active").default(true).notNull(),
  lastSyncAt: timestamp("last_sync_at"),
  lastSyncStatus: mysqlEnum("last_sync_status", ["success", "failed", "pending"]),
  lastSyncError: text("last_sync_error"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorIntegration = typeof vendorIntegrations.$inferSelect;
export type InsertVendorIntegration = typeof vendorIntegrations.$inferInsert;

/**
 * Customer Profiles - بروفايل العميل الاحترافي
 */
export const customerProfiles = mysqlTable("customer_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  
  // البيانات الشخصية
  fullNameAr: varchar("full_name_ar", { length: 200 }),
  fullNameEn: varchar("full_name_en", { length: 200 }),
  gender: mysqlEnum("gender", ["male", "female"]),
  dateOfBirth: timestamp("date_of_birth"),
  nationalId: varchar("national_id", { length: 10 }), // رقم الهوية
  
  // بيانات الاتصال
  secondaryPhone: varchar("secondary_phone", { length: 20 }),
  whatsappNumber: varchar("whatsapp_number", { length: 20 }),
  
  // التفضيلات
  preferredLanguage: mysqlEnum("preferred_language", ["ar", "en"]).default("ar"),
  preferredContactMethod: mysqlEnum("preferred_contact_method", ["phone", "whatsapp", "email", "sms"]).default("whatsapp"),
  
  // إعدادات الإشعارات
  notificationSettings: json("notification_settings").$type<{
    bookingConfirmation?: boolean;
    bookingReminders?: boolean;
    promotions?: boolean;
    newsletter?: boolean;
  }>(),
  
  // نسبة اكتمال البروفايل
  completionPercentage: int("completion_percentage").default(0),
  
  // الملاحظات (للأدمن)
  internalNotes: text("internal_notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CustomerProfile = typeof customerProfiles.$inferSelect;
export type InsertCustomerProfile = typeof customerProfiles.$inferInsert;

/**
 * Customer Addresses - عناوين العميل
 */
export const customerAddresses = mysqlTable("customer_addresses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  
  // نوع العنوان
  addressType: mysqlEnum("address_type", ["home", "work", "event", "other"]).default("home").notNull(),
  addressLabel: varchar("address_label", { length: 100 }), // تسمية مخصصة
  
  // العنوان
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2"),
  city: varchar("city", { length: 100 }).notNull(),
  district: varchar("district", { length: 100 }),
  postalCode: varchar("postal_code", { length: 10 }),
  country: varchar("country", { length: 50 }).default("SA"),
  
  // الموقع الجغرافي
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // تعليمات التوصيل
  deliveryInstructions: text("delivery_instructions"),
  
  // الحالة
  isPrimary: boolean("is_primary").default(false),
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CustomerAddress = typeof customerAddresses.$inferSelect;
export type InsertCustomerAddress = typeof customerAddresses.$inferInsert;

/**
 * Customer Preferences - تفضيلات العميل للمناسبات
 */
export const customerPreferences = mysqlTable("customer_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  
  // تفضيلات المناسبات
  preferredEventTypes: json("preferred_event_types").$type<string[]>(), // أنواع المناسبات المفضلة
  preferredVendors: json("preferred_vendors").$type<number[]>(), // الموردين المفضلين
  preferredCities: json("preferred_cities").$type<string[]>(), // المدن المفضلة
  
  // نطاق الميزانية
  budgetRangeMin: decimal("budget_range_min", { precision: 10, scale: 2 }),
  budgetRangeMax: decimal("budget_range_max", { precision: 10, scale: 2 }),
  
  // تفضيلات الأسلوب
  stylePreferences: json("style_preferences").$type<{
    colors?: string[];
    themes?: string[];
    atmosphere?: string; // formal, casual, luxury
  }>(),
  
  // قيود غذائية
  dietaryRestrictions: json("dietary_restrictions").$type<string[]>(),
  
  // ملاحظات خاصة
  specialRequirements: text("special_requirements"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CustomerPreference = typeof customerPreferences.$inferSelect;
export type InsertCustomerPreference = typeof customerPreferences.$inferInsert;

/**
 * Tax Invoices - الفواتير الضريبية المتوافقة مع ZATCA
 */
export const taxInvoices = mysqlTable("tax_invoices", {
  id: int("id").autoincrement().primaryKey(),
  
  // رقم الفاتورة
  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),
  
  // الأطراف
  vendorId: int("vendor_id").notNull(), // المورد (البائع)
  customerId: int("customer_id").notNull(), // العميل (المشتري)
  bookingId: int("booking_id"), // الحجز المرتبط (اختياري)
  
  // نوع الفاتورة
  invoiceType: mysqlEnum("invoice_type", [
    "standard", // فاتورة عادية
    "simplified", // فاتورة مبسطة
    "credit_note", // إشعار دائن
    "debit_note" // إشعار مدين
  ]).default("simplified").notNull(),
  
  // المبالغ
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(), // المجموع قبل الضريبة
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default("0.00"),
  vatRate: decimal("vat_rate", { precision: 5, scale: 2 }).default("15.00"),
  vatAmount: decimal("vat_amount", { precision: 10, scale: 2 }).notNull(), // مبلغ الضريبة
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // الإجمالي شامل الضريبة
  
  // العملة
  currency: varchar("currency", { length: 3 }).default("SAR"),
  
  // التواريخ
  issueDate: timestamp("issue_date").defaultNow().notNull(),
  dueDate: timestamp("due_date"),
  
  // حالة الدفع
  paymentStatus: mysqlEnum("payment_status", [
    "pending", // في الانتظار
    "paid", // مدفوعة
    "partial", // مدفوعة جزئياً
    "overdue", // متأخرة
    "cancelled", // ملغاة
    "refunded" // مستردة
  ]).default("pending").notNull(),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0.00"),
  paidAt: timestamp("paid_at"),
  
  // بيانات ZATCA
  zatcaQrCode: text("zatca_qr_code"), // رمز QR للفاتورة الإلكترونية
  zatcaInvoiceHash: varchar("zatca_invoice_hash", { length: 64 }),
  zatcaSubmittedAt: timestamp("zatca_submitted_at"),
  zatcaStatus: mysqlEnum("zatca_status", ["pending", "submitted", "accepted", "rejected"]),
  
  // البنود (JSON)
  lineItems: json("line_items").$type<Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    vatRate?: number;
    vatAmount?: number;
  }>>(),
  
  // ملاحظات
  notes: text("notes"),
  terms: text("terms"),
  
  // ملف PDF
  pdfUrl: text("pdf_url"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TaxInvoice = typeof taxInvoices.$inferSelect;
export type InsertTaxInvoice = typeof taxInvoices.$inferInsert;


// ============================================
// نظام الصفحة الخارجية للمورد (Vendor Microsite)
// ============================================

/**
 * Vendor Microsite Settings - إعدادات الصفحة الخارجية للمورد
 */
export const vendorMicrosites = mysqlTable("vendor_microsites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  facilityId: int("facility_id").notNull(),
  
  // الرابط المختصر
  slug: varchar("slug", { length: 50 }).notNull().unique(), // /b/{slug}
  
  // المحتوى
  displayName: varchar("display_name", { length: 200 }),
  description: text("description"),
  shortDescription: varchar("short_description", { length: 300 }),
  
  // الصور
  logoUrl: text("logo_url"),
  coverUrl: text("cover_url"),
  galleryUrls: json("gallery_urls").$type<string[]>(),
  
  // معلومات التواصل
  whatsappNumber: varchar("whatsapp_number", { length: 20 }),
  phoneNumber: varchar("phone_number", { length: 20 }),
  email: varchar("email", { length: 320 }),
  
  // المدن المغطاة
  coveredCities: json("covered_cities").$type<string[]>(),
  
  // السياسات
  cancellationPolicy: text("cancellation_policy"),
  depositPercentage: int("deposit_percentage").default(50), // نسبة العربون
  preparationTime: int("preparation_time").default(24), // وقت التحضير بالساعات
  
  // إعدادات التذكيرات
  reminderSettings: json("reminder_settings").$type<Array<{
    value: number;
    unit: "minutes" | "hours" | "days";
    channel: "sms" | "whatsapp" | "email";
  }>>(),
  
  // إعدادات الحجز
  autoAcceptBookings: boolean("auto_accept_bookings").default(false),
  maxDailyBookings: int("max_daily_bookings").default(10),
  workingHours: json("working_hours").$type<{
    [day: string]: { start: string; end: string; isOpen: boolean };
  }>(),
  holidays: json("holidays").$type<string[]>(), // تواريخ الإجازات
  
  // حالة النشر
  status: mysqlEnum("status", ["draft", "published", "paused"]).default("draft").notNull(),
  publishedAt: timestamp("published_at"),
  
  // شارة الثقة
  isVerified: boolean("is_verified").default(false),
  verifiedAt: timestamp("verified_at"),
  
  // QR Code
  qrCodeUrl: text("qr_code_url"),
  
  // إحصائيات
  totalViews: int("total_views").default(0),
  totalBookings: int("total_bookings").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorMicrosite = typeof vendorMicrosites.$inferSelect;
export type InsertVendorMicrosite = typeof vendorMicrosites.$inferInsert;

/**
 * Vendor Microsite Services - الخدمات المعروضة في الصفحة الخارجية
 */
export const micrositeServices = mysqlTable("microsite_services", {
  id: int("id").autoincrement().primaryKey(),
  micrositeId: int("microsite_id").notNull(),
  serviceId: int("service_id").notNull(), // ربط بالخدمة الأصلية
  
  // ترتيب العرض
  sortOrder: int("sort_order").default(0),
  isVisible: boolean("is_visible").default(true),
  
  // تخصيص العرض
  customName: varchar("custom_name", { length: 200 }),
  customDescription: text("custom_description"),
  customPrice: decimal("custom_price", { precision: 10, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type MicrositeService = typeof micrositeServices.$inferSelect;
export type InsertMicrositeService = typeof micrositeServices.$inferInsert;

// ============================================
// نظام الحجوزات الخارجية (External Bookings)
// ============================================

/**
 * External Bookings - الحجوزات من مصادر خارجية
 */
export const externalBookings = mysqlTable("external_bookings", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull(),
  facilityId: int("facility_id").notNull(),
  
  // مصدر الحجز
  source: mysqlEnum("source", [
    "qr",           // من QR Code
    "bio",          // من Bio Link (Instagram/TikTok)
    "link",         // من رابط مباشر
    "manual",       // إدخال يدوي
    "whatsapp",     // من واتساب
    "phone",        // من اتصال هاتفي
    "instagram",    // من إنستغرام
    "previous_client", // عميل سابق
    "other_platform"   // منصة أخرى
  ]).notNull(),
  
  // بيانات العميل
  customerName: varchar("customer_name", { length: 200 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  customerEmail: varchar("customer_email", { length: 320 }),
  customerId: int("customer_id"), // إذا كان مسجل في النظام
  
  // تفاصيل الحجز
  serviceId: int("service_id"),
  serviceName: varchar("service_name", { length: 200 }),
  
  // التاريخ والوقت
  bookingDate: timestamp("booking_date").notNull(),
  startTime: varchar("start_time", { length: 10 }), // HH:mm
  endTime: varchar("end_time", { length: 10 }),
  
  // المبالغ
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  depositAmount: decimal("deposit_amount", { precision: 10, scale: 2 }).default("0.00"),
  depositPaid: boolean("deposit_paid").default(false),
  depositPaidAt: timestamp("deposit_paid_at"),
  
  // رسوم المسافة
  distanceFee: decimal("distance_fee", { precision: 10, scale: 2 }).default("0.00"),
  distanceKm: decimal("distance_km", { precision: 6, scale: 2 }),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",      // في الانتظار
    "confirmed",    // مؤكد
    "in_progress",  // قيد التنفيذ
    "completed",    // مكتمل
    "cancelled",    // ملغي
    "no_show"       // لم يحضر
  ]).default("pending").notNull(),
  
  // ملاحظات
  notes: text("notes"),
  internalNotes: text("internal_notes"), // ملاحظات داخلية للمورد
  
  // ربط بالحجز الداخلي (إذا تم تحويله)
  internalBookingId: int("internal_booking_id"),
  
  // الفاتورة
  invoiceId: int("invoice_id"),
  invoiceSentAt: timestamp("invoice_sent_at"),
  invoiceSentVia: varchar("invoice_sent_via", { length: 20 }), // whatsapp, email
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ExternalBooking = typeof externalBookings.$inferSelect;
export type InsertExternalBooking = typeof externalBookings.$inferInsert;

// ============================================
// نظام تسعير المسافة (Distance Pricing)
// ============================================

/**
 * Distance Pricing Settings - إعدادات تسعير المسافة
 */
export const distancePricingSettings = mysqlTable("distance_pricing_settings", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull().unique(),
  
  // هل مفعل
  isEnabled: boolean("is_enabled").default(false),
  
  // نقطة الانطلاق
  originAddress: text("origin_address"),
  originLat: decimal("origin_lat", { precision: 10, scale: 8 }),
  originLng: decimal("origin_lng", { precision: 11, scale: 8 }),
  originCity: varchar("origin_city", { length: 100 }),
  
  // المسافة المجانية
  freeDistanceKm: decimal("free_distance_km", { precision: 6, scale: 2 }).default("0.00"),
  
  // شرائح التسعير
  pricingTiers: json("pricing_tiers").$type<Array<{
    fromKm: number;
    toKm: number;
    pricePerKm: number;
    fixedPrice?: number; // سعر ثابت للشريحة
  }>>(),
  
  // الحد الأقصى للمسافة
  maxDistanceKm: decimal("max_distance_km", { precision: 6, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type DistancePricingSetting = typeof distancePricingSettings.$inferSelect;
export type InsertDistancePricingSetting = typeof distancePricingSettings.$inferInsert;

// ============================================
// سجل الرسائل (Message Log)
// ============================================

/**
 * Message Log - سجل جميع الرسائل المرسلة
 */
export const messageLogs = mysqlTable("message_logs", {
  id: int("id").autoincrement().primaryKey(),
  
  // المرسل والمستقبل
  vendorId: int("vendor_id"),
  recipientPhone: varchar("recipient_phone", { length: 20 }),
  recipientEmail: varchar("recipient_email", { length: 320 }),
  
  // نوع الرسالة
  messageType: mysqlEnum("message_type", [
    "booking_confirmation",  // تأكيد الحجز
    "booking_reminder",      // تذكير بالحجز
    "invoice",              // فاتورة
    "payment_confirmation", // تأكيد الدفع
    "cancellation",         // إلغاء
    "custom"                // رسالة مخصصة
  ]).notNull(),
  
  // القناة
  channel: mysqlEnum("channel", ["sms", "whatsapp", "email"]).notNull(),
  
  // المحتوى
  subject: varchar("subject", { length: 200 }),
  content: text("content").notNull(),
  
  // الحالة
  status: mysqlEnum("status", ["pending", "sent", "delivered", "failed"]).default("pending").notNull(),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failureReason: text("failure_reason"),
  
  // مرجع
  bookingId: int("booking_id"),
  externalBookingId: int("external_booking_id"),
  invoiceId: int("invoice_id"),
  
  // معرف خارجي (من مزود الخدمة)
  externalMessageId: varchar("external_message_id", { length: 100 }),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type MessageLog = typeof messageLogs.$inferSelect;
export type InsertMessageLog = typeof messageLogs.$inferInsert;

// ============================================
// إحصائيات مصادر الحجوزات (Booking Source Analytics)
// ============================================

/**
 * Booking Source Stats - إحصائيات مصادر الحجوزات
 */
export const bookingSourceStats = mysqlTable("booking_source_stats", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull(),
  
  // الفترة
  periodType: mysqlEnum("period_type", ["daily", "weekly", "monthly"]).notNull(),
  periodStart: timestamp("period_start").notNull(),
  
  // الإحصائيات حسب المصدر
  sourceStats: json("source_stats").$type<{
    qr: { views: number; bookings: number; revenue: number };
    bio: { views: number; bookings: number; revenue: number };
    link: { views: number; bookings: number; revenue: number };
    manual: { bookings: number; revenue: number };
    whatsapp: { bookings: number; revenue: number };
    phone: { bookings: number; revenue: number };
    instagram: { bookings: number; revenue: number };
    other: { bookings: number; revenue: number };
  }>(),
  
  // الإجماليات
  totalViews: int("total_views").default(0),
  totalBookings: int("total_bookings").default(0),
  totalRevenue: decimal("total_revenue", { precision: 12, scale: 2 }).default("0.00"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BookingSourceStat = typeof bookingSourceStats.$inferSelect;
export type InsertBookingSourceStat = typeof bookingSourceStats.$inferInsert;


// ============================================
// نظام العربون والدفعات الجزئية (Deposit System)
// ============================================

/**
 * Vendor Deposit Settings - إعدادات العربون للمورد
 */
export const vendorDepositSettings = mysqlTable("vendor_deposit_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(),
  
  // هل مفعل
  isEnabled: boolean("is_enabled").default(false).notNull(),
  
  // نسبة العربون
  depositPercentage: int("deposit_percentage").default(25).notNull(), // 10, 25, 50, 100
  
  // خيارات مخصصة
  allowCustomPercentage: boolean("allow_custom_percentage").default(false),
  minPercentage: int("min_percentage").default(10),
  maxPercentage: int("max_percentage").default(50),
  
  // موعد سداد المتبقي
  remainingDueType: mysqlEnum("remaining_due_type", [
    "before_event", // قبل الموعد بأيام
    "on_arrival", // عند الحضور
    "after_event", // بعد الموعد
    "custom" // تاريخ مخصص
  ]).default("before_event").notNull(),
  remainingDueDays: int("remaining_due_days").default(3), // عدد الأيام قبل الموعد
  
  // طرق دفع المتبقي المسموحة
  allowOnlinePayment: boolean("allow_online_payment").default(true),
  allowCashPayment: boolean("allow_cash_payment").default(true),
  allowBankTransfer: boolean("allow_bank_transfer").default(true),
  
  // سياسة استرداد العربون
  refundPolicy: mysqlEnum("refund_policy", [
    "full_refund", // استرداد كامل
    "partial_refund", // استرداد جزئي
    "no_refund" // بدون استرداد
  ]).default("partial_refund").notNull(),
  refundPercentage: int("refund_percentage").default(50), // نسبة الاسترداد
  refundDeadlineDays: int("refund_deadline_days").default(7), // آخر موعد للاسترداد قبل الحدث
  
  // إشعارات
  sendReminderBeforeDue: boolean("send_reminder_before_due").default(true),
  reminderDaysBefore: int("reminder_days_before").default(2), // إرسال تذكير قبل موعد السداد
  
  // ملاحظات تظهر للعميل
  depositTerms: text("deposit_terms"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorDepositSetting = typeof vendorDepositSettings.$inferSelect;
export type InsertVendorDepositSetting = typeof vendorDepositSettings.$inferInsert;

/**
 * Payment Installments - الدفعات المتعددة
 */
export const paymentInstallments = mysqlTable("payment_installments", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("booking_id").notNull(),
  externalBookingId: int("external_booking_id"), // للحجوزات الخارجية
  
  // نوع الدفعة
  installmentType: mysqlEnum("installment_type", [
    "deposit", // عربون
    "remaining", // المتبقي
    "partial", // دفعة جزئية
    "full" // دفع كامل
  ]).notNull(),
  
  // المبلغ
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("SAR"),
  
  // موعد الاستحقاق
  dueDate: timestamp("due_date"),
  
  // حالة الدفع
  status: mysqlEnum("status", [
    "pending", // في الانتظار
    "paid", // مدفوعة
    "overdue", // متأخرة
    "cancelled", // ملغاة
    "refunded" // مستردة
  ]).default("pending").notNull(),
  
  // تفاصيل الدفع
  paidAt: timestamp("paid_at"),
  paymentMethod: mysqlEnum("payment_method", ["stripe", "cash", "bank_transfer", "other"]),
  paymentReference: varchar("payment_reference", { length: 100 }), // Stripe Payment Intent ID أو رقم التحويل
  
  // للدفع النقدي/التحويل
  receivedBy: int("received_by"), // userId الذي استلم الدفعة
  receiptUrl: text("receipt_url"), // صورة إيصال التحويل
  
  // الاسترداد
  refundedAt: timestamp("refunded_at"),
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
  refundReason: text("refund_reason"),
  
  // ملاحظات
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PaymentInstallment = typeof paymentInstallments.$inferSelect;
export type InsertPaymentInstallment = typeof paymentInstallments.$inferInsert;

/**
 * Payment Reminders - تذكيرات الدفع
 */
export const paymentReminders = mysqlTable("payment_reminders", {
  id: int("id").autoincrement().primaryKey(),
  installmentId: int("installment_id").notNull(),
  bookingId: int("booking_id").notNull(),
  
  // نوع التذكير
  reminderType: mysqlEnum("reminder_type", [
    "upcoming", // موعد قريب
    "due_today", // مستحق اليوم
    "overdue" // متأخر
  ]).notNull(),
  
  // القناة
  channel: mysqlEnum("channel", ["sms", "whatsapp", "email", "push"]).notNull(),
  
  // الحالة
  scheduledAt: timestamp("scheduled_at").notNull(),
  sentAt: timestamp("sent_at"),
  status: mysqlEnum("status", ["scheduled", "sent", "failed", "cancelled"]).default("scheduled").notNull(),
  
  // رسالة مخصصة
  customMessage: text("custom_message"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PaymentReminder = typeof paymentReminders.$inferSelect;
export type InsertPaymentReminder = typeof paymentReminders.$inferInsert;


// ============================================
// نظام الأدمن المتقدم (Advanced Admin System)
// ============================================

/**
 * Admin Roles - أدوار المسؤولين
 */
export const adminRoles = mysqlTable("admin_roles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  description: text("description"),
  
  // الصلاحيات (JSON)
  permissions: json("permissions").$type<{
    // إدارة الموردين
    vendors_view?: boolean;
    vendors_create?: boolean;
    vendors_edit?: boolean;
    vendors_delete?: boolean;
    vendors_approve?: boolean;
    vendors_suspend?: boolean;
    
    // إدارة الاشتراكات
    subscriptions_view?: boolean;
    subscriptions_create?: boolean;
    subscriptions_edit?: boolean;
    subscriptions_cancel?: boolean;
    subscriptions_extend?: boolean;
    
    // إدارة الخدمات
    services_view?: boolean;
    services_approve?: boolean;
    services_edit?: boolean;
    services_delete?: boolean;
    services_feature?: boolean;
    
    // إدارة المالية
    finance_view?: boolean;
    finance_withdrawals?: boolean;
    finance_refunds?: boolean;
    finance_commissions?: boolean;
    
    // إدارة التقارير
    reports_view?: boolean;
    reports_export?: boolean;
    
    // إدارة النظام
    settings_view?: boolean;
    settings_edit?: boolean;
    
    // إدارة المستخدمين
    users_view?: boolean;
    users_edit?: boolean;
    users_delete?: boolean;
    
    // إدارة الشكاوى
    complaints_view?: boolean;
    complaints_resolve?: boolean;
    
    // إدارة التقييمات
    reviews_view?: boolean;
    reviews_moderate?: boolean;
    reviews_delete?: boolean;
    
    // إدارة الإشعارات
    notifications_send?: boolean;
    notifications_broadcast?: boolean;
    
    // سجل النشاط
    audit_view?: boolean;
    
    // إدارة المسؤولين
    admins_manage?: boolean;
  }>(),
  
  isSystem: boolean("is_system").default(false), // دور نظامي لا يمكن حذفه
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AdminRole = typeof adminRoles.$inferSelect;
export type InsertAdminRole = typeof adminRoles.$inferInsert;

/**
 * Admin Users - المسؤولين
 */
export const adminUsers = mysqlTable("admin_users", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique(), // ربط بجدول users
  roleId: int("role_id").notNull(), // الدور
  
  // معلومات إضافية
  department: varchar("department", { length: 100 }),
  jobTitle: varchar("job_title", { length: 100 }),
  
  // إعدادات الإشعارات
  notifyOnNewVendor: boolean("notify_on_new_vendor").default(true),
  notifyOnWithdrawal: boolean("notify_on_withdrawal").default(true),
  notifyOnComplaint: boolean("notify_on_complaint").default(true),
  
  // الحالة
  isActive: boolean("is_active").default(true),
  lastActiveAt: timestamp("last_active_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = typeof adminUsers.$inferInsert;

/**
 * Vendor Approval Requests - طلبات الموافقة على الموردين
 */
export const vendorApprovalRequests = mysqlTable("vendor_approval_requests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // المورد المتقدم
  facilityId: int("facility_id"), // المنشأة إن وجدت
  
  // نوع الطلب
  requestType: mysqlEnum("request_type", [
    "new_registration", // تسجيل جديد
    "reactivation", // إعادة تفعيل
    "upgrade", // ترقية الباقة
    "verification" // طلب توثيق
  ]).notNull(),
  
  // البيانات المقدمة
  businessName: varchar("business_name", { length: 255 }),
  businessType: varchar("business_type", { length: 100 }),
  commercialRegister: varchar("commercial_register", { length: 50 }),
  taxNumber: varchar("tax_number", { length: 50 }),
  city: varchar("city", { length: 100 }),
  
  // المستندات (JSON)
  documents: json("documents").$type<Array<{
    type: string;
    url: string;
    name: string;
    uploadedAt: string;
  }>>(),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending", // قيد الانتظار
    "under_review", // قيد المراجعة
    "approved", // موافق عليه
    "rejected", // مرفوض
    "needs_info" // يحتاج معلومات إضافية
  ]).default("pending").notNull(),
  
  // المراجعة
  reviewedBy: int("reviewed_by"), // الأدمن الذي راجع
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  rejectionReason: text("rejection_reason"),
  
  // الأولوية
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorApprovalRequest = typeof vendorApprovalRequests.$inferSelect;
export type InsertVendorApprovalRequest = typeof vendorApprovalRequests.$inferInsert;

/**
 * Service Approval Queue - قائمة انتظار الموافقة على الخدمات
 */
export const serviceApprovalQueue = mysqlTable("service_approval_queue", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  vendorId: int("vendor_id").notNull(),
  
  // نوع الطلب
  requestType: mysqlEnum("request_type", [
    "new_service", // خدمة جديدة
    "update", // تحديث
    "reactivation" // إعادة تفعيل
  ]).notNull(),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",
    "under_review",
    "approved",
    "rejected",
    "needs_changes"
  ]).default("pending").notNull(),
  
  // المراجعة
  reviewedBy: int("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  rejectionReason: text("rejection_reason"),
  
  // التغييرات المطلوبة
  requestedChanges: json("requested_changes").$type<Array<{
    field: string;
    issue: string;
    suggestion?: string;
  }>>(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceApprovalQueue = typeof serviceApprovalQueue.$inferSelect;
export type InsertServiceApprovalQueue = typeof serviceApprovalQueue.$inferInsert;

/**
 * Complaints - الشكاوى والنزاعات
 */
export const complaints = mysqlTable("complaints", {
  id: int("id").autoincrement().primaryKey(),
  
  // الأطراف
  complainantId: int("complainant_id").notNull(), // المشتكي
  complainantType: mysqlEnum("complainant_type", ["customer", "vendor"]).notNull(),
  againstId: int("against_id").notNull(), // المشتكى ضده
  againstType: mysqlEnum("against_type", ["customer", "vendor", "platform"]).notNull(),
  
  // الحجز المرتبط
  bookingId: int("booking_id"),
  serviceId: int("service_id"),
  
  // تفاصيل الشكوى
  category: mysqlEnum("category", [
    "service_quality", // جودة الخدمة
    "payment_issue", // مشكلة دفع
    "no_show", // عدم الحضور
    "late_arrival", // تأخر
    "damage", // ضرر
    "fraud", // احتيال
    "communication", // تواصل
    "cancellation", // إلغاء
    "other" // أخرى
  ]).notNull(),
  
  subject: varchar("subject", { length: 255 }).notNull(),
  description: text("description").notNull(),
  
  // المرفقات
  attachments: json("attachments").$type<Array<{
    type: string;
    url: string;
    name: string;
  }>>(),
  
  // الحالة
  status: mysqlEnum("status", [
    "open", // مفتوحة
    "in_progress", // قيد المعالجة
    "awaiting_response", // بانتظار رد
    "escalated", // مصعّدة
    "resolved", // محلولة
    "closed" // مغلقة
  ]).default("open").notNull(),
  
  // الأولوية
  priority: mysqlEnum("priority", ["low", "normal", "high", "critical"]).default("normal"),
  
  // المعالجة
  assignedTo: int("assigned_to"), // الأدمن المسؤول
  assignedAt: timestamp("assigned_at"),
  
  // القرار
  resolution: mysqlEnum("resolution", [
    "favor_complainant", // لصالح المشتكي
    "favor_defendant", // لصالح المشتكى ضده
    "mutual_agreement", // اتفاق متبادل
    "no_action", // لا إجراء
    "refund_issued", // تم الاسترداد
    "warning_issued", // تم إصدار تحذير
    "account_suspended" // تم تعليق الحساب
  ]),
  resolutionNotes: text("resolution_notes"),
  resolvedBy: int("resolved_by"),
  resolvedAt: timestamp("resolved_at"),
  
  // SLA
  slaDeadline: timestamp("sla_deadline"),
  slaBreached: boolean("sla_breached").default(false),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = typeof complaints.$inferInsert;

/**
 * Complaint Messages - رسائل الشكاوى
 */
export const complaintMessages = mysqlTable("complaint_messages", {
  id: int("id").autoincrement().primaryKey(),
  complaintId: int("complaint_id").notNull(),
  
  senderId: int("sender_id").notNull(),
  senderType: mysqlEnum("sender_type", ["complainant", "defendant", "admin", "system"]).notNull(),
  
  message: text("message").notNull(),
  
  // المرفقات
  attachments: json("attachments").$type<Array<{
    type: string;
    url: string;
    name: string;
  }>>(),
  
  isInternal: boolean("is_internal").default(false), // ملاحظة داخلية للأدمن فقط
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ComplaintMessage = typeof complaintMessages.$inferSelect;
export type InsertComplaintMessage = typeof complaintMessages.$inferInsert;

/**
 * System Settings - إعدادات النظام
 */
export const systemSettings = mysqlTable("system_settings", {
  id: int("id").autoincrement().primaryKey(),
  
  // المفتاح والقيمة
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: text("setting_value"),
  settingType: mysqlEnum("setting_type", ["string", "number", "boolean", "json"]).default("string"),
  
  // التصنيف
  category: varchar("category", { length: 50 }).notNull(), // general, payment, notification, etc.
  
  // الوصف
  label: varchar("label", { length: 255 }),
  labelAr: varchar("label_ar", { length: 255 }),
  description: text("description"),
  
  // القيود
  isEditable: boolean("is_editable").default(true),
  isPublic: boolean("is_public").default(false), // هل يظهر للمستخدمين
  
  // آخر تعديل
  lastModifiedBy: int("last_modified_by"),
  lastModifiedAt: timestamp("last_modified_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;

/**
 * Broadcast Messages - الرسائل الجماعية
 */
export const broadcastMessages = mysqlTable("broadcast_messages", {
  id: int("id").autoincrement().primaryKey(),
  
  // المرسل
  sentBy: int("sent_by").notNull(),
  
  // الهدف
  targetAudience: mysqlEnum("target_audience", [
    "all_users",
    "all_vendors",
    "all_customers",
    "active_vendors",
    "inactive_vendors",
    "premium_vendors",
    "custom_segment"
  ]).notNull(),
  
  // الشريحة المخصصة
  customSegment: json("custom_segment").$type<{
    cities?: string[];
    categories?: number[];
    subscriptionPlans?: number[];
    minBookings?: number;
    maxBookings?: number;
    registeredAfter?: string;
    registeredBefore?: string;
  }>(),
  
  // المحتوى
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  
  // القنوات
  channels: json("channels").$type<{
    inApp?: boolean;
    sms?: boolean;
    email?: boolean;
    whatsapp?: boolean;
    push?: boolean;
  }>(),
  
  // الجدولة
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  
  // الإحصائيات
  totalRecipients: int("total_recipients").default(0),
  deliveredCount: int("delivered_count").default(0),
  readCount: int("read_count").default(0),
  clickCount: int("click_count").default(0),
  
  // الحالة
  status: mysqlEnum("status", [
    "draft",
    "scheduled",
    "sending",
    "sent",
    "cancelled",
    "failed"
  ]).default("draft").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type BroadcastMessage = typeof broadcastMessages.$inferSelect;
export type InsertBroadcastMessage = typeof broadcastMessages.$inferInsert;

/**
 * Admin Activity Log - سجل نشاط المسؤولين
 */
export const adminActivityLog = mysqlTable("admin_activity_log", {
  id: int("id").autoincrement().primaryKey(),
  
  adminId: int("admin_id").notNull(),
  
  // نوع النشاط
  activityType: varchar("activity_type", { length: 100 }).notNull(),
  activityCategory: varchar("activity_category", { length: 50 }).notNull(),
  
  // التفاصيل
  description: text("description").notNull(),
  
  // الكيان المتأثر
  entityType: varchar("entity_type", { length: 50 }), // user, vendor, service, booking, etc.
  entityId: int("entity_id"),
  
  // البيانات
  oldData: json("old_data").$type<Record<string, any>>(),
  newData: json("new_data").$type<Record<string, any>>(),
  
  // معلومات الجلسة
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AdminActivityLog = typeof adminActivityLog.$inferSelect;
export type InsertAdminActivityLog = typeof adminActivityLog.$inferInsert;

/**
 * Commission Settings - إعدادات العمولات
 */
export const commissionSettings = mysqlTable("commission_settings", {
  id: int("id").autoincrement().primaryKey(),
  
  // نوع العمولة
  commissionType: mysqlEnum("commission_type", [
    "global", // عمولة عامة
    "category", // حسب الفئة
    "vendor", // حسب المورد
    "subscription_plan" // حسب باقة الاشتراك
  ]).notNull(),
  
  // المرجع
  categoryId: int("category_id"),
  vendorId: int("vendor_id"),
  subscriptionPlanId: int("subscription_plan_id"),
  
  // نسبة العمولة
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).notNull(), // النسبة المئوية
  
  // حدود
  minCommission: decimal("min_commission", { precision: 10, scale: 2 }), // الحد الأدنى
  maxCommission: decimal("max_commission", { precision: 10, scale: 2 }), // الحد الأقصى
  
  // الفترة
  validFrom: timestamp("valid_from"),
  validUntil: timestamp("valid_until"),
  
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CommissionSetting = typeof commissionSettings.$inferSelect;
export type InsertCommissionSetting = typeof commissionSettings.$inferInsert;

/**
 * Platform Statistics - إحصائيات المنصة
 */
export const platformStatistics = mysqlTable("platform_statistics", {
  id: int("id").autoincrement().primaryKey(),
  
  // الفترة
  periodType: mysqlEnum("period_type", ["daily", "weekly", "monthly", "yearly"]).notNull(),
  periodDate: timestamp("period_date").notNull(),
  
  // إحصائيات المستخدمين
  totalUsers: int("total_users").default(0),
  newUsers: int("new_users").default(0),
  activeUsers: int("active_users").default(0),
  
  // إحصائيات الموردين
  totalVendors: int("total_vendors").default(0),
  newVendors: int("new_vendors").default(0),
  activeVendors: int("active_vendors").default(0),
  verifiedVendors: int("verified_vendors").default(0),
  
  // إحصائيات الخدمات
  totalServices: int("total_services").default(0),
  newServices: int("new_services").default(0),
  activeServices: int("active_services").default(0),
  
  // إحصائيات الحجوزات
  totalBookings: int("total_bookings").default(0),
  completedBookings: int("completed_bookings").default(0),
  cancelledBookings: int("cancelled_bookings").default(0),
  
  // إحصائيات المالية
  totalRevenue: decimal("total_revenue", { precision: 14, scale: 2 }).default("0.00"),
  totalCommissions: decimal("total_commissions", { precision: 14, scale: 2 }).default("0.00"),
  totalWithdrawals: decimal("total_withdrawals", { precision: 14, scale: 2 }).default("0.00"),
  totalRefunds: decimal("total_refunds", { precision: 14, scale: 2 }).default("0.00"),
  
  // إحصائيات الاشتراكات
  activeSubscriptions: int("active_subscriptions").default(0),
  newSubscriptions: int("new_subscriptions").default(0),
  cancelledSubscriptions: int("cancelled_subscriptions").default(0),
  subscriptionRevenue: decimal("subscription_revenue", { precision: 14, scale: 2 }).default("0.00"),
  
  // إحصائيات التقييمات
  totalReviews: int("total_reviews").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  
  // إحصائيات الشكاوى
  totalComplaints: int("total_complaints").default(0),
  resolvedComplaints: int("resolved_complaints").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlatformStatistic = typeof platformStatistics.$inferSelect;
export type InsertPlatformStatistic = typeof platformStatistics.$inferInsert;

/**
 * Vendor Warnings - تحذيرات الموردين
 */
export const vendorWarnings = mysqlTable("vendor_warnings", {
  id: int("id").autoincrement().primaryKey(),
  
  vendorId: int("vendor_id").notNull(),
  
  // نوع التحذير
  warningType: mysqlEnum("warning_type", [
    "policy_violation", // مخالفة السياسات
    "quality_issue", // مشكلة جودة
    "customer_complaint", // شكوى عميل
    "payment_issue", // مشكلة دفع
    "late_delivery", // تأخر
    "no_show", // عدم الحضور
    "fraud_suspicion", // اشتباه احتيال
    "other" // أخرى
  ]).notNull(),
  
  // التفاصيل
  reason: text("reason").notNull(),
  
  // المرجع
  complaintId: int("complaint_id"),
  bookingId: int("booking_id"),
  
  // الإجراء
  actionTaken: mysqlEnum("action_taken", [
    "warning_only", // تحذير فقط
    "temporary_suspension", // تعليق مؤقت
    "feature_restriction", // تقييد ميزات
    "fine", // غرامة
    "permanent_ban" // حظر دائم
  ]).default("warning_only"),
  
  suspensionDays: int("suspension_days"),
  fineAmount: decimal("fine_amount", { precision: 10, scale: 2 }),
  
  // الحالة
  isAcknowledged: boolean("is_acknowledged").default(false),
  acknowledgedAt: timestamp("acknowledged_at"),
  
  // من أصدر التحذير
  issuedBy: int("issued_by").notNull(),
  
  // انتهاء التحذير
  expiresAt: timestamp("expires_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VendorWarning = typeof vendorWarnings.$inferSelect;
export type InsertVendorWarning = typeof vendorWarnings.$inferInsert;

/**
 * Review Moderation - مراجعة التقييمات
 */
export const reviewModeration = mysqlTable("review_moderation", {
  id: int("id").autoincrement().primaryKey(),
  
  reviewId: int("review_id").notNull(),
  
  // سبب المراجعة
  flagReason: mysqlEnum("flag_reason", [
    "spam", // سبام
    "inappropriate", // محتوى غير لائق
    "fake", // تقييم مزيف
    "offensive", // مسيء
    "irrelevant", // غير ذي صلة
    "vendor_report", // بلاغ من المورد
    "auto_flagged" // تم وضع علامة تلقائياً
  ]).notNull(),
  
  flaggedBy: int("flagged_by"), // من أبلغ (null = تلقائي)
  flagNotes: text("flag_notes"),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending", // قيد الانتظار
    "approved", // موافق عليه
    "rejected", // مرفوض (حذف التقييم)
    "edited" // تم تعديله
  ]).default("pending").notNull(),
  
  // المراجعة
  moderatedBy: int("moderated_by"),
  moderatedAt: timestamp("moderated_at"),
  moderationNotes: text("moderation_notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ReviewModeration = typeof reviewModeration.$inferSelect;
export type InsertReviewModeration = typeof reviewModeration.$inferInsert;

/**
 * Content Pages - صفحات المحتوى
 */
export const contentPages = mysqlTable("content_pages", {
  id: int("id").autoincrement().primaryKey(),
  
  // المعرف
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  
  // المحتوى
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }),
  contentAr: text("content_ar").notNull(),
  contentEn: text("content_en"),
  
  // SEO
  metaTitleAr: varchar("meta_title_ar", { length: 255 }),
  metaTitleEn: varchar("meta_title_en", { length: 255 }),
  metaDescriptionAr: text("meta_description_ar"),
  metaDescriptionEn: text("meta_description_en"),
  
  // الحالة
  isPublished: boolean("is_published").default(true),
  
  // آخر تعديل
  lastModifiedBy: int("last_modified_by"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ContentPage = typeof contentPages.$inferSelect;
export type InsertContentPage = typeof contentPages.$inferInsert;

/**
 * Banners - البانرات الإعلانية
 */
export const banners = mysqlTable("banners", {
  id: int("id").autoincrement().primaryKey(),
  
  // المعلومات
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  
  // الصور
  imageUrl: text("image_url").notNull(),
  mobileImageUrl: text("mobile_image_url"),
  
  // الرابط
  linkUrl: text("link_url"),
  linkTarget: mysqlEnum("link_target", ["_self", "_blank"]).default("_self"),
  
  // الموقع
  position: mysqlEnum("position", [
    "home_hero", // البانر الرئيسي
    "home_middle", // وسط الصفحة الرئيسية
    "category_top", // أعلى صفحة الفئة
    "search_results", // نتائج البحث
    "checkout", // صفحة الدفع
    "popup" // نافذة منبثقة
  ]).notNull(),
  
  // الترتيب
  sortOrder: int("sort_order").default(0),
  
  // الجدولة
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  
  // الاستهداف
  targetCities: json("target_cities").$type<string[]>(),
  targetCategories: json("target_categories").$type<number[]>(),
  
  // الإحصائيات
  impressions: int("impressions").default(0),
  clicks: int("clicks").default(0),
  
  // الحالة
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Banner = typeof banners.$inferSelect;
export type InsertBanner = typeof banners.$inferInsert;

/**
 * Vendor Tiers - مستويات الموردين
 */
export const vendorTiers = mysqlTable("vendor_tiers", {
  id: int("id").autoincrement().primaryKey(),
  
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  
  // الأيقونة واللون
  icon: varchar("icon", { length: 50 }),
  color: varchar("color", { length: 20 }),
  
  // متطلبات الوصول
  minBookings: int("min_bookings").default(0),
  minRevenue: decimal("min_revenue", { precision: 12, scale: 2 }),
  minRating: decimal("min_rating", { precision: 3, scale: 2 }),
  minMonthsActive: int("min_months_active").default(0),
  
  // المزايا
  commissionDiscount: decimal("commission_discount", { precision: 5, scale: 2 }), // خصم على العمولة
  prioritySupport: boolean("priority_support").default(false),
  featuredListing: boolean("featured_listing").default(false),
  verifiedBadge: boolean("verified_badge").default(false),
  
  // الترتيب
  sortOrder: int("sort_order").default(0),
  
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VendorTier = typeof vendorTiers.$inferSelect;
export type InsertVendorTier = typeof vendorTiers.$inferInsert;

/**
 * Vendor Tier History - سجل مستويات الموردين
 */
export const vendorTierHistory = mysqlTable("vendor_tier_history", {
  id: int("id").autoincrement().primaryKey(),
  
  vendorId: int("vendor_id").notNull(),
  
  previousTierId: int("previous_tier_id"),
  newTierId: int("new_tier_id").notNull(),
  
  reason: mysqlEnum("reason", [
    "promotion", // ترقية
    "demotion", // تنزيل
    "manual", // يدوي
    "initial" // أولي
  ]).notNull(),
  
  notes: text("notes"),
  changedBy: int("changed_by"), // null = تلقائي
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VendorTierHistory = typeof vendorTierHistory.$inferSelect;
export type InsertVendorTierHistory = typeof vendorTierHistory.$inferInsert;

/**
 * Feature Flags - أعلام الميزات
 */
export const featureFlags = mysqlTable("feature_flags", {
  id: int("id").autoincrement().primaryKey(),
  
  // المفتاح
  flagKey: varchar("flag_key", { length: 100 }).notNull().unique(),
  
  // الوصف
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  
  // الحالة
  isEnabled: boolean("is_enabled").default(false),
  
  // الاستهداف
  targetType: mysqlEnum("target_type", [
    "all", // الجميع
    "percentage", // نسبة مئوية
    "users", // مستخدمين محددين
    "vendors", // موردين محددين
    "cities", // مدن محددة
    "subscription_plans" // باقات محددة
  ]).default("all"),
  
  targetPercentage: int("target_percentage"),
  targetIds: json("target_ids").$type<number[]>(),
  targetCities: json("target_cities").$type<string[]>(),
  
  // الجدولة
  enabledAt: timestamp("enabled_at"),
  disabledAt: timestamp("disabled_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type FeatureFlag = typeof featureFlags.$inferSelect;
export type InsertFeatureFlag = typeof featureFlags.$inferInsert;

/**
 * Admin Notification Templates - قوالب الإشعارات المتقدمة للأدمن
 */
export const adminNotificationTemplates = mysqlTable("admin_notification_templates", {
  id: int("id").autoincrement().primaryKey(),
  
  // المعرف
  templateKey: varchar("template_key", { length: 100 }).notNull().unique(),
  
  // النوع
  templateType: mysqlEnum("template_type", [
    "booking_confirmation",
    "booking_reminder",
    "booking_cancelled",
    "payment_received",
    "payment_reminder",
    "subscription_expiring",
    "subscription_expired",
    "new_review",
    "complaint_update",
    "vendor_approved",
    "vendor_suspended",
    "promotional",
    "system_announcement"
  ]).notNull(),
  
  // المحتوى
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }),
  bodyAr: text("body_ar").notNull(),
  bodyEn: text("body_en"),
  
  // المتغيرات المتاحة
  availableVariables: json("available_variables").$type<string[]>(),
  
  // القنوات
  channels: json("channels").$type<{
    inApp?: boolean;
    sms?: boolean;
    email?: boolean;
    whatsapp?: boolean;
    push?: boolean;
  }>(),
  
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AdminNotificationTemplate = typeof adminNotificationTemplates.$inferSelect;
export type InsertAdminNotificationTemplate = typeof adminNotificationTemplates.$inferInsert;


// ============================================
// نظام Multi-Tenant SaaS
// ============================================

/**
 * Tenants table - الأنشطة/المستأجرين
 * كل نشاط (صالون/قاعة/كوش/متجر) هو Tenant مستقل
 */
export const tenants = mysqlTable("tenants", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("owner_id").notNull(), // صاحب النشاط
  
  // معلومات النشاط الأساسية
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  slug: varchar("slug", { length: 100 }).unique(), // رابط مختصر /b/{slug}
  description: text("description"),
  shortDescription: varchar("short_description", { length: 300 }),
  
  // نوع النشاط
  businessType: mysqlEnum("business_type", [
    "salon",      // صالون تجميل
    "venue",      // قاعة/صالة/استراحة
    "kosha",      // كوش وتنسيق
    "catering",   // ضيافة
    "photography",// تصوير
    "rental",     // تأجير فرش/جلسات
    "store",      // متجر بيع
    "other"       // أخرى
  ]).notNull(),
  
  // الهوية البصرية
  logo: varchar("logo", { length: 500 }),
  coverImage: varchar("cover_image", { length: 500 }),
  themeColor: varchar("theme_color", { length: 20 }).default("#7A1B3E"),
  
  // معلومات التواصل
  phone: varchar("phone", { length: 20 }),
  whatsapp: varchar("whatsapp", { length: 20 }),
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 255 }),
  instagram: varchar("instagram", { length: 100 }),
  twitter: varchar("twitter", { length: 100 }),
  
  // الموقع
  address: text("address"),
  city: varchar("city", { length: 100 }),
  region: varchar("region", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // معلومات تجارية
  commercialRegister: varchar("commercial_register", { length: 50 }),
  taxNumber: varchar("tax_number", { length: 50 }),
  
  // الإحصائيات
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: int("total_reviews").default(0),
  totalBookings: int("total_bookings").default(0),
  
  // الحالة
  isVerified: boolean("is_verified").default(false),
  isFeatured: boolean("is_featured").default(false),
  isActive: boolean("is_active").default(true).notNull(),
  
  // الباقة والميزات
  planId: int("plan_id"), // ربط بخطة الاشتراك
  subscriptionId: int("subscription_id"), // ربط باشتراك المستخدم
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Tenant = typeof tenants.$inferSelect;
export type InsertTenant = typeof tenants.$inferInsert;

/**
 * Tenant Feature Flags - ميزات النشاط
 * تحدد الميزات المتاحة لكل نشاط حسب الباقة
 */
export const tenantFeatures = mysqlTable("tenant_features", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: int("tenant_id").notNull(),
  
  // الأوضاع الأساسية
  privateMode: boolean("private_mode").default(true).notNull(), // إدارة خاصة
  marketplaceEnabled: boolean("marketplace_enabled").default(false).notNull(), // ظهور في السوق
  eventsEnabled: boolean("events_enabled").default(true).notNull(), // دعم الأحداث
  
  // أنواع الكتالوج
  servicesEnabled: boolean("services_enabled").default(true).notNull(), // خدمات
  productsEnabled: boolean("products_enabled").default(false).notNull(), // بيع منتجات
  rentalsEnabled: boolean("rentals_enabled").default(false).notNull(), // تأجير
  venuesEnabled: boolean("venues_enabled").default(false).notNull(), // قاعات
  
  // ميزات إضافية
  teamEnabled: boolean("team_enabled").default(false).notNull(), // فريق عمل
  invoicesEnabled: boolean("invoices_enabled").default(true).notNull(), // فواتير
  reportsAdvanced: boolean("reports_advanced").default(false).notNull(), // تقارير متقدمة
  apiAccess: boolean("api_access").default(false).notNull(), // وصول API
  customBranding: boolean("custom_branding").default(false).notNull(), // تخصيص الهوية
  multiLocation: boolean("multi_location").default(false).notNull(), // فروع متعددة
  
  // الحدود
  maxServices: int("max_services").default(10), // الحد الأقصى للخدمات
  maxProducts: int("max_products").default(20), // الحد الأقصى للمنتجات
  maxEmployees: int("max_employees").default(3), // الحد الأقصى للموظفين
  maxBookingsPerMonth: int("max_bookings_per_month"), // الحد الأقصى للحجوزات شهرياً
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TenantFeature = typeof tenantFeatures.$inferSelect;
export type InsertTenantFeature = typeof tenantFeatures.$inferInsert;

/**
 * Tenant Marketplace Settings - إعدادات السوق للنشاط
 */
export const tenantMarketplaceSettings = mysqlTable("tenant_marketplace_settings", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: int("tenant_id").notNull().unique(),
  
  // المدن المخدومة
  citiesServed: json("cities_served").$type<string[]>(),
  
  // سياسة القبول
  autoAccept: boolean("auto_accept").default(false).notNull(), // قبول تلقائي
  requireDeposit: boolean("require_deposit").default(true).notNull(), // يتطلب عربون
  depositPercentage: int("deposit_percentage").default(25), // نسبة العربون
  
  // سياسة الإلغاء
  cancellationPolicy: mysqlEnum("cancellation_policy", [
    "flexible",    // مرن - إلغاء مجاني قبل 24 ساعة
    "moderate",    // معتدل - إلغاء مجاني قبل 48 ساعة
    "strict",      // صارم - إلغاء مجاني قبل 7 أيام
    "super_strict" // صارم جداً - لا استرداد
  ]).default("moderate"),
  
  // أوقات العمل
  workingHours: json("working_hours").$type<{
    [day: string]: { start: string; end: string; isOpen: boolean }
  }>(),
  
  // الحد الأدنى للحجز
  minBookingHours: int("min_booking_hours").default(1),
  minBookingDays: int("min_booking_days").default(0),
  
  // الحد الأقصى للحجز المسبق
  maxAdvanceBookingDays: int("max_advance_booking_days").default(90),
  
  // رسوم إضافية
  deliveryFee: decimal("delivery_fee", { precision: 10, scale: 2 }),
  setupFee: decimal("setup_fee", { precision: 10, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TenantMarketplaceSetting = typeof tenantMarketplaceSettings.$inferSelect;
export type InsertTenantMarketplaceSetting = typeof tenantMarketplaceSettings.$inferInsert;

// ============================================
// الكتالوج الموحد (Unified Catalog)
// ============================================

/**
 * Catalog Items - عناصر الكتالوج الموحد
 * يستخدم لجميع أنواع العناصر: خدمات، منتجات، تأجير، قاعات
 */
export const catalogItems = mysqlTable("catalog_items", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: int("tenant_id").notNull(),
  
  // نوع العنصر
  itemType: mysqlEnum("item_type", [
    "service",  // خدمة زمنية
    "product",  // منتج للبيع
    "rental",   // عنصر للتأجير
    "venue"     // قاعة/صالة
  ]).notNull(),
  
  // المعلومات الأساسية
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  description: text("description"),
  shortDescription: varchar("short_description", { length: 300 }),
  
  // التصنيف
  categoryId: int("category_id"),
  tags: json("tags").$type<string[]>(),
  
  // الأسعار
  price: decimal("price", { precision: 10, scale: 2 }).notNull(), // السعر الأساسي
  priceType: mysqlEnum("price_type", [
    "fixed",      // سعر ثابت
    "per_hour",   // بالساعة
    "per_day",    // باليوم
    "per_person", // للشخص
    "custom"      // مخصص
  ]).default("fixed"),
  marketplacePrice: decimal("marketplace_price", { precision: 10, scale: 2 }), // سعر السوق (اختياري)
  
  // للخدمات الزمنية
  duration: int("duration"), // المدة بالدقائق
  setupTime: int("setup_time"), // وقت التركيب بالدقائق
  teardownTime: int("teardown_time"), // وقت الفك بالدقائق
  
  // للقاعات
  capacity: int("capacity"), // السعة
  minCapacity: int("min_capacity"), // الحد الأدنى
  area: int("area"), // المساحة بالمتر المربع
  
  // للمنتجات والتأجير
  stock: int("stock"), // المخزون
  minRentalDays: int("min_rental_days"), // الحد الأدنى لأيام التأجير
  maxRentalDays: int("max_rental_days"), // الحد الأقصى لأيام التأجير
  
  // الصور
  images: json("images").$type<{
    url: string;
    isPrimary: boolean;
    order: number;
  }[]>(),
  
  // الميزات
  features: json("features").$type<string[]>(),
  specifications: json("specifications").$type<{ [key: string]: string }>(),
  
  // الرؤية
  visibility: mysqlEnum("visibility", [
    "private",     // خاص (لا يظهر في السوق)
    "marketplace", // يظهر في السوق فقط
    "both"         // يظهر في كلاهما
  ]).default("both"),
  
  // الحالة
  isActive: boolean("is_active").default(true).notNull(),
  isFeatured: boolean("is_featured").default(false),
  
  // الإحصائيات
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: int("total_reviews").default(0),
  totalBookings: int("total_bookings").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CatalogItem = typeof catalogItems.$inferSelect;
export type InsertCatalogItem = typeof catalogItems.$inferInsert;

// ============================================
// نظام التوفر المتقدم (Availability Engine)
// ============================================

/**
 * Availability Rules - قواعد التوفر
 */
export const availabilityRules = mysqlTable("availability_rules", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: int("tenant_id").notNull(),
  catalogItemId: int("catalog_item_id"), // اختياري - إذا كان خاص بعنصر معين
  
  // نوع القاعدة
  ruleType: mysqlEnum("rule_type", [
    "working_hours", // ساعات العمل
    "blackout",      // تواريخ محظورة
    "slot",          // فترات محددة
    "capacity"       // حد السعة
  ]).notNull(),
  
  // للساعات العمل
  dayOfWeek: int("day_of_week"), // 0-6 (الأحد-السبت)
  startTime: varchar("start_time", { length: 10 }), // "09:00"
  endTime: varchar("end_time", { length: 10 }), // "22:00"
  
  // للتواريخ المحظورة
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  
  // للفترات
  slotDuration: int("slot_duration"), // مدة الفترة بالدقائق
  slotInterval: int("slot_interval"), // الفاصل بين الفترات
  
  // للسعة
  maxBookings: int("max_bookings"), // الحد الأقصى للحجوزات
  maxCapacity: int("max_capacity"), // الحد الأقصى للسعة
  
  // الحالة
  isActive: boolean("is_active").default(true).notNull(),
  
  // ملاحظات
  reason: varchar("reason", { length: 255 }), // سبب الحظر
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AvailabilityRule = typeof availabilityRules.$inferSelect;
export type InsertAvailabilityRule = typeof availabilityRules.$inferInsert;

/**
 * Booked Slots - الفترات المحجوزة
 * يستخدم لمنع التعارض
 */
export const bookedSlots = mysqlTable("booked_slots", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: int("tenant_id").notNull(),
  catalogItemId: int("catalog_item_id").notNull(),
  bookingId: int("booking_id"), // ربط بالحجز
  eventItemId: int("event_item_id"), // ربط بعنصر الحدث
  
  // الوقت
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  
  // نوع الحجز
  slotType: mysqlEnum("slot_type", [
    "booking",   // حجز عادي
    "event",     // جزء من حدث
    "blocked",   // محجوز يدوياً
    "setup",     // وقت تركيب
    "teardown"   // وقت فك
  ]).default("booking"),
  
  // الحالة
  status: mysqlEnum("status", [
    "tentative", // مؤقت (في انتظار التأكيد)
    "confirmed", // مؤكد
    "cancelled"  // ملغي
  ]).default("tentative"),
  
  // الكمية (للمنتجات والتأجير)
  quantity: int("quantity").default(1),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type BookedSlot = typeof bookedSlots.$inferSelect;
export type InsertBookedSlot = typeof bookedSlots.$inferInsert;

// ============================================
// نظام الأحداث المتكامل (Events System)
// ============================================

/**
 * Client Events - أحداث العملاء
 * الحدث الرئيسي الذي يجمع عناصر متعددة
 */
export const clientEventsAdvanced = mysqlTable("client_events_advanced", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // العميل
  
  // معلومات الحدث
  name: varchar("name", { length: 255 }).notNull(),
  eventType: mysqlEnum("event_type", [
    "wedding",     // زواج
    "birthday",    // عيد ميلاد
    "graduation",  // تخرج
    "corporate",   // شركات
    "baby_shower", // استقبال مولود
    "engagement",  // خطوبة
    "anniversary", // ذكرى
    "other"        // أخرى
  ]).notNull(),
  
  // التاريخ والموقع
  eventDate: timestamp("event_date").notNull(),
  eventEndDate: timestamp("event_end_date"), // للأحداث متعددة الأيام
  location: text("location"),
  city: varchar("city", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // الضيوف
  expectedGuests: int("expected_guests"),
  confirmedGuests: int("confirmed_guests").default(0),
  
  // الميزانية
  totalBudget: decimal("total_budget", { precision: 12, scale: 2 }),
  spentAmount: decimal("spent_amount", { precision: 12, scale: 2 }).default("0.00"),
  
  // القالب المستخدم
  templateId: int("template_id"),
  
  // الحالة
  status: mysqlEnum("status", [
    "planning",    // قيد التخطيط
    "confirmed",   // مؤكد
    "in_progress", // قيد التنفيذ
    "completed",   // مكتمل
    "cancelled"    // ملغي
  ]).default("planning"),
  
  // ملاحظات
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ClientEventAdvanced = typeof clientEventsAdvanced.$inferSelect;
export type InsertClientEventAdvanced = typeof clientEventsAdvanced.$inferInsert;

/**
 * Event Items - عناصر الحدث
 * كل عنصر مرتبط بالحدث (قاعة، خدمة، منتج)
 */
export const eventItems = mysqlTable("event_items", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("event_id").notNull(),
  tenantId: int("tenant_id").notNull(), // النشاط المقدم للخدمة
  catalogItemId: int("catalog_item_id").notNull(), // العنصر من الكتالوج
  
  // الفئة
  category: mysqlEnum("category", [
    "venue",       // قاعة
    "catering",    // ضيافة
    "decoration",  // ديكور وكوش
    "photography", // تصوير
    "music",       // موسيقى وصوتيات
    "beauty",      // تجميل
    "rental",      // تأجير
    "other"        // أخرى
  ]).notNull(),
  
  // الوقت
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  setupTime: timestamp("setup_time"), // وقت التركيب
  teardownTime: timestamp("teardown_time"), // وقت الفك
  
  // الكمية والسعر
  quantity: int("quantity").default(1),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",     // في انتظار القبول
    "confirmed",   // مؤكد
    "rejected",    // مرفوض
    "completed",   // مكتمل
    "cancelled"    // ملغي
  ]).default("pending"),
  
  // الحجز المرتبط
  bookingId: int("booking_id"),
  
  // ملاحظات
  notes: text("notes"),
  vendorNotes: text("vendor_notes"), // ملاحظات المورد
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EventItem = typeof eventItems.$inferSelect;
export type InsertEventItem = typeof eventItems.$inferInsert;

/**
 * Event Timeline - الجدول الزمني للحدث
 */
export const eventTimeline = mysqlTable("event_timeline", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("event_id").notNull(),
  eventItemId: int("event_item_id"), // ربط بعنصر الحدث (اختياري)
  
  // الوقت
  time: timestamp("time").notNull(),
  endTime: timestamp("end_time"),
  
  // النشاط
  activity: varchar("activity", { length: 255 }).notNull(),
  description: text("description"),
  
  // المسؤول
  assignedToTenantId: int("assigned_to_tenant_id"),
  assignedToName: varchar("assigned_to_name", { length: 255 }),
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",     // قادم
    "in_progress", // جاري
    "completed",   // مكتمل
    "skipped"      // تم تخطيه
  ]).default("pending"),
  
  // الترتيب
  sortOrder: int("sort_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EventTimelineEntry = typeof eventTimeline.$inferSelect;
export type InsertEventTimelineEntry = typeof eventTimeline.$inferInsert;

/**
 * Event Guests - قائمة المدعوين
 */
export const eventGuests = mysqlTable("event_guests", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("event_id").notNull(),
  
  // معلومات المدعو
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  
  // العلاقة
  relationship: varchar("relationship", { length: 100 }), // قريب، صديق، زميل
  side: mysqlEnum("side", ["groom", "bride", "both", "other"]).default("both"), // جهة العريس/العروس
  
  // الحالة
  status: mysqlEnum("status", [
    "invited",   // تم الدعوة
    "confirmed", // مؤكد الحضور
    "declined",  // اعتذر
    "pending"    // في الانتظار
  ]).default("pending"),
  
  // عدد المرافقين
  plusOnes: int("plus_ones").default(0),
  confirmedPlusOnes: int("confirmed_plus_ones").default(0),
  
  // الطاولة
  tableNumber: int("table_number"),
  seatNumber: int("seat_number"),
  
  // الملاحظات
  dietaryRestrictions: varchar("dietary_restrictions", { length: 255 }),
  notes: text("notes"),
  
  // تتبع الدعوة
  invitationSentAt: timestamp("invitation_sent_at"),
  invitationMethod: mysqlEnum("invitation_method", ["sms", "whatsapp", "email", "manual"]),
  responseAt: timestamp("response_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EventGuest = typeof eventGuests.$inferSelect;
export type InsertEventGuest = typeof eventGuests.$inferInsert;

// ============================================
// محرك القوالب (Templates Engine)
// ============================================

/**
 * Event Templates - قوالب الأحداث
 */
export const eventTemplatesAdvanced = mysqlTable("event_templates_advanced", {
  id: int("id").autoincrement().primaryKey(),
  
  // معلومات القالب
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  description: text("description"),
  
  // نوع الحدث
  eventType: mysqlEnum("event_type_adv", [
    "wedding",
    "birthday",
    "graduation",
    "corporate",
    "baby_shower",
    "engagement",
    "anniversary",
    "other"
  ]).notNull(),
  
  // الصورة
  coverImage: varchar("cover_image", { length: 500 }),
  
  // العناصر المقترحة
  suggestedItems: json("suggested_items").$type<{
    category: string;
    name: string;
    description: string;
    budgetPercentage: number; // نسبة من الميزانية
    isRequired: boolean;
    sortOrder: number;
  }[]>(),
  
  // الجدول الزمني المقترح
  suggestedTimeline: json("suggested_timeline").$type<{
    offsetMinutes: number; // الفرق عن وقت الحدث
    activity: string;
    duration: number; // بالدقائق
    category: string;
  }[]>(),
  
  // توزيع الميزانية المقترح
  budgetDistribution: json("budget_distribution").$type<{
    category: string;
    percentage: number;
  }[]>(),
  
  // الحالة
  isActive: boolean("is_active").default(true).notNull(),
  isDefault: boolean("is_default").default(false),
  
  // الإحصائيات
  usageCount: int("usage_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EventTemplate = typeof eventTemplates.$inferSelect;
export type InsertEventTemplate = typeof eventTemplates.$inferInsert;

/**
 * Custom Templates - قوالب مخصصة للمستخدمين
 */
export const customTemplates = mysqlTable("custom_templates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  baseTemplateId: int("base_template_id"), // القالب الأساسي
  
  // معلومات القالب
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  
  // نوع الحدث
  eventType: mysqlEnum("event_type", [
    "wedding",
    "birthday",
    "graduation",
    "corporate",
    "baby_shower",
    "engagement",
    "anniversary",
    "other"
  ]).notNull(),
  
  // المحتوى المخصص
  customItems: json("custom_items").$type<{
    category: string;
    name: string;
    description: string;
    budgetPercentage: number;
    isRequired: boolean;
    sortOrder: number;
  }[]>(),
  
  customTimeline: json("custom_timeline").$type<{
    offsetMinutes: number;
    activity: string;
    duration: number;
    category: string;
  }[]>(),
  
  customBudgetDistribution: json("custom_budget_distribution").$type<{
    category: string;
    percentage: number;
  }[]>(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CustomTemplate = typeof customTemplates.$inferSelect;
export type InsertCustomTemplate = typeof customTemplates.$inferInsert;

// ============================================
// الشروحات الذكية (Smart Field Guidance)
// ============================================

/**
 * Field Guidance - شروحات الحقول
 */
export const fieldGuidance = mysqlTable("field_guidance", {
  id: int("id").autoincrement().primaryKey(),
  
  // تحديد الحقل
  fieldKey: varchar("field_key", { length: 100 }).notNull(), // مثل: service_name, price, duration
  entityType: varchar("entity_type", { length: 50 }).notNull(), // مثل: service, product, venue
  
  // السياق
  businessType: mysqlEnum("business_type", [
    "salon",
    "venue",
    "kosha",
    "catering",
    "photography",
    "rental",
    "store",
    "all"
  ]).default("all"),
  
  mode: mysqlEnum("mode", ["private", "marketplace", "all"]).default("all"),
  
  // الشروحات
  label: varchar("label", { length: 100 }).notNull(), // اسم الخانة
  placeholder: varchar("placeholder", { length: 255 }), // مثال داخل الخانة
  helperText: varchar("helper_text", { length: 500 }), // شرح قصير
  example: varchar("example", { length: 255 }), // مثال قابل للنسخ
  tooltip: text("tooltip"), // شرح مفصل
  
  // رسائل الخطأ
  validationMessage: varchar("validation_message", { length: 500 }),
  
  // الترتيب
  sortOrder: int("sort_order").default(0),
  
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type FieldGuidanceEntry = typeof fieldGuidance.$inferSelect;
export type InsertFieldGuidanceEntry = typeof fieldGuidance.$inferInsert;

// ============================================
// سجل التدقيق الشامل (Audit Log)
// ============================================

/**
 * Audit Log - سجل جميع العمليات
 */
export const auditLog = mysqlTable("audit_log", {
  id: int("id").autoincrement().primaryKey(),
  
  // من قام بالعملية
  userId: int("user_id"),
  tenantId: int("tenant_id"),
  
  // نوع العملية
  action: varchar("action", { length: 100 }).notNull(), // create, update, delete, view, login, etc.
  entityType: varchar("entity_type", { length: 100 }).notNull(), // booking, service, user, etc.
  entityId: int("entity_id"),
  
  // التفاصيل
  previousValue: json("previous_value"),
  newValue: json("new_value"),
  metadata: json("metadata").$type<{ [key: string]: any }>(),
  
  // معلومات الطلب
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  requestId: varchar("request_id", { length: 64 }),
  
  // النتيجة
  status: mysqlEnum("status", ["success", "failure", "warning"]).default("success"),
  errorMessage: text("error_message"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AuditLogEntry = typeof auditLog.$inferSelect;
export type InsertAuditLogEntry = typeof auditLog.$inferInsert;


// ============================================
// جداول الإعدادات المتقدمة للخدمات
// ============================================

/**
 * الأسئلة المخصصة للخدمات
 * تُستخدم لجمع معلومات إضافية من العميل عند الحجز
 */
export const serviceQuestions = mysqlTable("service_questions", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  
  // نوع السؤال
  questionType: varchar("question_type", { length: 50 }).notNull(), // text, number, date, select, multiselect, location, image, file
  
  // نص السؤال
  questionText: varchar("question_text", { length: 500 }).notNull(),
  questionTextEn: varchar("question_text_en", { length: 500 }),
  
  // وصف/تلميح للسؤال
  helpText: varchar("help_text", { length: 500 }),
  
  // خيارات السؤال (للقوائم المنسدلة والاختيار المتعدد) - JSON array
  options: text("options"), // ["خيار 1", "خيار 2", ...]
  
  // إعدادات التحقق
  isRequired: boolean("is_required").default(false).notNull(),
  minValue: int("min_value"), // للأرقام
  maxValue: int("max_value"), // للأرقام
  minLength: int("min_length"), // للنصوص
  maxLength: int("max_length"), // للنصوص
  
  // ترتيب العرض
  displayOrder: int("display_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceQuestion = typeof serviceQuestions.$inferSelect;
export type InsertServiceQuestion = typeof serviceQuestions.$inferInsert;

/**
 * إجابات الأسئلة المخصصة للحجوزات
 */
export const bookingAnswers = mysqlTable("booking_answers", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("booking_id").notNull(),
  questionId: int("question_id").notNull(),
  
  // الإجابة (نص أو JSON للإجابات المتعددة)
  answerText: text("answer_text"),
  answerJson: text("answer_json"), // للإجابات المعقدة مثل الموقع أو الملفات
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BookingAnswer = typeof bookingAnswers.$inferSelect;
export type InsertBookingAnswer = typeof bookingAnswers.$inferInsert;

/**
 * خصومات الخدمات
 */
export const serviceDiscounts = mysqlTable("service_discounts", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  
  // نوع الخصم
  discountType: varchar("discount_type", { length: 20 }).notNull(), // percentage, fixed
  discountValue: decimal("discount_value", { precision: 10, scale: 2 }).notNull(),
  
  // اسم/وصف الخصم
  name: varchar("name", { length: 200 }),
  description: text("description"),
  
  // شروط الخصم
  minQuantity: int("min_quantity"), // الحد الأدنى للكمية
  minDays: int("min_days"), // الحد الأدنى لأيام الحجز
  validFrom: timestamp("valid_from"),
  validTo: timestamp("valid_to"),
  
  // حدود الاستخدام
  maxUsage: int("max_usage"), // الحد الأقصى لعدد مرات الاستخدام
  currentUsage: int("current_usage").default(0).notNull(),
  
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceDiscount = typeof serviceDiscounts.$inferSelect;
export type InsertServiceDiscount = typeof serviceDiscounts.$inferInsert;

/**
 * إعدادات العربون للخدمات
 */
export const serviceDepositSettings = mysqlTable("service_deposit_settings", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull().unique(),
  
  // تفعيل العربون
  isEnabled: boolean("is_enabled").default(false).notNull(),
  
  // نوع العربون
  depositType: varchar("deposit_type", { length: 20 }).notNull().default("percentage"), // percentage, fixed
  depositValue: decimal("deposit_value", { precision: 10, scale: 2 }).notNull().default("0"),
  
  // الحد الأدنى والأقصى للعربون
  minDeposit: decimal("min_deposit", { precision: 10, scale: 2 }),
  maxDeposit: decimal("max_deposit", { precision: 10, scale: 2 }),
  
  // سياسة الاسترداد
  refundPolicy: varchar("refund_policy", { length: 50 }).default("full"), // full, partial, none
  refundPercentage: decimal("refund_percentage", { precision: 5, scale: 2 }).default("100"),
  refundDeadlineHours: int("refund_deadline_hours").default(24), // ساعات قبل الموعد
  
  // ملاحظات للعميل
  customerNote: text("customer_note"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceDepositSetting = typeof serviceDepositSettings.$inferSelect;
export type InsertServiceDepositSetting = typeof serviceDepositSettings.$inferInsert;

/**
 * إعدادات ظهور الخدمة
 */
export const serviceVisibilitySettings = mysqlTable("service_visibility_settings", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull().unique(),
  
  // مستوى الظهور
  visibility: varchar("visibility", { length: 20 }).notNull().default("all"), // private, marketplace_only, all
  
  // إعدادات إضافية
  showInSearch: boolean("show_in_search").default(true).notNull(),
  showPrice: boolean("show_price").default(true).notNull(),
  showAvailability: boolean("show_availability").default(true).notNull(),
  
  // SEO
  metaTitle: varchar("meta_title", { length: 200 }),
  metaDescription: text("meta_description"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceVisibilitySetting = typeof serviceVisibilitySettings.$inferSelect;
export type InsertServiceVisibilitySetting = typeof serviceVisibilitySettings.$inferInsert;

/**
 * معرض صور الخدمة المتقدم
 */
export const serviceGallery = mysqlTable("service_gallery", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  
  // معلومات الصورة
  imageUrl: text("image_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  
  // وصف الصورة
  title: varchar("title", { length: 200 }),
  altText: varchar("alt_text", { length: 200 }),
  caption: text("caption"),
  
  // نوع الصورة
  imageType: varchar("image_type", { length: 20 }).default("gallery"), // main, gallery, detail, video_thumbnail
  
  // ترتيب العرض
  displayOrder: int("display_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  
  // أبعاد الصورة
  width: int("width"),
  height: int("height"),
  fileSize: int("file_size"), // بالبايت
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ServiceGalleryImage = typeof serviceGallery.$inferSelect;
export type InsertServiceGalleryImage = typeof serviceGallery.$inferInsert;

/**
 * رمز SKU والمعلومات الإضافية للخدمة
 */
export const serviceMetadata = mysqlTable("service_metadata", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull().unique(),
  
  // رمز SKU
  sku: varchar("sku", { length: 100 }),
  barcode: varchar("barcode", { length: 100 }),
  
  // شروط التسعير
  pricingTerms: text("pricing_terms"),
  
  // معلومات إضافية
  brand: varchar("brand", { length: 200 }),
  model: varchar("model", { length: 200 }),
  manufacturer: varchar("manufacturer", { length: 200 }),
  
  // الأبعاد والوزن
  weight: decimal("weight", { precision: 10, scale: 2 }),
  weightUnit: varchar("weight_unit", { length: 10 }).default("kg"),
  length: decimal("length", { precision: 10, scale: 2 }),
  width: decimal("width", { precision: 10, scale: 2 }),
  height: decimal("height", { precision: 10, scale: 2 }),
  dimensionUnit: varchar("dimension_unit", { length: 10 }).default("cm"),
  
  // معلومات المخزون
  stockQuantity: int("stock_quantity"),
  lowStockThreshold: int("low_stock_threshold"),
  trackInventory: boolean("track_inventory").default(false).notNull(),
  
  // علامات وتصنيفات إضافية
  tags: text("tags"), // JSON array
  customAttributes: text("custom_attributes"), // JSON object
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceMetadata = typeof serviceMetadata.$inferSelect;
export type InsertServiceMetadata = typeof serviceMetadata.$inferInsert;

// ============================================
// جداول أنواع الخدمات المختلفة
// ============================================

/**
 * الاشتراكات
 */
export const subscriptionProducts = mysqlTable("subscription_products", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  userId: int("user_id").notNull(),
  
  // معلومات الاشتراك
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // التسعير
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // دورة الاشتراك
  billingCycle: varchar("billing_cycle", { length: 20 }).notNull(), // daily, weekly, monthly, quarterly, yearly
  billingInterval: int("billing_interval").default(1).notNull(), // كل كم دورة
  
  // فترة تجريبية
  trialDays: int("trial_days").default(0).notNull(),
  
  // إعدادات
  isActive: boolean("is_active").default(true).notNull(),
  visibility: varchar("visibility", { length: 20 }).default("all").notNull(),
  
  // صورة
  imageUrl: text("image_url"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type SubscriptionProduct = typeof subscriptionProducts.$inferSelect;
export type InsertSubscriptionProduct = typeof subscriptionProducts.$inferInsert;

/**
 * المنتجات
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  userId: int("user_id").notNull(),
  categoryId: int("category_id"),
  
  // معلومات المنتج
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // التسعير
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: decimal("compare_at_price", { precision: 10, scale: 2 }), // السعر قبل الخصم
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // المخزون
  sku: varchar("sku", { length: 100 }),
  stockQuantity: int("stock_quantity").default(0).notNull(),
  trackInventory: boolean("track_inventory").default(true).notNull(),
  allowBackorder: boolean("allow_backorder").default(false).notNull(),
  
  // الشحن
  weight: decimal("weight", { precision: 10, scale: 2 }),
  requiresShipping: boolean("requires_shipping").default(true).notNull(),
  
  // إعدادات
  isActive: boolean("is_active").default(true).notNull(),
  visibility: varchar("visibility", { length: 20 }).default("all").notNull(),
  
  // صورة
  imageUrl: text("image_url"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * قسائم الهدايا
 */
export const giftCards = mysqlTable("gift_cards", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  userId: int("user_id").notNull(),
  
  // معلومات القسيمة
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // القيمة
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // الصلاحية
  validityDays: int("validity_days").default(365).notNull(),
  
  // إعدادات
  isActive: boolean("is_active").default(true).notNull(),
  visibility: varchar("visibility", { length: 20 }).default("all").notNull(),
  
  // صورة
  imageUrl: text("image_url"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type GiftCard = typeof giftCards.$inferSelect;
export type InsertGiftCard = typeof giftCards.$inferInsert;

/**
 * الباقات
 */
export const servicePackages = mysqlTable("service_packages", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  userId: int("user_id").notNull(),
  
  // معلومات الباقة
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  
  // التسعير
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }), // السعر الأصلي قبل الخصم
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // محتوى الباقة
  sessionsCount: int("sessions_count").default(1).notNull(), // عدد الجلسات
  validityDays: int("validity_days").default(30).notNull(), // صلاحية الباقة بالأيام
  
  // إعدادات
  isActive: boolean("is_active").default(true).notNull(),
  visibility: varchar("visibility", { length: 20 }).default("all").notNull(),
  
  // صورة
  imageUrl: text("image_url"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServicePackage = typeof servicePackages.$inferSelect;
export type InsertServicePackage = typeof servicePackages.$inferInsert;

/**
 * خدمات الباقة (الخدمات المضمنة في الباقة)
 */
export const packageServices = mysqlTable("package_services", {
  id: int("id").autoincrement().primaryKey(),
  packageId: int("package_id").notNull(),
  serviceId: int("service_id").notNull(),
  
  // عدد الجلسات من هذه الخدمة
  sessionsIncluded: int("sessions_included").default(1).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PackageService = typeof packageServices.$inferSelect;
export type InsertPackageService = typeof packageServices.$inferInsert;


/**
 * طلبات تسجيل الموردين
 * Vendor Registration Requests
 */
export const vendorRegistrations = mysqlTable("vendor_registrations", {
  id: int("id").autoincrement().primaryKey(),
  
  // معلومات المنشأة
  businessName: varchar("business_name", { length: 200 }).notNull(),
  businessType: mysqlEnum("business_type", [
    "halls", // قاعات ومناسبات
    "catering", // ضيافة وتموين
    "photography", // تصوير وفيديو
    "decoration", // ديكور وتنسيق
    "entertainment", // ترفيه وفعاليات
    "other" // أخرى
  ]).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  
  // معلومات المسؤول
  ownerName: varchar("owner_name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  
  // الباقة المختارة
  selectedPlan: mysqlEnum("selected_plan", [
    "basic", // الباقة الأساسية - مجانية
    "professional", // الباقة الاحترافية - 199 ر.س/شهر
    "premium" // الباقة المميزة - 499 ر.س/شهر
  ]).default("basic").notNull(),
  
  // حالة الطلب
  status: mysqlEnum("status", [
    "pending", // قيد المراجعة
    "approved", // تمت الموافقة
    "rejected", // مرفوض
    "converted" // تم تحويله لحساب
  ]).default("pending").notNull(),
  
  // معلومات المراجعة
  reviewedBy: int("reviewed_by"), // الأدمن الذي راجع الطلب
  reviewedAt: timestamp("reviewed_at"),
  rejectionReason: text("rejection_reason"),
  
  // معلومات الحساب المنشأ
  createdUserId: int("created_user_id"), // معرف المستخدم المنشأ
  createdFacilityId: int("created_facility_id"), // معرف المنشأة المنشأة
  
  // ملاحظات
  notes: text("notes"),
  adminNotes: text("admin_notes"),
  
  // معلومات إضافية
  source: varchar("source", { length: 50 }).default("landing_page"), // مصدر التسجيل
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type VendorRegistration = typeof vendorRegistrations.$inferSelect;
export type InsertVendorRegistration = typeof vendorRegistrations.$inferInsert;


// ============================================
// نظام المفضلة للعملاء
// ============================================

/**
 * Favorites table - الخدمات المفضلة للعملاء
 */
export const favorites = mysqlTable("favorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  serviceId: int("serviceId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * User Calendar Events - أحداث التقويم الشخصي للعملاء
 */
export const userCalendarEvents = mysqlTable("userCalendarEvents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  eventDate: timestamp("eventDate").notNull(),
  endDate: timestamp("endDate"),
  eventType: mysqlEnum("eventType", ["booking", "reminder", "personal"]).default("personal").notNull(),
  referenceId: int("referenceId"), // bookingId if type is booking
  color: varchar("color", { length: 20 }).default("#7A1B3E"),
  isAllDay: boolean("isAllDay").default(false).notNull(),
  reminderBefore: int("reminderBefore"), // minutes before event
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserCalendarEvent = typeof userCalendarEvents.$inferSelect;
export type InsertUserCalendarEvent = typeof userCalendarEvents.$inferInsert;


// ============================================
// نظام الأسئلة المخصصة (Custom Fields)
// ============================================

/**
 * Custom Fields - الأسئلة المخصصة
 * يمكن للمورد إنشاء أسئلة مخصصة للحجز أو الحدث
 */
export const customFields = mysqlTable("custom_fields", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId"), // الخدمة المرتبطة (اختياري)
  facilityId: int("facilityId"), // المنشأة المالكة
  
  // معلومات السؤال
  label: varchar("label", { length: 255 }).notNull(), // عنوان السؤال
  labelEn: varchar("labelEn", { length: 255 }),
  
  // نوع السؤال
  fieldType: mysqlEnum("fieldType", [
    "text",        // نصي
    "number",      // أرقام
    "date",        // تاريخ
    "dropdown",    // قائمة منسدلة
    "multi_select", // اختيار متعدد
    "location",    // موقع على الخريطة
    "image",       // صورة
    "file"         // ملف
  ]).notNull(),
  
  // نطاق الظهور
  scope: mysqlEnum("customFieldScope", ["booking", "event", "service"]).default("booking").notNull(),
  
  // إعدادات العرض
  placeholder: varchar("placeholder", { length: 255 }), // مثال داخل الخانة
  helperText: varchar("helperText", { length: 500 }), // شرح سطر واحد
  
  // الخيارات (للقوائم والاختيار المتعدد)
  options: text("options"), // JSON array للخيارات
  
  // إعدادات الملفات
  allowedTypes: varchar("allowedTypes", { length: 255 }), // أنواع الملفات المسموحة
  maxFileSize: int("maxFileSize"), // الحجم الأقصى بالميجابايت
  
  // التسعير (للأسئلة المدفوعة)
  isPriced: boolean("isPriced").default(false).notNull(),
  pricingType: mysqlEnum("fieldPricingType", ["flat", "per_unit"]).default("flat"),
  price: decimal("fieldPrice", { precision: 10, scale: 2 }),
  
  // الإعدادات
  isRequired: boolean("isRequired").default(false).notNull(),
  isEnabled: boolean("isEnabled").default(true).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  
  // التحقق
  validationRules: text("validationRules"), // JSON للقواعد
  minValue: decimal("minValue", { precision: 10, scale: 2 }), // للأرقام
  maxValue: decimal("maxValue", { precision: 10, scale: 2 }), // للأرقام
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CustomField = typeof customFields.$inferSelect;
export type InsertCustomField = typeof customFields.$inferInsert;

/**
 * Custom Field Answers - إجابات الأسئلة المخصصة
 * يحفظ إجابات العميل على الأسئلة المخصصة
 */
export const customFieldAnswers = mysqlTable("custom_field_answers", {
  id: int("id").autoincrement().primaryKey(),
  fieldId: int("fieldId").notNull(),
  bookingId: int("bookingId"), // الحجز المرتبط
  eventId: int("eventId"), // الحدث المرتبط
  userId: int("userId").notNull(), // المستخدم الذي أجاب
  
  // الإجابة
  textValue: text("textValue"), // للنص والأرقام
  numberValue: decimal("numberValue", { precision: 10, scale: 2 }), // للأرقام
  dateValue: timestamp("dateValue"), // للتاريخ
  selectedOptions: text("selectedOptions"), // JSON للخيارات المختارة
  locationValue: text("locationValue"), // JSON للموقع {lat, lng, address}
  fileUrl: varchar("fileUrl", { length: 500 }), // رابط الملف/الصورة
  fileName: varchar("fileName", { length: 255 }), // اسم الملف
  
  // التسعير (إذا كان السؤال مدفوع)
  calculatedPrice: decimal("calculatedPrice", { precision: 10, scale: 2 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CustomFieldAnswer = typeof customFieldAnswers.$inferSelect;
export type InsertCustomFieldAnswer = typeof customFieldAnswers.$inferInsert;



// ============================================
// نظام Magic Link للتسجيل الموحد
// ============================================

/**
 * Magic Links table - روابط الدخول السحرية
 * - one-time use
 * - تنتهي خلال 10-15 دقيقة
 * - تدعم Universal Links / App Links
 */
export const magicLinks = mysqlTable("magic_links", {
  id: int("id").autoincrement().primaryKey(),
  
  // التوكن الفريد
  token: varchar("token", { length: 64 }).notNull().unique(),
  
  // بيانات المستخدم
  email: varchar("email", { length: 320 }).notNull(),
  userId: int("user_id"), // معرف المستخدم (إذا كان موجوداً)
  
  // حالة الرابط
  isUsed: boolean("is_used").default(false).notNull(),
  usedAt: timestamp("used_at"),
  
  // الصلاحية
  expiresAt: timestamp("expires_at").notNull(),
  
  // معلومات الطلب
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  // معلومات الاستخدام
  usedIpAddress: varchar("used_ip_address", { length: 45 }),
  usedUserAgent: text("used_user_agent"),
  
  // بصمة الجهاز للأمان
  deviceFingerprint: varchar("device_fingerprint", { length: 64 }),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type MagicLink = typeof magicLinks.$inferSelect;
export type InsertMagicLink = typeof magicLinks.$inferInsert;

/**
 * Phone Requirement Check - للتحقق من إلزامية رقم الجوال
 * يُستخدم لمنع إنشاء حجز أو حدث بدون رقم جوال
 */
// ملاحظة: حقل phone موجود في جدول users
// نضيف حقل phoneRequiredAt لتتبع متى طُلب من المستخدم إدخال رقمه


// ============================================
// نظام الإشعارات للتطبيق (Push Notifications)
// ============================================

/**
 * Push Tokens table - توكنات الإشعارات للأجهزة
 */
export const pushTokens = mysqlTable("push_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  platform: mysqlEnum("platform", ["ios", "android", "web"]).notNull(),
  deviceName: varchar("device_name", { length: 100 }),
  isActive: boolean("is_active").default(true).notNull(),
  lastUsedAt: timestamp("last_used_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PushToken = typeof pushTokens.$inferSelect;
export type InsertPushToken = typeof pushTokens.$inferInsert;

/**
 * Push Notifications Log - سجل الإشعارات المرسلة
 */
export const pushNotificationsLog = mysqlTable("push_notifications_log", {
  id: int("id").autoincrement().primaryKey(),
  
  // المرسل إليه
  userId: int("user_id"), // null = إشعار جماعي
  targetRole: mysqlEnum("target_role", ["all", "user", "provider", "admin"]),
  
  // محتوى الإشعار
  title: varchar("title", { length: 255 }).notNull(),
  body: text("body").notNull(),
  data: json("data"), // بيانات إضافية (deepLink, bookingId, etc.)
  
  // نوع الإشعار
  type: mysqlEnum("type", [
    "booking_new",
    "booking_confirmed",
    "booking_cancelled",
    "payment_success",
    "payment_failed",
    "reminder",
    "subscription_expiring",
    "subscription_expired",
    "general",
    "promo"
  ]).notNull(),
  
  // الحالة
  status: mysqlEnum("status", ["pending", "sent", "failed", "partial"]).default("pending").notNull(),
  sentCount: int("sent_count").default(0),
  failedCount: int("failed_count").default(0),
  errorMessage: text("error_message"),
  
  // من أرسل الإشعار
  sentBy: int("sent_by"), // null = النظام
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  sentAt: timestamp("sent_at"),
});

export type PushNotificationLog = typeof pushNotificationsLog.$inferSelect;
export type InsertPushNotificationLog = typeof pushNotificationsLog.$inferInsert;


/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام الدفع المرن خارج المنصة مع التوثيق
 * ═══════════════════════════════════════════════════════════════════════════════
 */

/**
 * Payment Agreements - اتفاقيات الدفع الموثقة
 * يوثق الاتفاق بين العميل ومقدم الخدمة على طريقة الدفع والشروط
 */
export const paymentAgreements = mysqlTable("payment_agreements", {
  id: int("id").autoincrement().primaryKey(),
  
  // الأطراف
  bookingId: int("booking_id").notNull(), // الحجز المرتبط
  customerId: int("customer_id").notNull(), // العميل
  vendorId: int("vendor_id").notNull(), // مقدم الخدمة
  facilityId: int("facility_id").notNull(), // المنشأة
  
  // تفاصيل الدفع
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // المبلغ الإجمالي
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0.00").notNull(), // المبلغ المدفوع
  remainingAmount: decimal("remaining_amount", { precision: 10, scale: 2 }).notNull(), // المبلغ المتبقي
  
  // طريقة الدفع
  paymentMethod: mysqlEnum("payment_method", [
    "cash",           // نقدي
    "bank_transfer",  // تحويل بنكي
    "installments",   // أقساط
    "check",          // شيك
    "deferred",       // آجل
    "mixed"           // مختلط (عدة طرق)
  ]).notNull(),
  
  // حالة الدفع
  status: mysqlEnum("status", [
    "pending",        // معلق
    "partial",        // مدفوع جزئياً
    "completed",      // مكتمل
    "disputed",       // متنازع عليه
    "cancelled"       // ملغي
  ]).default("pending").notNull(),
  
  // تفاصيل الأقساط (إذا كانت الطريقة installments)
  installmentsCount: int("installments_count"), // عدد الأقساط
  installmentAmount: decimal("installment_amount", { precision: 10, scale: 2 }), // قيمة القسط
  installmentFrequency: mysqlEnum("installment_frequency", ["weekly", "monthly", "custom"]), // دورية القسط
  
  // الشروط والملاحظات
  terms: text("terms"), // شروط الدفع
  notes: text("notes"), // ملاحظات إضافية
  vendorNotes: text("vendor_notes"), // ملاحظات مقدم الخدمة (خاصة)
  
  // التوقيع الرقمي
  customerAgreedAt: timestamp("customer_agreed_at"), // متى وافق العميل
  vendorAgreedAt: timestamp("vendor_agreed_at"), // متى وافق مقدم الخدمة
  agreementHash: varchar("agreement_hash", { length: 64 }), // hash للتوثيق
  
  // تواريخ مهمة
  dueDate: timestamp("due_date"), // موعد الاستحقاق النهائي
  completedAt: timestamp("completed_at"), // متى اكتمل الدفع
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PaymentAgreement = typeof paymentAgreements.$inferSelect;
export type InsertPaymentAgreement = typeof paymentAgreements.$inferInsert;

/**
 * Agreement Installments - أقساط الاتفاقية
 * جدول الأقساط المرتبطة باتفاقية دفع مرنة
 */
export const agreementInstallments = mysqlTable("agreement_installments", {
  id: int("id").autoincrement().primaryKey(),
  
  agreementId: int("agreement_id").notNull(), // الاتفاقية المرتبطة
  
  // تفاصيل القسط
  installmentNumber: int("installment_number").notNull(), // رقم القسط (1، 2، 3...)
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // قيمة القسط
  dueDate: timestamp("due_date").notNull(), // موعد الاستحقاق
  
  // حالة القسط
  status: mysqlEnum("status", [
    "pending",    // معلق
    "paid",       // مدفوع
    "overdue",    // متأخر
    "waived"      // معفى
  ]).default("pending").notNull(),
  
  // تفاصيل الدفع
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0.00"),
  paidAt: timestamp("paid_at"), // متى تم الدفع
  paymentMethod: varchar("payment_method", { length: 50 }), // طريقة دفع هذا القسط
  
  // الإثباتات
  proofId: int("proof_id"), // ربط بإثبات الدفع
  
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AgreementInstallment = typeof agreementInstallments.$inferSelect;
export type InsertAgreementInstallment = typeof agreementInstallments.$inferInsert;

/**
 * Payment Proofs - إثباتات الدفع
 * صور الإيصالات، لقطات التحويل، الشيكات، إلخ
 */
export const paymentProofs = mysqlTable("payment_proofs", {
  id: int("id").autoincrement().primaryKey(),
  
  agreementId: int("agreement_id").notNull(), // الاتفاقية المرتبطة
  installmentId: int("installment_id"), // القسط المرتبط (null = دفعة كاملة)
  
  // من رفع الإثبات
  uploadedBy: int("uploaded_by").notNull(), // userId
  uploaderRole: mysqlEnum("uploader_role", ["customer", "vendor"]).notNull(),
  
  // تفاصيل الإثبات
  type: mysqlEnum("type", [
    "receipt",        // إيصال
    "transfer_proof", // إثبات تحويل
    "check_image",    // صورة شيك
    "invoice",        // فاتورة
    "other"           // أخرى
  ]).notNull(),
  
  fileUrl: text("file_url").notNull(), // رابط الملف (S3)
  fileKey: varchar("file_key", { length: 255 }).notNull(), // مفتاح الملف في S3
  fileName: varchar("file_name", { length: 255 }),
  fileSize: int("file_size"), // بالبايت
  mimeType: varchar("mime_type", { length: 100 }),
  
  // المبلغ المثبت
  amount: decimal("amount", { precision: 10, scale: 2 }), // المبلغ في هذا الإثبات
  paymentDate: timestamp("payment_date"), // تاريخ الدفع المذكور في الإثبات
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",    // معلق (لم يراجع بعد)
    "verified",   // موثق (راجعه مقدم الخدمة)
    "rejected"    // مرفوض
  ]).default("pending").notNull(),
  
  verifiedBy: int("verified_by"), // من راجعه
  verifiedAt: timestamp("verified_at"),
  rejectionReason: text("rejection_reason"),
  
  notes: text("notes"), // ملاحظات من المرسل
  vendorNotes: text("vendor_notes"), // ملاحظات مقدم الخدمة
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PaymentProof = typeof paymentProofs.$inferSelect;
export type InsertPaymentProof = typeof paymentProofs.$inferInsert;

/**
 * Payment Timeline - سجل أحداث الدفع
 * يسجل كل حدث يحصل على الاتفاقية (دفعة، رفع إثبات، تأكيد، إلخ)
 */
export const paymentTimeline = mysqlTable("payment_timeline", {
  id: int("id").autoincrement().primaryKey(),
  
  agreementId: int("agreement_id").notNull(),
  
  // نوع الحدث
  eventType: mysqlEnum("event_type", [
    "agreement_created",      // إنشاء الاتفاقية
    "proof_uploaded",         // رفع إثبات
    "proof_verified",         // توثيق إثبات
    "proof_rejected",         // رفض إثبات
    "installment_paid",       // دفع قسط
    "payment_completed",      // اكتمال الدفع
    "dispute_opened",         // فتح نزاع
    "dispute_resolved",       // حل نزاع
    "agreement_cancelled"     // إلغاء الاتفاقية
  ]).notNull(),
  
  // من قام بالحدث
  actorId: int("actor_id"), // userId (null = النظام)
  actorRole: mysqlEnum("actor_role", ["customer", "vendor", "admin", "system"]),
  
  // تفاصيل الحدث
  amount: decimal("amount", { precision: 10, scale: 2 }), // المبلغ المتعلق بالحدث
  description: text("description"), // وصف الحدث
  metadata: json("metadata"), // بيانات إضافية (proofId, installmentId, etc.)
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PaymentTimelineEvent = typeof paymentTimeline.$inferSelect;
export type InsertPaymentTimelineEvent = typeof paymentTimeline.$inferInsert;

/**
 * Event RSVP - تسجيل الحضور من الصفحة العامة
 */
export const eventRsvp = mysqlTable("event_rsvp", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("event_id").notNull(),
  
  // معلومات الضيف
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  
  // الحضور
  status: mysqlEnum("status", [
    "attending",   // سأحضر
    "declined",    // أعتذر
    "maybe"        // ربما
  ]).notNull(),
  
  // عدد المرافقين
  guestCount: int("guest_count").default(0),
  
  // ملاحظات
  notes: text("notes"),
  
  // معلومات تقنية
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EventRsvp = typeof eventRsvp.$inferSelect;
export type InsertEventRsvp = typeof eventRsvp.$inferInsert;


/**
 * Service Offers - العروض الترويجية للخدمات
 */
export const serviceOffers = mysqlTable("service_offers", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  facilityId: int("facility_id").notNull(),
  
  // معلومات العرض
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  
  // السعر
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  offerPrice: decimal("offer_price", { precision: 10, scale: 2 }).notNull(),
  discountPercentage: int("discount_percentage"),
  
  // المناسبات المناسبة
  eventTypes: json("event_types").$type<string[]>(), // ["wedding", "birthday", "conference"]
  
  // عدد الضيوف
  minGuests: int("min_guests"),
  maxGuests: int("max_guests"),
  
  // المدة
  durationHours: int("duration_hours"),
  
  // ما يشمله العرض
  includes: json("includes").$type<string[]>(),
  
  // الشروط
  terms: text("terms"),
  
  // الحالة
  isActive: boolean("is_active").default(true).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  
  // الصلاحية
  validFrom: date("valid_from"),
  validUntil: date("valid_until"),
  
  // الحجوزات
  maxBookings: int("max_bookings"),
  currentBookings: int("current_bookings").default(0).notNull(),
  
  // الإحصائيات
  viewsCount: int("views_count").default(0).notNull(),
  
  // نوع البيع: inside_mahfal (يتحول لمهمة) أو outside_mahfal (ينتهي في السوق)
  saleType: varchar("sale_type", { length: 50 }).default("outside_mahfal").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ServiceOffer = typeof serviceOffers.$inferSelect;
export type InsertServiceOffer = typeof serviceOffers.$inferInsert;


// ============================================
// الخصائص الستة للمناسبات (Six Event Features)
// ============================================

/**
 * Event Websites - صفحات الويب للمناسبات
 * صفحة ويب مخصصة لكل مناسبة لمشاركتها مع المدعوين
 */
export const eventWebsites = mysqlTable("event_websites", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("event_id").notNull().unique(), // كل مناسبة لها صفحة واحدة
  userId: int("user_id").notNull(),
  
  // معلومات الصفحة
  slug: varchar("slug", { length: 100 }).notNull().unique(), // URL slug
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 500 }),
  description: text("description"),
  
  // التصميم
  theme: varchar("theme", { length: 50 }).default("elegant").notNull(), // elegant, modern, classic, romantic
  primaryColor: varchar("primary_color", { length: 20 }).default("#7A1B3E"),
  secondaryColor: varchar("secondary_color", { length: 20 }).default("#1B3E7A"),
  coverImage: text("cover_image"),
  logoImage: text("logo_image"),
  
  // المحتوى
  welcomeMessage: text("welcome_message"),
  scheduleText: text("schedule_text"),
  locationText: text("location_text"),
  dresscodeText: text("dresscode_text"),
  
  // الميزات
  showGuestList: boolean("show_guest_list").default(false).notNull(),
  showTimeline: boolean("show_timeline").default(true).notNull(),
  showLocation: boolean("show_location").default(true).notNull(),
  showRSVP: boolean("show_rsvp").default(true).notNull(),
  showGallery: boolean("show_gallery").default(true).notNull(),
  
  // الحالة
  isPublished: boolean("is_published").default(false).notNull(),
  isPasswordProtected: boolean("is_password_protected").default(false).notNull(),
  password: varchar("password", { length: 255 }), // hashed password
  
  // الإحصائيات
  viewsCount: int("views_count").default(0).notNull(),
  rsvpCount: int("rsvp_count").default(0).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  publishedAt: timestamp("published_at"),
});

export type EventWebsite = typeof eventWebsites.$inferSelect;
export type InsertEventWebsite = typeof eventWebsites.$inferInsert;



// ═══════════════════════════════════════════════════════════════════════════════
// نظام الثيم المركزي - Theme Settings
// ═══════════════════════════════════════════════════════════════════════════════
export const themeSettings = mysqlTable("theme_settings", {
  id: int("id").primaryKey().autoincrement(),
  portal: varchar("portal", { length: 20 }).notNull(), // mahfal | souq | nasaq
  category: varchar("category", { length: 50 }).notNull(), // branding | colors | typography | layout | shadows | gradients | borders | misc
  settingKey: varchar("setting_key", { length: 100 }).notNull(),
  settingValue: text("setting_value").notNull(),
  valueType: varchar("value_type", { length: 30 }).notNull(), // color | url | text | size | font | number | shadow | gradient
  labelAr: varchar("label_ar", { length: 100 }),
  labelEn: varchar("label_en", { length: 100 }),
  sortOrder: int("sort_order").default(0).notNull(),
  defaultValue: text("default_value"),
  isActive: boolean("is_active").default(true).notNull(),
  updatedBy: int("updated_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type ThemeSetting = typeof themeSettings.$inferSelect;
export type InsertThemeSetting = typeof themeSettings.$inferInsert;


// ═══════════════════════════════════════════════════════════════════════════════
// نظام الاستفسارات - Inquiries System
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * جدول الاستفسارات - استفسارات العملاء عن المنتجات والخدمات
 */
export const inquiries = mysqlTable("inquiries", {
  id: int("id").primaryKey().autoincrement(),
  serviceId: int("service_id").notNull(), // الخدمة المستفسر عنها
  userId: int("user_id").notNull(), // العميل
  vendorId: int("vendor_id").notNull(), // التاجر (صاحب الخدمة)
  
  // محتوى الاستفسار
  question: text("question").notNull(), // السؤال
  customerName: varchar("customer_name", { length: 100 }), // اسم العميل (اختياري)
  customerPhone: varchar("customer_phone", { length: 20 }), // رقم العميل (اختياري)
  customerEmail: varchar("customer_email", { length: 320 }), // بريد العميل (اختياري)
  
  // الحالة
  status: mysqlEnum("status", ["pending", "answered", "closed"]).default("pending").notNull(),
  isPublic: boolean("is_public").default(false).notNull(), // هل يُنشر في FAQ؟
  isHelpful: boolean("is_helpful"), // هل كان الرد مفيداً؟ (تقييم العميل)
  
  // التوقيتات
  createdAt: timestamp("created_at").defaultNow().notNull(),
  answeredAt: timestamp("answered_at"),
  closedAt: timestamp("closed_at"),
});

export type Inquiry = typeof inquiries.$inferSelect;
export type InsertInquiry = typeof inquiries.$inferInsert;

/**
 * جدول ردود الاستفسارات
 */
export const inquiryReplies = mysqlTable("inquiry_replies", {
  id: int("id").primaryKey().autoincrement(),
  inquiryId: int("inquiry_id").notNull(), // الاستفسار
  vendorId: int("vendor_id").notNull(), // التاجر (المجيب)
  
  // محتوى الرد
  reply: text("reply").notNull(),
  isAutoReply: boolean("is_auto_reply").default(false).notNull(), // رد تلقائي؟
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type InquiryReply = typeof inquiryReplies.$inferSelect;
export type InsertInquiryReply = typeof inquiryReplies.$inferInsert;

/**
 * جدول قوالب الردود الجاهزة
 */
export const inquiryTemplates = mysqlTable("inquiry_templates", {
  id: int("id").primaryKey().autoincrement(),
  vendorId: int("vendor_id").notNull(), // التاجر
  
  title: varchar("title", { length: 100 }).notNull(), // عنوان القالب
  content: text("content").notNull(), // محتوى الرد
  
  // الإحصائيات
  usageCount: int("usage_count").default(0).notNull(), // عدد مرات الاستخدام
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type InquiryTemplate = typeof inquiryTemplates.$inferSelect;
export type InsertInquiryTemplate = typeof inquiryTemplates.$inferInsert;


/**
 * ═══════════════════════════════════════════════════════════════════════════
 * النظام المالي القانوني (ZATCA Compliant)
 * ═══════════════════════════════════════════════════════════════════════════
 * نظام متكامل لتوثيق جميع المعاملات المالية والفواتير والمرتجعات
 * حسب متطلبات هيئة الزكاة والضريبة والجمارك السعودية
 */

/**
 * جدول المعاملات المالية - توثيق كامل لكل معاملة
 * يحتوي على جميع التفاصيل القانونية المطلوبة
 */
export const paymentTransactions = mysqlTable("payment_transactions", {
  id: int("id").autoincrement().primaryKey(),
  // معرف فريد للمعاملة (UUID)
  transactionId: varchar("transaction_id", { length: 100 }).notNull().unique(),
  // الرقم المرجعي من البنك/البوابة
  referenceNumber: varchar("reference_number", { length: 255 }),
  
  // الربط بالكيانات
  bookingId: int("booking_id"), // رقم الحجز
  facilityId: int("facility_id").notNull(), // المنشأة (البائع)
  userId: int("user_id").notNull(), // العميل (المشتري)
  
  // تفاصيل الدفع
  paymentMethod: mysqlEnum("payment_method", [
    "card",           // بطاقة (مدى/فيزا/ماستركارد/Apple Pay)
    "tabby",          // تابي
    "tamara",         // تمارا
    "cash",           // نقداً
    "bank_transfer"   // حوالة بنكية
  ]).notNull(),
  paymentType: mysqlEnum("payment_type", [
    "deposit",        // عربون
    "remaining",      // الباقي
    "full"            // المبلغ الكامل
  ]).notNull(),
  
  // المبالغ المالية
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // المبلغ الأساسي
  vatRate: decimal("vat_rate", { precision: 5, scale: 2 }).default("15.00"), // نسبة الضريبة
  vatAmount: decimal("vat_amount", { precision: 10, scale: 2 }).notNull(), // قيمة الضريبة
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // الإجمالي شامل الضريبة
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // حالة المعاملة
  status: mysqlEnum("status", [
    "pending",        // قيد الانتظار
    "completed",      // مكتملة
    "failed",         // فشلت
    "refunded",       // مسترجعة
    "cancelled"       // ملغاة
  ]).default("pending").notNull(),
  
  // تفاصيل الحوالة البنكية (إن وجدت)
  bankName: varchar("bank_name", { length: 100 }), // اسم البنك
  senderName: varchar("sender_name", { length: 255 }), // اسم المحول
  senderAccountNumber: varchar("sender_account_number", { length: 50 }), // رقم حساب المحول
  receiptUrl: varchar("receipt_url", { length: 500 }), // صورة الإيصال
  
  // معلومات التوثيق
  verifiedBy: int("verified_by"), // من وثّق الدفع (admin أو vendor)
  verifiedAt: timestamp("verified_at"), // تاريخ التوثيق
  rejectionReason: text("rejection_reason"), // سبب الرفض (إن وجد)
  
  // معلومات تقنية للتدقيق
  ipAddress: varchar("ip_address", { length: 45 }), // عنوان IP
  userAgent: text("user_agent"), // معلومات المتصفح
  
  // التواريخ
  transactionDate: timestamp("transaction_date").notNull(), // تاريخ المعاملة
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  
  // ملاحظات إضافية
  notes: text("notes"),
});

export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = typeof paymentTransactions.$inferInsert;

/**
 * جدول الفواتير الإلكترونية (ZATCA Compliant)
 * فواتير رسمية متوافقة مع متطلبات هيئة الزكاة والضريبة والجمارك
 */
export const zatcaInvoices = mysqlTable("zatca_invoices", {
  id: int("id").autoincrement().primaryKey(),
  // رقم الفاتورة (تسلسلي فريد)
  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),
  // معرف فريد UUID
  invoiceUuid: varchar("invoice_uuid", { length: 100 }).notNull().unique(),
  
  // الربط
  bookingId: int("booking_id"),
  facilityId: int("facility_id").notNull(), // البائع
  userId: int("user_id").notNull(), // المشتري
  paymentTransactionId: int("payment_transaction_id"), // المعاملة المرتبطة
  
  // بيانات البائع (المنشأة)
  sellerName: varchar("seller_name", { length: 255 }).notNull(),
  sellerCommercialRegister: varchar("seller_commercial_register", { length: 50 }), // السجل التجاري
  sellerTaxNumber: varchar("seller_tax_number", { length: 50 }), // الرقم الضريبي
  sellerAddress: text("seller_address"),
  sellerPhone: varchar("seller_phone", { length: 20 }),
  sellerEmail: varchar("seller_email", { length: 255 }),
  
  // بيانات المشتري
  buyerName: varchar("buyer_name", { length: 255 }).notNull(),
  buyerPhone: varchar("buyer_phone", { length: 20 }),
  buyerEmail: varchar("buyer_email", { length: 255 }),
  buyerAddress: text("buyer_address"),
  buyerTaxNumber: varchar("buyer_tax_number", { length: 50 }), // إن وجد
  
  // تفاصيل الفاتورة
  invoiceDate: timestamp("invoice_date").notNull(), // تاريخ الإصدار
  dueDate: timestamp("due_date"), // تاريخ الاستحقاق
  
  // بنود الفاتورة (JSON)
  lineItems: text("line_items").notNull(), // [{description, quantity, unitPrice, total, vatRate, vatAmount}]
  
  // المبالغ
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(), // المجموع الفرعي
  vatAmount: decimal("vat_amount", { precision: 10, scale: 2 }).notNull(), // الضريبة
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // الإجمالي
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // QR Code (ZATCA)
  qrCode: text("qr_code"), // Base64 QR Code
  qrCodeData: text("qr_code_data"), // البيانات المشفرة في QR
  
  // الحالة
  status: mysqlEnum("status", [
    "draft",          // مسودة
    "issued",         // صادرة
    "paid",           // مدفوعة
    "cancelled",      // ملغاة
    "refunded"        // مسترجعة
  ]).default("draft").notNull(),
  
  // ملاحظات
  notes: text("notes"),
  
  // التواريخ
  paidAt: timestamp("paid_at"), // تاريخ الدفع
  cancelledAt: timestamp("cancelled_at"), // تاريخ الإلغاء
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ZatcaInvoice = typeof zatcaInvoices.$inferSelect;
export type InsertZatcaInvoice = typeof zatcaInvoices.$inferInsert;

/**
 * جدول المرتجعات (Refunds)
 * توثيق جميع عمليات استرجاع الأموال
 */
export const refunds = mysqlTable("refunds", {
  id: int("id").autoincrement().primaryKey(),
  // معرف فريد للاسترجاع
  refundId: varchar("refund_id", { length: 100 }).notNull().unique(),
  
  // الربط
  originalTransactionId: int("original_transaction_id").notNull(), // المعاملة الأصلية
  invoiceId: int("invoice_id"), // الفاتورة المرتبطة
  facilityId: int("facility_id").notNull(),
  userId: int("user_id").notNull(),
  
  // تفاصيل الاسترجاع
  refundReason: text("refund_reason").notNull(), // سبب الاسترجاع
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }).notNull(), // المبلغ المسترجع
  vatAmount: decimal("vat_amount", { precision: 10, scale: 2 }), // الضريبة المستردة
  totalRefundAmount: decimal("total_refund_amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  
  // الموافقة
  requestedBy: int("requested_by").notNull(), // من طلب الاسترجاع
  approvedBy: int("approved_by"), // من وافق (admin)
  approvedAt: timestamp("approved_at"), // تاريخ الموافقة
  
  // الحالة
  status: mysqlEnum("status", [
    "pending",        // قيد المراجعة
    "approved",       // موافق عليه
    "rejected",       // مرفوض
    "completed"       // مكتمل
  ]).default("pending").notNull(),
  
  // الرقم المرجعي للاسترجاع (من البنك/البوابة)
  refundReferenceNumber: varchar("refund_reference_number", { length: 255 }),
  
  // التواريخ
  refundDate: timestamp("refund_date"), // تاريخ تنفيذ الاسترجاع
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  
  // ملاحظات
  notes: text("notes"),
  rejectionReason: text("rejection_reason"), // سبب الرفض (إن وجد)
});

export type Refund = typeof refunds.$inferSelect;
export type InsertRefund = typeof refunds.$inferInsert;


// ═══════════════════════════════════════════════════════════════════
// نظام محلات الورد (Flower Shop System) — Template-Driven
// ═══════════════════════════════════════════════════════════════════

/**
 * مخزون الورد — كل نوع ورد مع مصدره وكميته وعمره
 * الحالات: active / low_stock / expired / archived
 */
export const flowerInventory = mysqlTable("flower_inventory", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  // بيانات الوردة
  name: varchar("name", { length: 100 }).notNull(), // مثل: جوري، توليب، أقحوان
  nameEn: varchar("name_en", { length: 100 }),
  source: varchar("source", { length: 100 }).notNull(), // كيني، هولندي، محلي، إكوادوري
  color: varchar("color", { length: 50 }), // أحمر، أبيض، وردي، مشكّل
  
  // الكمية والتسعير
  quantity: int("quantity").default(0).notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).notNull(), // سعر الشراء للوحدة
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }), // سعر البيع المقترح
  
  // عمر الورد — مهم جداً للتنبيهات
  receivedAt: bigint("received_at", { mode: "number" }).notNull(), // تاريخ الاستلام (Unix ms)
  shelfLifeHours: int("shelf_life_hours").default(72), // العمر الافتراضي بالساعات
  
  // الحالة
  status: mysqlEnum("flower_inv_status", ["active", "low_stock", "expired", "archived"]).default("active").notNull(),
  showToCustomer: boolean("show_to_customer").default(false), // إظهار تفاصيل الورد للعميل
  
  // صورة اختيارية
  image: text("image"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerInventory = typeof flowerInventory.$inferSelect;
export type InsertFlowerInventory = typeof flowerInventory.$inferInsert;

/**
 * قوالب الباقات (Bouquet Templates) — الوصفات الجاهزة
 * كل باقة = Recipe من أنواع ورد + حجم + طابع
 * الحالات: draft / published / archived
 */
export const bouquetTemplates = mysqlTable("bouquet_templates", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  image: text("image"),
  
  // التصنيف
  size: mysqlEnum("bouquet_size", ["small", "medium", "large", "xlarge"]).default("medium").notNull(),
  mood: varchar("mood", { length: 100 }), // رومانسي، كلاسيكي، عصري، فخم
  occasion: varchar("occasion", { length: 100 }), // زواج، تخرج، عيد ميلاد، تهنئة، عام
  
  // المكونات (Recipe) — JSON array: [{flowerId, flowerName, quantity, isSubstitutable, alternativeFlowerId}]
  recipe: json("recipe"),
  
  // التسعير
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  costPrice: decimal("cost_price", { precision: 10, scale: 2 }), // تكلفة المكونات
  
  // تشيك بوكسات التحكم
  isActive: boolean("is_active").default(true).notNull(),
  showInServices: boolean("show_in_services").default(true).notNull(), // تظهر في الخدمات
  allowCustomization: boolean("allow_customization").default(false), // تقبل تخصيص
  allowVase: boolean("allow_vase").default(true), // تقبل فازة
  suitableForRush: boolean("suitable_for_rush").default(false), // مناسبة للزحمة
  isDailyOffer: boolean("is_daily_offer").default(false), // عرض اليوم
  
  // الحالة
  status: mysqlEnum("bouquet_status", ["draft", "published", "archived"]).default("draft").notNull(),
  totalSold: int("total_sold").default(0).notNull(), // عدد المبيعات (يمنع الحذف إذا > 0)
  
  // ترتيب العرض
  displayOrder: int("display_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type BouquetTemplate = typeof bouquetTemplates.$inferSelect;
export type InsertBouquetTemplate = typeof bouquetTemplates.$inferInsert;

/**
 * قوالب الفازات — الفازة = خدمة إضافية
 * لا أسماء ولا صور، فقط سعة ومصدر وسعر
 */
export const vaseTemplates = mysqlTable("vase_templates", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  capacity: mysqlEnum("vase_capacity", ["small", "medium", "large"]).default("medium").notNull(),
  sourceType: mysqlEnum("vase_source", ["shop", "supplier"]).default("shop").notNull(), // محل أو مندوب
  
  price: decimal("vase_price", { precision: 10, scale: 2 }).notNull(),
  quantity: int("vase_quantity").default(0).notNull(),
  
  // التحكم
  isAvailableToday: boolean("is_available_today").default(true).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  status: mysqlEnum("vase_status", ["draft", "published", "archived"]).default("published").notNull(),
  totalSold: int("vase_total_sold").default(0).notNull(),
  
  // سياسة البدائل
  substitutePolicy: mysqlEnum("substitute_policy", ["refund", "upgrade", "none"]).default("upgrade"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type VaseTemplate = typeof vaseTemplates.$inferSelect;
export type InsertVaseTemplate = typeof vaseTemplates.$inferInsert;

/**
 * الهدايا (Addons) — شوكولاتة، تمر، بخور، عطر
 */
export const flowerGiftAddons = mysqlTable("flower_gift_addons", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  name: varchar("gift_name", { length: 150 }).notNull(),
  description: text("gift_description"),
  image: text("gift_image"),
  
  price: decimal("gift_price", { precision: 10, scale: 2 }).notNull(),
  quantity: int("gift_quantity"), // null = غير محدود
  
  // التحكم
  isAvailableToday: boolean("gift_available_today").default(true).notNull(),
  isActive: boolean("gift_active").default(true).notNull(),
  hideWhenOutOfStock: boolean("hide_when_out_of_stock").default(true), // تختفي تلقائياً إذا خلصت
  status: mysqlEnum("gift_status", ["draft", "published", "archived"]).default("published").notNull(),
  totalSold: int("gift_total_sold").default(0).notNull(),
  
  displayOrder: int("gift_display_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerGiftAddon = typeof flowerGiftAddons.$inferSelect;
export type InsertFlowerGiftAddon = typeof flowerGiftAddons.$inferInsert;

/**
 * الباقات الموسمية (رمضان، عيد، يوم الأم، إلخ)
 */
export const seasonalPackages = mysqlTable("seasonal_packages", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  name: varchar("season_name", { length: 150 }).notNull(),
  description: text("season_description"),
  image: text("season_image"),
  
  // المكونات — JSON: {bouquetTemplateId, giftAddonIds[], giftCardIncluded, customMessage}
  components: json("season_components"),
  
  price: decimal("season_price", { precision: 10, scale: 2 }).notNull(),
  
  // فترة التفعيل
  startDate: bigint("season_start", { mode: "number" }), // Unix ms
  endDate: bigint("season_end", { mode: "number" }), // Unix ms
  
  // التحكم
  isActive: boolean("season_active").default(false).notNull(),
  status: mysqlEnum("season_status", ["draft", "published", "archived"]).default("draft").notNull(),
  totalSold: int("season_total_sold").default(0).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type SeasonalPackage = typeof seasonalPackages.$inferSelect;
export type InsertSeasonalPackage = typeof seasonalPackages.$inferInsert;

/**
 * مناطق التوصيل — 3 فئات: قريب، متوسط، بعيد
 */
export const flowerDeliveryZones = mysqlTable("flower_delivery_zones", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  zoneName: varchar("zone_name", { length: 100 }).notNull(), // قريب، متوسط، بعيد
  zoneType: mysqlEnum("zone_type", ["near", "medium", "far"]).default("near").notNull(),
  
  price: decimal("zone_price", { precision: 10, scale: 2 }).notNull(),
  estimatedMinutes: int("estimated_minutes").default(30), // الوقت المتوقع بالدقائق
  
  // القيود
  allowVase: boolean("zone_allow_vase").default(true), // السماح بالفازة
  allowCustomization: boolean("zone_allow_custom").default(true), // السماح بالتخصيص
  maxWeight: decimal("zone_max_weight", { precision: 5, scale: 2 }), // الحد الأقصى للوزن (كجم)
  
  isActive: boolean("zone_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerDeliveryZone = typeof flowerDeliveryZones.$inferSelect;
export type InsertFlowerDeliveryZone = typeof flowerDeliveryZones.$inferInsert;

/**
 * كروت الإهداء — نص + خلفية
 */
export const flowerGiftCards = mysqlTable("flower_gift_cards", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  // نوع الكرت
  cardType: mysqlEnum("card_type", ["general", "custom_image", "text_only"]).default("general").notNull(),
  
  // المحتوى
  templateName: varchar("card_template_name", { length: 100 }), // اسم القالب
  defaultMessage: text("card_default_message"), // رسالة افتراضية
  backgroundImage: text("card_bg_image"), // صورة الخلفية
  
  // التحكم
  allowCustomImage: boolean("allow_custom_image").default(false), // السماح برفع صورة
  allowCustomMessage: boolean("allow_custom_message").default(true),
  isPrintReady: boolean("is_print_ready").default(false), // ملف طباعة جاهز
  
  isActive: boolean("card_active").default(true).notNull(),
  status: mysqlEnum("card_status", ["draft", "published", "archived"]).default("published").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerGiftCard = typeof flowerGiftCards.$inferSelect;
export type InsertFlowerGiftCard = typeof flowerGiftCards.$inferInsert;

/**
 * أوقات الدوام — جدول أيام الأسبوع
 */
export const flowerBusinessHours = mysqlTable("flower_business_hours", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  
  dayOfWeek: int("day_of_week").notNull(), // 0=أحد, 1=اثنين, ... 6=سبت
  
  isOpen: boolean("is_open").default(true).notNull(),
  openTime: varchar("open_time", { length: 5 }), // "09:00"
  closeTime: varchar("close_time", { length: 5 }), // "22:00"
  
  acceptFutureOrders: boolean("accept_future_orders").default(true), // استقبال طلبات مستقبلية
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerBusinessHours = typeof flowerBusinessHours.$inferSelect;
export type InsertFlowerBusinessHours = typeof flowerBusinessHours.$inferInsert;

/**
 * قواعد المحل — زحمة، إخفاء، تقييد
 */
export const flowerShopRules = mysqlTable("flower_shop_rules", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull().unique(), // قاعدة واحدة لكل منشأة
  
  // وضع الزحمة
  rushModeEnabled: boolean("rush_mode").default(false).notNull(),
  rushHideGifts: boolean("rush_hide_gifts").default(true), // إيقاف الهدايا وقت الزحمة
  rushHideCustomization: boolean("rush_hide_custom").default(true), // إيقاف التخصيص
  rushOnlyQuickBouquets: boolean("rush_only_quick").default(true), // فقط الباقات السريعة
  
  // عرض اليوم
  dailyOfferEnabled: boolean("daily_offer_enabled").default(false),
  dailyOfferAutoGenerate: boolean("daily_offer_auto").default(false), // توليد تلقائي
  dailyOfferMaxQuantity: int("daily_offer_max_qty").default(10),
  dailyOfferDiscountPercent: int("daily_offer_discount").default(20), // نسبة الخصم
  
  // إعدادات عامة
  showFlowerDetails: boolean("show_flower_details").default(false), // إظهار تفاصيل الورد للعميل
  allowCustomBouquet: boolean("allow_custom_bouquet").default(true), // السماح بباقة مخصصة
  maxCustomOptions: int("max_custom_options").default(3), // الحد الأقصى لخيارات التخصيص
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerShopRules = typeof flowerShopRules.$inferSelect;
export type InsertFlowerShopRules = typeof flowerShopRules.$inferInsert;

/**
 * طلبات الورد — مع Snapshot كامل
 */
export const flowerOrders = mysqlTable("flower_orders", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  customerId: int("customer_id").notNull(),
  
  // نوع الطلب
  orderType: mysqlEnum("order_type", ["bouquet", "custom", "daily_offer", "seasonal"]).default("bouquet").notNull(),
  
  // المكونات المختارة
  bouquetTemplateId: int("bouquet_template_id"),
  vaseTemplateId: int("vase_template_id"),
  seasonalPackageId: int("seasonal_package_id"),
  giftCardId: int("gift_card_id"),
  
  // الهدايا المختارة — JSON array: [{addonId, name, price, quantity}]
  selectedAddons: json("selected_addons"),
  
  // بيانات الباقة المخصصة — JSON: {size, mood, preferredFlower, generatedRecipe}
  customBouquetData: json("custom_bouquet_data"),
  
  // كرت الإهداء
  giftMessage: text("gift_message"),
  giftCardImage: text("gift_card_image"), // صورة مرفوعة من العميل
  
  // التوصيل
  deliveryZoneId: int("delivery_zone_id"),
  deliveryAddress: text("delivery_address"),
  deliveryPhone: varchar("delivery_phone", { length: 20 }),
  deliveryNotes: text("delivery_notes"),
  preferredDeliveryTime: bigint("preferred_delivery_time", { mode: "number" }), // Unix ms
  
  // التسعير
  bouquetPrice: decimal("bouquet_price", { precision: 10, scale: 2 }).default("0"),
  vasePrice: decimal("vase_price", { precision: 10, scale: 2 }).default("0"),
  addonsPrice: decimal("addons_price", { precision: 10, scale: 2 }).default("0"),
  deliveryPrice: decimal("delivery_price", { precision: 10, scale: 2 }).default("0"),
  discountAmount: decimal("flower_discount", { precision: 10, scale: 2 }).default("0"),
  totalPrice: decimal("flower_total", { precision: 10, scale: 2 }).notNull(),
  
  // الحالة
  status: mysqlEnum("flower_order_status", [
    "pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"
  ]).default("pending").notNull(),
  
  paymentStatus: mysqlEnum("flower_payment_status", ["pending", "paid", "refunded"]).default("pending").notNull(),
  
  // Snapshot — نسخة كاملة من كل البيانات وقت الطلب (JSON)
  orderSnapshot: json("order_snapshot"),
  
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type FlowerOrder = typeof flowerOrders.$inferSelect;
export type InsertFlowerOrder = typeof flowerOrders.$inferInsert;

/**
 * تنبيهات عمر الورد — تتولد تلقائياً
 */
export const flowerAlerts = mysqlTable("flower_alerts", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facility_id").notNull(),
  inventoryId: int("inventory_id").notNull(),
  
  alertType: mysqlEnum("alert_type", ["warning_24h", "critical_48h", "expired"]).notNull(),
  message: text("alert_message"),
  
  // الإجراء المتخذ
  actionTaken: mysqlEnum("action_taken", ["none", "daily_offer", "discount", "hidden"]).default("none"),
  isRead: boolean("is_read").default(false).notNull(),
  isDismissed: boolean("is_dismissed").default(false).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type FlowerAlert = typeof flowerAlerts.$inferSelect;
export type InsertFlowerAlert = typeof flowerAlerts.$inferInsert;


// ============================================
// نظام الحجر (Quarantine) — عزل السجلات المعطوبة
// ============================================

/**
 * quarantine_records — سجل مركزي لكل عملية عزل
 * يحتفظ بنسخة من البيانات الأصلية + سبب العزل + من عزلها
 */
export const quarantineRecords = mysqlTable("quarantine_records", {
  id: int("id").autoincrement().primaryKey(),
  
  // ما الجدول والسجل المعزول
  sourceTable: varchar("source_table", { length: 100 }).notNull(), // bookings, services, etc.
  sourceId: int("source_id").notNull(), // ID في الجدول الأصلي
  
  // سبب العزل
  reason: mysqlEnum("quarantine_reason", [
    "orphan_no_service",      // حجز بدون خدمة
    "orphan_no_user",         // سجل بدون مستخدم
    "orphan_no_facility",     // سجل بدون منشأة
    "null_critical_field",    // حقل حرج فارغ
    "duplicate_record",       // سجل مكرر
    "data_integrity_error",   // خطأ سلامة بيانات
    "manual_quarantine",      // عزل يدوي من الأدمن
  ]).notNull(),
  
  reasonDetails: text("reason_details"), // تفاصيل إضافية
  
  // نسخة من البيانات الأصلية (JSON snapshot)
  originalData: json("original_data"),
  
  // من عزلها
  quarantinedBy: varchar("quarantined_by", { length: 100 }).default("system").notNull(), // system أو admin:{userId}
  
  // حالة العزل
  status: mysqlEnum("quarantine_status", [
    "quarantined",  // معزول
    "restored",     // تم استعادته
    "deleted",      // تم حذفه نهائياً
    "resolved",     // تم حل المشكلة
  ]).default("quarantined").notNull(),
  
  resolvedBy: varchar("resolved_by", { length: 100 }),
  resolvedAt: timestamp("resolved_at"),
  resolutionNotes: text("resolution_notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type QuarantineRecord = typeof quarantineRecords.$inferSelect;
export type InsertQuarantineRecord = typeof quarantineRecords.$inferInsert;


// ============================================
// نظام المحفظة والمعاملات المالية (Wallet & Transactions)
// ============================================

/**
 * wallet_transactions — معاملات المحفظة للموردين
 * تتبع كل عملية مالية (حجز، سحب، عمولة، استرجاع)
 */
export const walletTransactions = mysqlTable("wallet_transactions", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull(), // المورد (userId)
  
  // نوع المعاملة
  type: mysqlEnum("transaction_type", [
    "booking_payment",    // دفع من حجز
    "withdrawal",         // سحب أموال
    "commission",         // عمولة المنصة
    "refund",             // استرجاع
    "adjustment",         // تعديل يدوي من الأدمن
  ]).notNull(),
  
  // المبلغ (موجب = إضافة، سالب = خصم)
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  
  // الرصيد بعد المعاملة
  balanceAfter: decimal("balance_after", { precision: 10, scale: 2 }).notNull(),
  
  // الحالة
  status: mysqlEnum("transaction_status", [
    "pending",      // معلق
    "completed",    // مكتمل
    "failed",       // فشل
    "cancelled",    // ملغي
  ]).default("pending").notNull(),
  
  // ربط بالمصدر (حجز، فاتورة، إلخ)
  sourceType: varchar("source_type", { length: 50 }), // booking, invoice, withdrawal_request
  sourceId: int("source_id"), // ID المصدر
  
  // معلومات السحب (إذا كان نوع المعاملة withdrawal)
  withdrawalMethod: varchar("withdrawal_method", { length: 50 }), // bank_transfer, paypal, etc.
  withdrawalDetails: json("withdrawal_details"), // بيانات الحساب البنكي، إلخ
  
  // ملاحظات
  notes: text("notes"),
  adminNotes: text("admin_notes"), // ملاحظات الأدمن (للتعديلات اليدوية)
  
  // من أنشأ المعاملة
  createdBy: varchar("created_by", { length: 100 }).default("system").notNull(), // system أو admin:{userId}
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completed_at"),
});
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type InsertWalletTransaction = typeof walletTransactions.$inferInsert;

/**
 * vendor_customers — عملاء المورد
 * قائمة العملاء الذين حجزوا من المورد
 */
export const vendorCustomers = mysqlTable("vendor_customers", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id").notNull(), // المورد (userId)
  customerId: int("customer_id").notNull(), // العميل (userId)
  
  // إحصائيات
  totalBookings: int("total_bookings").default(0).notNull(), // عدد الحجوزات
  totalSpent: decimal("total_spent", { precision: 10, scale: 2 }).default("0").notNull(), // إجمالي المبالغ
  lastBookingDate: timestamp("last_booking_date"),
  
  // ملاحظات المورد على العميل
  notes: text("notes"),
  
  // تصنيف العميل (اختياري)
  customerType: mysqlEnum("customer_type", ["regular", "vip", "blocked"]).default("regular").notNull(),
  
  // هل محظور من المورد
  isBlocked: boolean("is_blocked").default(false).notNull(),
  blockedReason: text("blocked_reason"),
  blockedAt: timestamp("blocked_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type VendorCustomer = typeof vendorCustomers.$inferSelect;
export type InsertVendorCustomer = typeof vendorCustomers.$inferInsert;


/**
 * support_tickets — تذاكر الدعم الفني
 * طلبات الدعم من الموردين والعملاء
 */
export const supportTickets = mysqlTable("support_tickets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // مقدم الطلب
  
  // معلومات التذكرة
  subject: varchar("subject", { length: 255 }).notNull(), // الموضوع
  message: text("message").notNull(), // الرسالة
  category: mysqlEnum("category", ["technical", "billing", "general", "feature_request", "bug_report"]).default("general").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium").notNull(), // low, medium, high, urgent
  status: mysqlEnum("status", ["open", "in_progress", "resolved", "closed"]).default("open").notNull(),
  
  // الرد من الدعم
  response: text("response"),
  respondedBy: int("responded_by"), // admin userId
  respondedAt: timestamp("responded_at"),
  
  // المرفقات
  attachments: json("attachments"), // [{url, name, size}]
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  closedAt: timestamp("closed_at"),
});
export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;


// ============================================================
// 📱 نظام واتساب المؤسسي (WhatsApp Business Integration)
// ============================================================

/**
 * whatsapp_accounts — حسابات واتساب المربوطة
 * كل حساب يمثل رقم واتساب مربوط بمقدم خدمة (API provider)
 */
export const whatsappAccounts = mysqlTable("whatsapp_accounts", {
  id: int("id").autoincrement().primaryKey(),
  
  // المالك (يمكن أن يكون أدمن أو مورد)
  userId: int("user_id").notNull(),
  facilityId: int("facility_id"), // ربط بالمنشأة (اختياري)
  
  // معلومات الحساب
  accountName: varchar("account_name", { length: 200 }).notNull(), // اسم الحساب (مثل: خدمة حجوزات محفل)
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(), // رقم الواتساب
  countryCode: varchar("country_code", { length: 5 }).default("+966"),
  
  // مقدم الخدمة (API Provider)
  provider: mysqlEnum("provider", ["whatsapp_cloud", "360dialog", "twilio", "wati", "ultramsg", "green_api", "custom"]).default("whatsapp_cloud").notNull(),
  
  // بيانات الربط (مشفرة)
  apiKey: text("api_key"), // مفتاح API
  apiSecret: text("api_secret"), // سر API
  accessToken: text("access_token"), // توكن الوصول
  webhookSecret: text("webhook_secret"), // سر webhook
  businessAccountId: varchar("business_account_id", { length: 100 }), // WhatsApp Business Account ID
  phoneNumberId: varchar("phone_number_id", { length: 100 }), // Phone Number ID (Cloud API)
  instanceId: varchar("instance_id", { length: 100 }), // Instance ID (لبعض المزودين)
  apiBaseUrl: text("api_base_url"), // رابط API المخصص
  
  // الحالة
  status: mysqlEnum("status", ["active", "inactive", "pending", "error", "suspended"]).default("pending").notNull(),
  statusMessage: text("status_message"), // رسالة الحالة (مثل: خطأ في الاتصال)
  lastSyncAt: timestamp("last_sync_at"), // آخر مزامنة
  lastMessageAt: timestamp("last_message_at"), // آخر رسالة مرسلة
  
  // الإعدادات
  isDefault: boolean("is_default").default(false), // الحساب الافتراضي
  dailyLimit: int("daily_limit").default(1000), // حد الرسائل اليومي
  messagesSentToday: int("messages_sent_today").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type WhatsappAccount = typeof whatsappAccounts.$inferSelect;
export type InsertWhatsappAccount = typeof whatsappAccounts.$inferInsert;

/**
 * whatsapp_templates — قوالب رسائل واتساب
 * قوالب مع متغيرات ديناميكية (placeholders) قابلة للتخصيص
 */
export const whatsappTemplates = mysqlTable("whatsapp_templates", {
  id: int("id").autoincrement().primaryKey(),
  
  // المالك
  userId: int("user_id").notNull(), // منشئ القالب
  facilityId: int("facility_id"), // ربط بالمنشأة (اختياري)
  
  // معلومات القالب
  name: varchar("name", { length: 200 }).notNull(), // اسم القالب (مثل: تأكيد حجز)
  slug: varchar("slug", { length: 100 }).notNull(), // معرف فريد (مثل: booking_confirmation)
  category: mysqlEnum("category", [
    "booking_created", "booking_confirmed", "booking_cancelled", "booking_completed",
    "booking_reminder", "payment_received", "payment_reminder",
    "welcome", "promotion", "custom", "follow_up", "review_request"
  ]).default("custom").notNull(),
  
  // محتوى القالب
  bodyTemplate: text("body_template").notNull(), // نص الرسالة مع {{متغيرات}}
  headerTemplate: text("header_template"), // عنوان اختياري
  footerTemplate: text("footer_template"), // تذييل اختياري
  
  // المتغيرات المتاحة (JSON)
  availableVariables: json("available_variables"), // [{key: "customer_name", label: "اسم العميل", type: "text"}]
  
  // إعدادات
  isActive: boolean("is_active").default(true).notNull(),
  isSystem: boolean("is_system").default(false).notNull(), // قالب نظام (لا يمكن حذفه)
  language: varchar("language", { length: 10 }).default("ar"),
  
  // معاينة
  previewText: text("preview_text"), // نص المعاينة مع بيانات وهمية
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type WhatsappTemplate = typeof whatsappTemplates.$inferSelect;
export type InsertWhatsappTemplate = typeof whatsappTemplates.$inferInsert;

/**
 * whatsapp_notification_settings — إعدادات الإشعارات التلقائية
 * تحكم في أي أحداث ترسل رسائل واتساب تلقائياً
 */
export const whatsappNotificationSettings = mysqlTable("whatsapp_notification_settings", {
  id: int("id").autoincrement().primaryKey(),
  
  // المالك
  userId: int("user_id").notNull(),
  facilityId: int("facility_id"), // ربط بالمنشأة (اختياري - إذا null فهو إعداد عام)
  accountId: int("account_id"), // حساب الواتساب المستخدم
  
  // نوع الحدث
  eventType: mysqlEnum("event_type", [
    // إشعارات العملاء
    "client_booking_created", "client_booking_confirmed", "client_booking_cancelled",
    "client_booking_completed", "client_booking_reminder", "client_cancellation_rejected",
    "client_multi_booking_confirmed",
    // إشعارات مقدمي الخدمة
    "provider_booking_created", "provider_booking_confirmed", "provider_booking_completed",
    "provider_booking_cancelled", "provider_booking_reminder",
    // إشعارات مدير النظام
    "admin_booking_created", "admin_booking_confirmed", "admin_booking_completed",
    "admin_booking_cancelled", "admin_cancellation_request"
  ]).notNull(),
  
  // الإعدادات
  isEnabled: boolean("is_enabled").default(false).notNull(),
  templateId: int("template_id"), // القالب المستخدم
  
  // إعدادات التذكير
  reminderHours: int("reminder_hours").default(24), // قبل كم ساعة يرسل التذكير
  
  // المستهدف
  targetRole: mysqlEnum("target_role", ["client", "provider", "admin"]).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type WhatsappNotificationSetting = typeof whatsappNotificationSettings.$inferSelect;
export type InsertWhatsappNotificationSetting = typeof whatsappNotificationSettings.$inferInsert;

/**
 * whatsapp_campaigns — حملات واتساب
 * إرسال رسائل جماعية مجدولة
 */
export const whatsappCampaigns = mysqlTable("whatsapp_campaigns", {
  id: int("id").autoincrement().primaryKey(),
  
  // المالك
  userId: int("user_id").notNull(),
  facilityId: int("facility_id"),
  accountId: int("account_id"), // حساب الواتساب المستخدم
  
  // معلومات الحملة
  name: varchar("name", { length: 200 }).notNull(),
  templateId: int("template_id"), // القالب المستخدم
  messageBody: text("message_body").notNull(), // نص الرسالة النهائي
  
  // الفئة المستهدفة
  targetAudience: mysqlEnum("target_audience", ["all", "customers", "vendors", "custom", "group"]).default("all").notNull(),
  targetGroupId: int("target_group_id"), // مجموعة مخصصة
  targetFilters: json("target_filters"), // فلاتر إضافية {city, category, lastBooking, etc}
  
  // الجدولة
  scheduledAt: timestamp("scheduled_at"), // موعد الإرسال (null = فوري)
  
  // المرفقات
  attachmentUrl: text("attachment_url"), // رابط المرفق (صورة/فيديو/PDF)
  attachmentType: mysqlEnum("attachment_type", ["image", "video", "document", "audio"]),
  
  // الحالة والإحصائيات
  status: mysqlEnum("status", ["draft", "scheduled", "sending", "sent", "failed", "cancelled"]).default("draft").notNull(),
  totalRecipients: int("total_recipients").default(0),
  sentCount: int("sent_count").default(0),
  deliveredCount: int("delivered_count").default(0),
  readCount: int("read_count").default(0),
  failedCount: int("failed_count").default(0),
  
  sentAt: timestamp("sent_at"),
  completedAt: timestamp("completed_at"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type WhatsappCampaign = typeof whatsappCampaigns.$inferSelect;
export type InsertWhatsappCampaign = typeof whatsappCampaigns.$inferInsert;

/**
 * whatsapp_messages — سجل رسائل واتساب
 * تتبع كل رسالة مرسلة مع حالتها
 */
export const whatsappMessages = mysqlTable("whatsapp_messages", {
  id: int("id").autoincrement().primaryKey(),
  
  // الربط
  accountId: int("account_id").notNull(), // حساب الواتساب المرسل
  campaignId: int("campaign_id"), // الحملة (اختياري)
  templateId: int("template_id"), // القالب المستخدم (اختياري)
  bookingId: int("booking_id"), // الحجز المرتبط (اختياري)
  
  // المرسل والمستقبل
  senderUserId: int("sender_user_id"), // المرسل (user)
  recipientPhone: varchar("recipient_phone", { length: 20 }).notNull(),
  recipientName: varchar("recipient_name", { length: 200 }),
  recipientUserId: int("recipient_user_id"), // المستقبل (user - اختياري)
  
  // المحتوى
  messageType: mysqlEnum("message_type", ["text", "template", "image", "video", "document", "audio", "location"]).default("text").notNull(),
  messageBody: text("message_body").notNull(),
  mediaUrl: text("media_url"), // رابط الوسائط
  
  // الحالة
  status: mysqlEnum("status", ["queued", "sent", "delivered", "read", "failed", "rejected"]).default("queued").notNull(),
  externalMessageId: varchar("external_message_id", { length: 200 }), // معرف الرسالة من المزود
  errorMessage: text("error_message"), // رسالة الخطأ
  errorCode: varchar("error_code", { length: 50 }),
  
  // التوقيت
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  readAt: timestamp("read_at"),
  
  // السياق
  context: mysqlEnum("context", ["manual", "auto_notification", "campaign", "reminder", "system"]).default("manual").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type WhatsappMessage = typeof whatsappMessages.$inferSelect;
export type InsertWhatsappMessage = typeof whatsappMessages.$inferInsert;

/**
 * whatsapp_contact_groups — مجموعات جهات الاتصال
 * لتنظيم جهات الاتصال في فئات مستهدفة
 */
export const whatsappContactGroups = mysqlTable("whatsapp_contact_groups", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  facilityId: int("facility_id"),
  
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  color: varchar("color", { length: 20 }).default("#6B7280"),
  
  // عدد جهات الاتصال (cached)
  contactCount: int("contact_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type WhatsappContactGroup = typeof whatsappContactGroups.$inferSelect;
export type InsertWhatsappContactGroup = typeof whatsappContactGroups.$inferInsert;

/**
 * whatsapp_contacts — جهات اتصال واتساب
 */
export const whatsappContacts = mysqlTable("whatsapp_contacts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(), // المالك
  facilityId: int("facility_id"),
  groupId: int("group_id"), // المجموعة
  
  // معلومات جهة الاتصال
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  phone: varchar("phone", { length: 20 }).notNull(),
  whatsappName: varchar("whatsapp_name", { length: 200 }), // الاسم في واتساب
  
  // ربط بالنظام
  linkedUserId: int("linked_user_id"), // ربط بمستخدم في النظام
  
  // الحالة
  isOptedIn: boolean("is_opted_in").default(true).notNull(), // موافق على الاستقبال
  isBlocked: boolean("is_blocked").default(false).notNull(),
  
  // إحصائيات
  totalMessagesSent: int("total_messages_sent").default(0),
  lastMessageAt: timestamp("last_message_at"),
  
  // بيانات إضافية
  tags: json("tags"), // ["vip", "new_customer"]
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type WhatsappContact = typeof whatsappContacts.$inferSelect;
export type InsertWhatsappContact = typeof whatsappContacts.$inferInsert;




// ═══════════════════════════════════════════════════════════════════════════════
// أنواع الخدمات وباقات التسعير (Service Types & Pricing Packages)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * service_types — أنواع الخدمات
 * قاعات، تصوير، ضيافة، تنسيق، كوشات، موسيقى، سيارات، مكياج
 */
export const serviceTypes = mysqlTable("service_types", {
  id: int("id").autoincrement().primaryKey(),
  
  // المعلومات الأساسية
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }), // lucide icon name
  color: varchar("color", { length: 20 }).default("#6366F1"),
  
  // الحقول الديناميكية (JSON Schema)
  // مثال: [{ name: "capacity", label: "السعة", type: "number", required: true }]
  dynamicFields: json("dynamic_fields"),
  
  // الترتيب والحالة
  displayOrder: int("display_order").default(0),
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type ServiceType = typeof serviceTypes.$inferSelect;
export type InsertServiceType = typeof serviceTypes.$inferInsert;

/**
 * service_pricing_packages — باقات تسعير الخدمات
 * باقة أساسية، متوسطة، VIP لكل خدمة
 */
export const servicePricingPackages = mysqlTable("service_pricing_packages", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  
  // المعلومات الأساسية
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  
  // السعر
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }), // السعر الأصلي قبل الخصم
  
  // المميزات (JSON array)
  // مثال: ["تصوير 4 ساعات", "ألبوم 50 صورة", "فيديو قصير"]
  features: json("features"),
  
  // الإضافات المضمنة
  includedAddons: json("included_addons"), // [addonId1, addonId2]
  
  // الحالة
  isPopular: boolean("is_popular").default(false), // شارة "الأكثر طلباً"
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: int("display_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type ServicePricingPackage = typeof servicePricingPackages.$inferSelect;
export type InsertServicePricingPackage = typeof servicePricingPackages.$inferInsert;

/**
 * service_availability — جدول توفر الخدمات
 * لتحديد الأيام والأوقات المتاحة
 */
export const serviceAvailability = mysqlTable("service_availability", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  
  // نوع التوفر
  availabilityType: mysqlEnum("availability_type", ["always", "specific_days", "date_range", "custom"]).default("always").notNull(),
  
  // أيام الأسبوع (للنوع specific_days)
  // [0, 1, 2, 3, 4, 5, 6] حيث 0 = الأحد
  weekDays: json("week_days"),
  
  // نطاق التاريخ (للنوع date_range)
  startDate: date("start_date"),
  endDate: date("end_date"),
  
  // الأوقات
  startTime: time("start_time"), // مثال: "09:00:00"
  endTime: time("end_time"), // مثال: "23:00:00"
  
  // الحد الأدنى للحجز المسبق (بالأيام)
  minAdvanceBooking: int("min_advance_booking").default(1),
  
  // الحد الأقصى للحجز المسبق (بالأيام)
  maxAdvanceBooking: int("max_advance_booking").default(365),
  
  // أسعار الذروة (اختياري)
  isPeakTime: boolean("is_peak_time").default(false),
  peakPriceMultiplier: decimal("peak_price_multiplier", { precision: 3, scale: 2 }).default("1.00"), // 1.5 = زيادة 50%
  
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type ServiceAvailability = typeof serviceAvailability.$inferSelect;
export type InsertServiceAvailability = typeof serviceAvailability.$inferInsert;

/**
 * cancellation_policies — سياسات الإلغاء
 * لتحديد شروط الإلغاء والاسترجاع
 */
export const cancellationPolicies = mysqlTable("cancellation_policies", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("service_id").notNull(),
  
  // المعلومات الأساسية
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  
  // القواعد (JSON array)
  // مثال: [
  //   { daysBeforeEvent: 30, refundPercentage: 100 },
  //   { daysBeforeEvent: 14, refundPercentage: 50 },
  //   { daysBeforeEvent: 7, refundPercentage: 0 }
  // ]
  rules: json("rules").notNull(),
  
  // الافتراضي
  isDefault: boolean("is_default").default(false),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
export type CancellationPolicy = typeof cancellationPolicies.$inferSelect;
export type InsertCancellationPolicy = typeof cancellationPolicies.$inferInsert;
