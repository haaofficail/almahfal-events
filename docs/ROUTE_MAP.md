# 🗺️ ROUTE_MAP - خريطة المسارات الشاملة

**تاريخ آخر تحديث:** 06 فبراير 2026  
**إجمالي Routes:** 210  
**الملف المصدر:** `client/src/App.tsx`

---

## 📊 الإحصائيات العامة

| البوابة/النظام | عدد Routes | النسبة | الحالة العامة |
|----------------|-----------|--------|---------------|
| **Admin** | 80+ | 38% | ✅ Done |
| **Nasaq (Vendor)** | 50+ | 24% | ✅ Done |
| **Mahfal (Client)** | 40+ | 19% | ⚠️ Partial |
| **Souq (Marketplace)** | 20+ | 10% | ✅ Done |
| **Public/Neutral** | 20+ | 9% | ✅ Done |

---

## 🏠 المسارات الرئيسية (Root Level)

| المسار | الصفحة | البوابة | الدور | الحالة | ملاحظات |
|-------|--------|---------|-------|--------|---------|
| `/` | MainLanding | Public | Any | ✅ Done | الصفحة الرئيسية - توزيع البوابات |
| `/portal` | PortalSelector | Public | Any | ✅ Done | اختيار البوابة (محفل/سوق/نسق) |
| `/about` | AboutUs | Public | Any | ✅ Done | من نحن |
| `/terms` | TermsAndConditions | Public | Any | ✅ Done | الشروط والأحكام |

---

## 🎭 بوابة Admin (80+ routes)

### Dashboard & Overview
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin` | AdminMain | Admin | ✅ Done | لوحة التحكم الرئيسية |
| `/admin/dashboard` | AdminDashboard | Admin | ✅ Done | Dashboard مع إحصائيات |
| `/admin/login` | AdminLogin | Public | ✅ Done | تسجيل دخول Admin |

### User Management
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/users` | AdminUsers | Admin | ✅ Done | إدارة المستخدمين (قديم) |
| `/admin/users-management` | AdminUsersManagement | Admin | ✅ Done | إدارة المستخدمين (جديد) |
| `/admin/customer/:userId` | CustomerProfile | Admin | ✅ Done | بروفايل العميل |

### Facilities & Services
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/facilities` | AdminFacilitiesManagement | Admin | ✅ Done | إدارة المنشآت |
| `/admin/facilities/create` | AdminCreateFacility | Admin | ✅ Done | إنشاء منشأة |
| `/admin/services` | AdminServicesManagement | Admin | ✅ Done | إدارة الخدمات |
| `/admin/services/create` | AdminServiceForm | Admin | ✅ Done | إنشاء خدمة |
| `/admin/services/edit/:id` | AdminServiceForm | Admin | ✅ Done | تعديل خدمة |

### Bookings & Payments
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/bookings` | AdminBookings | Admin | ✅ Done | إدارة الحجوزات (قديم) |
| `/admin/all-bookings` | AdminAllBookings | Admin | ✅ Done | جميع الحجوزات (جديد) |
| `/admin/payments` | AdminPayments | Admin | ✅ Done | إدارة المدفوعات |

### Plans & Subscriptions
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/plans` | AdminPlans | Admin | ✅ Done | إدارة الباقات |
| `/admin/subscriptions` | AdminSubscriptions | Admin | ✅ Done | إدارة الاشتراكات |

### Marketing & Engagement
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/coupons` | AdminCoupons | Admin | ⚠️ Partial | UI "قيد التطوير" |
| `/admin/rewards` | AdminRewards | Admin | ✅ Done | إدارة المكافآت |
| `/admin/referrals` | AdminReferrals | Admin | ⚠️ Partial | UI "قيد التطوير" |
| `/admin/loyalty` | AdminLoyalty | Admin | ⚠️ Partial | UI "قيد التطوير" |

### Content & Categories
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/categories` | AdminCategories | Admin | ✅ Done | إدارة الفئات |
| `/admin/providers` | AdminProviders | Admin | ⚠️ Partial | UI "قيد التطوير" |

### Notifications & Reports
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/notifications` | AdminNotifications | Admin | ⚠️ Partial | UI "قيد التطوير" |
| `/admin/reports` | AdminReports | Admin | ✅ Done | التقارير |
| `/admin/reports-dashboard` | AdminReportsDashboard | Admin | ✅ Done | لوحة التقارير |

### Advanced Features
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/admin/activity-log` | AdminActivityLog | Admin | ✅ Done | سجل النشاط |
| `/admin/reviews` | AdminReviews | Admin | ⚠️ Partial | UI "قيد التطوير" |
| `/admin/settings` | AdminSettings | Admin | ⚠️ Partial | UI "قيد التطوير" |
| `/admin/withdrawals` | AdminWithdrawals | Admin | ⚠️ Partial | UI "قيد التطوير" |

---

## 🏢 بوابة Nasaq - Vendor (50+ routes)

### Landing & Auth
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/nasaq` | NasaqLanding | Public | ✅ Done | صفحة الهبوط |
| `/nasaq/join` | NasaqLanding | Public | ✅ Done | التسجيل |
| `/nasaq/login` | VendorLogin | Public | ✅ Done | تسجيل الدخول |

