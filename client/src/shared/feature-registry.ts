/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Feature Registry V2 — Single Source of Truth (نظام تشخيص ذاتي شامل)
 *
 * هذا الملف هو المصدر الوحيد للحقيقة لجميع Features في النظام.
 * جميع Navigation و Routing و Diagnostics يُبنى من هنا.
 *
 * القواعد:
 * 1. كل Feature يجب أن يكون مسجل هنا
 * 2. featureKey هرمي: services → services.add → services.edit
 * 3. كل feature ينتمي لـ portal: nasaq | souq | mahfal | admin | shared
 * 4. ممنوع حذف أي Feature — فقط تغيير الحالة
 * 5. ممنوع أي رابط يدوي خارج هذا الملف
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Users, Tag, FileText, FolderTree, Settings, Calendar,
  Package, MessageSquare, Star, Wallet, BarChart3, Bell, Clock, UserPlus,
  Building2, Gift, CreditCard, Shield, HelpCircle, Activity, TrendingUp,
  Briefcase, FileCheck, DollarSign, Heart, Store, Ticket, LogIn, UserCircle,
  Plus, Flower2, Globe, BookOpen, Layers, ExternalLink, Palette, Home,
  Search, ShoppingBag, MapPin, ListChecks, Receipt, Megaphone, Mail,
  Zap, PenTool, Eye, Lock, Wrench, Upload, Calculator, ClipboardList,
  Truck, Sparkles, CalendarDays, UserCheck, Banknote, CircleDollarSign,
  BookMarked, Inbox, AlertCircle, CheckCircle, BarChart, PieChart,
  Gauge, Cog, Database, FileSearch, Workflow, Target, Award,
  Smartphone, Send, BookTemplate, Users2, QrCode, PhoneCall,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type FeatureStatus = "ready" | "draft" | "stub";
export type PortalId = "nasaq" | "souq" | "mahfal" | "admin" | "shared";
export type FeatureOwner = "admin" | "vendor";
export type PageType = "list" | "add" | "edit" | "detail" | "wizard" | "settings" | "modal" | "dashboard" | "landing" | "auth" | "form" | "report" | "calendar" | "chat";

export interface Feature {
  /** Hierarchical key: services, services.add, services.edit */
  key: string;
  /** Portal this feature belongs to */
  portal: PortalId;
  /** Owner for sidebar grouping (admin or vendor) */
  owner: FeatureOwner;
  /** Current status */
  status: FeatureStatus;
  /** Route path */
  route: string;
  /** Display label in Arabic */
  label: string;
  /** Icon component */
  icon: LucideIcon;
  /** Group label for navigation */
  group?: string;
  /** Group sort order (lower = higher) */
  groupOrder?: number;
  /** Sort order within group */
  sortOrder?: number;
  /** Description */
  description?: string;
  /** Requires authentication */
  requiresAuth?: boolean;
  /** Requires specific role */
  requiresRole?: "admin" | "vendor" | "superadmin" | "user";
  /** Show in sidebar navigation */
  showInNav?: boolean;
  /** Parent feature key (for subpages) */
  parentFeatureKey?: string;
  /** Expected page type */
  expectedPageType?: PageType;
  /** Required permissions */
  permissions?: string[];
  /** Feature flags that control visibility */
  featureFlags?: string[];
  /** Setup dependencies (other features that must be configured first) */
  setupDependencies?: string[];
  /** UI metadata */
  uiMeta?: {
    badge?: string;
    badgeColor?: string;
    isNew?: boolean;
    isPinned?: boolean;
    isHidden?: boolean;
  };
}

// ============================================================================
// Status Labels & Badges
// ============================================================================

export const STATUS_LABELS: Record<FeatureStatus, string> = {
  ready: "",
  draft: "قريباً",
  stub: "تحت الإعداد",
};

export const STATUS_COLORS: Record<FeatureStatus, { bg: string; text: string }> = {
  ready: { bg: "", text: "" },
  draft: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-600 dark:text-amber-400" },
  stub: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-500 dark:text-slate-400" },
};

// ============================================================================
// Admin Features
// ============================================================================

