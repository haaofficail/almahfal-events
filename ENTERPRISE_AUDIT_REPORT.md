# تقرير Enterprise Audit — منصة محفل

**التاريخ:** 2026-02-09
**النطاق:** فحص شامل لكل البوابات (نسق، سوق، محفل، الإدارة)
**الهدف:** بناء خريطة كاملة للنظام + تصنيف الأخطاء + خطة إصلاح

---

## 1. Full Inventory — خريطة النظام الكاملة

### 1.1 الأرقام العامة

| المقياس | العدد |
|---------|-------|
| إجمالي المسارات (Routes) | **190** |
| إجمالي ملفات الصفحات | **174** |
| إجمالي المكونات (Components) | **126** |
| إجمالي التخطيطات (Layouts) | **7** |
| إجمالي جداول قاعدة البيانات | **176** |
| إجمالي ملفات الـ Router (API) | **80** |
| إجمالي الـ Procedures (API endpoints) | **754** |
| إجمالي Feature Flags | **12 ready + 5 coming_soon** |

### 1.2 توزيع الصفحات حسب البوابة

| البوابة | عدد الصفحات | المسار الأساسي | التخطيط |
|---------|-------------|----------------|---------|
| **نسق (Vendor)** | 55 | `/vendor/*` + `/nasaq/*` | `NasaqEnterpriseLayout` |
| **الإدارة (Admin)** | 19 | `/admin/*` | `AdminLayout` |
| **نسق الجديد (Nasaq)** | 9 | `/nasaq/*` | مباشر |
| **سوق (Souq)** | 1 | `/souq/*` | `SouqLayout` |
| **محفل (Mahfal)** | 1 | `/mahfal/*` | `ClientLayout` |
| **صفحات عامة (Root)** | 70 | `/` متنوع | بدون تخطيط ثابت |
| **المجموع** | **155** ملف فريد | | |

### 1.3 نظام البوابات (Portal System)

النظام يعتمد على 4 بوابات مستقلة معرّفة في `shared/portal-config.ts`:

| البوابة | المعرّف | مسارات الدخول | صفحة Login | الصفحة الافتراضية |
|---------|---------|---------------|------------|-------------------|
| نسق | `nasaq` | `/nasaq`, `/vendor` | `/nasaq/auth/login` | `/nasaq/dashboard` |
| سوق | `souq` | `/souq`, `/marketplace`, `/facility` | `/souq/auth/login` | `/souq` |
| محفل | `mahfal` | `/mahfal`, `/client`, `/business` | `/mahfal/auth/login` | `/mahfal` |
| الإدارة | `admin` | `/admin` | `/admin/login` | `/admin/dashboard` |

### 1.4 نظام الحماية (RBAC + Guards)

| Guard | الأدوار المسموحة | التخطيط التلقائي | عدد الصفحات المحمية |
|-------|-----------------|------------------|---------------------|
| `withVendorGuard` | `provider`, `admin` | `NasaqEnterpriseLayout` | ~30 صفحة |
| `withAdminGuard` | `admin` | — | ~10 صفحات |
| `withClientGuard` | `user`, `admin` | — | ~5 صفحات |
| `PublicGuard` | الكل | — | ~20 صفحة |

### 1.5 التخطيطات (Layouts)

| الملف | الأسطر | الاستخدام |
|-------|--------|-----------|
| `NasaqEnterpriseLayout.tsx` | 193 | السايدبار الرئيسي لبوابة نسق |
| `AdminLayout.tsx` | 24 | تخطيط بسيط للإدارة |
| `SouqLayout.tsx` | 31 | تخطيط السوق |
| `ClientLayout.tsx` | 25 | تخطيط محفل |
| `MarketplaceLayout.tsx` | 25 | تخطيط السوق (بديل) |
| `NasaqLayout.tsx` | 25 | تخطيط نسق (بديل) |
| `NeutralLayout.tsx` | 25 | تخطيط محايد |

### 1.6 السايدبار الحالي (NasaqEnterpriseLayout)

عناصر التنقل المعرّفة:

| الأيقونة | التسمية | المسار |
|----------|---------|--------|
| LayoutDashboard | لوحة التحكم | `/nasaq/dashboard` |
| Package | الخدمات | `/vendor/services` |
| Calendar | الحجوزات | `/vendor/bookings` |
| Users | العملاء | `/vendor/customers` |
| CreditCard | الفواتير | `/vendor/invoices` |
| Wallet | المحفظة | `/vendor/wallet` |
| BarChart3 | التقارير | `/vendor/reports` |
| MessageSquare | الرسائل | `/vendor/messages` |
| Settings | الإعدادات | `/vendor/settings` |

