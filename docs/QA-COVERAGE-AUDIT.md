# فحص شامل للنظام (Coverage Audit)
## Pre-Launch QA Gate - منصة محفل ونسق

تاريخ الفحص: 29 يناير 2026

---

## جدول الصفحات والحالات

### 1. الصفحات العامة (Public Pages)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/` | الصفحة الرئيسية | ⏳ | |
| 2 | `/about` | عن محفل | ⏳ | |
| 3 | `/gallery` | المعرض | ⏳ | |
| 4 | `/services` | الخدمات | ⏳ | |
| 5 | `/search` | البحث | ⏳ | |
| 6 | `/service/:id` | تفاصيل الخدمة | ⏳ | |
| 7 | `/marketplace` | السوق | ⏳ | |
| 8 | `/market` | السوق (بديل) | ⏳ | |
| 9 | `/directory` | الدليل | ⏳ | |
| 10 | `/facility/:id` | صفحة المنشأة | ⏳ | |
| 11 | `/b/:slug` | الصفحة الخارجية للمورد | ⏳ | |
| 12 | `/offers` | سوق العروض | ⏳ | |
| 13 | `/subscriptions` | الاشتراكات | ⏳ | |
| 14 | `/provider-guide` | دليل مقدم الخدمة | ⏳ | |
| 15 | `/privacy` | سياسة الخصوصية | ⏳ | |
| 16 | `/terms` | الشروط والأحكام | ⏳ | |
| 17 | `/faq` | الأسئلة الشائعة | ⏳ | |

### 2. صفحات الهبوط (Landing Pages)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/nasaq` | صفحة هبوط نسق | ⏳ | |
| 2 | `/join` | انضم كمورد | ⏳ | |
| 3 | `/vendors` | الموردين | ⏳ | |
| 4 | `/partner` | شريك | ⏳ | |
| 5 | `/vendor-landing` | صفحة المورد القديمة | ⏳ | |

### 3. صفحات المصادقة (Authentication)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/login` | اختيار البوابة | ⏳ | |
| 2 | `/register` | التسجيل | ⏳ | |
| 3 | `/auth/login` | بوابة محفل | ⏳ | |
| 4 | `/auth/register` | تسجيل محفل | ⏳ | |
| 5 | `/auth/magic-login` | Magic Link | ⏳ | |
| 6 | `/auth/magic` | تحقق Magic Link | ⏳ | |
| 7 | `/auth/complete-profile` | إكمال الملف | ⏳ | |
| 8 | `/vendor/login` | بوابة نسق | ⏳ | |
| 9 | `/vendor/register` | تسجيل نسق | ⏳ | |
| 10 | `/admin/login` | بوابة الأدمن | ⏳ | |

### 4. صفحات العميل (Client Pages)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/dashboard` | لوحة التحكم | ⏳ | |
| 2 | `/my-events` | مناسباتي | ⏳ | |
| 3 | `/my-bookings` | حجوزاتي | ⏳ | |
| 4 | `/my-projects` | مشاريعي | ⏳ | |
| 5 | `/my-subscription` | اشتراكي | ⏳ | |
| 6 | `/favorites` | المفضلة | ⏳ | |
| 7 | `/calendar` | التقويم | ⏳ | |
| 8 | `/messages` | الرسائل | ⏳ | |
| 9 | `/notifications` | الإشعارات | ⏳ | |
| 10 | `/notification-center` | مركز الإشعارات | ⏳ | |
| 11 | `/notifications/settings` | إعدادات الإشعارات | ⏳ | |
| 12 | `/settings` | الإعدادات | ⏳ | |
| 13 | `/loyalty` | الولاء | ⏳ | |
| 14 | `/referrals` | الإحالات | ⏳ | |
| 15 | `/customer/profile` | ملف العميل | ⏳ | |

### 5. صفحات الحجز والدفع (Booking & Payment)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/booking/:id` | الحجز | ⏳ | |
| 2 | `/book/:id` | حجز جديد | ⏳ | |
| 3 | `/booking-review/:id` | مراجعة الحجز | ⏳ | |
| 4 | `/booking-details/:id` | تفاصيل الحجز | ⏳ | |
| 5 | `/payment/:id` | الدفع | ⏳ | |
| 6 | `/invoice/:id` | الفاتورة | ⏳ | |