const adminFeatures: Feature[] = [
  // ═══ الرئيسية ═══
  { key: "admin.dashboard", portal: "admin", owner: "admin", status: "ready", route: "/admin/dashboard", label: "لوحة التحكم", icon: LayoutDashboard, group: "الرئيسية", groupOrder: 1, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "dashboard" },

  // ═══ إدارة المحتوى ═══
  { key: "admin.categories", portal: "admin", owner: "admin", status: "ready", route: "/admin/categories", label: "الفئات", icon: FolderTree, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["categories.manage"] },
  { key: "admin.facilities", portal: "admin", owner: "admin", status: "draft", route: "/admin/facilities", label: "المنشآت", icon: Building2, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["facilities.manage"] },
  { key: "admin.services", portal: "admin", owner: "admin", status: "draft", route: "/admin/services", label: "الخدمات", icon: Package, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["services.manage"] },
  { key: "admin.bookings", portal: "admin", owner: "admin", status: "draft", route: "/admin/bookings", label: "حجوزات", icon: Calendar, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["bookings.manage"] },
  { key: "admin.documents", portal: "admin", owner: "admin", status: "ready", route: "/admin/documents", label: "الوثائق", icon: FileCheck, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 5, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["documents.manage"] },

  // ═══ إدارة المستخدمين ═══
  { key: "admin.users", portal: "admin", owner: "admin", status: "ready", route: "/admin/users", label: "مستخدمين", icon: Users, group: "إدارة المستخدمين", groupOrder: 3, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["users.manage"] },
  { key: "admin.providers", portal: "admin", owner: "admin", status: "draft", route: "/admin/providers", label: "مقدمو خدمات", icon: UserPlus, group: "إدارة المستخدمين", groupOrder: 3, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["providers.manage"] },
  { key: "admin.reviews", portal: "admin", owner: "admin", status: "draft", route: "/admin/reviews", label: "تقييمات", icon: Star, group: "إدارة المستخدمين", groupOrder: 3, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["reviews.manage"] },

  // ═══ المالية والتقارير ═══
  { key: "admin.coupons", portal: "admin", owner: "admin", status: "ready", route: "/admin/coupons", label: "كوبونات", icon: Tag, group: "المالية والتقارير", groupOrder: 4, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["coupons.manage"] },
  { key: "admin.subscriptions", portal: "admin", owner: "admin", status: "draft", route: "/admin/subscriptions", label: "اشتراكات", icon: CreditCard, group: "المالية والتقارير", groupOrder: 4, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["subscriptions.manage"] },
  { key: "admin.withdrawals", portal: "admin", owner: "admin", status: "draft", route: "/admin/withdrawals", label: "سحبات", icon: DollarSign, group: "المالية والتقارير", groupOrder: 4, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["withdrawals.manage"] },
  { key: "admin.reports", portal: "admin", owner: "admin", status: "ready", route: "/admin/reports", label: "التقارير", icon: FileText, group: "المالية والتقارير", groupOrder: 4, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "report", permissions: ["reports.view"] },

  // ═══ التسويق ═══
  { key: "admin.loyalty", portal: "admin", owner: "admin", status: "stub", route: "/admin/loyalty", label: "الولاء", icon: Heart, group: "التسويق", groupOrder: 5, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "dashboard", permissions: ["loyalty.manage"] },
  { key: "admin.referrals", portal: "admin", owner: "admin", status: "stub", route: "/admin/referrals", label: "إحالات", icon: TrendingUp, group: "التسويق", groupOrder: 5, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["referrals.manage"] },

  // ═══ النظام ═══
  // ═══ واتساب المؤسسي ═══
  { key: "admin.whatsapp", portal: "admin", owner: "admin", status: "ready", route: "/admin/whatsapp", label: "واتساب", icon: Smartphone, group: "واتساب", groupOrder: 5.5, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "dashboard", permissions: ["whatsapp.manage"] },
  { key: "admin.whatsapp.templates", portal: "admin", owner: "admin", status: "ready", route: "/admin/whatsapp/templates", label: "قوالب الرسائل", icon: BookTemplate, group: "واتساب", groupOrder: 5.5, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["whatsapp.templates"], parentFeatureKey: "admin.whatsapp" },
  { key: "admin.whatsapp.campaigns", portal: "admin", owner: "admin", status: "ready", route: "/admin/whatsapp/campaigns", label: "الحملات", icon: Send, group: "واتساب", groupOrder: 5.5, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["whatsapp.campaigns"], parentFeatureKey: "admin.whatsapp" },
  { key: "admin.whatsapp.contacts", portal: "admin", owner: "admin", status: "ready", route: "/admin/whatsapp/contacts", label: "جهات الاتصال", icon: Users2, group: "واتساب", groupOrder: 5.5, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["whatsapp.contacts"], parentFeatureKey: "admin.whatsapp" },
  { key: "admin.whatsapp.notifications_settings", portal: "admin", owner: "admin", status: "ready", route: "/admin/whatsapp/notification-settings", label: "إعدادات الإشعارات", icon: Bell, group: "واتساب", groupOrder: 5.5, sortOrder: 5, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "settings", permissions: ["whatsapp.notifications"], parentFeatureKey: "admin.whatsapp" },
  { key: "admin.whatsapp.log", portal: "admin", owner: "admin", status: "ready", route: "/admin/whatsapp/log", label: "سجل الرسائل", icon: FileSearch, group: "واتساب", groupOrder: 5.5, sortOrder: 6, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["whatsapp.log"], parentFeatureKey: "admin.whatsapp" },

  { key: "admin.notifications", portal: "admin", owner: "admin", status: "draft", route: "/admin/notifications", label: "إشعارات", icon: Bell, group: "النظام", groupOrder: 6, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["notifications.manage"] },
  { key: "admin.activity_log", portal: "admin", owner: "admin", status: "draft", route: "/admin/activity-log", label: "النشاط", icon: Activity, group: "النظام", groupOrder: 6, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list", permissions: ["activity.view"] },
  { key: "admin.theme", portal: "admin", owner: "admin", status: "ready", route: "/admin/theme", label: "إعدادات الثيم", icon: Palette, group: "النظام", groupOrder: 6, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "settings", permissions: ["theme.manage"] },
  { key: "admin.errors", portal: "admin", owner: "admin", status: "ready", route: "/admin/errors", label: "مركز الأخطاء", icon: BookOpen, group: "النظام", groupOrder: 6, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "list" },
  { key: "admin.diagnostics", portal: "admin", owner: "admin", status: "ready", route: "/admin/diagnostics", label: "التشخيص والجاهزية", icon: Layers, group: "النظام", groupOrder: 6, sortOrder: 5, showInNav: true, requiresAuth: true, requiresRole: "admin", expectedPageType: "dashboard" },

  // ═══ Auth (لا تظهر في السايدبار) ═══
  { key: "admin.login", portal: "admin", owner: "admin", status: "ready", route: "/admin/login", label: "تسجيل الدخول", icon: LogIn, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
];

// ============================================================================
// Vendor/Nasaq Features
// ============================================================================

const vendorFeatures: Feature[] = [
  // ═══ Auth (لا تظهر في السايدبار) ═══
  { key: "vendor.login", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/login", label: "تسجيل الدخول", icon: LogIn, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "vendor.register", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/register", label: "تسجيل جديد", icon: UserCircle, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "nasaq.login", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/auth/login", label: "تسجيل الدخول نسق", icon: LogIn, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "nasaq.join", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/join", label: "انضم لنسق", icon: UserPlus, showInNav: false, requiresAuth: false, expectedPageType: "landing" },
  { key: "nasaq.landing", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq", label: "صفحة نسق", icon: Home, showInNav: false, requiresAuth: false, expectedPageType: "landing" },

  // ═══ الرئيسية ═══
  { key: "vendor.dashboard", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/dashboard", label: "لوحة التحكم", icon: LayoutDashboard, group: "الرئيسية", groupOrder: 1, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "dashboard" },

  // ═══ إدارة المحتوى ═══
  { key: "vendor.services", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/services", label: "الخدمات", icon: Package, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["services.manage"] },
  { key: "vendor.services.add", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/add/service", label: "إضافة خدمة", icon: Plus, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.services", expectedPageType: "form" },
  { key: "nasaq.services", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/services", label: "الخدمات (نسق)", icon: Package, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },
  { key: "nasaq.services.new", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/services/new", label: "إضافة خدمة جديدة", icon: Plus, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "nasaq.services", expectedPageType: "form" },
  { key: "nasaq.services.edit", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/services/:id/edit", label: "تعديل خدمة", icon: PenTool, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "nasaq.services", expectedPageType: "edit" },
  { key: "vendor.bookings", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/bookings", label: "حجوزات", icon: Calendar, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["bookings.manage"] },
  { key: "nasaq.bookings", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/bookings", label: "الحجوزات (نسق)", icon: Calendar, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },
  { key: "nasaq.bookings.detail", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/bookings/:id", label: "تفاصيل الحجز", icon: FileText, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "nasaq.bookings", expectedPageType: "detail" },
  { key: "vendor.customers", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/customers", label: "العملاء", icon: Users, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["customers.view"] },
  { key: "vendor.offers", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/offers", label: "العروض", icon: Ticket, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["offers.manage"] },
  { key: "nasaq.offers", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/offers", label: "إدارة العروض", icon: Ticket, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },
  { key: "vendor.projects", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/projects", label: "المشاريع", icon: Briefcase, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 5, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["projects.manage"] },
  { key: "vendor.providers", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/providers", label: "مقدمو خدمات", icon: UserPlus, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 6, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["providers.manage"] },
  { key: "vendor.flowers", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers", label: "محل الورد", icon: Flower2, group: "إدارة المحتوى", groupOrder: 2, sortOrder: 7, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "dashboard", permissions: ["flowers.manage"] },
  { key: "vendor.flowers.inventory", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/inventory", label: "مخزون الورد", icon: Package, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "list" },
  { key: "vendor.flowers.bouquets", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/bouquets", label: "الباقات", icon: Flower2, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "list" },
  { key: "vendor.flowers.vases", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/vases", label: "المزهريات", icon: Flower2, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "list" },
  { key: "vendor.flowers.gifts", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/gifts", label: "الهدايا", icon: Gift, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "list" },
  { key: "vendor.flowers.delivery", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/delivery", label: "التوصيل", icon: Truck, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "settings" },
  { key: "vendor.flowers.seasonal", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/seasonal", label: "الموسمية", icon: Sparkles, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "list" },
  { key: "vendor.flowers.daily_offer", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/daily-offer", label: "عرض اليوم", icon: Zap, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "form" },
  { key: "vendor.flowers.schedule", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/schedule", label: "جدول الورد", icon: CalendarDays, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "calendar" },
  { key: "vendor.flowers.gift_cards", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/flowers/gift-cards", label: "بطاقات الهدايا", icon: Gift, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.flowers", expectedPageType: "list" },
  { key: "vendor.add", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/add", label: "إضافة عنصر", icon: Plus, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "wizard" },
  { key: "vendor.add.subscription", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/add/subscription", label: "إضافة اشتراك", icon: CreditCard, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.add", expectedPageType: "form" },
  { key: "vendor.add.product", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/add/product", label: "إضافة منتج", icon: ShoppingBag, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.add", expectedPageType: "form" },
  { key: "vendor.add.gift_card", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/add/gift-card", label: "إضافة بطاقة هدية", icon: Gift, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.add", expectedPageType: "form" },
  { key: "vendor.add.package", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/add/package", label: "إضافة باقة", icon: Package, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.add", expectedPageType: "form" },

  // ═══ المالية ═══
  { key: "vendor.invoices", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/invoices", label: "الفواتير", icon: FileCheck, group: "المالية", groupOrder: 3, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["invoices.manage"] },
  { key: "vendor.wallet", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/wallet", label: "المحفظة", icon: Wallet, group: "المالية", groupOrder: 3, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "dashboard", permissions: ["wallet.manage"] },
  { key: "vendor.reports", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/reports", label: "التقارير", icon: BarChart3, group: "المالية", groupOrder: 3, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "report", permissions: ["reports.view"] },
  { key: "vendor.subscription", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/subscription", label: "الاشتراك", icon: CreditCard, group: "المالية", groupOrder: 3, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "dashboard", permissions: ["subscription.manage"] },

  // ═══ التواصل ═══
  { key: "vendor.messages", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/messages", label: "الرسائل", icon: MessageSquare, group: "التواصل", groupOrder: 4, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "chat", permissions: ["messages.manage"] },
  { key: "vendor.reviews", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/reviews", label: "تقييمات", icon: Star, group: "التواصل", groupOrder: 4, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["reviews.view"] },
  { key: "vendor.alerts", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/alerts", label: "التنبيهات", icon: Bell, group: "التواصل", groupOrder: 4, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["alerts.view"] },
  { key: "vendor.whatsapp", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/whatsapp", label: "واتساب", icon: Smartphone, group: "التواصل", groupOrder: 4, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "dashboard", permissions: ["whatsapp.manage"] },
  { key: "vendor.whatsapp.templates", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/whatsapp/templates", label: "قوالب الرسائل", icon: BookTemplate, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.whatsapp", expectedPageType: "list" },
  { key: "vendor.whatsapp.campaign", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/whatsapp/campaign", label: "حملة جديدة", icon: Send, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.whatsapp", expectedPageType: "form" },
  { key: "nasaq.inquiries", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/inquiries", label: "الاستفسارات", icon: Inbox, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },

  // ═══ أدوات ═══
  { key: "vendor.calendar_sync", portal: "nasaq", owner: "vendor", status: "stub", route: "/vendor/calendar-sync", label: "مزامنة التقويم", icon: Calendar, group: "أدوات", groupOrder: 5, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "settings" },
  { key: "nasaq.calendar", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/calendar", label: "التقويم", icon: CalendarDays, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "calendar" },
  { key: "vendor.activity_log", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/activity-log", label: "النشاط", icon: Activity, group: "أدوات", groupOrder: 5, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },
  { key: "vendor.daily", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/daily", label: "العمليات اليومية", icon: Clock, group: "أدوات", groupOrder: 5, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "dashboard" },
  { key: "vendor.addons", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/addons", label: "الإضافات", icon: Plus, group: "أدوات", groupOrder: 5, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["addons.manage"] },
  { key: "vendor.custom_fields", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/custom-fields", label: "الحقول المخصصة", icon: FileText, group: "أدوات", groupOrder: 5, sortOrder: 5, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list", permissions: ["custom_fields.manage"] },
  { key: "vendor.more", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/more", label: "المزيد", icon: Wrench, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },

  // ═══ الإعدادات ═══
  { key: "vendor.settings", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/settings", label: "الإعدادات", icon: Settings, group: "الإعدادات", groupOrder: 6, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "settings" },
  { key: "vendor.settings.facility", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/facility", label: "إعدادات المنشأة", icon: Building2, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.bank", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/bank", label: "إعدادات البنك", icon: Banknote, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.notifications", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/notifications", label: "إعدادات الإشعارات", icon: Bell, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.commissions", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/commissions", label: "إعدادات العمولات", icon: CircleDollarSign, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.payment_methods", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/payment-methods", label: "طرق الدفع", icon: CreditCard, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.working_hours", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/working-hours", label: "ساعات العمل", icon: Clock, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.booking", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/booking", label: "إعدادات الحجز", icon: Calendar, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.settings.security", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/settings/security", label: "الأمان", icon: Shield, showInNav: false, requiresAuth: true, requiresRole: "vendor", parentFeatureKey: "vendor.settings", expectedPageType: "settings" },
  { key: "vendor.profile", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/profile", label: "الملف الشخصي", icon: UserCircle, group: "الإعدادات", groupOrder: 6, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "form" },
  { key: "vendor.legal_documents", portal: "nasaq", owner: "vendor", status: "ready", route: "/nasaq/legal-documents", label: "الوثائق القانونية", icon: Shield, group: "الإعدادات", groupOrder: 6, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },
  { key: "vendor.help", portal: "nasaq", owner: "vendor", status: "draft", route: "/vendor/help", label: "مركز المساعدة", icon: HelpCircle, group: "الإعدادات", groupOrder: 6, sortOrder: 4, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },

  // ═══ متقدم ═══
  { key: "vendor.microsite", portal: "nasaq", owner: "vendor", status: "stub", route: "/vendor/microsite", label: "الموقع المصغر", icon: Globe, group: "متقدم", groupOrder: 7, sortOrder: 1, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "settings" },
  { key: "vendor.external_bookings", portal: "nasaq", owner: "vendor", status: "stub", route: "/vendor/external-bookings", label: "الحجوزات الخارجية", icon: ExternalLink, group: "متقدم", groupOrder: 7, sortOrder: 2, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "list" },
  { key: "vendor.deposit_settings", portal: "nasaq", owner: "vendor", status: "stub", route: "/vendor/deposit-settings", label: "إعدادات الودائع", icon: DollarSign, group: "متقدم", groupOrder: 7, sortOrder: 3, showInNav: true, requiresAuth: true, requiresRole: "vendor", expectedPageType: "settings" },
  { key: "vendor.facilities.create", portal: "nasaq", owner: "vendor", status: "ready", route: "/vendor/facilities/create", label: "إنشاء منشأة", icon: Building2, showInNav: false, requiresAuth: true, requiresRole: "vendor", expectedPageType: "wizard" },
];

// ============================================================================
// Souq (Marketplace) Features
// ============================================================================

const souqFeatures: Feature[] = [
  { key: "souq.landing", portal: "souq", owner: "vendor", status: "ready", route: "/souq", label: "السوق", icon: Store, showInNav: false, requiresAuth: false, expectedPageType: "landing" },
  { key: "souq.login", portal: "souq", owner: "vendor", status: "ready", route: "/souq/auth/login", label: "تسجيل الدخول", icon: LogIn, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "souq.services", portal: "souq", owner: "vendor", status: "ready", route: "/souq/services", label: "الخدمات", icon: Package, showInNav: false, requiresAuth: false, expectedPageType: "list" },
  { key: "souq.services.detail", portal: "souq", owner: "vendor", status: "ready", route: "/souq/services/:id", label: "تفاصيل الخدمة", icon: Package, showInNav: false, requiresAuth: false, parentFeatureKey: "souq.services", expectedPageType: "detail" },
  { key: "souq.offers", portal: "souq", owner: "vendor", status: "ready", route: "/souq/offers", label: "العروض", icon: Ticket, showInNav: false, requiresAuth: false, expectedPageType: "list" },
  { key: "souq.offers.detail", portal: "souq", owner: "vendor", status: "ready", route: "/souq/offer/:id", label: "تفاصيل العرض", icon: Ticket, showInNav: false, requiresAuth: false, parentFeatureKey: "souq.offers", expectedPageType: "detail" },
  { key: "souq.stores", portal: "souq", owner: "vendor", status: "ready", route: "/souq/stores", label: "المتاجر", icon: Store, showInNav: false, requiresAuth: false, expectedPageType: "list" },
  { key: "souq.stores.profile", portal: "souq", owner: "vendor", status: "ready", route: "/souq/store/:id", label: "صفحة المتجر", icon: Store, showInNav: false, requiresAuth: false, parentFeatureKey: "souq.stores", expectedPageType: "detail" },
  { key: "souq.facilities", portal: "souq", owner: "vendor", status: "ready", route: "/souq/facilities/:id", label: "تفاصيل المنشأة", icon: Building2, showInNav: false, requiresAuth: false, expectedPageType: "detail" },
  { key: "souq.facilities.compare", portal: "souq", owner: "vendor", status: "ready", route: "/souq/facilities/compare", label: "مقارنة المنشآت", icon: BarChart, showInNav: false, requiresAuth: false, expectedPageType: "list" },
  { key: "souq.flower_shop", portal: "souq", owner: "vendor", status: "ready", route: "/souq/flower-shop/:id", label: "محل الورد", icon: Flower2, showInNav: false, requiresAuth: false, expectedPageType: "detail" },
  { key: "souq.directory", portal: "souq", owner: "vendor", status: "ready", route: "/souq/directory", label: "الدليل", icon: Search, showInNav: false, requiresAuth: false, expectedPageType: "list" },
];

// ============================================================================
// Mahfal (Client) Features
// ============================================================================

const mahfalFeatures: Feature[] = [
  { key: "mahfal.landing", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal", label: "محفل", icon: Home, showInNav: false, requiresAuth: false, expectedPageType: "landing" },
  { key: "mahfal.login", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/auth/login", label: "تسجيل الدخول", icon: LogIn, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "mahfal.dashboard", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/dashboard", label: "لوحة التحكم", icon: LayoutDashboard, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "dashboard" },
  { key: "mahfal.events", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events", label: "المناسبات", icon: CalendarDays, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.events.new", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/new", label: "إنشاء مناسبة", icon: Plus, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "wizard" },
  { key: "mahfal.events.detail", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:id", label: "تفاصيل المناسبة", icon: CalendarDays, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "detail" },
  { key: "mahfal.events.website", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/website", label: "موقع المناسبة", icon: Globe, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "settings" },
  { key: "mahfal.events.guests", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/guests", label: "الضيوف", icon: Users, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "list" },
  { key: "mahfal.events.budget", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/budget", label: "الميزانية", icon: Calculator, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "dashboard" },
  { key: "mahfal.events.timeline", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/timeline", label: "الجدول الزمني", icon: Clock, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "calendar" },
  { key: "mahfal.events.vendors", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/vendors", label: "الموردين", icon: Store, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "list" },
  { key: "mahfal.events.tasks", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/tasks", label: "المهام", icon: ListChecks, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "list" },
  { key: "mahfal.events.members", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/members", label: "الأعضاء", icon: Users, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "list" },
  { key: "mahfal.events.rsvp", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/events/:eventId/rsvp", label: "RSVP", icon: Mail, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.events", expectedPageType: "list" },
  { key: "mahfal.bookings", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/bookings", label: "حجوزاتي", icon: Calendar, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.projects", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/projects", label: "مشاريعي", icon: Briefcase, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.favorites", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/favorites", label: "المفضلة", icon: Heart, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.calendar", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/calendar", label: "التقويم", icon: CalendarDays, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "calendar" },
  { key: "mahfal.messages", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/messages", label: "الرسائل", icon: MessageSquare, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "chat" },
  { key: "mahfal.notifications", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/notifications", label: "إشعارات", icon: Bell, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.notification_center", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/notification-center", label: "مركز الإشعارات", icon: Bell, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.my_tasks", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/my-tasks", label: "مهامي", icon: ListChecks, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.subscription", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/subscription", label: "اشتراكي", icon: CreditCard, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "dashboard" },
  { key: "mahfal.invitations", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/invitations", label: "الدعوات", icon: Mail, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.features", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/features", label: "الميزات", icon: Sparkles, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "list" },
  { key: "mahfal.plan", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/plan", label: "التخطيط", icon: Target, showInNav: false, requiresAuth: true, requiresRole: "user", expectedPageType: "wizard" },
  { key: "mahfal.plan.templates", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/plan/templates", label: "قوالب التخطيط", icon: FileText, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.plan", expectedPageType: "list" },
  { key: "mahfal.plan.custom", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/plan/custom", label: "تخطيط مخصص", icon: PenTool, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.plan", expectedPageType: "wizard" },
  { key: "mahfal.plan.details", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/plan/details", label: "تفاصيل الخطة", icon: FileSearch, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.plan", expectedPageType: "detail" },
  { key: "mahfal.plan.drafts", portal: "mahfal", owner: "vendor", status: "ready", route: "/mahfal/plan/drafts", label: "مسودات الميزانية", icon: FileText, showInNav: false, requiresAuth: true, requiresRole: "user", parentFeatureKey: "mahfal.plan", expectedPageType: "list" },
];

// ============================================================================
// Shared / Public Features
// ============================================================================

const sharedFeatures: Feature[] = [
  { key: "shared.home", portal: "shared", owner: "vendor", status: "ready", route: "/", label: "الرئيسية", icon: Home, showInNav: false, requiresAuth: false, expectedPageType: "landing" },
  { key: "shared.vendor_page", portal: "shared", owner: "vendor", status: "ready", route: "/b/:slug", label: "صفحة المورد", icon: Store, showInNav: false, requiresAuth: false, expectedPageType: "detail" },
  { key: "shared.public_event", portal: "shared", owner: "vendor", status: "ready", route: "/e/:slug", label: "صفحة المناسبة العامة", icon: CalendarDays, showInNav: false, requiresAuth: false, expectedPageType: "detail" },
  { key: "shared.invoice", portal: "shared", owner: "vendor", status: "ready", route: "/invoice/:id", label: "عرض الفاتورة", icon: Receipt, showInNav: false, requiresAuth: false, expectedPageType: "detail" },
  { key: "shared.task_detail", portal: "shared", owner: "vendor", status: "ready", route: "/task/:id", label: "تفاصيل المهمة", icon: ListChecks, showInNav: false, requiresAuth: true, expectedPageType: "detail" },
  { key: "shared.register", portal: "shared", owner: "vendor", status: "ready", route: "/register", label: "التسجيل", icon: UserPlus, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "shared.magic_login", portal: "shared", owner: "vendor", status: "ready", route: "/auth/magic-login", label: "رابط سحري", icon: Zap, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "shared.magic_verify", portal: "shared", owner: "vendor", status: "ready", route: "/auth/magic", label: "تحقق الرابط السحري", icon: CheckCircle, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "shared.complete_profile", portal: "shared", owner: "vendor", status: "ready", route: "/auth/complete-profile", label: "إكمال الملف", icon: UserCheck, showInNav: false, requiresAuth: true, expectedPageType: "form" },
  { key: "shared.otp_login", portal: "shared", owner: "vendor", status: "ready", route: "/auth/otp", label: "تسجيل بـ OTP", icon: Lock, showInNav: false, requiresAuth: false, expectedPageType: "auth" },
  { key: "shared.not_found", portal: "shared", owner: "vendor", status: "ready", route: "/404", label: "صفحة غير موجودة", icon: AlertCircle, showInNav: false, requiresAuth: false, expectedPageType: "landing" },
];

// ============================================================================
// Registry
// ============================================================================

export const FEATURE_REGISTRY: Feature[] = [
  ...adminFeatures,
  ...vendorFeatures,
  ...souqFeatures,
  ...mahfalFeatures,
  ...sharedFeatures,
];

// ============================================================================
// Helper Functions
// ============================================================================

/** Get all features */
export function getAllFeatures(): Feature[] {
  return FEATURE_REGISTRY;
}

/** Get features by owner */
export function getFeaturesByOwner(owner: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.owner === owner);
}

/** Get features by portal */
export function getFeaturesByPortal(portal: PortalId): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.portal === portal);
}

/** Get features by status */
export function getFeaturesByStatus(status: FeatureStatus): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.status === status);
}

/** Get ready features (fully functional) */
export function getReadyFeatures(owner?: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter(
    (f) => f.status === "ready" && (!owner || f.owner === owner)
  );
}

/** Get draft features (partially functional) */
export function getDraftFeatures(owner?: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter(
    (f) => f.status === "draft" && (!owner || f.owner === owner)
  );
}

/** Get feature by key */
export function getFeatureByKey(key: string): Feature | undefined {
  return FEATURE_REGISTRY.find((f) => f.key === key);
}

/** Get feature by route (supports parameterized routes) */
export function getFeatureByRoute(route: string): Feature | undefined {
  // Exact match first
  const exact = FEATURE_REGISTRY.find((f) => f.route === route);
  if (exact) return exact;
  // Parameterized match
  return FEATURE_REGISTRY.find((f) => {
    if (!f.route.includes(":")) return false;
    const regex = new RegExp(
      "^" + f.route.replace(/:\w+\*/g, ".*").replace(/:\w+/g, "[^/]+") + "$"
    );
    return regex.test(route);
  });
}

/** Get child features (subpages) */
export function getChildFeatures(parentKey: string): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.parentFeatureKey === parentKey);
}

/** Get parent feature */
export function getParentFeature(childKey: string): Feature | undefined {
  const child = getFeatureByKey(childKey);
  if (!child?.parentFeatureKey) return undefined;
  return getFeatureByKey(child.parentFeatureKey);
}

/** Get feature hierarchy (parent → children) */
export function getFeatureHierarchy(key: string): { parent: Feature | undefined; children: Feature[] } {
  const feature = getFeatureByKey(key);
  if (!feature) return { parent: undefined, children: [] };
  if (feature.parentFeatureKey) {
    return { parent: getFeatureByKey(feature.parentFeatureKey), children: [] };
  }
  return { parent: feature, children: getChildFeatures(key) };
}

/**
 * Get navigation groups for owner
 * Returns ALL features with showInNav=true, grouped and sorted
 * Includes draft and stub features with their status labels
 */
export function getNavigationGroups(owner: FeatureOwner): Record<string, Feature[]> {
  const navFeatures = FEATURE_REGISTRY
    .filter((f) => f.owner === owner && f.showInNav && f.group)
    .sort((a, b) => {
      const groupDiff = (a.groupOrder ?? 99) - (b.groupOrder ?? 99);
      if (groupDiff !== 0) return groupDiff;
      return (a.sortOrder ?? 99) - (b.sortOrder ?? 99);
    });

  const groups: Record<string, Feature[]> = {};
  navFeatures.forEach((feature) => {
    const groupName = feature.group!;
    if (!groups[groupName]) groups[groupName] = [];
    groups[groupName].push(feature);
  });

  return groups;
}

/**
 * Get navigation groups sorted as ordered entries
 * Returns [groupLabel, features][] sorted by groupOrder
 */
export function getSortedNavigationGroups(owner: FeatureOwner): [string, Feature[]][] {
  const groups = getNavigationGroups(owner);
  return Object.entries(groups).sort(([, aFeatures], [, bFeatures]) => {
    const aOrder = aFeatures[0]?.groupOrder ?? 99;
    const bOrder = bFeatures[0]?.groupOrder ?? 99;
    return aOrder - bOrder;
  });
}

/** Check if a route is valid */
export function isValidRoute(route: string): boolean {
  return !!getFeatureByRoute(route);
}

/** Check if a route is ready */
export function isReadyRoute(route: string): boolean {
  const feature = getFeatureByRoute(route);
  return feature?.status === "ready";
}

/** Get statistics */
export function getFeatureStats() {
  const total = FEATURE_REGISTRY.length;
  const ready = getReadyFeatures().length;
  const draft = getDraftFeatures().length;
  const stub = getFeaturesByStatus("stub").length;
  const admin = getFeaturesByOwner("admin").length;
  const vendor = getFeaturesByOwner("vendor").length;

  const byPortal = {
    nasaq: getFeaturesByPortal("nasaq").length,
    souq: getFeaturesByPortal("souq").length,
    mahfal: getFeaturesByPortal("mahfal").length,
    admin: getFeaturesByPortal("admin").length,
    shared: getFeaturesByPortal("shared").length,
  };

  const withParent = FEATURE_REGISTRY.filter((f) => f.parentFeatureKey).length;
  const topLevel = total - withParent;

  return {
    total, ready, draft, stub, admin, vendor,
    byPortal, withParent, topLevel,
    readyAdmin: getReadyFeatures("admin").length,
    draftAdmin: getDraftFeatures("admin").length,
    readyVendor: getReadyFeatures("vendor").length,
    draftVendor: getDraftFeatures("vendor").length,
  };
}

/** Get diagnostic summary for a portal */
export function getPortalDiagnostics(portal: PortalId) {
  const features = getFeaturesByPortal(portal);
  const ready = features.filter((f) => f.status === "ready");
  const draft = features.filter((f) => f.status === "draft");
  const stub = features.filter((f) => f.status === "stub");
  const withSubpages = features.filter((f) => f.parentFeatureKey);
  const topLevel = features.filter((f) => !f.parentFeatureKey);

  return {
    total: features.length,
    ready: ready.length,
    draft: draft.length,
    stub: stub.length,
    readinessPercent: features.length > 0 ? Math.round((ready.length / features.length) * 100) : 0,
    topLevel: topLevel.length,
    subpages: withSubpages.length,
    features,
  };
}