**ملاحظة:** هناك صفحات vendor كثيرة غير موجودة في السايدبار (الورد، المنتجات، العروض، الإضافات، الحقول المخصصة، إلخ).

### 1.7 نظام الثيم الحالي

| المتغير | القيمة | الاستخدام |
|---------|--------|-----------|
| `--nasaq-primary` | `oklch(0.63 0.12 250)` | اللون الأساسي لنسق |
| `--nasaq-gradient` | تدرج أزرق | الشعار والأزرار |
| `--souq-primary` | `oklch(0.65 0.18 300)` | اللون الأساسي للسوق |
| `--mahfal-primary` | `oklch(0.35 0.14 350)` | اللون الأساسي لمحفل |
| `--admin-primary` | `oklch(0.40 0.08 260)` | اللون الأساسي للإدارة |

**المشاكل:**
- `[data-portal]` معرّف فقط لـ `nasaq` في CSS — باقي البوابات بدون scoping
- **35 استخدام** لألوان Tailwind المباشرة (`bg-blue-*`, `bg-indigo-*`) في صفحات vendor بدلاً من CSS variables
- **467 استخدام** لـ `var(--nasaq-primary)` مباشرة في الكود — غير مركزي

### 1.8 الـ Modals/Dialogs

| البوابة | عدد الـ Dialogs |
|---------|----------------|
| Vendor | 39 |
| Admin | 45 |
| Mahfal | 0 |
| Souq | 0 |
| Nasaq | 0 |

### 1.9 Feature Flags

**12 ميزة جاهزة (ready)** + **5 قادمة (coming_soon)** معرّفة في `client/src/shared/feature-registry.ts`.

---

## 2. Bug Triaging — تصنيف الأخطاء

### 2.1 أخطاء حرجة (P0 — تمنع الاستخدام)

#### BUG-001: Drizzle Casing Mismatch — أعمدة Quarantine
| الحقل | التفاصيل |
|-------|---------|
| **الخطأ** | `Unknown column 'bookings.isquarantined' in 'field list'` |
| **السبب** | Drizzle 0.44.6 يحول `isQuarantined` → `isquarantined` (lowercase) لكن العمود في DB اسمه `isQuarantined` (camelCase) |
| **التأثير** | Cron jobs تفشل كل 45 دقيقة (التذكيرات + الاشتراكات) |
| **المسارات المتأثرة** | Cron: reminders, subscription notifications |
| **الحل** | إعادة تسمية الأعمدة في DB لتطابق ما يرسله Drizzle: `isquarantined`, `quarantinereason`, `quarantinedat` |
| **الأولوية** | **P0 — حرج** |

#### BUG-002: adminVendors.list — خطأ 500 متكرر
| الحقل | التفاصيل |
|-------|---------|
| **الخطأ** | 500 Internal Server Error على `/api/trpc/adminVendors.list` |
| **التكرار** | 20+ مرة في الـ logs |
| **السبب** | أعمدة مفقودة في facilities أو schema drift |
| **التأثير** | صفحة إدارة الموردين لا تعمل |
| **الأولوية** | **P0 — حرج** |

#### BUG-003: Too many re-renders — React infinite loop
| الحقل | التفاصيل |
|-------|---------|
| **الخطأ** | `Too many re-renders. React limits the number of renders to prevent an infinite loop` |
| **السبب** | setState أو navigation في render phase بدون useEffect |
| **التأثير** | صفحات تتجمد عند التحميل |
| **الأولوية** | **P0 — حرج** |

### 2.2 أخطاء متوسطة (P1 — تؤثر على التجربة)

#### BUG-004: reports.getDailyRevenue — خطأ 500
| الحقل | التفاصيل |
|-------|---------|
| **الخطأ** | 500 على `/api/trpc/reports.getDailyRevenue` |
| **التأثير** | صفحة التقارير لا تحمّل |
| **الأولوية** | **P1** |

#### BUG-005: categories.getAll — خطأ 500
| الحقل | التفاصيل |
|-------|---------|
| **الخطأ** | 500 على `/api/trpc/categories.getAll` |
| **التأثير** | أي صفحة تعتمد على الفئات تفشل |
| **الأولوية** | **P1** |

