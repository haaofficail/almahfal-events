# وثيقة مواصفات تصميم النظام — منصة محفل (Mahfal Platform)

**الإصدار:** 1.0  
**التاريخ:** 6 فبراير 2026  
**المؤلف:** Manus AI  

---

## 1. نظرة عامة على المنصة

منصة **محفل** هي منصة سعودية متكاملة لإدارة المناسبات والفعاليات، تجمع بين **البيع والتأجير والحجوزات** مع **سوق داخلي** ونظام **تنبيهات ومهام** شامل. تخدم المنصة ثلاث شرائح رئيسية: **العملاء** (الأفراد الذين يخططون لمناسباتهم)، **مقدمي الخدمات** (الموردين وأصحاب المنشآت)، و**مديري النظام** (الإدارة العامة للمنصة). تعمل المنصة وفق نموذج **B2C** (خدمة العميل مباشرة) و**B2B** (إدارة المنشآت والموردين) في آن واحد، مع سوق عروض مركزي يربط بين الطرفين.

تتبنى المنصة فلسفة تصميم تقوم على ثلاثة مبادئ مرتبة حسب الأولوية: **سهولة الاستخدام** أولاً، ثم **الاكتمال المطلق** للنظام، وأخيراً **الأناقة والبساطة الذكية** في التصميم والواجهات. الهدف هو تقديم حل عالمي المستوى يخدم جميع قطاعات التجارة الإلكترونية المتعلقة بالمناسبات.

---

## 2. البنية التقنية (Technical Architecture)

### 2.1 المكدس التقني (Technology Stack)

تعتمد المنصة على مكدس تقني حديث ومتكامل يضمن الأداء والقابلية للتوسع:

| الطبقة | التقنية | الإصدار | الوصف |
|--------|---------|---------|-------|
| **Frontend Framework** | React | 19.2 | مكتبة واجهات المستخدم التفاعلية |
| **Styling** | Tailwind CSS | 4.1 | نظام تنسيق utility-first مع OKLCH |
| **Component Library** | shadcn/ui + Radix UI | أحدث | 54 مكون UI جاهز مع إمكانية الوصول |
| **State Management** | TanStack React Query | 5.90 | إدارة حالة الخادم والتخزين المؤقت |
| **Routing** | Wouter | 3.3 | توجيه خفيف الوزن للتطبيق |
| **API Layer** | tRPC | 11.6 | اتصال type-safe بين الخادم والعميل |
| **Backend** | Express.js | 4.21 | خادم HTTP مع middleware |
| **Database** | MySQL/TiDB | — | قاعدة بيانات علائقية موزعة |
| **ORM** | Drizzle ORM | 0.44 | طبقة تجريد قاعدة البيانات مع type-safety |
| **Authentication** | Manus OAuth + JWT | — | مصادقة متعددة الطرق |
| **File Storage** | AWS S3 | — | تخزين الملفات والوسائط |
| **Language** | TypeScript | 5.9 | لغة البرمجة الرئيسية (خادم + عميل) |
| **Build Tool** | Vite | 7.1 | أداة بناء سريعة مع HMR |
| **Testing** | Vitest | 2.1 | إطار اختبار متوافق مع Vite |
| **Animation** | Framer Motion | 12.23 | مكتبة حركات وانتقالات |
| **Charts** | Recharts | 2.15 | رسوم بيانية تفاعلية |
| **Forms** | React Hook Form + Zod | 7.64 / 4.1 | إدارة النماذج مع التحقق |
| **Serialization** | SuperJSON | 1.13 | تسلسل البيانات المعقدة عبر tRPC |
| **Excel Export** | ExcelJS | 4.4 | إنشاء ملفات Excel |
| **QR Code** | qrcode | 1.5 | توليد رموز QR |
| **Maps** | Google Maps API | — | خرائط وخدمات الموقع |
| **Email** | Resend | 6.9 | إرسال البريد الإلكتروني |
| **Error Tracking** | Sentry | 10.36 | تتبع الأخطاء والأداء |

### 2.2 بنية التطبيق (Application Architecture)

يتبع التطبيق نمط **Monorepo** مع فصل واضح بين الطبقات:

```
almahfal-events/
├── client/                    # طبقة العرض (Frontend)
│   ├── src/
│   │   ├── pages/             # 66 صفحة رئيسية
│   │   │   ├── admin/         # 7 صفحات إدارية
│   │   │   └── vendor/        # 39 صفحة مورد
│   │   ├── components/        # 46 مكون قابل لإعادة الاستخدام
│   │   │   └── ui/            # 54 مكون shadcn/ui
│   │   ├── contexts/          # ThemeContext, ToastContext
│   │   ├── hooks/             # 4 hooks مخصصة
│   │   ├── lib/               # tRPC client binding
│   │   └── App.tsx            # التوجيه والتخطيط الرئيسي
│   └── public/                # الأصول الثابتة
├── server/                    # طبقة الأعمال (Backend)
│   ├── _core/                 # البنية التحتية (OAuth, LLM, Maps, etc.)
│   ├── routers*.ts            # 55 ملف router (tRPC procedures)
│   ├── db.ts                  # مساعدات قاعدة البيانات
│   └── storage.ts             # مساعدات S3
├── drizzle/                   # مخطط قاعدة البيانات والترحيلات
│   └── schema.ts              # 158 جدول (5,543 سطر)
├── shared/                    # أنواع وثوابت مشتركة
│   ├── event-templates.ts     # قوالب المناسبات
│   ├── saudiLocations.ts      # المناطق والمدن السعودية
│   └── types.ts               # الأنواع المشتركة
└── storage/                   # مساعدات S3
```

