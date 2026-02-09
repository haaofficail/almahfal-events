# 📋 Feature Registry — منصة محفل

> مرجع تصنيف كل ميزة في النظام مع حالتها ومتطلبات إكمالها وسبب تصنيفها

---

## التصنيفات المعتمدة

| الحالة | الرمز | المعنى | الظهور في الواجهة |
|--------|-------|--------|-------------------|
| **Complete** | 🟢 | مكتمل وجاهز للاستخدام | يظهر بدون وسم |
| **Draft** | 🟡 | موجود لكن ناقص | يظهر مع وسم "قريباً" |
| **Stub** | ⚪ | صفحة فارغة / placeholder | يظهر مع وسم "تحت الإعداد" |
| **Permission Locked** | 🔒 | مخفي بصلاحيات | يظهر فقط للأدمن |
| **Feature Flagged** | 🚩 | محكوم بـ feature flag | حسب حالة الـ flag |
| **Broken** | 🔴 | معطل بسبب خطأ تقني | مخفي مع تنبيه أدمن |

---

## 1. بوابة المورد (Vendor Portal) — 32 feature

### 1.1 الرئيسية (2)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_dashboard | 🟢 Complete | /nasaq/dashboard | لوحة تحكم كاملة مع إحصائيات | — |
| vendor_login | 🟢 Complete | /vendor/login | تسجيل دخول OAuth يعمل | — |

### 1.2 إدارة المحتوى (5)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_services | 🟢 Complete | /vendor/services | قائمة خدمات + CRUD كامل | — |
| vendor_bookings | 🟢 Complete | /vendor/bookings | قائمة حجوزات + تفاصيل + إجراءات | — |
| vendor_customers | 🟡 Draft | /vendor/customers | صفحة موجودة لكن تنقصها Empty/Error states | تطبيق النموذج المؤسسي |
| vendor_offers | 🟡 Draft | /vendor/offers | صفحة عروض أساسية | Empty state + validation |
| vendor_projects | ⚪ Stub | /vendor/projects | صفحة placeholder فقط | بناء كامل |

### 1.3 المالية (5)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_invoices | 🟡 Draft | /vendor/invoices | صفحة فواتير أساسية | Empty state + تكامل API |
| vendor_wallet | 🟡 Draft | /vendor/wallet | محفظة أساسية | Empty state + عمليات سحب |
| vendor_finance | 🟡 Draft | /vendor/finance | لوحة مالية | ربط بالبيانات الفعلية |
| vendor_reports | 🟡 Draft | /vendor/reports | تقارير أساسية | رسوم بيانية + تصدير |
| vendor_subscription | 🟡 Draft | /vendor/subscription | إدارة اشتراك | ربط Stripe |

### 1.4 التواصل (2)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_messages | 🟡 Draft | /vendor/messages | رسائل أساسية | real-time + Empty state |
| vendor_reviews | 🟡 Draft | /vendor/reviews | تقييمات أساسية | Empty state + ردود |

### 1.5 الإعدادات (2)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_settings | 🟡 Draft | /vendor/settings | إعدادات أساسية (8 أقسام فرعية) | تطبيق النموذج المؤسسي |
| vendor_profile | 🟡 Draft | /vendor/profile | ملف شخصي أساسي | validation + upload |

### 1.6 أدوات (4)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_calendar_sync | ⚪ Stub | /vendor/calendar-sync | placeholder | بناء كامل |
| vendor_activity_log | 🟡 Draft | /vendor/activity-log | سجل أساسي | pagination + filters |
| vendor_alerts | 🟡 Draft | /vendor/alerts | تنبيهات أساسية | ربط بنظام الإشعارات |
| vendor_daily | ⚪ Stub | /vendor/daily | placeholder | بناء كامل |

### 1.7 متقدم (3)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_microsite | ⚪ Stub | /vendor/microsite | placeholder | بناء كامل |
| vendor_external_bookings | ⚪ Stub | /vendor/external-bookings | placeholder | بناء كامل |
| vendor_deposit_settings | ⚪ Stub | /vendor/deposit-settings | placeholder | بناء كامل |

### 1.8 إضافة (6)

| Feature | الحالة | Route | السبب | متطلبات الإكمال |
|---------|--------|-------|-------|----------------|
| vendor_add_menu | 🟡 Draft | /vendor/add | قائمة إضافة | تطبيق النموذج |
| vendor_add_service | 🟡 Draft | /vendor/add/service | إضافة خدمة (تم تطبيق النموذج المؤسسي) | — شبه مكتمل |
| vendor_add_subscription | ⚪ Stub | /vendor/add/subscription | placeholder | بناء كامل |
| vendor_add_product | ⚪ Stub | /vendor/add/product | placeholder | بناء كامل |
| vendor_add_gift_card | ⚪ Stub | /vendor/add/gift-card | placeholder | بناء كامل |
| vendor_add_package | ⚪ Stub | /vendor/add/package | placeholder | بناء كامل |

