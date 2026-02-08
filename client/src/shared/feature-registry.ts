/**
 * Feature Registry - Single Source of Truth
 * 
 * هذا الملف هو المصدر الوحيد للحقيقة لجميع Features في النظام.
 * جميع Navigation و Routing يُبنى من هنا.
 * 
 * القواعد:
 * 1. كل Feature يجب أن يكون مسجل هنا
 * 2. فقط Features حالتها "ready" تظهر في Navigation
 * 3. Features حالتها "draft" موجودة لكن مخفية
 * 4. ممنوع حذف أي Feature حالته "draft"
 * 5. ممنوع أي رابط يدوي خارج هذا الملف
 */

import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Tag,
  FileText,
  FolderTree,
  Settings,
  Calendar,
  Package,
  MessageSquare,
  Star,
  Wallet,
  BarChart3,
  Bell,
  Clock,
  UserPlus,
  Building2,
  Gift,
  CreditCard,
  Shield,
  HelpCircle,
  Activity,
  TrendingUp,
  Briefcase,
  FileCheck,
  DollarSign,
  Heart,
  Store,
  Ticket,
  LogIn,
  UserCircle,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type FeatureStatus = "ready" | "draft";
export type FeatureOwner = "admin" | "vendor";

export interface Feature {
  /** Unique key for the feature */
  key: string;
  
  /** Owner of the feature (admin or vendor) */
  owner: FeatureOwner;
  
  /** Current status (ready = visible, draft = hidden) */
  status: FeatureStatus;
  
  /** Route path (e.g., "/admin/users" or "/vendor/services") */
  route: string;
  
  /** Display label in Arabic */
  label: string;
  
  /** Icon component */
  icon: LucideIcon;
  
  /** Optional: Group label for navigation */
  group?: string;
  
  /** Optional: Description */
  description?: string;
  
  /** Optional: Requires authentication */
  requiresAuth?: boolean;
  
  /** Optional: Requires specific role */
  requiresRole?: "admin" | "vendor" | "superadmin";
}

// ============================================================================
// Admin Features
// ============================================================================