**الإحصائيات الكلية:** 505 ملف TypeScript/TSX بإجمالي **151,610 سطر كود**.

### 2.3 نمط الاتصال (Communication Pattern)

يعتمد النظام على **tRPC** كطبقة اتصال وحيدة بين العميل والخادم، مما يوفر:

- **Type Safety كامل**: الأنواع تتدفق تلقائياً من الخادم إلى العميل بدون تعريفات مكررة.
- **SuperJSON**: يسمح بإرسال كائنات Date و Decimal مباشرة بدون تحويل يدوي.
- **Procedures محمية**: فصل واضح بين `publicProcedure` (عام) و `protectedProcedure` (يتطلب تسجيل دخول) و `adminProcedure` (مدير فقط).
- **جميع الطلبات** تمر عبر `/api/trpc` مما يسهل التوجيه والمراقبة.

---

## 3. البوابات والأدوار (Portals & Roles)

### 3.1 هيكل البوابات المتعددة

تتبنى المنصة بنية **فصل مطلق بين البوابات**، حيث لكل بوابة صفحاتها المستقلة وتسجيل دخول خاص وتصميم مرجعي مميز:

| البوابة | المسار الجذري | الوصف | عدد الصفحات | تسجيل الدخول |
|---------|-------------|-------|-------------|-------------|
| **محفل (العميل)** | `/mahfal/*` | لوحة تحكم العميل لإدارة مناسباته | 20+ صفحة | `/client/login` |
| **نسق (المورد)** | `/nasaq/*` و `/vendor/*` | لوحة تحكم مقدم الخدمة | 39 صفحة | `/nasaq/login` |
| **السوق** | `/souq/*` | سوق العروض العام | 5 صفحات | عام (بدون تسجيل) |
| **الإدارة** | `/admin/*` | لوحة تحكم المدير | 7 صفحات | `/admin/login` |
| **الصفحة الرئيسية** | `/` | صفحة هبوط عامة مع روابط لجميع البوابات | 1 صفحة | — |

### 3.2 أدوار المستخدمين

يدعم النظام ثلاثة أدوار رئيسية على مستوى المنصة، مع أدوار فرعية داخل كل سياق:

| الدور | القيمة | الوصف | الصلاحيات الرئيسية |
|-------|--------|-------|-------------------|
| **عميل** | `user` | الفرد الذي يخطط لمناسبته | إنشاء مناسبات، حجز خدمات، إدارة مهام، RSVP |
| **مقدم خدمة** | `provider` | صاحب منشأة أو مورد | إدارة منشآت، خدمات، حجوزات، فواتير، عروض |
| **مدير** | `admin` | مدير المنصة | إدارة كاملة، موافقات، إحصائيات، إعدادات |

**أدوار فرعية داخل المنشأة** (نظام RBAC مرن):

يمتلك كل مورد القدرة على إنشاء أدوار مخصصة لموظفيه عبر جدول `facilityRoles`، مع ربط كل دور بصلاحيات محددة من جدول `permissions` عبر جدول `rolePermissions`. الصلاحيات مصنفة حسب الفئة (خدمات، حجوزات، فواتير، تقارير، إلخ).

**أدوار فرعية داخل المناسبة** (فريق التنظيم):

| الدور | الوصف | الصلاحيات |
|-------|-------|----------|
| `owner` | صاحب المناسبة | تحكم كامل + إسناد مهام + دعوة أعضاء |
| `admin` | إداري | إدارة المهام + تعديل التفاصيل |
| `member` | عضو | عرض + تنفيذ المهام المسندة + قبول/رفض |
| `viewer` | مشاهد | عرض فقط |

---

## 4. قاعدة البيانات (Database Design)

### 4.1 نظرة عامة

تحتوي قاعدة البيانات على **158 جدول** مصممة وفق مبادئ التطبيع (Normalization) مع مراعاة الأداء. تُستخدم **MySQL/TiDB** كقاعدة بيانات علائقية موزعة قابلة للتوسع الأفقي.

### 4.2 تصنيف الجداول حسب النظام الفرعي

