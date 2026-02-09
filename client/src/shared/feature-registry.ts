/**
 * Feature Registry - Single Source of Truth
 * 
 * هذا الملف هو المصدر الوحيد للحقيقة لجميع Features في النظام.
 * جميع Navigation و Routing يُبنى من هنا.
 * 
 * القواعد:
 * 1. كل Feature يجب أن يكون مسجل هنا
 * 2. Features حالتها "ready" تظهر في Navigation بدون وسم
 * 3. Features حالتها "draft" تظهر مع وسم "قريباً"
 * 4. Features حالتها "stub" تظهر مع وسم "تحت الإعداد"
 * 5. ممنوع حذف أي Feature
 * 6. ممنوع أي رابط يدوي خارج هذا الملف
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
  Plus,
  Flower2,
  Globe,
  BookOpen,
  Layers,
  ExternalLink,
  Palette,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type FeatureStatus = "ready" | "draft" | "stub";
export type FeatureOwner = "admin" | "vendor";

export interface Feature {
  /** Unique key for the feature */
  key: string;
  
  /** Owner of the feature (admin or vendor) */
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
  requiresRole?: "admin" | "vendor" | "superadmin";
  
  /** Show in sidebar navigation */
  showInNav?: boolean;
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
  // ========== الرئيسية ==========
  {
    key: "admin_dashboard",
    owner: "admin",
    status: "ready",
    route: "/admin/dashboard",
    label: "لوحة التحكم",
    icon: LayoutDashboard,
    group: "الرئيسية",
    groupOrder: 1,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 3,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 4,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_documents",
    owner: "admin",
    status: "ready",
    route: "/admin/documents",
    label: "الوثائق",
    icon: FileCheck,
    group: "إدارة المحتوى",
    groupOrder: 2,
    sortOrder: 5,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 3,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== المالية والتقارير ==========
  {
    key: "admin_coupons",
    owner: "admin",
    status: "ready",
    route: "/admin/coupons",
    label: "الكوبونات",
    icon: Tag,
    group: "المالية والتقارير",
    groupOrder: 4,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 4,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 4,
    sortOrder: 3,
    showInNav: true,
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
    groupOrder: 4,
    sortOrder: 4,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== التسويق ==========
  {
    key: "admin_loyalty",
    owner: "admin",
    status: "stub",
    route: "/admin/loyalty",
    label: "برنامج الولاء",
    icon: Heart,
    group: "التسويق",
    groupOrder: 5,
    sortOrder: 1,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_referrals",
    owner: "admin",
    status: "stub",
    route: "/admin/referrals",
    label: "الإحالات",
    icon: TrendingUp,
    group: "التسويق",
    groupOrder: 5,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 6,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 6,
    sortOrder: 2,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_theme",
    owner: "admin",
    status: "ready",
    route: "/admin/theme",
    label: "إعدادات الثيم",
    icon: Palette,
    group: "النظام",
    groupOrder: 6,
    sortOrder: 3,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_errors",
    owner: "admin",
    status: "ready",
    route: "/admin/errors",
    label: "مركز الأخطاء",
    icon: BookOpen,
    group: "النظام",
    groupOrder: 6,
    sortOrder: 4,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  {
    key: "admin_diagnostics",
    owner: "admin",
    status: "ready",
    route: "/admin/diagnostics",
    label: "التشخيص والجاهزية",
    icon: Layers,
    group: "النظام",
    groupOrder: 6,
    sortOrder: 5,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "admin",
  },
  
  // ========== Auth (لا تظهر في السايدبار) ==========
  {
    key: "admin_login",
    owner: "admin",
    status: "ready",
    route: "/admin/login",
    label: "تسجيل الدخول",
    icon: LogIn,
    showInNav: false,
    requiresAuth: false,
  },
];

// ============================================================================
// Vendor Features
// ============================================================================

const vendorFeatures: Feature[] = [
  // ========== Auth (لا تظهر في السايدبار) ==========
  {
    key: "vendor_login",
    owner: "vendor",
    status: "ready",
    route: "/vendor/login",
    label: "تسجيل الدخول",
    icon: LogIn,
    showInNav: false,
    requiresAuth: false,
  },
  {
    key: "vendor_register",
    owner: "vendor",
    status: "ready",
    route: "/vendor/register",
    label: "تسجيل جديد",
    icon: UserCircle,
    showInNav: false,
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
    groupOrder: 1,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 3,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 4,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 5,
    showInNav: true,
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
    groupOrder: 2,
    sortOrder: 6,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_flowers",
    owner: "vendor",
    status: "ready",
    route: "/vendor/flowers",
    label: "محل الورد",
    icon: Flower2,
    group: "إدارة المحتوى",
    groupOrder: 2,
    sortOrder: 7,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 3,
    showInNav: true,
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
    groupOrder: 3,
    sortOrder: 4,
    showInNav: true,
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
    groupOrder: 4,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 4,
    sortOrder: 2,
    showInNav: true,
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
    group: "التواصل",
    groupOrder: 4,
    sortOrder: 3,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== أدوات ==========
  {
    key: "vendor_calendar_sync",
    owner: "vendor",
    status: "stub",
    route: "/vendor/calendar-sync",
    label: "مزامنة التقويم",
    icon: Calendar,
    group: "أدوات",
    groupOrder: 5,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 5,
    sortOrder: 2,
    showInNav: true,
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
    groupOrder: 5,
    sortOrder: 3,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_addons",
    owner: "vendor",
    status: "draft",
    route: "/vendor/addons",
    label: "الإضافات",
    icon: Plus,
    group: "أدوات",
    groupOrder: 5,
    sortOrder: 4,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_custom_fields",
    owner: "vendor",
    status: "draft",
    route: "/vendor/custom-fields",
    label: "الحقول المخصصة",
    icon: FileText,
    group: "أدوات",
    groupOrder: 5,
    sortOrder: 5,
    showInNav: true,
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
    groupOrder: 6,
    sortOrder: 1,
    showInNav: true,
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
    groupOrder: 6,
    sortOrder: 2,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_legal_documents",
    owner: "vendor",
    status: "ready",
    route: "/nasaq/legal-documents",
    label: "الوثائق القانونية",
    icon: Shield,
    group: "الإعدادات",
    groupOrder: 6,
    sortOrder: 3,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_help",
    owner: "vendor",
    status: "draft",
    route: "/vendor/help",
    label: "مركز المساعدة",
    icon: HelpCircle,
    group: "الإعدادات",
    groupOrder: 6,
    sortOrder: 4,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  
  // ========== متقدم ==========
  {
    key: "vendor_microsite",
    owner: "vendor",
    status: "stub",
    route: "/vendor/microsite",
    label: "الموقع المصغر",
    icon: Globe,
    group: "متقدم",
    groupOrder: 7,
    sortOrder: 1,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_external_bookings",
    owner: "vendor",
    status: "stub",
    route: "/vendor/external-bookings",
    label: "الحجوزات الخارجية",
    icon: ExternalLink,
    group: "متقدم",
    groupOrder: 7,
    sortOrder: 2,
    showInNav: true,
    requiresAuth: true,
    requiresRole: "vendor",
  },
  {
    key: "vendor_deposit_settings",
    owner: "vendor",
    status: "stub",
    route: "/vendor/deposit-settings",
    label: "إعدادات الودائع",
    icon: DollarSign,
    group: "متقدم",
    groupOrder: 7,
    sortOrder: 3,
    showInNav: true,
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

/** Get all features */
export function getAllFeatures(): Feature[] {
  return FEATURE_REGISTRY;
}

/** Get features by owner */
export function getFeaturesByOwner(owner: FeatureOwner): Feature[] {
  return FEATURE_REGISTRY.filter((f) => f.owner === owner);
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

/** Get feature by route */
export function getFeatureByRoute(route: string): Feature | undefined {
  return FEATURE_REGISTRY.find((f) => f.route === route);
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
      // Sort by groupOrder first, then sortOrder within group
      const groupDiff = (a.groupOrder ?? 99) - (b.groupOrder ?? 99);
      if (groupDiff !== 0) return groupDiff;
      return (a.sortOrder ?? 99) - (b.sortOrder ?? 99);
    });
  
  const groups: Record<string, Feature[]> = {};
  
  navFeatures.forEach((feature) => {
    const groupName = feature.group!;
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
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
  return FEATURE_REGISTRY.some((f) => f.route === route);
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
  
  return {
    total,
    ready,
    draft,
    stub,
    admin,
    vendor,
    readyAdmin: getReadyFeatures("admin").length,
    draftAdmin: getDraftFeatures("admin").length,
    readyVendor: getReadyFeatures("vendor").length,
    draftVendor: getDraftFeatures("vendor").length,
  };
}
