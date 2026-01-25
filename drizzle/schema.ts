import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, bigint, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  avatar: text("avatar"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  referralCode: varchar("referralCode", { length: 20 }).unique(),
  referredBy: int("referredBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Categories table for service classification
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  nameAr: varchar("nameAr", { length: 100 }).notNull(),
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
  startDate: bigint("startDate", { mode: "number" }).notNull(), // Unix timestamp in milliseconds
  endDate: bigint("endDate", { mode: "number" }).notNull(), // Unix timestamp in milliseconds
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  deposit: decimal("deposit", { precision: 10, scale: 2 }),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled", "completed"]).default("pending").notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "refunded"]).default("pending").notNull(),
  notes: text("notes"),
  cancellationReason: text("cancellationReason"),
  cancelledBy: int("cancelledBy"), // userId who cancelled
  cancelledAt: timestamp("cancelledAt"),
  refundAmount: decimal("refundAmount", { precision: 10, scale: 2 }),
  refundStatus: mysqlEnum("refundStatus", ["none", "pending", "processed", "rejected"]).default("none").notNull(),
  modificationHistory: text("modificationHistory"), // JSON string of changes
  couponId: int("couponId"), // Applied coupon ID
  discountAmount: decimal("discountAmount", { precision: 10, scale: 2 }), // Discount from coupon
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
  userId: int("userId").notNull(),
  bookingId: int("bookingId"),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  response: text("response"), // Supplier response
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
 * Service Add-ons table
 */
export const serviceAddons = mysqlTable("serviceAddons", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  nameAr: varchar("nameAr", { length: 200 }).notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ServiceAddon = typeof serviceAddons.$inferSelect;
export type InsertServiceAddon = typeof serviceAddons.$inferInsert;

/**
 * Booking Add-ons junction table
 */
export const bookingAddons = mysqlTable("bookingAddons", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  addonId: int("addonId").notNull(),
  quantity: int("quantity").default(1).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(), // Price at time of booking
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
 * Conversations table - tracks chat conversations between users
 */
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  serviceId: int("serviceId"), // Optional: link to specific service
  bookingId: int("bookingId"), // Optional: link to specific booking
  participant1Id: int("participant1Id").notNull(), // First user (usually customer)
  participant2Id: int("participant2Id").notNull(), // Second user (usually provider/admin)
  lastMessageAt: timestamp("lastMessageAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages table - stores individual messages in conversations
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["text", "image", "file"]).default("text").notNull(),
  fileUrl: varchar("fileUrl", { length: 500 }), // For images/files
  fileName: varchar("fileName", { length: 255 }), // Original file name
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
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