| النظام الفرعي | عدد الجداول | الجداول الرئيسية |
|--------------|-------------|-----------------|
| **المستخدمون والمصادقة** | 8 | `users`, `user_sessions`, `magic_links`, `otp_codes`, `revoked_tokens`, `admin_users`, `admin_roles`, `customer_profiles` |
| **المنشآت والموظفين** | 8 | `facilities`, `facilityRoles`, `permissions`, `rolePermissions`, `facilityEmployees`, `facilityServices`, `facilityAvailability`, `facility_*` |
| **الخدمات والمنتجات** | 14 | `services`, `serviceImages`, `serviceTags`, `serviceAddons`, `categories`, `service_packages`, `products`, `gift_cards`, `catalog_items`, `service_*` |
| **الحجوزات** | 10 | `bookings`, `booked_slots`, `bookingAddons`, `booking_answers`, `booking_history`, `booking_source_stats`, `external_bookings`, `availability_rules`, `custom_fields`, `custom_field_answers` |
| **المدفوعات** | 10 | `payments`, `payment_proofs`, `payment_agreements`, `payment_installments`, `payment_reminders`, `payment_timeline`, `commission_settings`, `tax_invoices`, `vendor_deposit_settings`, `service_deposit_settings` |
| **الإشعارات** | 7 | `notifications`, `notificationTemplates`, `notificationPreferences`, `notificationLogs`, `pushSubscriptions`, `push_tokens`, `push_notifications_log` |
| **المناسبات (B2C)** | 14 | `client_events`, `client_tasks`, `eventMembers`, `taskAssignments`, `taskAttachments`, `taskInvoices`, `taskReminders`, `taskCategories`, `eventTemplates`, `templateTasks`, `event_share_settings`, `event_rsvp`, `event_websites`, `event_*` |
| **التقييمات** | 4 | `reviews`, `reviewImages`, `review_moderation`, `complaints` |
| **الولاء والإحالات** | 5 | `loyaltyPoints`, `loyaltyTransactions`, `rewards`, `userRewards`, `referrals` |
| **الكوبونات** | 2 | `coupons`, `couponUsage` |
| **المحادثات** | 4 | `conversations`, `messages`, `messageTemplates`, `userOnlineStatus` |
| **السوق والعروض** | 5 | `marketplaceOffers`, `marketplaceSubscriptions`, `taskOfferLinks`, `budgetDrafts`, `service_offers` |
| **الاشتراكات** | 4 | `subscriptionPlans`, `userSubscriptions`, `subscriptionPayments`, `subscription_products` |
| **المالية (المورد)** | 3 | `vendorBalances`, `vendorTransactions`, `withdrawalRequests` |
| **البروفايلات المهنية** | 5 | `vendorProfiles`, `vendorTaxSettings`, `vendorBankAccounts`, `vendorDocuments`, `vendor_registrations` |
| **التسعير المرن** | 4 | `seasonalPricing`, `weekdayPricing`, `peakPricing`, `distance_pricing_settings` |
| **التكامل الخارجي** | 3 | `icalFeeds`, `icalBlockedDates`, `icalExportTokens` |
| **الفواتير وعروض الأسعار** | 4 | `invoices`, `invoiceItems`, `quotes`, `quoteItems` |
| **الأمان والتدقيق** | 6 | `auditLogs`, `rateLimitLogs`, `webhookEndpoints`, `webhookLogs`, `apiKeys`, `idempotencyKeys` |
| **المناطق والمدن** | 2 | `regions`, `cities` |
| **النظام** | 6 | `systemSettings`, `featureFlags`, `tenants`, `tenantFeatures`, `banners`, `contentPages`, `platformStatistics` |
| **أخرى** | ~30 | `vendor_microsites`, `vendor_tiers`, `vendor_warnings`, `broadcast_messages`, `admin_notification_templates`, إلخ |

### 4.3 العلاقات الرئيسية (Key Relationships)

```
users (1) ──── (N) bookings
users (1) ──── (N) client_events
users (1) ──── (N) facilities (as owner)
facilities (1) ──── (N) services (via facilityServices)
facilities (1) ──── (N) facilityEmployees
services (1) ──── (N) bookings
services (1) ──── (N) reviews
client_events (1) ──── (N) client_tasks
client_events (1) ──── (N) eventMembers
client_tasks (1) ──── (N) taskAssignments
client_events (1) ──── (1) event_share_settings
client_events (1) ──── (N) event_rsvp
users (1) ──── (N) notifications
users (1) ──── (1) userSubscriptions (active)
users (1) ──── (1) vendorProfiles
marketplaceOffers (N) ──── (1) facilities
taskOfferLinks (N) ──── (1) client_tasks + marketplaceOffers
```

### 4.4 أنماط التخزين

- **التواريخ**: تُخزن كـ UTC timestamps (Unix milliseconds) في طبقة API، وتُعرض بالتوقيت المحلي في الواجهة.
- **الملفات**: تُخزن في S3 مع حفظ الرابط (URL) والمفتاح (key) في قاعدة البيانات فقط — لا يتم تخزين بيانات الملفات الثنائية في الجداول.
- **JSON المرن**: تُستخدم أعمدة `json` و `text` لتخزين البيانات المرنة مثل ساعات العمل، وسائل التواصل، الميزات، والحدود.
- **Enums**: تُستخدم `mysqlEnum` بكثرة لضمان صحة البيانات (الحالات، الأدوار، الأنواع).

---

## 5. واجهات برمجة التطبيقات (APIs)

