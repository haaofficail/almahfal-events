# 📦 Full Enterprise Inventory — منصة محفل

> تم الاستخراج البرمجي التلقائي بتاريخ: 2026-02-09
> المصدر: كشف ذاتي من الكود (App.tsx, schema.ts, routers, feature-registry, layouts, pages, components)

---

## 📊 ملخص تنفيذي

| العنصر | العدد | ملاحظة |
|--------|-------|--------|
| **Routes** | 187 | موزعة على 6 بوابات |
| **Pages** | 174 | 57 vendor, 18 admin, 14 nasaq, 12 souq, 11 mahfal, 62 أخرى |
| **Components** | 126 | في 12 مجلد فرعي |
| **Modals/Dialogs** | 71 | في 49 ملف |
| **API Procedures** | 858 | 502 protected, 209 admin, 147 public |
| **DB Tables** | 176 | في drizzle/schema.ts |
| **Feature Flags** | 50 | 12 ready, 38 draft |
| **Test Files** | 45 | تغطية جزئية |
| **CSS Variables** | 260 | ثيم مركزي + portal scoping |
| **Hardcoded Colors** | 32 ملف | مخالفات حوكمة |

---

## 1. Routes (187 مسار)

### 1.1 Public Routes (7)

| المسار | الصفحة | الحالة |
|--------|--------|--------|
| `/` | Home | مكتمل |
| `/notifications/settings` | NotificationSettings | مكتمل |
| `/settings` | Settings | مكتمل |
| `/auth/magic-login` | MagicLinkLogin | مكتمل |
| `/auth/magic` | MagicLinkVerify | مكتمل |
| `/auth/complete-profile` | CompleteProfile | مكتمل |
| `/auth/otp` | OTPVerify | مكتمل |

### 1.2 Vendor Routes (57)

| المسار | الصفحة | Feature Key | الحالة |
|--------|--------|-------------|--------|
| `/vendor` | VendorDashboardEnterprise | vendor_dashboard | ready |
| `/vendors` | VendorDashboardEnterprise | - | redirect |
| `/vendors-info` | VendorRegister | vendor_register | ready |
| `/vendor/customers` | VendorCustomersEnterprise | vendor_customers | draft |
| `/vendor/add` | VendorAddMenu | vendor_add_menu | draft |
| `/vendor/add/service` | VendorAddService | vendor_add_service | draft |
| `/vendor/add/subscription` | VendorAddSubscription | vendor_add_subscription | draft |
| `/vendor/add/product` | VendorAddProduct | vendor_add_product | draft |
| `/vendor/add/gift-card` | VendorAddGiftCard | vendor_add_gift_card | draft |
| `/vendor/add/package` | VendorAddPackage | vendor_add_package | draft |
| `/vendor/bookings` | VendorBookingsEnterprise | vendor_bookings | ready |
| `/vendor/more` | VendorMore | vendor_more | draft |
| `/vendor/offers` | VendorOffers | vendor_offers | draft |
| `/vendor/invoices` | VendorInvoices | vendor_invoices | draft |
| `/vendor/reports` | VendorReports | vendor_reports | draft |
| `/vendor/subscription` | VendorSubscription | vendor_subscription | draft |
| `/vendor/activity-log` | VendorActivityLog | vendor_activity_log | draft |
| `/vendor/settings` | VendorSettingsEnterprise | vendor_settings | draft |
| `/vendor/alerts` | VendorAlerts | vendor_alerts | draft |
| `/vendor/daily` | VendorDailyOps | vendor_daily | draft |
| `/vendor/projects` | VendorProjects | vendor_projects | draft |
| `/vendor/finance` | VendorFinance | vendor_finance | draft |
| `/vendor/calendar-sync` | CalendarSync | vendor_calendar_sync | draft |
| `/vendor/profile` | VendorProfile | vendor_profile | draft |
| `/vendor/microsite` | MicrositeSettings | vendor_microsite | draft |
| `/vendor/external-bookings` | ExternalBookings | vendor_external_bookings | draft |
| `/vendor/deposit-settings` | DepositSettings | vendor_deposit_settings | draft |
| `/vendor/reviews` | VendorReviews | vendor_reviews | draft |
| `/vendor/wallet` | VendorWallet | vendor_wallet | draft |
| `/vendor/services` | VendorServices | vendor_services | ready |
| `/vendor/providers` | VendorProviders | vendor_providers | draft |
| `/vendor/messages` | VendorMessages | vendor_messages | draft |
| `/vendor/facilities/create` | CreateFacility | - | draft |
| `/vendor/settings/facility` | FacilitySettings | - | draft |
| `/vendor/settings/bank` | BankSettings | - | draft |
| `/vendor/settings/notifications` | NotificationSettings | - | draft |
| `/vendor/settings/commissions` | CommissionsSettings | - | draft |
| `/vendor/settings/payment-methods` | PaymentMethodsSettings | - | draft |
| `/vendor/settings/working-hours` | WorkingHoursSettings | - | draft |
| `/vendor/settings/booking` | BookingSettings | - | draft |
| `/vendor/settings/security` | SecuritySettings | - | draft |
| `/vendor/settings/help` | HelpCenter | - | draft |
| `/vendor/addons` | VendorAddons | - | draft |
| `/vendor/custom-fields` | VendorCustomFields | - | draft |
| `/vendor/login` | VendorLogin | vendor_login | ready |
| `/vendor/register` | VendorRegister | vendor_register | ready |
| `/vendor/bookings/:id` | VendorBookingDetail | - | ready |
| `/vendor/offers/new` | VendorOffersNew | - | draft |
| `/vendor/flower/*` | (14 صفحة ورد) | - | draft |