### 6. صفحات التخطيط (Planning)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/plan` | اختيار التخطيط | ⏳ | |
| 2 | `/plan/templates` | القوالب | ⏳ | |
| 3 | `/plan/custom` | تخطيط مخصص | ⏳ | |
| 4 | `/plan/details` | تفاصيل القالب | ⏳ | |
| 5 | `/plan/drafts` | المسودات | ⏳ | |
| 6 | `/plan/:templateId` | تخطيط مناسبة | ⏳ | |
| 7 | `/events/new` | إنشاء مناسبة | ⏳ | |
| 8 | `/events/:id` | تفاصيل المناسبة | ⏳ | |
| 9 | `/task/:id` | تفاصيل المهمة | ⏳ | |
| 10 | `/e/:slug` | صفحة المناسبة العامة | ⏳ | |

### 7. بوابة المورد - نسق (Vendor Portal)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/vendor` | لوحة التحكم | ⏳ | |
| 2 | `/vendor/customers` | العملاء | ⏳ | |
| 3 | `/vendor/bookings` | الحجوزات | ⏳ | |
| 4 | `/vendor/services` | الخدمات | ⏳ | |
| 5 | `/vendor/more` | المزيد | ⏳ | |
| 6 | `/vendor/add` | إضافة جديد | ⏳ | |
| 7 | `/vendor/add/service` | إضافة خدمة | ⏳ | |
| 8 | `/vendor/add/product` | إضافة منتج | ⏳ | |
| 9 | `/vendor/add/subscription` | إضافة اشتراك | ⏳ | |
| 10 | `/vendor/add/gift-card` | إضافة بطاقة هدية | ⏳ | |
| 11 | `/vendor/add/package` | إضافة باقة | ⏳ | |
| 12 | `/vendor/offers` | العروض | ⏳ | |
| 13 | `/vendor/invoices` | الفواتير | ⏳ | |
| 14 | `/vendor/reports` | التقارير | ⏳ | |
| 15 | `/vendor/subscription` | الاشتراك | ⏳ | |
| 16 | `/vendor/activity-log` | سجل النشاط | ⏳ | |
| 17 | `/vendor/settings` | الإعدادات | ⏳ | |
| 18 | `/vendor/alerts` | التنبيهات | ⏳ | |
| 19 | `/vendor/daily` | العمليات اليومية | ⏳ | |
| 20 | `/vendor/projects` | المشاريع | ⏳ | |
| 21 | `/vendor/finance` | المالية | ⏳ | |
| 22 | `/vendor/calendar-sync` | مزامنة التقويم | ⏳ | |
| 23 | `/vendor/profile` | الملف الشخصي | ⏳ | |
| 24 | `/vendor/microsite` | الموقع المصغر | ⏳ | |
| 25 | `/vendor/external-bookings` | الحجوزات الخارجية | ⏳ | |
| 26 | `/vendor/deposit-settings` | إعدادات العربون | ⏳ | |
| 27 | `/vendor/reviews` | التقييمات | ⏳ | |
| 28 | `/vendor/wallet` | المحفظة | ⏳ | |
| 29 | `/vendor/providers` | مقدمي الخدمة | ⏳ | |
| 30 | `/vendor/messages` | الرسائل | ⏳ | |
| 31 | `/vendor/addons` | الإضافات | ⏳ | |
| 32 | `/vendor/custom-fields` | الأسئلة المخصصة | ⏳ | |
| 33 | `/vendor/help` | مركز المساعدة | ⏳ | |

### 8. إعدادات المورد (Vendor Settings)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/vendor/settings/facility` | بيانات المنشأة | ⏳ | |
| 2 | `/vendor/settings/bank` | الحساب البنكي | ⏳ | |
| 3 | `/vendor/settings/notifications` | الإشعارات | ⏳ | |
| 4 | `/vendor/settings/commissions` | العمولات | ⏳ | |
| 5 | `/vendor/settings/payment-methods` | طرق الدفع | ⏳ | |
| 6 | `/vendor/settings/working-hours` | ساعات العمل | ⏳ | |
| 7 | `/vendor/settings/booking` | إعدادات الحجز | ⏳ | |
| 8 | `/vendor/settings/security` | الأمان | ⏳ | |