### 5.1 هيكل الـ Routers

يتكون النظام من **55 ملف router** منظمة حسب النطاق الوظيفي:

| الملف | الحجم | الوظيفة |
|-------|-------|---------|
| `routers.ts` | 39 KB | الـ router الرئيسي (المصادقة، النظام، التجميع) |
| `routers-events.ts` | 56 KB | إدارة المناسبات، المهام، الأعضاء، الإسناد |
| `routers-tasks.ts` | 25 KB | مهام العميل المتقدمة |
| `routers-facilities.ts` | 33 KB | إدارة المنشآت |
| `routers-vendor.ts` | 25 KB | لوحة تحكم المورد |
| `routers-vendor-services.ts` | 17 KB | خدمات المورد |
| `routers-vendor-booking.ts` | 21 KB | حجوزات المورد |
| `routers-vendor-finance.ts` | 18 KB | المالية والسحب |
| `routers-marketplace.ts` | 23 KB | السوق العام |
| `routers-offers.ts` | 25 KB | العروض |
| `routers-subscriptions.ts` | 17 KB | الاشتراكات |
| `routers-notifications.ts` | 12 KB | الإشعارات |
| `routers-messages.ts` | 14 KB | المحادثات |
| `routers-profiles.ts` | 28 KB | البروفايلات المهنية |
| `routers-microsite.ts` | 32 KB | المواقع المصغرة |
| `routers-locations.ts` | 18 KB | المشاركة، RSVP، تصدير Excel |
| `routers-ical.ts` | 18 KB | تكامل iCal |
| `routers-service-advanced.ts` | 36 KB | إعدادات الخدمات المتقدمة |
| `routers-deposit.ts` | 13 KB | العربون والدفعات |
| `routers-payment-agreements.ts` | 20 KB | اتفاقيات الدفع |
| `routers-reviews.ts` | 13 KB | التقييمات |
| `routers-coupons.ts` | 9 KB | الكوبونات |
| `routers-loyalty.ts` | 7 KB | نقاط الولاء |
| `routers-push-notifications.ts` | 11 KB | إشعارات Push |
| `routers-mahfal-auth.ts` | 14 KB | مصادقة محفل (OTP + Magic Link) |
| أخرى (30 ملف) | — | وظائف متنوعة |

### 5.2 أنماط الـ Procedures

| النمط | الاستخدام | المثال |
|-------|----------|--------|
| `publicProcedure` | عمليات عامة بدون تسجيل دخول | عرض الخدمات، صفحة المناسبة العامة، RSVP |
| `protectedProcedure` | عمليات تتطلب مستخدم مسجل | إنشاء حجز، إدارة مناسبة |
| `adminProcedure` | عمليات المدير فقط | إدارة المستخدمين، الموافقات |

### 5.3 أهم مجموعات الـ APIs

**نظام المناسبات:**
- `events.create` / `events.update` / `events.delete` — إدارة المناسبات
- `events.getEventTasks` / `events.createEventTask` — المهام
- `events.assignTaskToMember` / `events.getMyAssignedTasks` — إسناد المهام
- `events.acceptAssignment` / `events.declineAssignment` — قبول/رفض المهام
- `events.getEventMembers` / `events.addMember` — فريق التنظيم
- `eventShare.getPublicEvent` / `eventShare.submitRsvp` — الصفحة العامة وRSVP
- `eventShare.exportRsvpExcel` — تصدير Excel

**نظام الحجوزات:**
- `bookings.create` / `bookings.cancel` / `bookings.confirm` — دورة الحجز
- `bookings.getMyBookings` / `bookings.getVendorBookings` — عرض الحجوزات
- `bookings.uploadPaymentProof` — إثبات الدفع

**نظام المنشآت:**
- `facilities.create` / `facilities.update` — إدارة المنشأة
- `facilities.addEmployee` / `facilities.assignRole` — الموظفين والأدوار
- `facilities.getAvailability` — التوفر

**نظام السوق:**
- `marketplace.getOffers` / `marketplace.getStores` — التصفح
- `offers.create` / `offers.update` — إدارة العروض
- `taskOffers.linkOfferToTask` — ربط العرض بالمهمة

---

## 6. الأنظمة الفرعية التفصيلية

### 6.1 نظام إدارة المناسبات (Event Management)

هذا النظام هو قلب بوابة **محفل** (العميل)، ويشمل:

**دورة حياة المناسبة:**
`planning` → `in_progress` → `completed` / `cancelled`

**المكونات الرئيسية:**

