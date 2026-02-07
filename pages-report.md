# تقرير شامل بجميع صفحات النظام وحالتها

## الملخص

| البوابة | إجمالي الصفحات | تعمل (مربوطة بـ API) | وهمية (بدون API) | ثابتة (لا تحتاج API) |
|---------|---------------|---------------------|-----------------|---------------------|
| **محفل** (العميل) | 35 | 27 | 0 | 8 |
| **نسق** (المورد) | 35 | 19 | **16** | 0 |
| **السوق** | 8 | 6 | 0 | 2 |
| **الأدمن** | 8 | 7 | **1** | 0 |
| **عامة** | 12 | 0 | 0 | 12 |
| **المجموع** | **98** | **59** | **17** | **22** |

---

## 🔴 الصفحات الوهمية (تحتاج إصلاح فوري) — 17 صفحة

### نسق (المورد) — 16 صفحة وهمية

| # | الصفحة | المسار | المشكلة | الحل |
|---|--------|--------|---------|------|
| 1 | **VendorInvoices** | `/nasaq/invoices` | بيانات فواتير hardcoded | ربط بـ `invoicePdf.getMyInvoices` |
| 2 | **VendorActivityLog** | `/nasaq/activity` | سجل نشاط وهمي | ربط بـ `auditLogs` table |
| 3 | **VendorSubscription** | `/nasaq/subscription` | باقات hardcoded | ربط بـ `subscriptions.getPlans` + `getMySubscription` |
| 4 | **VendorMore** | `/nasaq/more` | قائمة روابط ثابتة | ربط بإحصائيات حقيقية |
| 5 | **VendorAddMenu** | `/nasaq/add` | قائمة إضافة ثابتة | ربط بالتصنيفات الديناميكية |
| 6 | **BookingSettings** | `/nasaq/settings/booking` | إعدادات وهمية (setTimeout) | ربط بـ `facilities` settings |
| 7 | **CommissionsSettings** | `/nasaq/settings/commissions` | بيانات عمولات ثابتة | ربط بـ `commissionSettings` table |
| 8 | **HelpCenter** | `/nasaq/settings/help` | محتوى ثابت | ربط بـ FAQ ديناميكي أو تركه ثابت |
| 9 | **NotificationSettings** | `/nasaq/settings/notifications` | إعدادات إشعارات وهمية | ربط بـ `vendorNotifications` router |
| 10 | **PaymentMethodsSettings** | `/nasaq/settings/payment` | طرق دفع ثابتة | ربط بـ `vendorFinance` router |
| 11 | **SecuritySettings** | `/nasaq/settings/security` | إعدادات أمان وهمية | ربط بـ auth APIs |
| 12 | **WorkingHoursSettings** | `/nasaq/settings/hours` | ساعات عمل ثابتة | ربط بـ `availability` router |
| 13 | **VendorDashboardNasaq** | `/nasaq` | جزء من الإحصائيات وهمي | ربط كامل بـ `vendor.getStats` |
| 14 | **VendorSettingsEnterprise** | `/nasaq/settings` | قائمة إعدادات ثابتة | تحسين الربط |
| 15 | **VendorBookingsEnterprise** | `/nasaq/bookings` | wrapper فقط | تأكيد الربط |
| 16 | **VendorCustomersEnterprise** | `/nasaq/customers` | wrapper فقط | تأكيد الربط |

### الأدمن — 1 صفحة وهمية

| # | الصفحة | المسار | المشكلة | الحل |
|---|--------|--------|---------|------|
| 1 | **SystemStats** | `/admin/stats` | `const stats = null` ثم بيانات ثابتة | ربط بـ `adminReports.getDashboardStats` |

---

## ✅ الصفحات العاملة (مربوطة بـ API)

### محفل (العميل) — 27 صفحة تعمل

| الصفحة | trpc calls | الحالة |
|--------|-----------|--------|
| ClientDashboard | 7 | ✅ |
| PlanEvent | 3 | ✅ |
| PlanTemplateDetails | 1 | ✅ |
| MyBookings | 2 | ✅ |
| MyProjects | 1 | ✅ |
| MyAssignedTasks | 4 | ✅ |
| TaskDetail | 4 | ✅ |
| Messages | 5 | ✅ |
| Notifications | 6 | ✅ |
| NotificationCenter | 6 | ✅ |
| NotificationSettings | 3 | ✅ |
| Settings | 3 | ✅ |
| Subscriptions | 5 | ✅ |
| MySubscription | 3 | ✅ |
| SubscriptionStatus | 1 | ✅ |
| Referrals | 2 | ✅ |
| PublicEventPage | 2 | ✅ |
| OfferDetail | 1 | ✅ |
| OfferDetails | 2 | ✅ |
| OtpLogin | 3 | ✅ |
| Register | 2 | ✅ |
| CustomerProfile | 9 | ✅ |
| ClientPortal | 1 | ✅ |
| MyPayments | 1 | ✅ |
| PaymentAgreementDetails | 2 | ✅ |
| VendorFinance | 6 | ✅ |
| BusinessDashboard | 3 | ✅ |