### 9. بوابة الأدمن (Admin Portal)

| # | المسار | الصفحة | الحالة | ملاحظات |
|---|--------|--------|--------|---------|
| 1 | `/admin` | لوحة التحكم الرئيسية | ⏳ | |
| 2 | `/admin/dashboard` | لوحة التحكم | ⏳ | |
| 3 | `/admin/advanced` | لوحة متقدمة | ⏳ | |
| 4 | `/admin/users` | المستخدمين | ⏳ | |
| 5 | `/admin/users-management` | إدارة المستخدمين | ⏳ | |
| 6 | `/admin/vendors` | الموردين | ⏳ | |
| 7 | `/admin/facilities` | المنشآت | ⏳ | |
| 8 | `/admin/services` | الخدمات | ⏳ | |
| 9 | `/admin/bookings` | الحجوزات | ⏳ | |
| 10 | `/admin/all-bookings` | جميع الحجوزات | ⏳ | |
| 11 | `/admin/payments` | المدفوعات | ⏳ | |
| 12 | `/admin/finance` | المالية | ⏳ | |
| 13 | `/admin/withdrawals` | طلبات السحب | ⏳ | |
| 14 | `/admin/subscriptions` | الاشتراكات | ⏳ | |
| 15 | `/admin/subscriptions-advanced` | الاشتراكات المتقدمة | ⏳ | |
| 16 | `/admin/plans` | الخطط | ⏳ | |
| 17 | `/admin/coupons` | الكوبونات | ⏳ | |
| 18 | `/admin/offers` | العروض | ⏳ | |
| 19 | `/admin/marketplace` | السوق | ⏳ | |
| 20 | `/admin/vendor-registrations` | طلبات التسجيل | ⏳ | |
| 21 | `/admin/reports` | التقارير | ⏳ | |
| 22 | `/admin/reports-dashboard` | لوحة التقارير | ⏳ | |
| 23 | `/admin/reports-advanced` | تقارير متقدمة | ⏳ | |
| 24 | `/admin/categories` | الفئات | ⏳ | |
| 25 | `/admin/rewards` | المكافآت | ⏳ | |
| 26 | `/admin/referrals` | الإحالات | ⏳ | |
| 27 | `/admin/reviews` | التقييمات | ⏳ | |
| 28 | `/admin/notifications` | الإشعارات | ⏳ | |
| 29 | `/admin/notifications-advanced` | إشعارات متقدمة | ⏳ | |
| 30 | `/admin/activity` | سجل النشاط | ⏳ | |
| 31 | `/admin/settings` | الإعدادات | ⏳ | |
| 32 | `/admin/settings-advanced` | إعدادات متقدمة | ⏳ | |
| 33 | `/admin/customer/:userId` | ملف العميل | ⏳ | |

---

## دليل الحالات

| الرمز | الحالة | الوصف |
|-------|--------|-------|
| ✅ | OK | يعمل بشكل كامل |
| ⚠️ | Partial | يعمل جزئياً - يحتاج تحسين |
| ❌ | Broken | لا يعمل - يحتاج إصلاح |
| ⏳ | Pending | لم يُفحص بعد |

---

## ملخص الفحص

| القسم | الإجمالي | OK | Partial | Broken | Pending |
|-------|----------|-----|---------|--------|---------|
| الصفحات العامة | 17 | 0 | 0 | 0 | 17 |
| صفحات الهبوط | 5 | 0 | 0 | 0 | 5 |
| المصادقة | 10 | 0 | 0 | 0 | 10 |
| العميل | 15 | 0 | 0 | 0 | 15 |
| الحجز والدفع | 6 | 0 | 0 | 0 | 6 |
| التخطيط | 10 | 0 | 0 | 0 | 10 |
| بوابة المورد | 33 | 0 | 0 | 0 | 33 |
| إعدادات المورد | 8 | 0 | 0 | 0 | 8 |
| بوابة الأدمن | 33 | 0 | 0 | 0 | 33 |
| **الإجمالي** | **137** | **0** | **0** | **0** | **137** |