| المكون | الوصف | الجداول المرتبطة |
|--------|-------|-----------------|
| **إنشاء المناسبة** | اختيار قالب (زواج، تخرج، عزاء...) أو إنشاء مخصص | `clientEvents`, `eventTemplates` |
| **المهام** | قائمة مهام مع أولويات ومواعيد وتذكيرات | `clientTasks`, `taskCategories` |
| **إسناد المهام** | إسناد كامل أو جزئي بنسبة مئوية مع قبول/رفض | `taskAssignments` |
| **فريق التنظيم** | دعوة أعضاء بأدوار مختلفة | `eventMembers` |
| **الميزانية** | تتبع التكاليف المقدرة والفعلية لكل مهمة | `clientTasks` (cost fields) |
| **الجدول الزمني** | أحداث اليوم مع أوقات ومسؤولين | `eventTimeline` |
| **الضيوف** | قائمة المدعوين مع فئات وحالات | `eventGuests` |
| **RSVP** | ردود الحضور العامة بدون تسجيل دخول | `eventRsvp` |
| **الصفحة العامة** | صفحة ويب مشاركة مع عد تنازلي وRSVP | `eventShareSettings`, `eventWebsites` |
| **ربط العروض** | اختيار عروض من السوق وربطها بالمهام | `taskOfferLinks` |

**نظام إسناد المهام المشتركة (التفصيلي):**

```
صاحب المناسبة يسند المهمة
        ↓
  حالة: pending (بانتظار القبول)
        ↓
  إشعار تلقائي للعضو المسند إليه
        ↓
  ┌─── قبول (accepted) ──→ بدأت (in_progress) ──→ مكتملة (completed)
  │
  └─── رفض (declined) + سبب الرفض ──→ إشعار لصاحب المناسبة
```

يدعم النظام **الإسناد الجزئي**: يمكن إسناد جزء من المهمة (مثلاً 30%) لعضو مع وصف الجزء المسند، وإسناد الباقي لعضو آخر.

### 6.2 نظام الحجوزات (Booking System)

**دورة حياة الحجز:**
`pending` → `confirmed` → `completed` / `cancelled`

**الميزات:**
- حجز خدمات مع اختيار التاريخ والوقت والإضافات
- نظام عربون (Deposit) مع نسبة مئوية أو مبلغ ثابت
- اتفاقيات دفع بالتقسيط مع جدول أقساط
- إثبات دفع بالصور مع مراجعة من المورد
- سجل تعديلات كامل (Booking History) لكل إجراء
- حقول مخصصة (Custom Fields) لكل خدمة
- نظام أسئلة مسبقة للحجز

### 6.3 نظام المنشآت (Facility Management)

**هيكل المنشأة:**

```
صاحب المنشأة (Owner)
    └── المنشأة (Facility)
            ├── الموظفون (Employees) ← أدوار مخصصة (Roles) ← صلاحيات (Permissions)
            ├── الخدمات (Services) ← إضافات (Addons) ← صور (Images)
            ├── التوفر (Availability) ← قواعد أسبوعية + تواريخ محددة
            ├── الحجوزات (Bookings)
            ├── الفواتير (Invoices) + عروض الأسعار (Quotes)
            ├── التقييمات (Reviews)
            ├── العروض (Offers)
            └── الموقع المصغر (Microsite)
```

**نظام الصلاحيات (RBAC):**
- صاحب المنشأة ينشئ أدوار بأسماء مخصصة (مدير، محاسب، موظف استقبال...)
- كل دور يُربط بصلاحيات محددة من قائمة الصلاحيات المتاحة
- الصلاحيات مصنفة: خدمات، حجوزات، فواتير، تقارير، إعدادات، إلخ

### 6.4 نظام السوق (Marketplace)

**المكونات:**

| المكون | الوصف |
|--------|-------|
| **العروض** | عروض خصم من الموردين مع صور وشروط وتاريخ صلاحية |
| **المتاجر** | صفحات عامة للمنشآت المعتمدة |
| **الموافقات** | كل عرض يمر بمراجعة الأدمن (pending → approved/rejected) |
| **التثبيت** | الأدمن يمكنه تثبيت عروض مميزة |
| **الربط بالمهام** | العميل يختار عرض ويربطه بمهمة في مناسبته |
| **اشتراك السوق** | الموردون يدفعون اشتراك شهري للظهور في السوق |

### 6.5 نظام الإشعارات (Notification System)

نظام إشعارات شامل متعدد القنوات:

| القناة | الوصف | الجدول |
|--------|-------|--------|
| **داخل التطبيق** | إشعارات فورية مع badge عدد غير المقروءة | `notifications` |
| **البريد الإلكتروني** | عبر Resend API | `notificationLogs` |
| **واتساب** | قوالب رسائل مخصصة | `notificationLogs` |
| **Push** | إشعارات المتصفح | `pushSubscriptions`, `push_tokens` |
| **SMS** | رسائل نصية | `notificationLogs` |

**أنواع الإشعارات:** 16 نوع تشمل: إنشاء حجز، تأكيد، إلغاء، تذكير، نجاح دفع، فشل دفع، استرداد، رفع إثبات دفع، تحقق، رفض، طلب تقييم، رد تقييم، ترويج، إعلان، نظام، مخصص.

**تفضيلات المستخدم:** كل مستخدم يتحكم بتفعيل/تعطيل كل قناة ونوع، مع دعم **ساعات الهدوء** (Quiet Hours).

### 6.6 نظام الاشتراكات (Subscription System)

