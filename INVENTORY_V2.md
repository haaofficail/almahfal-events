# 📋 INVENTORY V2 — الجرد المؤسسي الشامل

> تاريخ الجرد: 2026-02-09
> طريقة الجرد: آلي برمجي (grep/find/wc)

---

## 1. ملخص تنفيذي

| المقياس | العدد |
|---------|-------|
| Routes مسجلة في App.tsx | 202 |
| Feature Registry entries | 143 |
| صفحات (Pages) | 176 |
| مكونات (Components) | 127 |
| Layouts | 7 |
| جداول قاعدة البيانات | 176 |
| ملفات Router (API) | 83 |
| ملفات اختبار | 47 |
| Dialogs/Modals | 51 |
| Permissions مسجلة | 33 |

---

## 2. البوابات (Portals)

| البوابة | الصفحات | Features | الحالة |
|---------|---------|----------|--------|
| Admin | 21 | ~25 | ready/draft |
| Vendor (Nasaq) | 55+9 | ~65 | ready/draft/stub |
| Souq (Marketplace) | 5+1 | ~12 | ready |
| Mahfal (Client) | 1+3 | ~30 | ready |
| Shared/Public | 70+1 | ~11 | ready |

---

## 3. الصفحات حسب المجلد

| المجلد | العدد |
|--------|-------|
| pages/ (root) | 70 |
| pages/vendor/ | 55 |
| pages/admin/ | 21 |
| pages/nasaq/ | 9 |
| pages/auth/ | 7 |
| pages/marketplace/ | 5 |
| pages/client/ | 3 |
| pages/customer/ | 1 |
| pages/mahfal/ | 1 |
| pages/portal/ | 1 |
| pages/public/ | 1 |
| pages/souq/ | 1 |
| pages/business/ | 1 |

---

## 4. المكونات حسب المجلد

| المجلد | العدد |
|--------|-------|
| components/ui/ | 54 |
| components/ (root) | 55 |
| components/nasaq/ | 7 |
| components/admin/ | 3 |
| components/responsive/ | 3 |
| components/guards/ | 2 |
| components/institutional/ | 2 |
| components/vendor/ | 1 |

---

## 5. جداول قاعدة البيانات (176 جدول)

### التصنيف حسب الوظيفة:

**المستخدمين والمصادقة (15+)**
users, userSessions, adminUsers, adminRoles, vendorProfiles, customerProfiles, vendorRegistrations, vendorApprovalRequests, otpCodes, magicLinks, revokedTokens, apiKeys, userOnlineStatus, customerAddresses, customerPreferences

**الخدمات والمنتجات (20+)**
services, serviceImages, serviceGallery, serviceAddons, servicePackages, serviceQuestions, serviceOffers, serviceMetadata, serviceDiscounts, serviceTags, serviceVisibilitySettings, serviceDepositSettings, serviceApprovalQueue, catalogItems, products, packageServices, micrositeServices, serviceAdvanced (pricing)

**الحجوزات والمواعيد (15+)**
bookings, bookingAddons, bookingAnswers, bookingHistory, bookingSourceStats, bookedSlots, availabilityRules, icalFeeds, icalBlockedDates, icalExportTokens, externalBookings, userCalendarEvents, peakPricing, seasonalPricing, weekdayPricing

**المنشآت (10+)**
facilities, facilityRoles, facilityServices, facilityAvailability, facilityEmployees, permissions, rolePermissions, tenants, tenantFeatures, tenantMarketplaceSettings

**المالية والدفع (25+)**
payments, paymentTransactions, paymentAgreements, paymentInstallments, paymentProofs, paymentReminders, paymentTimeline, invoices, invoiceItems, quotes, quoteItems, coupons, couponUsage, commissionSettings, vendorBalances, vendorBankAccounts, vendorTransactions, withdrawalRequests, subscriptionPlans, subscriptionProducts, subscriptionPayments, userSubscriptions, marketplaceSubscriptions, refunds, taxInvoices, zatcaInvoices, idempotencyKeys