### 1.3 Nasaq Routes (14)

| المسار | الصفحة | الحالة |
|--------|--------|--------|
| `/nasaq` | NasaqLanding | مكتمل |
| `/nasaq/dashboard` | VendorDashboardNasaq | ready |
| `/nasaq/bookings` | NasaqBookings | draft |
| `/nasaq/bookings/:id` | NasaqBookingDetails | draft |
| `/nasaq/services` | NasaqServices | draft |
| `/nasaq/services/new` | NasaqServiceForm | draft |
| `/nasaq/services/:id/edit` | NasaqServiceForm | draft |
| `/nasaq/calendar` | NasaqCalendar | draft |
| `/nasaq/offers` | NasaqOffers | draft |
| `/nasaq/inquiries` | NasaqInquiries | draft |
| `/nasaq/bulk-upload` | NasaqBulkUpload | draft |
| `/nasaq/legal-documents` | NasaqLegalDocuments | draft |
| `/nasaq/payment-settings` | NasaqPaymentSettings | draft |
| `/nasaq/auth/login` | NasaqLogin | ready |

### 1.4 Admin Routes (18)

| المسار | الصفحة | Feature Key | الحالة |
|--------|--------|-------------|--------|
| `/admin/login` | AdminLogin | admin_login | ready |
| `/admin/dashboard` | AdminDashboard | admin_dashboard | ready |
| `/admin/users` | AdminUsers | admin_users | ready |
| `/admin/categories` | Categories | admin_categories | ready |
| `/admin/coupons` | Coupons | admin_coupons | ready |
| `/admin/reports` | Reports | admin_reports | ready |
| `/admin/theme` | AdminThemeSettings | admin_theme | ready |
| `/admin/facilities` | AdminFacilities | admin_facilities | draft |
| `/admin/services` | Services | admin_services | draft |
| `/admin/bookings` | Bookings | admin_bookings | draft |
| `/admin/providers` | Providers | admin_providers | draft |
| `/admin/reviews` | AdminReviews | admin_reviews | draft |
| `/admin/subscriptions` | AdminSubscriptions | admin_subscriptions | draft |
| `/admin/withdrawals` | AdminWithdrawals | admin_withdrawals | draft |
| `/admin/loyalty` | AdminLoyalty | admin_loyalty | draft |
| `/admin/referrals` | ReferralsAdmin | admin_referrals | draft |
| `/admin/notifications` | AdminNotifications | admin_notifications | draft |
| `/admin/activity-log` | AdminActivityLog | admin_activity_log | draft |

### 1.5 Souq Routes (12)

| المسار | الصفحة | الحالة |
|--------|--------|--------|
| `/souq` | SouqHome | مكتمل |
| `/souq/login` | SouqLogin | مكتمل |
| `/souq/services` | MarketplaceServices | مكتمل |
| `/souq/services/:id` | ServiceDetails | مكتمل |
| `/souq/stores` | MarketplaceStores | مكتمل |
| `/souq/stores/:id` | StoreDetails | مكتمل |
| `/souq/offers` | MarketplaceOffers | مكتمل |
| `/souq/offer/:id` | OfferDetails | مكتمل |
| `/souq/compare` | CompareFacilities | مكتمل |
| `/souq/flowers` | FlowerShopPage | مكتمل |
| `/souq/flowers/:id` | FlowerDetails | مكتمل |
| `/souq/cart` | Cart | مكتمل |