**خطط الاشتراك:**
- خطط مخصصة لكل دور (مورد / عميل / الكل)
- تسعير شهري وسنوي مع خصم
- فترة تجربة مجانية
- حدود: عدد المنشآت، الخدمات، الموظفين، العروض الشهرية
- ميزات: تقارير متقدمة، وصول API، مستوى الدعم
- تكامل مع Stripe (عند التفعيل)

**حالات الاشتراك:**
`pending` → `trial` → `active` → `expired` / `cancelled` / `past_due`

### 6.7 نظام المالية (Financial System)

**للمورد:**
- رصيد متاح + رصيد معلق + إجمالي الأرباح
- نسبة عمولة قابلة للتخصيص لكل مورد
- طلبات سحب مع مراجعة الأدمن
- سجل معاملات مالية كامل

**للعميل:**
- نقاط ولاء (كسب + استبدال)
- مستويات (برونزي → فضي → ذهبي → بلاتيني)
- مكافآت قابلة للاستبدال
- نظام إحالات مع مكافآت

### 6.8 نظام التسعير المرن (Dynamic Pricing)

| النوع | الوصف | المثال |
|-------|-------|--------|
| **موسمي** | أسعار مختلفة حسب الموسم | رمضان: +30%، صيف: +20% |
| **يومي** | أسعار حسب يوم الأسبوع | الجمعة والسبت: +50% |
| **ذروة** | أسعار حسب الوقت | 18:00-22:00: +25% |
| **مسافة** | أسعار حسب المسافة | خارج المدينة: +100 ر.س |

### 6.9 نظام التكامل الخارجي (External Integrations)

| التكامل | الوصف |
|---------|-------|
| **iCal Import** | استيراد حجوزات من Airbnb, Gathern وغيرها |
| **iCal Export** | تصدير حجوزات المورد لمنصات خارجية |
| **Google Maps** | خرائط، مواقع، اتجاهات، أماكن |
| **Resend** | إرسال بريد إلكتروني |
| **Sentry** | تتبع الأخطاء والأداء |
| **S3** | تخزين الملفات والوسائط |
| **LLM** | ذكاء اصطناعي للاقتراحات والمساعدة |
| **Whisper** | تحويل الصوت إلى نص |
| **Image Generation** | توليد صور بالذكاء الاصطناعي |
| **Webhooks** | نقاط نهاية خارجية مع توقيع أمني |
| **API Keys** | مفاتيح API للتكامل البرمجي |
| **ZATCA** | تكامل هيئة الزكاة والضريبة (مخطط) |

---

## 7. الصفحات والمسارات (Pages & Routes)

### 7.1 بوابة محفل (العميل)

| المسار | الصفحة | الوصف |
|--------|--------|-------|
| `/` | MainLanding | الصفحة الرئيسية العامة |
| `/mahfal/dashboard` | ClientDashboard | لوحة تحكم العميل |
| `/mahfal/bookings` | MyBookings | حجوزاتي |
| `/mahfal/projects` | MyProjects | مناسباتي |
| `/mahfal/my-tasks` | MyAssignedTasks | مهامي المسندة |
| `/mahfal/favorites` | Favorites | المفضلة |
| `/mahfal/calendar` | Calendar | التقويم |
| `/mahfal/messages` | Messages | المحادثات |
| `/mahfal/notifications` | Notifications | الإشعارات |
| `/mahfal/notification-center` | NotificationCenter | مركز الإشعارات |
| `/mahfal/subscription` | MySubscription | اشتراكي |
| `/create-event` | CreateEvent | إنشاء مناسبة جديدة |
| `/event/:id` | EventDetail | تفاصيل المناسبة |
| `/event/:id/tasks` | EventTasks | مهام المناسبة |
| `/event/:id/budget` | EventBudget | ميزانية المناسبة |
| `/event/:id/guests` | EventGuests | ضيوف المناسبة |
| `/event/:id/timeline` | EventTimeline | الجدول الزمني |
| `/event/:id/vendors` | EventVendors | موردي المناسبة |
| `/event/:id/website` | EventWebsite | صفحة الويب |
| `/event/:id/members` | EventMembers | فريق التنظيم |
| `/event/:id/rsvp` | EventRsvp | ردود الحضور |
| `/event/:slug` | PublicEventPage | الصفحة العامة للمناسبة |
| `/plan/*` | Plan* | معالج التخطيط (قوالب، ميزانية، تخصيص) |

### 7.2 بوابة نسق (المورد)