### نسق (المورد) — 19 صفحة تعمل

| الصفحة | trpc calls | الحالة |
|--------|-----------|--------|
| VendorAddService | 3 | ✅ |
| VendorAddPackage | 2 | ✅ |
| VendorAddProduct | 1 | ✅ |
| VendorAddGiftCard | 1 | ✅ |
| VendorAddSubscription | 1 | ✅ |
| VendorAddons | 6 | ✅ |
| VendorAlerts | 3 | ✅ |
| VendorCustomFields | 6 | ✅ |
| VendorDailyOps | 5 | ✅ |
| VendorDashboardEnterprise | 3 | ✅ |
| VendorMessages | 5 | ✅ |
| VendorOffers | 6 | ✅ |
| VendorOffersNew | 4 | ✅ |
| VendorProfile | 11 | ✅ |
| VendorProjects | 1 | ✅ |
| VendorProviders | 5 | ✅ |
| VendorReports | 3 | ✅ |
| VendorReviews | 2 | ✅ |
| VendorServices | 1 | ✅ |

### السوق — 6 صفحات تعمل

| الصفحة | trpc calls | الحالة |
|--------|-----------|--------|
| MarketplaceHome | 2 | ✅ |
| MarketplaceServices | 3 | ✅ |
| MarketplaceOffers | 2 | ✅ |
| MarketplaceStoreProfile | 2 | ✅ |
| MarketplaceStores | 2 | ✅ |
| CompareFacilities | 1 | ✅ |

### الأدمن — 7 صفحات تعمل

| الصفحة | trpc calls | الحالة |
|--------|-----------|--------|
| AdminUsersRBAC | 6 | ✅ |
| AdminThemeSettings | 6 | ✅ |
| Categories | 4 | ✅ |
| Coupons | 3 | ✅ |
| ReferralsAdmin | 2 | ✅ |
| Reports | 2 | ✅ |
| AdminLogin | 3 | ✅ |

---

## 📄 الصفحات الثابتة (لا تحتاج API — محتوى تعريفي)

| الصفحة | المسار | الوصف |
|--------|--------|-------|
| Home | `/` | الصفحة الرئيسية |
| MainLanding | `/landing` | صفحة هبوط |
| AboutUs | `/about` | عن المنصة |
| FAQ | `/faq` | أسئلة شائعة |
| Features | `/features` | الميزات |
| PlanningInfo | `/planning-info` | معلومات التخطيط |
| VendorsInfo | `/vendors-info` | معلومات الموردين |
| MarketplaceInfo | `/marketplace-info` | معلومات السوق |
| NasaqLanding | `/nasaq` | صفحة نسق التعريفية |
| PrivacyPolicy | `/privacy` | سياسة الخصوصية |
| TermsAndConditions | `/terms` | الشروط والأحكام |
| PortalSelector | `/portal` | اختيار البوابة |
| NotFound | `/404` | صفحة غير موجودة |
| PlanChoice | `/plan/choice` | اختيار نوع التخطيط |
| PlanCustom | `/plan/custom` | تخطيط مخصص |
| PlanTemplates | `/plan/templates` | قوالب التخطيط |
| Invitations | `/invitations` | الدعوات |

---

## 🎯 الأولوية القصوى للإصلاح

### المجموعة 1 — الأكثر أهمية (تؤثر على تجربة المورد اليومية)
1. VendorInvoices — الفواتير
2. VendorActivityLog — سجل النشاط
3. VendorSubscription — الاشتراكات
4. BookingSettings — إعدادات الحجز
5. SystemStats — إحصائيات الأدمن
6. VendorDashboardNasaq — لوحة التحكم

### المجموعة 2 — مهمة (إعدادات المورد)
7. WorkingHoursSettings — ساعات العمل
8. NotificationSettings — إعدادات الإشعارات
9. PaymentMethodsSettings — طرق الدفع
10. CommissionsSettings — العمولات
11. SecuritySettings — الأمان
12. BankSettings — البنك (إذا لم تكن مربوطة)

### المجموعة 3 — تحسينات
13. VendorMore — قائمة المزيد
14. VendorAddMenu — قائمة الإضافة
15. HelpCenter — مركز المساعدة
16. VendorSettingsEnterprise — الإعدادات