### 1.6 Mahfal Routes (11)

| المسار | الصفحة | الحالة |
|--------|--------|--------|
| `/mahfal` | MahfalLanding | مكتمل |
| `/mahfal/login` | MahfalLogin | مكتمل |
| `/mahfal/register` | MahfalRegister | مكتمل |
| `/mahfal/events` | EventsPage | مكتمل |
| `/mahfal/events/:id` | EventDetails | مكتمل |
| `/mahfal/events/create` | CreateEvent | مكتمل |
| `/mahfal/my-events` | MyEvents | مكتمل |
| `/mahfal/tasks` | TasksPage | مكتمل |
| `/mahfal/tasks/:id` | TaskDetail | مكتمل |
| `/mahfal/my-tasks` | MyTasks | مكتمل |
| `/mahfal/profile` | MahfalProfile | مكتمل |

---

## 2. Feature Flags (50 feature)

### 2.1 Ready (12)

| Key | Owner | Route | Label |
|-----|-------|-------|-------|
| admin_dashboard | admin | /admin/dashboard | لوحة التحكم |
| admin_users | admin | /admin/users | المستخدمين |
| admin_categories | admin | /admin/categories | الفئات |
| admin_coupons | admin | /admin/coupons | الكوبونات |
| admin_reports | admin | /admin/reports | التقارير |
| admin_theme | admin | /admin/theme | إعدادات الثيم |
| admin_login | admin | /admin/login | تسجيل الدخول |
| vendor_login | vendor | /vendor/login | تسجيل الدخول |
| vendor_register | vendor | /vendor/register | تسجيل جديد |
| vendor_dashboard | vendor | /nasaq/dashboard | لوحة التحكم |
| vendor_services | vendor | /vendor/services | الخدمات |
| vendor_bookings | vendor | /vendor/bookings | الحجوزات |

### 2.2 Draft (38)

| Key | Owner | Group | Label |
|-----|-------|-------|-------|
| admin_facilities | admin | إدارة المحتوى | المنشآت |
| admin_services | admin | إدارة المحتوى | الخدمات |
| admin_bookings | admin | إدارة المحتوى | الحجوزات |
| admin_providers | admin | إدارة المستخدمين | مقدمي الخدمات |
| admin_reviews | admin | إدارة المستخدمين | التقييمات |
| admin_subscriptions | admin | المالية والتقارير | الاشتراكات |
| admin_withdrawals | admin | المالية والتقارير | طلبات السحب |
| admin_loyalty | admin | التسويق | برنامج الولاء |
| admin_referrals | admin | التسويق | الإحالات |
| admin_notifications | admin | النظام | الإشعارات |
| admin_activity_log | admin | النظام | سجل النشاط |
| vendor_customers | vendor | إدارة المحتوى | العملاء |
| vendor_offers | vendor | إدارة المحتوى | العروض |
| vendor_projects | vendor | إدارة المحتوى | المشاريع |
| vendor_providers | vendor | إدارة المحتوى | مقدمي الخدمات |
| vendor_invoices | vendor | المالية | الفواتير |
| vendor_wallet | vendor | المالية | المحفظة |
| vendor_finance | vendor | المالية | المالية |
| vendor_reports | vendor | المالية | التقارير |
| vendor_subscription | vendor | المالية | الاشتراك |
| vendor_messages | vendor | التواصل | الرسائل |
| vendor_reviews | vendor | التواصل | التقييمات |
| vendor_settings | vendor | الإعدادات | الإعدادات |
| vendor_profile | vendor | الإعدادات | الملف الشخصي |
| vendor_calendar_sync | vendor | أدوات | مزامنة التقويم |
| vendor_activity_log | vendor | أدوات | سجل النشاط |
| vendor_alerts | vendor | أدوات | التنبيهات |
| vendor_daily | vendor | أدوات | العمليات اليومية |
| vendor_microsite | vendor | متقدم | الموقع المصغر |
| vendor_external_bookings | vendor | متقدم | حجوزات خارجية |
| vendor_deposit_settings | vendor | متقدم | إعدادات العربون |
| vendor_add_menu | vendor | إضافة | قائمة الإضافة |
| vendor_add_service | vendor | إضافة | إضافة خدمة |
| vendor_add_subscription | vendor | إضافة | إضافة اشتراك |
| vendor_add_product | vendor | إضافة | إضافة منتج |
| vendor_add_gift_card | vendor | إضافة | إضافة بطاقة هدية |
| vendor_add_package | vendor | إضافة | إضافة باقة |
| vendor_more | vendor | المزيد | المزيد |