| المسار | الصفحة | الوصف |
|--------|--------|-------|
| `/nasaq/dashboard` | VendorDashboardNasaq | لوحة تحكم المورد |
| `/nasaq/join` | NasaqLanding | صفحة الانضمام |
| `/vendor/bookings` | VendorBookingsEnterprise | إدارة الحجوزات |
| `/vendor/customers` | VendorCustomersEnterprise | إدارة العملاء |
| `/vendor/add/*` | VendorAdd* | إضافة (خدمة، منتج، باقة، بطاقة هدية، اشتراك) |
| `/vendor/offers` | VendorOffers | إدارة العروض |
| `/vendor/invoices` | VendorInvoices | الفواتير |
| `/vendor/reports` | VendorReports | التقارير |
| `/vendor/finance` | VendorFinance | المالية والمحفظة |
| `/vendor/calendar-sync` | VendorCalendarSync | مزامنة التقويم (iCal) |
| `/vendor/profile` | VendorProfile | البروفايل المهني |
| `/vendor/microsite` | MicrositeSettings | الموقع المصغر |
| `/vendor/settings` | VendorSettingsEnterprise | الإعدادات |
| `/vendor/daily` | VendorDailyOps | العمليات اليومية |
| `/vendor/projects` | VendorProjects | المشاريع |
| `/vendor/alerts` | VendorAlerts | التنبيهات |
| `/vendor/activity-log` | VendorActivityLog | سجل النشاط |
| `/vendor/subscription` | VendorSubscription | الاشتراك |
| `/vendor/external-bookings` | ExternalBookings | الحجوزات الخارجية |
| `/vendor/deposit-settings` | DepositSettings | إعدادات العربون |
| `/b/:slug` | VendorPublicPage | الصفحة العامة للمنشأة |

### 7.3 بوابة السوق

| المسار | الصفحة | الوصف |
|--------|--------|-------|
| `/souq/offers` | MarketplaceOffers | عروض السوق |
| `/souq/offer/:id` | OfferDetails | تفاصيل العرض |
| `/souq/stores` | MarketplaceStores | متاجر السوق |
| `/souq/store/:id` | MarketplaceStoreProfile | بروفايل المتجر |

### 7.4 بوابة الإدارة

| المسار | الصفحة | الوصف |
|--------|--------|-------|
| `/admin/login` | AdminLogin | تسجيل دخول المدير |
| `/admin` | AdminDashboard | لوحة تحكم الإدارة |
| `/admin/users` | AdminUsersRBAC | إدارة المستخدمين والصلاحيات |
| `/admin/categories` | Categories | إدارة التصنيفات |
| `/admin/coupons` | Coupons | إدارة الكوبونات |
| `/admin/referrals` | ReferralsAdmin | إدارة الإحالات |
| `/admin/reports` | Reports | التقارير |
| `/admin/stats` | SystemStats | إحصائيات النظام |
| `/admin/notifications` | AdminNotifications | إدارة الإشعارات |
| `/admin/withdrawals` | AdminWithdrawals | طلبات السحب |

---

## 8. التصميم المرئي (Visual Design)

### 8.1 نظام الألوان

يعتمد النظام على لوحة ألوان **OKLCH** موحدة مع دعم الوضع الفاتح:

| المتغير | القيمة (OKLCH) | الاستخدام |
|---------|---------------|----------|
| `--primary` | `oklch(0.54 0.24 285)` | اللون الرئيسي (بنفسجي غامق) |
| `--secondary` | `oklch(0.96 0.015 285)` | الخلفيات الثانوية |
| `--accent` | `oklch(0.78 0.14 75)` | لون التمييز (ذهبي) |
| `--destructive` | `oklch(0.58 0.22 25)` | الأخطاء والحذف |
| `--background` | `oklch(0.985 0.002 285)` | خلفية الصفحة |
| `--foreground` | `oklch(0.13 0.02 285)` | النص الرئيسي |
| `--muted` | `oklch(0.965 0.005 285)` | العناصر الصامتة |
| `--border` | `oklch(0.92 0.008 285)` | الحدود |
| `--card` | `oklch(1 0 0)` | خلفية البطاقات |

### 8.2 الخطوط

| الخط | الاستخدام |
|------|----------|
| **IBM Plex Sans Arabic** | الخط الرئيسي (عربي + لاتيني) |
| **Fira Code / JetBrains Mono** | الخط أحادي العرض (الكود) |

### 8.3 نظام الأبعاد

| المتغير | القيمة | الاستخدام |
|---------|--------|----------|
| `--radius-sm` | 6px | الأزرار الصغيرة |
| `--radius-md` | 10px | البطاقات |
| `--radius-lg` | 14px | الحاويات |
| `--radius-xl` | 20px | العناصر الكبيرة |

### 8.4 المكونات الجاهزة (46 مكون مخصص + 54 مكون UI)

**مكونات مخصصة رئيسية:**

| المكون | الوصف |
|--------|-------|
| `MahfalHeader` / `MahfalFooter` | رأس وتذييل بوابة محفل |
| `NasaqHeader` / `NasaqFooter` | رأس وتذييل بوابة نسق |
| `SouqHeader` / `SouqFooter` | رأس وتذييل بوابة السوق |
| `DashboardLayout` | تخطيط لوحة التحكم مع شريط جانبي |
| `BookingDialog` | حوار الحجز التفاعلي |
| `NotificationBell` / `NotificationDropdown` | جرس الإشعارات |
| `TaskCard` / `TaskListUnified` | بطاقات وقوائم المهام |
| `SmartBudgetPanel` | لوحة الميزانية الذكية |
| `SmartTips` | نصائح ذكية بالذكاء الاصطناعي |
| `AIChatBox` | صندوق محادثة ذكي |
| `Map` | خرائط Google Maps |
| `ReviewSection` | قسم التقييمات |
| `LiveChat` | محادثة مباشرة |
| `VendorQRCode` | رمز QR للمورد |
| `CountdownTimer` | عد تنازلي |
| `ImageLightbox` | عارض صور مكبر |

