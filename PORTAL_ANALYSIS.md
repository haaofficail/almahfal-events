# تحليل الصفحات وتصنيفها حسب البوابات

## البوابات الأربع

### 1. بوابة العميل (Client Portal) - محفل
**الثيم:** محفل (عنابي #8B1538)  
**المستخدم:** العميل النهائي  
**المسار:** `/client/*`

**الصفحات:**
- Home.tsx → ClientHome.tsx
- About.tsx
- Services.tsx
- ServiceDetail.tsx
- Booking.tsx
- BookingDetailsNew.tsx
- MyBookings.tsx
- MyEvents.tsx
- MyProjects.tsx
- EventDetail.tsx
- EventsList.tsx
- PublicEventPage.tsx
- TaskDetail.tsx
- PlanTemplates.tsx
- PlanTemplateDetails.tsx
- PlanCustom.tsx
- PlanStart.tsx
- BudgetDrafts.tsx
- BudgetInput.tsx
- BudgetDistribution.tsx
- BudgetServiceSelection.tsx
- MySubscription.tsx
- Subscriptions.tsx
- SubscriptionStatus.tsx
- Profile.tsx
- Settings.tsx
- Referrals.tsx
- Invoices.tsx
- TermsOfService.tsx
- PrivacyPolicy.tsx
- FAQ.tsx
- Contact.tsx
- CustomerProfile.tsx (من customer/)

---

### 2. بوابة السوق (Marketplace Portal) - محفل السوق
**الثيم:** محفل (عنابي #8B1538) - نفس ثيم العميل
**المستخدم:** الزائر/العميل (بدون تسجيل دخول)
**المسار:** `/marketplace/*`

**الصفحات:**
- Marketplace.tsx
- OffersMarketplace.tsx
- FacilityDirectory.tsx
- VendorPage.tsx (من public/)

---

### 3. بوابة نسق (Nasaq Portal) - نسق
**الثيم:** نسق (بنفسجي #8B5CF6)
**المستخدم:** مقدم الخدمة/المورد
**المسار:** `/nasaq/*`

**الصفحات:**
- NasaqLanding.tsx
- VendorLanding.tsx
- VendorRegister.tsx
- VendorLogin.tsx
- VendorDashboard.tsx
- VendorDashboardGrid.tsx
- VendorDashboardNasaq.tsx
- VendorDashboardNew.tsx
- VendorBookings.tsx
- VendorServices.tsx
- VendorAddService.tsx
- VendorAddProduct.tsx
- VendorAddPackage.tsx
- VendorAddMenu.tsx
- VendorAddGiftCard.tsx
- VendorAddSubscription.tsx
- VendorOffers.tsx
- VendorOffersNew.tsx
- VendorProfile.tsx
- VendorSettings.tsx
- VendorFinance.tsx
- VendorWallet.tsx
- VendorInvoices.tsx
- VendorReports.tsx
- VendorReviews.tsx
- VendorCustomers.tsx
- VendorMessages.tsx
- VendorProjects.tsx
- VendorProviders.tsx
- VendorDailyOps.tsx
- VendorActivityLog.tsx
- VendorAlerts.tsx
- VendorCustomFields.tsx
- VendorAddons.tsx
- VendorSubscription.tsx
- VendorMore.tsx
- CreateFacility.tsx (من vendor/)
- CalendarSync.tsx (من vendor/)
- ExternalBookings.tsx (من vendor/)
- DepositSettings.tsx (من vendor/)
- MicrositeSettings.tsx (من vendor/)
- **جميع صفحات vendor/settings/**

---

### 4. بوابة الأدمن (Admin Portal) - لوحة التحكم
**الثيم:** أدمن (رمادي/أزرق محايد)
**المستخدم:** المدير/الأدمن
**المسار:** `/admin/*`

**الصفحات:**
- **جميع صفحات admin/** (48 صفحة)
- AdminLogin.tsx
- AdminMain.tsx
- AdminDashboard.tsx
- AdminDashboardAdvanced.tsx
- AdminUsersManagement.tsx
- AdminVendorsManagement.tsx
- AdminServicesManagement.tsx
- AdminBookings.tsx
- AdminFinanceAdvanced.tsx
- AdminSubscriptionsAdvanced.tsx
- AdminMarketplaceControl.tsx
- AdminNotificationsAdvanced.tsx
- AdminReportsAdvanced.tsx
- AdminSettingsAdvanced.tsx
- ... (جميع صفحات admin/)

---

### 5. صفحات محايدة (Neutral Pages)
**الثيم:** محايد (بدون ثيم معين)
**المسار:** `/`

**الصفحات:**
- PortalSelector.tsx (جديد) - صفحة التوجيه الرئيسية
- Login.tsx → ClientLogin.tsx
- Register.tsx → ClientRegister.tsx
- MahfalLogin.tsx (من auth/)
- MahfalRegister.tsx (من auth/)
- MagicLinkLogin.tsx (من auth/)
- MagicLinkVerify.tsx (من auth/)
- CompleteProfile.tsx (من auth/)

---

### 6. صفحات مشتركة (Shared Pages)
**الثيم:** يتبع البوابة الحالية
**المسار:** يتبع البوابة

**الصفحات:**
- ProviderGuide.tsx (يمكن أن تكون في العميل أو نسق)
- BusinessDashboard.tsx (من business/) - قد تكون في العميل أو نسق

---

## الهيكل الجديد المقترح

```
client/src/pages/
├── portal/
│   └── PortalSelector.tsx          # صفحة التوجيه الرئيسية (/)
│
├── client/                          # بوابة العميل (/client/*)
│   ├── layout/
│   │   └── ClientLayout.tsx
│   ├── auth/
│   │   ├── ClientLogin.tsx
│   │   └── ClientRegister.tsx
│   ├── home/
│   │   └── ClientHome.tsx
│   ├── services/
│   │   ├── Services.tsx
│   │   ├── ServiceDetail.tsx
│   │   └── Booking.tsx
│   ├── events/
│   │   ├── MyEvents.tsx
│   │   ├── EventDetail.tsx
│   │   └── ...
│   ├── planning/
│   │   ├── PlanTemplates.tsx
│   │   ├── PlanCustom.tsx
│   │   └── ...
│   ├── account/
│   │   ├── Profile.tsx
│   │   ├── Settings.tsx
│   │   ├── MySubscription.tsx
│   │   └── ...
│   └── ...
│
├── marketplace/                     # بوابة السوق (/marketplace/*)
│   ├── layout/
│   │   └── MarketplaceLayout.tsx
│   ├── home/
│   │   └── MarketplaceHome.tsx
│   ├── offers/
│   │   └── OffersMarketplace.tsx
│   ├── directory/
│   │   ├── FacilityDirectory.tsx
│   │   └── VendorPage.tsx
│   └── ...
│
├── nasaq/                           # بوابة نسق (/nasaq/*)
│   ├── layout/
│   │   └── NasaqLayout.tsx
│   ├── auth/
│   │   ├── NasaqLogin.tsx
│   │   └── NasaqRegister.tsx
│   ├── landing/
│   │   └── NasaqLanding.tsx
│   ├── dashboard/
│   │   ├── VendorDashboard.tsx
│   │   ├── VendorDashboardGrid.tsx
│   │   └── ...
│   ├── services/
│   │   ├── VendorServices.tsx
│   │   ├── VendorAddService.tsx
│   │   └── ...
│   ├── bookings/
│   │   └── VendorBookings.tsx
│   ├── finance/
│   │   ├── VendorWallet.tsx
│   │   ├── VendorInvoices.tsx
│   │   └── ...
│   ├── settings/
│   │   ├── VendorSettings.tsx
│   │   └── ...
│   └── ...
│
└── admin/                           # بوابة الأدمن (/admin/*)
    ├── layout/
    │   └── AdminLayout.tsx
    ├── auth/
    │   └── AdminLogin.tsx
    ├── dashboard/
    │   ├── AdminDashboard.tsx
    │   └── AdminDashboardAdvanced.tsx
    ├── users/
    │   └── AdminUsersManagement.tsx
    ├── vendors/
    │   └── AdminVendorsManagement.tsx
    ├── services/
    │   └── AdminServicesManagement.tsx
    ├── bookings/
    │   └── AdminBookings.tsx
    ├── finance/
    │   └── AdminFinanceAdvanced.tsx
    ├── subscriptions/
    │   └── AdminSubscriptionsAdvanced.tsx
    ├── marketplace/
    │   └── AdminMarketplaceControl.tsx
    ├── notifications/
    │   └── AdminNotificationsAdvanced.tsx
    ├── reports/
    │   └── AdminReportsAdvanced.tsx
    ├── settings/
    │   └── AdminSettingsAdvanced.tsx
    └── ...
```

---

## خريطة التوجيه (Routing Map)

### الصفحة الرئيسية
- `/` → PortalSelector (صفحة التوجيه المحايدة)

### بوابة العميل
- `/client` → ClientHome
- `/client/login` → ClientLogin
- `/client/services` → Services
- `/client/booking/:id` → Booking
- `/client/my-events` → MyEvents
- `/client/profile` → Profile
- ... (جميع مسارات العميل)

### بوابة السوق
- `/marketplace` → MarketplaceHome
- `/marketplace/offers` → OffersMarketplace
- `/marketplace/directory` → FacilityDirectory
- `/marketplace/vendor/:id` → VendorPage

### بوابة نسق
- `/nasaq` → NasaqLanding
- `/nasaq/login` → NasaqLogin
- `/nasaq/dashboard` → VendorDashboard
- `/nasaq/services` → VendorServices
- `/nasaq/bookings` → VendorBookings
- `/nasaq/wallet` → VendorWallet
- ... (جميع مسارات نسق)

### بوابة الأدمن
- `/admin` → AdminDashboard
- `/admin/login` → AdminLogin
- `/admin/users` → AdminUsersManagement
- `/admin/vendors` → AdminVendorsManagement
- `/admin/finance` → AdminFinanceAdvanced
- ... (جميع مسارات الأدمن)

---

## الصفحات التي سيتم حذفها/دمجها

### صفحات مكررة
- `Login.tsx` → دمج في `ClientLogin.tsx`
- `Register.tsx` → دمج في `ClientRegister.tsx`
- `VendorDashboard.tsx` + `VendorDashboardGrid.tsx` + `VendorDashboardNasaq.tsx` → توحيد في صفحة واحدة

### صفحات قديمة
- `Admin.tsx` (إذا كانت قديمة)
- `AdminBookings.tsx` (إذا كانت مكررة مع AdminAllBookings.tsx)
- `AdminServices.tsx` (إذا كانت مكررة مع AdminServicesManagement.tsx)
- `AdminUsers.tsx` (إذا كانت مكررة مع AdminUsersManagement.tsx)

---

## الخطوات التالية

1. ✅ تحليل الصفحات وتصنيفها (مكتمل)
2. ⏳ إنشاء Theme System مركزي
3. ⏳ إنشاء صفحة PortalSelector
4. ⏳ نقل الصفحات إلى المجلدات الجديدة
5. ⏳ تطبيق الثيمات المستقلة
6. ⏳ اختبار شامل