---

## 3. RBAC / Permissions

### 3.1 Portal System

| البوابة | المعرف | مسارات الدخول | الهبوط الافتراضي |
|---------|--------|---------------|-----------------|
| **نسق (Nasaq)** | nasaq | /nasaq, /vendor | /nasaq/dashboard |
| **السوق (Souq)** | souq | /souq | /souq |
| **محفل (Mahfal)** | mahfal | /mahfal | /mahfal |
| **الأدمن (Admin)** | admin | /admin | /admin/dashboard |

### 3.2 Guard System

| الملف | الوظيفة | الأسطر |
|-------|---------|--------|
| `RouteGuard.tsx` | حماية المسارات حسب البوابة والتسجيل | 204 |
| `withGuard.tsx` | HOC للحماية | 55 |
| `feature-guard.tsx` | حماية حسب feature status (ready/draft) | 184 |

### 3.3 API Access Levels

| المستوى | العدد | الاستخدام |
|---------|-------|-----------|
| **publicProcedure** | 147 | بدون تسجيل دخول |
| **protectedProcedure** | 502 | يتطلب تسجيل دخول |
| **adminProcedure** | 209 | أدمن فقط |

### 3.4 User Roles

```
DB Role enum: 'admin', 'user'
```

---

## 4. DB Tables (176 جدول)

### 4.1 Core Tables

| الجدول | الاسم في DB | الوصف |
|--------|------------|-------|
| users | users | المستخدمين |
| categories | categories | الفئات |
| services | services | الخدمات |
| bookings | bookings | الحجوزات |
| facilities | facilities | المنشآت |
| reviews | reviews | التقييمات |
| payments | payments | المدفوعات |

### 4.2 Auth & Session

| الجدول | الاسم في DB |
|--------|------------|
| otpCodes | otp_codes |
| userSessions | user_sessions |
| revokedTokens | revoked_tokens |

### 4.3 Notifications

| الجدول | الاسم في DB |
|--------|------------|
| notifications | notifications |
| notificationTemplates | notificationTemplates |
| notificationPreferences | notificationPreferences |
| notificationLogs | notificationLogs |
| pushSubscriptions | pushSubscriptions |

### 4.4 Commerce

| الجدول | الاسم في DB |
|--------|------------|
| coupons | coupons |
| couponUsage | couponUsage |
| serviceAddons | serviceAddons |
| bookingAddons | bookingAddons |
| loyaltyPoints | loyaltyPoints |
| loyaltyTransactions | loyaltyTransactions |
| rewards | rewards |
| userRewards | userRewards |

### 4.5 Facility Management

| الجدول | الاسم في DB |
|--------|------------|
| facilityRoles | facilityRoles |
| permissions | permissions |
| rolePermissions | rolePermissions |
| facilityEmployees | facilityEmployees |
| facilityServices | facilityServices |
| facilityAvailability | facilityAvailability |

### 4.6 Flowers

| الجدول | الاسم في DB |
|--------|------------|
| flowersInventory | flowers_inventory |
| flowerBouquets | flower_bouquets |
| bouquetFlowers | bouquet_flowers |
| flowerOrders | flower_orders |
| flowerOrderItems | flower_order_items |
| flowerVases | flower_vases |
| flowerGifts | flower_gifts |
| flowerGiftCards | flower_gift_cards |
| flowerDailyOffers | flower_daily_offers |
| flowerSeasonalItems | flower_seasonal_items |
| flowerDeliveryZones | flower_delivery_zones |
| flowerSchedules | flower_schedules |

### 4.7 Events & Tasks (Mahfal)

| الجدول | الاسم في DB |
|--------|------------|
| events | events |
| eventTasks | event_tasks |
| eventMembers | event_members |
| taskAssignments | task_assignments |
| taskOffers | task_offers |

### 4.8 Quarantine (جديد)

| الجدول | الاسم في DB |
|--------|------------|
| quarantineRecords | quarantine_records |

---

## 5. Layouts (7)