**المناسبات (15+)**
clientEvents, clientEventsAdvanced, eventGuests, eventItems, eventMembers, eventRsvp, eventShareSettings, eventTemplates, eventTemplatesAdvanced, eventTimeline, eventWebsites, budgetDrafts, templateTasks

**الورد (10+)**
flowerInventory, flowerOrders, flowerAlerts, flowerBusinessHours, flowerDeliveryZones, flowerGiftAddons, flowerGiftCards, flowerShopRules, bouquetTemplates, vaseTemplates, giftCards, seasonalPackages, distancePricingSettings

**التواصل والإشعارات (15+)**
conversations, messages, messageLogs, messageTemplates, notifications, notificationLogs, notificationPreferences, notificationTemplates, adminNotificationTemplates, pushSubscriptions, pushTokens, pushNotificationsLog, broadcastMessages, inquiries, inquiryReplies, inquiryTemplates

**المهام (10+)**
clientTasks, taskAssignments, taskAttachments, taskCategories, taskCategoryMappings, taskHistory, taskInvoices, taskOfferLinks, taskReminders

**التقييمات والمراجعات (5+)**
reviews, reviewImages, reviewModeration, complaints, complaintMessages

**التسويق والولاء (5+)**
loyaltyPoints, loyaltyTransactions, rewards, userRewards, referrals, marketplaceOffers

**النظام والإعدادات (15+)**
systemSettings, themeSettings, featureFlags, auditLog, auditLogs, adminActivityLog, rateLimitLogs, quarantineRecords, vendorWarnings, vendorTierHistory, vendorTiers, vendorDocuments, vendorIntegrations, vendorMicrosites, vendorDepositSettings, vendorTaxSettings, webhookEndpoints, webhookLogs, contentPages, banners, cities, regions, fieldGuidance, customFields, customFieldAnswers, customTemplates, platformStatistics

---

## 6. ملفات API/Router (83 ملف)

### التصنيف:

**Admin (12)**
routers-admin.ts, routers-admin-activity.ts, routers-admin-documents.ts, routers-admin-finance.ts, routers-admin-notifications.ts, routers-admin-permissions.ts, routers-admin-reports.ts, routers-admin-reviews.ts, routers-admin-settings.ts, routers-admin-subscriptions.ts, routers-admin-vendors.ts, routers-marketplace-admin.ts

**Auth (6)**
routers-auth-custom.ts, routers-auth-simple.ts, routers-mahfal-auth.ts, routers-nasaq-auth.ts, routers-souq-auth.ts, routers-otp.ts, routers-magic-link.ts

**Booking & Services (10)**
routers-booking.ts, routers-vendor-booking.ts, routers-availability.ts, routers-vendor-services.ts, routers-service-advanced.ts, routers-service-offers.ts, routers-ical.ts, routers-deposit.ts, routers-pricing.ts, routers-catalog.ts

**Finance (5)**
routers-vendor-finance.ts, routers-admin-finance.ts, routers-hyperpay.ts, routers-payment-agreements.ts, routers-subscriptions.ts

**Marketplace (5)**
routers-marketplace.ts, routers-marketplace-facilities.ts, routers-marketplace-stores.ts, routers-marketplace-admin.ts, routers-vendor-marketplace-status.ts

**Communication (5)**
routers-messages.ts, routers-notifications.ts, routers-vendor-notifications.ts, routers-push-notifications.ts, routers-sms.ts

**Other (40+)**
routers-events.ts, routers-tasks.ts, routers-task.ts, routers-task-offers.ts, routers-flowers.ts, routers-coupons.ts, routers-reviews.ts, routers-offers.ts, routers-categories.ts, routers-facilities.ts, routers-favorites.ts, routers-plans.ts, routers-profiles.ts, routers-project.ts, routers-providers.ts, routers-referrals.ts, routers-reminders.ts, routers-reports.ts, routers-suggestions.ts, routers-templates.ts, routers-theme.ts, routers-upload.ts, routers-vendor.ts, routers-vendor-registration.ts, routers-portals.ts, routers-locations.ts, routers-loyalty.ts, routers-microsite.ts, routers-addons.ts, routers-custom-fields.ts, routers-customer.ts, routers-guidance.ts, routers-ai.ts, routers-bulk-upload.ts, routers-invoice-pdf.ts, routers-budget-drafts.ts, routers.ts