---

## 2. بوابة الأدمن (Admin Portal) — 18 feature

### 2.1 Ready (7)

| Feature | الحالة | Route | السبب |
|---------|--------|-------|-------|
| admin_dashboard | 🟢 Complete | /admin/dashboard | لوحة تحكم كاملة |
| admin_users | 🟢 Complete | /admin/users | إدارة مستخدمين كاملة |
| admin_categories | 🟢 Complete | /admin/categories | إدارة فئات كاملة |
| admin_coupons | 🟢 Complete | /admin/coupons | إدارة كوبونات كاملة |
| admin_reports | 🟢 Complete | /admin/reports | تقارير كاملة |
| admin_theme | 🟢 Complete | /admin/theme | إعدادات ثيم كاملة |
| admin_login | 🟢 Complete | /admin/login | تسجيل دخول |

### 2.2 Draft (11)

| Feature | الحالة | Route | متطلبات الإكمال |
|---------|--------|-------|----------------|
| admin_facilities | 🟡 Draft | /admin/facilities | Empty state + filters |
| admin_services | 🟡 Draft | /admin/services | Empty state + bulk actions |
| admin_bookings | 🟡 Draft | /admin/bookings | Empty state + status filters |
| admin_providers | 🟡 Draft | /admin/providers | Empty state + approval flow |
| admin_reviews | 🟡 Draft | /admin/reviews | moderation tools |
| admin_subscriptions | 🟡 Draft | /admin/subscriptions | Stripe integration |
| admin_withdrawals | 🟡 Draft | /admin/withdrawals | approval workflow |
| admin_loyalty | ⚪ Stub | /admin/loyalty | بناء كامل |
| admin_referrals | ⚪ Stub | /admin/referrals | بناء كامل |
| admin_notifications | 🟡 Draft | /admin/notifications | template editor |
| admin_activity_log | 🟡 Draft | /admin/activity-log | pagination + export |

---

## 3. السوق (Souq) — 12 صفحة عامة

| الصفحة | الحالة | Route |
|--------|--------|-------|
| SouqHome | 🟢 Complete | /souq |
| MarketplaceServices | 🟢 Complete | /souq/services |
| ServiceDetails | 🟢 Complete | /souq/services/:id |
| MarketplaceStores | 🟢 Complete | /souq/stores |
| StoreDetails | 🟢 Complete | /souq/stores/:id |
| MarketplaceOffers | 🟢 Complete | /souq/offers |
| OfferDetails | 🟢 Complete | /souq/offer/:id |
| CompareFacilities | 🟢 Complete | /souq/compare |
| FlowerShopPage | 🟢 Complete | /souq/flowers |
| FlowerDetails | 🟢 Complete | /souq/flowers/:id |
| Cart | 🟢 Complete | /souq/cart |
| SouqLogin | 🟢 Complete | /souq/login |

---

## 4. محفل (Mahfal) — 11 صفحة عامة

| الصفحة | الحالة | Route |
|--------|--------|-------|
| MahfalLanding | 🟢 Complete | /mahfal |
| EventsPage | 🟢 Complete | /mahfal/events |
| EventDetails | 🟢 Complete | /mahfal/events/:id |
| CreateEvent | 🟢 Complete | /mahfal/events/create |
| MyEvents | 🟢 Complete | /mahfal/my-events |
| TasksPage | 🟢 Complete | /mahfal/tasks |
| TaskDetail | 🟢 Complete | /mahfal/tasks/:id |
| MyTasks | 🟢 Complete | /mahfal/my-tasks |
| MahfalProfile | 🟢 Complete | /mahfal/profile |
| MahfalLogin | 🟢 Complete | /mahfal/login |
| MahfalRegister | 🟢 Complete | /mahfal/register |

---

## 5. إحصائيات التصنيف

| التصنيف | العدد | النسبة |
|---------|-------|--------|
| 🟢 Complete | 42 | 46% |
| 🟡 Draft | 38 | 42% |
| ⚪ Stub | 11 | 12% |
| 🔴 Broken | 0 | 0% |
| 🔒 Permission Locked | 0 | 0% |

### حسب البوابة

| البوابة | Complete | Draft | Stub | المجموع |
|---------|----------|-------|------|---------|
| Vendor | 6 | 18 | 8 | 32 |
| Admin | 7 | 9 | 2 | 18 |
| Souq | 12 | 0 | 0 | 12 |
| Mahfal | 11 | 0 | 0 | 11 |
| Public | 7 | 0 | 0 | 7 |

---

## 6. قواعد التصنيف التلقائي

```
IF page has full CRUD + Loading + Empty + Error states → Complete
IF page exists with partial functionality → Draft  
IF page is < 100 lines with placeholder content → Stub
IF page requires specific role to access → Permission Locked
IF page is behind feature flag → Feature Flagged
IF page throws runtime errors → Broken
```