| Layout | الأسطر | الاستخدام |
|--------|--------|-----------|
| NasaqEnterpriseLayout | 194 | بوابة نسق (Vendor) — سايدبار ثابت |
| AdminLayout | 25 | بوابة الأدمن — wrapper |
| ClientLayout | 26 | بوابة العميل — wrapper |
| MarketplaceLayout | 26 | السوق — wrapper |
| NasaqLayout | 26 | نسق — wrapper |
| NeutralLayout | 26 | صفحات محايدة |
| SouqLayout | 32 | السوق — wrapper |

---

## 6. Components (126)

### 6.1 بالمجلد

| المجلد | العدد | الوصف |
|--------|-------|-------|
| ui/ | 55 | shadcn/ui components |
| guards/ | 2 | RouteGuard, withGuard |
| institutional/ | 2 | InstitutionalPage, index |
| shared/ | 8 | مكونات مشتركة |
| root | 59 | مكونات عامة |

### 6.2 أبرز المكونات

| المكون | الأسطر | الوصف |
|--------|--------|-------|
| DashboardLayout.tsx | 350+ | Layout مع سايدبار |
| AIChatBox.tsx | 400+ | واجهة محادثة ذكية |
| Map.tsx | 200+ | خرائط Google |
| NotificationDropdown.tsx | 150+ | قائمة إشعارات |
| NasaqLoadingScreen.tsx | 80+ | شاشة تحميل نسق |

---

## 7. Modals / Dialogs (71 في 49 ملف)

### أبرز الملفات

| الملف | العدد | النوع |
|-------|-------|-------|
| vendor/VendorBookingsEnterprise.tsx | 4 | Dialog, AlertDialog |
| vendor/VendorCustomersEnterprise.tsx | 3 | Dialog |
| admin/AdminDashboard.tsx | 3 | Dialog |
| marketplace/ServiceDetails.tsx | 2 | Dialog, Sheet |
| vendor/VendorServices.tsx | 2 | Dialog, AlertDialog |

---

## 8. Tests (45 ملف)

| الملف | الأسطر | عدد الاختبارات |
|-------|--------|---------------|
| db-integrity.test.ts | 380 | 14 |
| institutional-model.test.ts | 350 | 39 |
| permissions-system.test.ts | 300+ | 20+ |
| admin-advanced.test.ts | 250+ | 15+ |
| bookings.test.ts | 200+ | 10+ |
| auth.logout.test.ts | 50 | 2 |

---

## 9. State Handling Audit

### الصفحات الناقصة (139/142)

| الحالة | العدد | النسبة |
|--------|-------|--------|
| **مكتملة (L+E+Err)** | 3 | 2% |
| **ناقصة Loading** | 12 | 8% |
| **ناقصة Empty** | 136 | 96% |
| **ناقصة Error** | 22 | 15% |

> **ملاحظة حرجة**: 96% من الصفحات تفتقر لحالة Empty State مناسبة.

---

## 10. Hardcoded Colors (32 ملف مخالف)

| الملف | عدد المخالفات | النوع |
|-------|-------------|-------|
| pages/vendor/* | 15 | bg-[#...], text-[#...] |
| pages/nasaq/* | 8 | inline style colors |
| pages/admin/* | 5 | hex in className |
| components/* | 4 | mixed |

---

## 11. Cross-Reference Map

### Route ↔ Feature ↔ API Coverage

| البوابة | Routes | Features Registered | APIs Connected | التغطية |
|---------|--------|-------------------|----------------|---------|
| Vendor | 57 | 32 | 502+ | 56% registered |
| Admin | 18 | 18 | 209+ | 100% registered |
| Nasaq | 14 | 0 (uses vendor) | shared | indirect |
| Souq | 12 | 0 (public) | 147+ | N/A |
| Mahfal | 11 | 0 (public) | 147+ | N/A |
| Public | 7 | 0 | 147+ | N/A |

---

## 12. Known Issues (Bugs)

| # | الخطأ | السبب | الأثر | الأولوية |
|---|-------|-------|-------|----------|
| 1 | `Unknown column 'bookings.isquarantined'` | Drizzle 0.44 casing mismatch | Cron يفشل كل 5 دقائق | P0 |
| 2 | 139 صفحة بدون Empty State | لم يتم تطبيق النموذج المؤسسي | تجربة مستخدم سيئة | P1 |
| 3 | 32 ملف بألوان hardcoded | عدم استخدام CSS variables | عدم اتساق بصري | P2 |
| 4 | السايدبار ثابت (9 عناصر فقط) | لا يقرأ من feature-registry | 38 feature مخفية | P1 |