---

## 7. ملفات الاختبار (47 ملف)

| الملف | الوصف |
|-------|-------|
| auth.logout.test.ts | اختبار تسجيل الخروج |
| enterprise-system.test.ts | النظام المؤسسي |
| error-system.test.ts | نظام الأخطاء |
| booking-logic.test.ts | منطق الحجز |
| bookings.cancel-modify.test.ts | إلغاء/تعديل الحجز |
| bookings.createOfferBooking.test.ts | حجز العروض |
| coupons.test.ts | الكوبونات |
| db-integrity.test.ts | سلامة قاعدة البيانات |
| events-system.test.ts | نظام المناسبات |
| events-routes.test.ts | مسارات المناسبات |
| events-subpages.test.ts | صفحات المناسبات الفرعية |
| facilities.test.ts | المنشآت |
| flowers.test.ts | نظام الورد |
| marketplace.test.ts | السوق |
| tasks.test.ts | المهام |
| vendor-finance.test.ts | مالية المورد |
| ... و32 ملف آخر | |

---

## 8. Feature Registry — تحليل الحالات

| الحالة | العدد | النسبة |
|--------|-------|--------|
| ready | ~100 | 70% |
| draft | ~30 | 21% |
| stub | ~13 | 9% |

### Features بحالة draft (تحتاج إكمال):
- admin.facilities, admin.services, admin.bookings
- admin.providers, admin.reviews
- admin.subscriptions, admin.withdrawals
- admin.notifications, admin.activity_log
- vendor.customers, vendor.offers, vendor.projects, vendor.providers
- vendor.invoices, vendor.wallet, vendor.reports, vendor.subscription
- vendor.messages, vendor.reviews, vendor.alerts
- vendor.settings, vendor.profile, vendor.help
- vendor.activity_log, vendor.daily, vendor.addons, vendor.custom_fields

### Features بحالة stub (مخططة):
- admin.loyalty, admin.referrals
- vendor.calendar_sync, vendor.microsite
- vendor.external_bookings, vendor.deposit_settings

---

## 9. Dialogs/Modals (51 مكون يستخدم Dialog/Modal/Sheet)

تنتشر في:
- صفحات الحجز (تأكيد/إلغاء/تعديل)
- صفحات الخدمات (إضافة/تعديل/حذف)
- صفحات المنشآت (إعدادات)
- صفحات المالية (تفاصيل الدفع)
- صفحات المناسبات (إضافة ضيوف/مهام)

---

## 10. خريطة الجاهزية المؤسسية

| القسم | الجاهزية | الملاحظات |
|-------|----------|-----------|
| نظام المصادقة | 95% | OAuth + OTP + Magic Link + Custom Auth |
| نظام الخدمات | 90% | إضافة/تعديل/حذف/عرض |
| نظام الحجوزات | 85% | حجز/إلغاء/تعديل/تأكيد |
| نظام المنشآت | 80% | إنشاء/إدارة/صلاحيات |
| نظام المناسبات | 90% | إنشاء/ضيوف/ميزانية/مهام/RSVP |
| نظام الورد | 85% | مخزون/باقات/توصيل/هدايا |
| نظام المالية | 70% | فواتير/مدفوعات/محفظة (جزئي) |
| نظام التقييمات | 60% | عرض (إدارة جزئية) |
| نظام الإشعارات | 75% | إشعارات/push/email |
| نظام المهام | 85% | إنشاء/تعيين/متابعة |
| نظام التسويق | 40% | كوبونات (ولاء/إحالات stub) |
| السوق (Souq) | 80% | عرض/بحث/مقارنة |
| لوحة الأدمن | 70% | إدارة أساسية (تقارير/مالية جزئية) |
| نظام التشخيص | 90% | كتالوج أخطاء/محرك قرارات/صفحات |
