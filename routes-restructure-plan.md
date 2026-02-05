# 🔄 خطة إعادة هيكلة المسارات

## 📊 تحليل المسارات الحالية

### المشاكل الحالية:
1. ❌ **عدم وجود تنظيم واضح**: المسارات متناثرة بدون prefix موحد
2. ❌ **تداخل المسارات**: `/vendor/*` و `/nasaq` و `/join` كلها للمورد
3. ❌ **مسارات مكررة**: `/marketplace` و `/market` و `/souq/stores`
4. ❌ **عدم وضوح الهوية**: صعب معرفة أي مسار يخص أي نظام

---

## 🎯 الهيكلة الجديدة المقترحة

### 1. **محفل (Mahfal) - العميل** → `/mahfal/*`

**الصفحات الرئيسية:**
- `/mahfal` → ClientPortal (الصفحة الرئيسية)
- `/mahfal/login` → MahfalLogin
- `/mahfal/register` → MahfalRegister

**إدارة المناسبات:**
- `/mahfal/events` → ClientDashboard (قائمة المناسبات)
- `/mahfal/events/new` → CreateEvent (إنشاء مناسبة جديدة)
- `/mahfal/events/:eventId` → EventDetail (تفاصيل المناسبة)
- `/mahfal/events/:eventId/website` → EventWebsite
- `/mahfal/events/:eventId/guests` → EventGuests
- `/mahfal/events/:eventId/budget` → EventBudget
- `/mahfal/events/:eventId/timeline` → EventTimeline
- `/mahfal/events/:eventId/vendors` → EventVendors
- `/mahfal/events/:eventId/tasks` → EventTasks

**الخدمات:**
- `/mahfal/bookings` → MyBookings (حجوزاتي)
- `/mahfal/projects` → MyProjects (مشاريعي)
- `/mahfal/favorites` → Favorites (المفضلة)
- `/mahfal/messages` → Messages (الرسائل)
- `/mahfal/notifications` → Notifications (الإشعارات)
- `/mahfal/calendar` → Calendar (التقويم)
- `/mahfal/profile` → CustomerProfilePage (الملف الشخصي)
- `/mahfal/settings` → Settings (الإعدادات)

**التخطيط:**
- `/mahfal/plan` → PlanChoice (اختيار خطة)
- `/mahfal/plan/templates` → PlanTemplates (قوالب الخطط)
- `/mahfal/plan/custom` → PlanCustom (خطة مخصصة)
- `/mahfal/plan/details` → PlanTemplateDetails (تفاصيل القالب)
- `/mahfal/plan/drafts` → BudgetDrafts (مسودات الميزانية)
- `/mahfal/plan/:templateId` → PlanEvent (تخطيط مناسبة)

---

### 2. **نسق (Nasaq) - المورد** → `/nasaq/*`

**الصفحات الرئيسية:**
- `/nasaq` → NasaqLanding (الصفحة الرئيسية)
- `/nasaq/login` → VendorLogin
- `/nasaq/register` → VendorRegister
- `/nasaq/join` → NasaqLanding (انضم كمورد)

**لوحة التحكم:**
- `/nasaq/dashboard` → VendorDashboardNasaq (لوحة التحكم الرئيسية)
- `/nasaq/bookings` → VendorBookingsEnterprise (الحجوزات)
- `/nasaq/customers` → VendorCustomersEnterprise (العملاء)
- `/nasaq/offers` → ManageOffers (إدارة العروض)
- `/nasaq/services` → VendorServices (الخدمات)
- `/nasaq/facilities` → VendorFacilities (المنشآت)
- `/nasaq/facilities/create` → VendorCreateFacility (إنشاء منشأة)

**المالية:**
- `/nasaq/finance` → VendorFinance (المالية)
- `/nasaq/wallet` → VendorWallet (المحفظة)
- `/nasaq/invoices` → VendorInvoices (الفواتير)
- `/nasaq/reports` → VendorReports (التقارير)

**الإضافات:**
- `/nasaq/add` → VendorAddMenu (قائمة الإضافة)
- `/nasaq/add/service` → VendorAddService
- `/nasaq/add/subscription` → VendorAddSubscription
- `/nasaq/add/product` → VendorAddProduct
- `/nasaq/add/gift-card` → VendorAddGiftCard
- `/nasaq/add/package` → VendorAddPackage

**الإعدادات:**
- `/nasaq/settings` → VendorSettingsEnterprise (الإعدادات الرئيسية)
- `/nasaq/settings/facility` → VendorFacilitySettings
- `/nasaq/settings/bank` → VendorBankSettings
- `/nasaq/settings/notifications` → VendorNotificationSettings
- `/nasaq/settings/commissions` → VendorCommissionsSettings
- `/nasaq/settings/payment-methods` → VendorPaymentMethodsSettings
- `/nasaq/settings/working-hours` → VendorWorkingHoursSettings
- `/nasaq/settings/booking` → VendorBookingSettings
- `/nasaq/settings/security` → VendorSecuritySettings