---

## 9. الأمان والحماية (Security)

### 9.1 طبقات الأمان

| الطبقة | التقنية | الوصف |
|--------|---------|-------|
| **المصادقة** | JWT + OAuth + OTP + Magic Link | أربع طرق تسجيل دخول |
| **التفويض** | Role-based + Resource-based | فحص الدور + ملكية المورد |
| **Rate Limiting** | جدول `rateLimitLogs` | حماية من الإساءة |
| **Idempotency** | جدول `idempotencyKeys` | منع التكرار في العمليات الحساسة |
| **Audit Log** | جدول `auditLogs` | تسجيل كل إجراء مع التفاصيل |
| **Webhook Security** | توقيع HMAC | التحقق من صحة الطلبات الخارجية |
| **API Keys** | SHA-256 hash | مفاتيح مشفرة مع نطاقات محددة |
| **Session Management** | جدول `userSessions` + `revokedTokens` | إدارة الجلسات مع إمكانية الإبطال |
| **Input Validation** | Zod schemas | التحقق من المدخلات على مستوى tRPC |

### 9.2 فصل المنطق

- **جميع العمليات الحساسة** (دفع، اشتراكات، صلاحيات) تتم على الخادم فقط.
- **الواجهة الأمامية** هي طبقة عرض فقط — لا تحتوي على منطق أعمال.
- **المتغيرات السرية** (API keys, JWT secret) تُدار عبر متغيرات البيئة ولا تُكتب في الكود.

---

## 10. القابلية للتوسع (Scalability)

### 10.1 متطلبات التوسع

المنصة مصممة لدعم **100,000 مستخدم** بدون إعادة هندسة:

| الجانب | الحل |
|--------|------|
| **قاعدة البيانات** | TiDB (MySQL متوافق + توزيع أفقي) مع فهارس محسنة |
| **التخزين** | S3 مع CDN للملفات الثابتة |
| **الاستعلامات** | Pagination إلزامي لجميع القوائم |
| **التخزين المؤقت** | React Query مع invalidation ذكي |
| **المعالجة غير المتزامنة** | Queue للإشعارات والتقارير والـ SMS |
| **المراقبة** | Sentry للأخطاء + سجلات شاملة |
| **الـ API** | Rate limiting + Idempotency للعمليات الحساسة |

### 10.2 بنية الملفات القابلة للتوسع

- **الـ Routers** مقسمة حسب النطاق (55 ملف) — كل ملف أقل من 150 سطر مستهدف.
- **الصفحات** منظمة في مجلدات حسب البوابة (admin/, vendor/, pages/).
- **المكونات** قابلة لإعادة الاستخدام مع فصل واضح بين UI ومنطق الأعمال.

---

## 11. ملخص الإحصائيات

| المقياس | القيمة |
|---------|--------|
| **إجمالي أسطر الكود** | 151,610 سطر |
| **ملفات TypeScript/TSX** | 505 ملف |
| **جداول قاعدة البيانات** | 158 جدول |
| **ملفات Router** | 55 ملف |
| **صفحات Frontend** | 66 صفحة رئيسية + 46 صفحة فرعية |
| **مكونات مخصصة** | 46 مكون |
| **مكونات UI (shadcn)** | 54 مكون |
| **البوابات** | 4 بوابات مستقلة |
| **أدوار المستخدمين** | 3 أدوار رئيسية + أدوار فرعية مرنة |
| **أنواع الإشعارات** | 16 نوع عبر 5 قنوات |
| **قنوات الإشعارات** | داخلي، بريد، واتساب، Push، SMS |
| **أنظمة التسعير** | 4 أنظمة (موسمي، يومي، ذروة، مسافة) |
| **التكاملات الخارجية** | 10+ تكامل |
| **طرق المصادقة** | 4 طرق (OAuth, OTP, Magic Link, Admin) |

---

## 12. خارطة الطريق المستقبلية

| الأولوية | الميزة | الوصف |
|----------|--------|-------|
| **عالية** | تفعيل Stripe | بوابة دفع إلكتروني متكاملة |
| **عالية** | نظام إشعارات داخلي متكامل | صفحة إشعارات مع badge وتنبيهات فورية |
| **عالية** | تحسين الصفحة العامة | صورة غلاف + قوالب تصميم متعددة |
| **متوسطة** | تصدير Excel للمهام والأعضاء | توسيع ميزة التصدير |
| **متوسطة** | تطبيق موبايل (PWA) | تجربة أصلية على الهاتف |
| **متوسطة** | تكامل ZATCA | الفوترة الإلكترونية حسب متطلبات الهيئة |
| **منخفضة** | نظام تقارير متقدم | لوحات بيانات تحليلية شاملة |
| **منخفضة** | API عام | واجهة برمجية للمطورين الخارجيين |

---

*نهاية الوثيقة*