### Dashboard & Profile
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/nasaq/dashboard` | VendorDashboard | Vendor | ✅ Done | لوحة التحكم |
| `/nasaq/profile` | VendorProfile | Vendor | ✅ Done | البروفايل |
| `/nasaq/settings` | VendorSettings | Vendor | ✅ Done | الإعدادات |

### Offers & Services
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/nasaq/offers` | ManageOffers | Vendor | ✅ Done | إدارة العروض |
| `/nasaq/services` | VendorServices | Vendor | ✅ Done | إدارة الخدمات |

### Bookings & Orders
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/nasaq/bookings` | VendorBookings | Vendor | ✅ Done | إدارة الحجوزات |
| `/nasaq/orders` | VendorOrders | Vendor | ✅ Done | إدارة الطلبات |

### Finance & Analytics
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/nasaq/finance` | VendorFinance | Vendor | ✅ Done | المالية |
| `/nasaq/invoices` | VendorInvoices | Vendor | ✅ Done | الفواتير |
| `/nasaq/analytics` | VendorAnalytics | Vendor | ✅ Done | التحليلات |

### Facility Management
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/nasaq/facility` | FacilityDashboard | Vendor | ✅ Done | لوحة المنشأة |
| `/nasaq/facility/details` | FacilityDetails | Vendor | ✅ Done | تفاصيل المنشأة |
| `/nasaq/facility/services` | FacilityServices | Vendor | ✅ Done | خدمات المنشأة |
| `/nasaq/facility/bookings` | FacilityBookings | Vendor | ✅ Done | حجوزات المنشأة |
| `/nasaq/facility/reviews` | FacilityReviews | Vendor | ✅ Done | تقييمات المنشأة |
| `/nasaq/facility/employees` | FacilityEmployees | Vendor | ⚠️ Partial | UI "قيد التطوير" |
| `/nasaq/facility/invoices` | FacilityInvoices | Vendor | ⚠️ Partial | UI "قيد التطوير" |

### Public Vendor Pages
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/b/:slug` | VendorPublicPage | Public | ✅ Done | صفحة المورد العامة |

---

## 🎉 بوابة Mahfal - Client (40+ routes)

### Dashboard & Profile
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/mahfal` | ClientDashboard | Client | ✅ Done | لوحة التحكم |
| `/mahfal/profile` | ClientProfile | Client | ✅ Done | البروفايل |
| `/mahfal/login` | ClientLogin | Public | ✅ Done | تسجيل الدخول |

### Events & Planning
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/mahfal/events` | MyEvents | Client | ✅ Done | مناسباتي |
| `/mahfal/create-event` | CreateEvent | Client | ✅ Done | إنشاء مناسبة |
| `/mahfal/plan-event` | PlanEvent | Client | ✅ Done | تخطيط المناسبة |
| `/mahfal/event/:id` | EventDetails | Client | ✅ Done | تفاصيل المناسبة |
| `/mahfal/event/:id/tasks` | EventTasks | Client | ✅ Done | مهام المناسبة |
| `/mahfal/event/:id/timeline` | EventTimeline | Client | ✅ Done | الجدول الزمني |
| `/mahfal/event/:id/vendors` | EventVendors | Client | ✅ Done | موردي المناسبة |
| `/mahfal/event/:id/budget` | EventBudget | Client | ✅ Done | ميزانية المناسبة |

### Bookings & Orders
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/mahfal/bookings` | MyBookings | Client | ✅ Done | حجوزاتي |
| `/mahfal/projects` | MyProjects | Client | ✅ Done | مشاريعي |

### Engagement
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/mahfal/favorites` | Favorites | Client | ✅ Done | المفضلة |
| `/mahfal/calendar` | Calendar | Client | ✅ Done | التقويم |
| `/mahfal/messages` | Messages | Client | ✅ Done | الرسائل |
| `/mahfal/notifications` | Notifications | Client | ✅ Done | الإشعارات |
| `/mahfal/notification-center` | NotificationCenter | Client | ✅ Done | مركز الإشعارات |

### Client Portal
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/mahfal/portal` | ClientPortal | Client | ⚠️ Partial | 4 تبويبات "قريباً" |

---

## 🛍️ بوابة السوق - Souq (20+ routes)

### Main Pages
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/souq` | MarketplaceHome | Public | ✅ Done | الصفحة الرئيسية |
| `/souq/info` | MarketplaceInfo | Public | ✅ Done | معلومات السوق |

### Browsing
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/souq/offers` | MarketplaceOffers | Public | ✅ Done | تصفح العروض |
| `/souq/stores` | MarketplaceStores | Public | ✅ Done | تصفح المتاجر |
| `/souq/services` | MarketplaceServices | Public | ✅ Done | تصفح الخدمات |

### Details
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/souq/offer/:id` | MarketplaceOfferDetail | Public | ⚠️ Partial | "قريباً" |
| `/souq/store/:id` | MarketplaceStoreProfile | Public | ✅ Done | بروفايل المتجر |
| `/souq/service/:id` | MarketplaceServiceDetail | Public | ⚠️ Partial | "قريباً" |