**الأدوات:**
- `/nasaq/messages` → VendorMessages (الرسائل)
- `/nasaq/reviews` → VendorReviews (التقييمات)
- `/nasaq/calendar-sync` → VendorCalendarSync (مزامنة التقويم)
- `/nasaq/profile` → VendorProfile (الملف الشخصي)
- `/nasaq/microsite` → MicrositeSettings (موقع مصغر)
- `/nasaq/external-bookings` → ExternalBookings (حجوزات خارجية)
- `/nasaq/deposit-settings` → DepositSettings (إعدادات الدفعة المقدمة)
- `/nasaq/help` → VendorHelpCenter (مركز المساعدة)
- `/nasaq/addons` → VendorAddons (الإضافات)
- `/nasaq/custom-fields` → VendorCustomFields (حقول مخصصة)

**الصفحة العامة:**
- `/b/:slug` → VendorPublicPage (الصفحة العامة للمورد)

---

### 3. **السوق (Souq) - المتجر** → `/souq/*`

**الصفحات الرئيسية:**
- `/souq` → MarketplaceHome (الصفحة الرئيسية للسوق)
- `/souq/info` → MarketplaceInfo (معلومات السوق)

**العروض:**
- `/souq/offers` → MarketplaceOffers (جميع العروض)
- `/souq/offers/:id` → OfferDetail (تفاصيل العرض)

**المنشآت:**
- `/souq/facilities` → MarketplaceStores (جميع المنشآت)
- `/souq/facilities/:id` → FacilityDetails (تفاصيل المنشأة)
- `/souq/facilities/compare` → CompareFacilities (مقارنة المنشآت)

**الخدمات:**
- `/souq/services` → MarketplaceServices (جميع الخدمات)
- `/souq/services/:id` → ServiceDetail (تفاصيل الخدمة)

**البحث والفلترة:**
- `/souq/search` → Services (البحث)
- `/souq/directory` → Directory (الدليل)

---

### 4. **الأدمن (Admin)** → `/admin/*`

**بدون تغيير** - جميع المسارات تحت `/admin/*` صحيحة ومنظمة

---

### 5. **الصفحات العامة** → `/` (root level)

**الصفحات الثابتة:**
- `/` → Home (الصفحة الرئيسية)
- `/about` → AboutUs (من نحن)
- `/terms` → TermsAndConditions (الشروط والأحكام)
- `/privacy` → PrivacyPolicy (سياسة الخصوصية)
- `/faq` → FAQ (الأسئلة الشائعة)
- `/gallery` → Gallery (المعرض)
- `/subscriptions` → Subscriptions (الاشتراكات)
- `/provider-guide` → ProviderGuide (دليل المزود)

**المدخل:**
- `/portal` → PortalSelector (اختيار المدخل)

**الصفحات العامة للمناسبات:**
- `/e/:slug` → PublicEventPage (صفحة المناسبة العامة)

---

## 📋 خطة التنفيذ

### المرحلة 1: تحديث مسارات محفل (/mahfal/*)
- [ ] تحديث جميع routes في App.tsx
- [ ] تحديث جميع روابط Link في الصفحات
- [ ] تحديث جميع redirects

### المرحلة 2: تحديث مسارات نسق (/nasaq/*)
- [ ] تحديث جميع routes في App.tsx
- [ ] تحديث جميع روابط Link في الصفحات
- [ ] تحديث جميع redirects

### المرحلة 3: تحديث مسارات السوق (/souq/*)
- [ ] تحديث جميع routes في App.tsx
- [ ] تحديث جميع روابط Link في الصفحات
- [ ] تحديث جميع redirects

### المرحلة 4: الاختبار الشامل
- [ ] اختبار جميع المسارات الجديدة
- [ ] التأكد من عدم وجود روابط مكسورة
- [ ] اختبار redirects

### المرحلة 5: حفظ Checkpoint
- [ ] حفظ checkpoint نهائي بعد الاختبار

---

## ⚠️ ملاحظات مهمة

1. **Backward Compatibility**: سنحتفظ ببعض المسارات القديمة مع redirect للمسارات الجديدة
2. **SEO**: المسارات الجديدة أوضح وأفضل لمحركات البحث
3. **User Experience**: المستخدم سيعرف مباشرة أي نظام يستخدم من المسار
4. **Maintenance**: الصيانة ستكون أسهل بكثير مع التنظيم الجديد