#### BUG-006: 7 صفحات Admin بدون محتوى (Stubs)
| الحقل | التفاصيل |
|-------|---------|
| **الصفحات** | ActivityLog, Facilities, Loyalty, Notifications, Reviews, Subscriptions, Withdrawals |
| **الحجم** | 57 سطر لكل صفحة — قالب فارغ |
| **التأثير** | صفحات تظهر بدون بيانات حقيقية |
| **الأولوية** | **P1** |

### 2.3 مشاكل UX (P2 — تحسينات)

#### UX-001: صفحات بدون Loading State
| الصفحات المتأثرة |
|------------------|
| VendorAddGiftCard, VendorAddMenu, VendorAddPackage, VendorAddProduct, VendorAddSubscription, VendorCustomersEnterprise, VendorMore |

#### UX-002: صفحات بدون Error Handling
| الصفحات المتأثرة |
|------------------|
| VendorAddMenu, VendorAlerts, VendorCustomersEnterprise, VendorDailyOps, VendorDashboardEnterprise, VendorDashboardNasaq, VendorFlowerDashboard, VendorMore |

#### UX-003: صفحات بأكثر من زر رجوع
| الصفحة | عدد عناصر الرجوع |
|--------|------------------|
| VendorAddGiftCard | 7 |
| VendorAddPackage | 7 |
| VendorAddProduct | 7 |
| VendorAddSubscription | 7 |
| VendorLogin | 6 |
| VendorWallet | 5 |
| VendorMore | 4 |

#### UX-004: صفحة واحدة فقط تستخدم النموذج المؤسسي
- فقط `VendorAddService.tsx` تستخدم المكونات المؤسسية
- **54 صفحة vendor** أخرى لا تستخدمها

#### UX-005: ألوان غير مركزية
- **35 استخدام** لألوان Tailwind المباشرة في صفحات vendor
- **467 استخدام** لـ `var(--nasaq-primary)` مباشرة بدلاً من utility classes

---

## 3. الصفحات الأكبر والأكثر تعقيداً

| الصفحة | الأسطر | البوابة | ملاحظات |
|--------|--------|---------|---------|
| PlanTemplateDetails | 2,276 | عام | الأكبر — تحتاج تقسيم |
| NasaqLanding | 1,489 | نسق | صفحة هبوط |
| VendorProfile | 1,374 | vendor | إعدادات الملف الشخصي |
| VendorAddService | 1,167 | vendor | الصفحة المرجعية (مؤسسية) |
| VendorPage (Public) | 971 | عام | الصفحة العامة للمورد |
| EventDetail | 943 | عام | تفاصيل الفعالية |
| CustomerProfile | 903 | عام | ملف العميل |
| MainLanding | 881 | عام | الصفحة الرئيسية |
| PortalSelector | 773 | عام | اختيار البوابة |
| VendorCustomFields | 760 | vendor | الحقول المخصصة |

---

## 4. خريطة الـ API Routers

**80 ملف router** يحتوي على **754 procedure**. أهم المجموعات:

| المجموعة | عدد الملفات | الوظيفة |
|----------|-------------|---------|
| Admin | 11 | إدارة النظام |
| Vendor | 8 | بوابة المورد |
| Auth | 6 | المصادقة |
| Marketplace/Souq | 4 | السوق |
| Booking | 3 | الحجوزات |
| Events/Tasks | 4 | الفعاليات والمهام |
| Finance | 3 | المالية |
| Flowers | 1 | الورد |
| Messages | 1 | الرسائل |
| أخرى | 39 | متنوعة |

---

## 5. خطة الإصلاح المقترحة

### المرحلة التالية: النموذج المؤسسي + الثيم + السايدبار

**الأولوية 1 — إصلاح الأخطاء الحرجة:**
1. إصلاح BUG-001 (Drizzle casing) — إعادة تسمية أعمدة quarantine في DB
2. إصلاح BUG-002 (adminVendors.list) — فحص schema drift
3. إصلاح BUG-003 (React infinite loop) — إضافة useEffect

**الأولوية 2 — النموذج المؤسسي:**
1. توثيق الثيم المركزي (Enterprise Theme Spec)
2. بناء Sidebar Registry مركزي
3. تعميم المكونات المؤسسية على كل صفحات vendor

**الأولوية 3 — تحسينات UX:**
1. إضافة Loading/Empty/Error states للصفحات الناقصة
2. توحيد أزرار الرجوع (زر واحد فقط)
3. استبدال الألوان المباشرة بـ CSS variables

---

*تم إنشاء هذا التقرير تلقائياً بواسطة Manus AI*