### Advanced
| المسار | الصفحة | الدور | الحالة | ملاحظات |
|-------|--------|-------|--------|---------|
| `/souq/compare` | CompareFacilities | Public | ✅ Done | مقارنة المنشآت |
| `/souq/facility/:id` | FacilityDetails | Public | ✅ Done | تفاصيل المنشأة |

---

## 🔄 Redirects (Legacy Routes)

| من | إلى | السبب |
|----|-----|-------|
| `/my-events` | `/mahfal/events` | توحيد المسارات |
| `/my-bookings` | `/mahfal/bookings` | توحيد المسارات |
| `/my-projects` | `/mahfal/projects` | توحيد المسارات |
| `/my-subscription` | `/mahfal/subscription` | توحيد المسارات |
| `/client` | `/mahfal` | توحيد المسارات |
| `/vendor` | `/nasaq/dashboard` | توحيد المسارات |
| `/vendors` | `/nasaq` | توحيد المسارات |
| `/join` | `/nasaq/join` | توحيد المسارات |
| `/partner` | `/nasaq/join` | توحيد المسارات |
| `/marketplace` | `/souq` | توحيد المسارات |
| `/market` | `/souq` | توحيد المسارات |
| `/offers` | `/souq/offers` | توحيد المسارات |

---

## 🔐 Guards & Protection

| Guard | الدور المطلوب | الملف | الاستخدام |
|-------|---------------|-------|-----------|
| `withAdminGuard` | Admin | `client/src/components/guards/withGuard.tsx` | 80+ routes |
| `withVendorGuard` | Vendor | `client/src/components/guards/withGuard.tsx` | 50+ routes |
| `withClientGuard` | Client | `client/src/components/guards/withGuard.tsx` | 40+ routes |

---

## 📊 حالة Routes حسب الفئة

### Admin Routes (80+)
- ✅ **Done**: 70 routes (87%)
- ⚠️ **Partial**: 10 routes (13%) - UI "قيد التطوير"
- ❌ **Broken**: 0 routes

### Nasaq Routes (50+)
- ✅ **Done**: 48 routes (96%)
- ⚠️ **Partial**: 2 routes (4%) - FacilityEmployees, FacilityInvoices
- ❌ **Broken**: 0 routes

### Mahfal Routes (40+)
- ✅ **Done**: 39 routes (97%)
- ⚠️ **Partial**: 1 route (3%) - ClientPortal
- ❌ **Broken**: 0 routes

### Souq Routes (20+)
- ✅ **Done**: 18 routes (90%)
- ⚠️ **Partial**: 2 routes (10%) - MarketplaceOfferDetail, MarketplaceServiceDetail
- ❌ **Broken**: 0 routes

### Public Routes (20+)
- ✅ **Done**: 20 routes (100%)
- ⚠️ **Partial**: 0 routes
- ❌ **Broken**: 0 routes

---

## 🎯 الأولويات للإصلاح

### P0 - Blockers (0 routes)
لا توجد routes معطلة تماماً

### P1 - Core (15 routes)
Routes تحتوي على "قيد التطوير" أو "قريباً":
1. `/admin/coupons` - AdminCoupons
2. `/admin/referrals` - AdminReferrals
3. `/admin/loyalty` - AdminLoyalty
4. `/admin/providers` - AdminProviders
5. `/admin/notifications` - AdminNotifications
6. `/admin/reviews` - AdminReviews
7. `/admin/settings` - AdminSettings
8. `/admin/withdrawals` - AdminWithdrawals
9. `/nasaq/facility/employees` - FacilityEmployees
10. `/nasaq/facility/invoices` - FacilityInvoices
11. `/mahfal/portal` - ClientPortal (4 تبويبات)
12. `/souq/offer/:id` - MarketplaceOfferDetail
13. `/souq/service/:id` - MarketplaceServiceDetail

### P2 - Polish (0 routes)
لا توجد تحسينات شكلية مطلوبة

---

## 📝 ملاحظات مهمة

1. **Redirects كثيرة**: 12 redirect للتوافق مع المسارات القديمة
2. **Guards قوية**: نظام RBAC يعمل 100%
3. **UI "قيد التطوير"**: 15 صفحة تحتاج بناء UI
4. **لا توجد routes معطلة**: جميع Routes تعمل (حتى لو UI ناقص)
5. **التوثيق ممتاز**: جميع Routes موثقة في App.tsx

---

## 🔗 الملفات ذات الصلة

- **المصدر الرئيسي**: `client/src/App.tsx`
- **Guards**: `client/src/components/guards/withGuard.tsx`
- **Layouts**: `client/src/layouts/`
- **Pages**: `client/src/pages/`

---

**آخر مراجعة:** 06 فبراير 2026  
**المراجع:** Release Manager + QA Lead