const adminFeatures: Feature[] = [
  // ========== الرئيسية ==========
  {
    key: "admin_dashboard",
    owner: "admin",
    status: "ready",
    route: "/admin/dashboard",
    label: "لوحة التحكم",
    icon: LayoutDashboard,
    group: "الرئيسية",
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== إدارة المحتوى ==========
  {
    key: "admin_categories",
    owner: "admin",
    status: "ready",
    route: "/admin/categories",
    label: "الفئات",
    icon: FolderTree,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_facilities",
    owner: "admin",
    status: "draft",
    route: "/admin/facilities",
    label: "المنشآت",
    icon: Building2,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_services",
    owner: "admin",
    status: "draft",
    route: "/admin/services",
    label: "الخدمات",
    icon: Package,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_bookings",
    owner: "admin",
    status: "draft",
    route: "/admin/bookings",
    label: "الحجوزات",
    icon: Calendar,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== إدارة المستخدمين ==========
  {
    key: "admin_users",
    owner: "admin",
    status: "ready",
    route: "/admin/users",
    label: "المستخدمين",
    icon: Users,
    group: "إدارة المستخدمين",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_providers",
    owner: "admin",
    status: "draft",
    route: "/admin/providers",
    label: "مقدمي الخدمات",
    icon: UserPlus,
    group: "إدارة المستخدمين",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_reviews",
    owner: "admin",
    status: "draft",
    route: "/admin/reviews",
    label: "التقييمات",
    icon: Star,
    group: "إدارة المستخدمين",
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== المالية ==========
  {
    key: "admin_coupons",
    owner: "admin",
    status: "ready",
    route: "/admin/coupons",
    label: "الكوبونات",
    icon: Tag,
    group: "المالية والتقارير",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_subscriptions",
    owner: "admin",
    status: "draft",
    route: "/admin/subscriptions",
    label: "الاشتراكات",
    icon: CreditCard,
    group: "المالية والتقارير",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_withdrawals",
    owner: "admin",
    status: "draft",
    route: "/admin/withdrawals",
    label: "طلبات السحب",
    icon: DollarSign,
    group: "المالية والتقارير",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_reports",
    owner: "admin",
    status: "ready",
    route: "/admin/reports",
    label: "التقارير",
    icon: FileText,
    group: "المالية والتقارير",
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== التسويق ==========
  {
    key: "admin_loyalty",
    owner: "admin",
    status: "draft",
    route: "/admin/loyalty",
    label: "برنامج الولاء",
    icon: Heart,
    group: "التسويق",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_referrals",
    owner: "admin",
    status: "draft",
    route: "/admin/referrals",
    label: "الإحالات",
    icon: TrendingUp,
    group: "التسويق",
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== النظام ==========
  {
    key: "admin_notifications",
    owner: "admin",
    status: "draft",
    route: "/admin/notifications",
    label: "الإشعارات",
    icon: Bell,
    group: "النظام",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_activity_log",
    owner: "admin",
    status: "draft",
    route: "/admin/activity-log",
    label: "سجل النشاط",
    icon: Activity,
    group: "النظام",
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_theme",
    owner: "admin",
    status: "ready",
    route: "/admin/theme",
    label: "إعدادات الثيم",
    icon: Settings,
    group: "النظام",
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== Auth ==========
  {
    key: "admin_login",
    owner: "admin",
    status: "ready",
    route: "/admin/login",
    label: "تسجيل الدخول",
    icon: LogIn,
    requiresAuth: false,
  },
];

// ============================================================================
// Vendor Features
// ============================================================================

const vendorFeatures: Feature[] = [
  // ========== Auth ==========
  {
    key: "vendor_login",
    owner: "vendor",
    status: "ready",
    route: "/vendor/login",
    label: "تسجيل الدخول",
    icon: LogIn,
    requiresAuth: false,
  },
  {
    key: "vendor_register",
    owner: "vendor",
    status: "ready",
    route: "/vendor/register",
    label: "تسجيل جديد",
    icon: UserCircle,
    requiresAuth: false,
  },
  
  // ========== الرئيسية ==========
  {
    key: "vendor_dashboard",
    owner: "vendor",
    status: "ready",
    route: "/nasaq/dashboard",
    label: "لوحة التحكم",
    icon: LayoutDashboard,
    group: "الرئيسية",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== إدارة المحتوى ==========
  {
    key: "vendor_services",
    owner: "vendor",
    status: "ready",
    route: "/vendor/services",
    label: "الخدمات",
    icon: Package,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_bookings",
    owner: "vendor",
    status: "ready",
    route: "/vendor/bookings",
    label: "الحجوزات",
    icon: Calendar,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_customers",
    owner: "vendor",
    status: "draft",
    route: "/vendor/customers",
    label: "العملاء",
    icon: Users,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_offers",
    owner: "vendor",
    status: "draft",
    route: "/vendor/offers",
    label: "العروض",
    icon: Ticket,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_projects",
    owner: "vendor",
    status: "draft",
    route: "/vendor/projects",
    label: "المشاريع",
    icon: Briefcase,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_providers",
    owner: "vendor",
    status: "draft",
    route: "/vendor/providers",
    label: "مقدمي الخدمات",
    icon: UserPlus,
    group: "إدارة المحتوى",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== المالية ==========
  {
    key: "vendor_invoices",
    owner: "vendor",
    status: "draft",
    route: "/vendor/invoices",
    label: "الفواتير",
    icon: FileCheck,
    group: "المالية",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_wallet",
    owner: "vendor",
    status: "draft",
    route: "/vendor/wallet",
    label: "المحفظة",
    icon: Wallet,
    group: "المالية",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_finance",
    owner: "vendor",
    status: "draft",
    route: "/vendor/finance",
    label: "المالية",
    icon: DollarSign,
    group: "المالية",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_reports",
    owner: "vendor",
    status: "draft",
    route: "/vendor/reports",
    label: "التقارير",
    icon: BarChart3,
    group: "المالية",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_subscription",
    owner: "vendor",
    status: "draft",
    route: "/vendor/subscription",
    label: "الاشتراك",
    icon: CreditCard,
    group: "المالية",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== التواصل ==========
  {
    key: "vendor_messages",
    owner: "vendor",
    status: "draft",
    route: "/vendor/messages",
    label: "الرسائل",
    icon: MessageSquare,
    group: "التواصل",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_reviews",
    owner: "vendor",
    status: "draft",
    route: "/vendor/reviews",
    label: "التقييمات",
    icon: Star,
    group: "التواصل",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== الإعدادات ==========
  {
    key: "vendor_settings",
    owner: "vendor",
    status: "draft",
    route: "/vendor/settings",
    label: "الإعدادات",
    icon: Settings,
    group: "الإعدادات",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_profile",
    owner: "vendor",
    status: "draft",
    route: "/vendor/profile",
    label: "الملف الشخصي",
    icon: UserCircle,
    group: "الإعدادات",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== أدوات ==========
  {
    key: "vendor_calendar_sync",
    owner: "vendor",
    status: "draft",
    route: "/vendor/calendar-sync",
    label: "مزامنة التقويم",
    icon: Calendar,
    group: "أدوات",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_activity_log",
    owner: "vendor",
    status: "draft",
    route: "/vendor/activity-log",
    label: "سجل النشاط",
    icon: Activity,
    group: "أدوات",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_alerts",
    owner: "vendor",
    status: "draft",
    route: "/vendor/alerts",
    label: "التنبيهات",
    icon: Bell,
    group: "أدوات",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_daily",
    owner: "vendor",
    status: "draft",
    route: "/vendor/daily",
    label: "العمليات اليومية",
    icon: Clock,
    group: "أدوات",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== متقدم ==========
  {
    key: "vendor_microsite",
    owner: "vendor",
    status: "draft",
    route: "/vendor/microsite",
    label: "الموقع المصغر",
    icon: Store,
    group: "متقدم",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_external_bookings",
    owner: "vendor",
    status: "draft",
    route: "/vendor/external-bookings",
    label: "الحجوزات الخارجية",
    icon: Calendar,
    group: "متقدم",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_deposit_settings",
    owner: "vendor",
    status: "draft",
    route: "/vendor/deposit-settings",
    label: "إعدادات الودائع",
    icon: DollarSign,
    group: "متقدم",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== إضافة محتوى ==========
  {
    key: "vendor_add_menu",
    owner: "vendor",
    status: "draft",
    route: "/vendor/add",
    label: "قائمة الإضافة",
    icon: Package,
    group: "إضافة",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_add_service",
    owner: "vendor",
    status: "draft",
    route: "/vendor/add/service",
    label: "إضافة خدمة",
    icon: Package,
    group: "إضافة",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_add_subscription",
    owner: "vendor",
    status: "draft",
    route: "/vendor/add/subscription",
    label: "إضافة اشتراك",
    icon: CreditCard,
    group: "إضافة",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_add_product",
    owner: "vendor",
    status: "draft",
    route: "/vendor/add/product",
    label: "إضافة منتج",
    icon: Package,
    group: "إضافة",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_add_gift_card",
    owner: "vendor",
    status: "draft",
    route: "/vendor/add/gift-card",
    label: "إضافة بطاقة هدايا",
    icon: Gift,
    group: "إضافة",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_add_package",
    owner: "vendor",
    status: "draft",
    route: "/vendor/add/package",
    label: "إضافة باقة",
    icon: Package,
    group: "إضافة",
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== المزيد ==========
  {
    key: "vendor_more",
    owner: "vendor",
    status: "draft",
    route: "/vendor/more",
    label: "المزيد",
    icon: Settings,
    group: "المزيد",
    requiresAuth: true,
    requiresRole: "vendor",
  },
];

// ============================================================================
// Registry
// ============================================================================

export const FEATURE_REGISTRY: Feature[] = [
  ...adminFeatures,
  ...vendorFeatures,
];

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get all features
 */
export function getAllFeatures(): Feature[] {
  return FEATURE_REGISTRY;
}

/**
 * Get features by owner
 */
export function getFeaturesByOwner(owner: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.owner === owner);
}

/**
 * Get features by status
 */
export function getFeaturesByStatus(status: FeatureStatus): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.status === status);
}

/**
 * Get ready features (visible in navigation)
 */
export function getReadyFeatures(owner?: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter(
    (f) => f.status === "ready" && (!owner || f.owner === owner)
  );
}

/**
 * Get draft features (hidden from navigation)
 */
export function getDraftFeatures(owner?: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter(
    (f) => f.status === "draft" && (!owner || f.owner === owner)
  );
}

/**
 * Get feature by key
 */
export function getFeatureByKey(key: string): Feature | undefined {
  return FEATURE_REGISTRY.find((f) => f.key === key);
}

/**
 * Get feature by route
 */
export function getFeatureByRoute(route: string): Feature | undefined {
  return FEATURE_REGISTRY.find((f) => f.route === route);
}

/**
 * Get navigation groups for owner
 * Returns features grouped by their group label
 */
export function getNavigationGroups(owner: FeatureOwner): Record<string, Feature[]> {
  const readyFeatures = getReadyFeatures(owner).filter((f) => f.group);
  
  const groups: Record<string, Feature[]> = {};
  
  readyFeatures.forEach((feature) => {
    const groupName = feature.group || "أخرى";
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(feature);
  });
  
  return groups;
}

/**
 * Check if a route is valid (has a feature)
 */
export function isValidRoute(route: string): boolean {
  return FEATURE_REGISTRY.some((f) => f.route === route);
}

/**
 * Check if a route is ready (visible)
 */
export function isReadyRoute(route: string): boolean {
  const feature = getFeatureByRoute(route);
  return feature?.status === "ready";
}

/**
 * Get statistics
 */
export function getFeatureStats() {
  const total = FEATURE_REGISTRY.length;
  const ready = getReadyFeatures().length;
  const draft = getDraftFeatures().length;
  const admin = getFeaturesByOwner("admin").length;
  const vendor = getFeaturesByOwner("vendor").length;
  
  return {
    total,
    ready,
    draft,
    admin,
    vendor,
    readyAdmin: getReadyFeatures("admin").length,
    draftAdmin: getDraftFeatures("admin").length,
    readyVendor: getReadyFeatures("vendor").length,
    draftVendor: getDraftFeatures("vendor").length,
  };
}
