# مهمة إلزامية نهائية: إصلاح جذري لمنظومة Auth والتوجيه

**التاريخ:** 2026-02-08
**المعيار:** فصل صارم بين البوابات الثلاث (نسق + سوق + محفل)

---

## المرحلة 1: Portal Awareness + Logging Infrastructure ✅

- [x] إنشاء `shared/portal-config.ts` ✅
- [x] إنشاء `shared/portal-utils.ts` ✅
- [x] إنشاء `shared/auth-logger.ts` ✅

## المرحلة 2: تعريف Public/Private Routes + Config ✅

- [x] تعريف PUBLIC/PRIVATE لنسق ✅
- [x] تعريف PUBLIC/PRIVATE لسوق ✅
- [x] تعريف PUBLIC/PRIVATE لمحفل ✅

## المرحلة 3: إصلاح Auth Guard + Logout + Session ✅

- [x] إعادة كتابة RouteGuard ليستخدم portal-config ✅
- [x] منع redirect أثناء loading ✅
- [x] تطبيق Portal-aware redirect ✅
- [x] تطبيق withVendorGuard على 42 صفحة ✅

## المرحلة 4: إصلاح TypeScript ✅

- [x] إصلاح 30+ خطأ TypeScript ✅
- [x] 0 أخطاء TypeScript ✅
- [x] إصلاح MarketplaceStores (properties) ✅
- [x] إصلاح NasaqBookingDetails (bookingId → id) ✅
- [x] إصلاح صفحة الأدمن (مسارات مسجلة) ✅

## المرحلة 5: اختبارات قبول ✅

- [x] سيناريو 1: غير مسجّل + صفحة السوق العامة → لا تحويل ✅
- [x] سيناريو 2: غير مسجّل + صفحة نسق العامة → لا تحويل ✅
- [x] سيناريو 3: مسجّل كأدمن + لوحة المورد → منع وصول مع رسالة واضحة ✅
- [x] توثيق النتائج في TESTING_REPORT.md ✅

## المرحلة 6: checkpoint نهائي

- [ ] حفظ checkpoint نهائي

- [x] إضافة redirect من /admin إلى /admin/dashboard ✅

## المرحلة 7: إصلاح نظام جلسة تسجيل دخول نسق (المورد)

- [ ] إصلاح nasaq auth login - إنشاء JWT session + cookie بعد تسجيل الدخول
- [ ] إصلاح nasaq auth register - إنشاء JWT session + cookie بعد التسجيل
- [ ] اختبار تسجيل الدخول كمورد والوصول للوحة تحكم نسق
- [ ] التحقق من أن لوحة تحكم المورد تعمل بشكل صحيح بعد تسجيل الدخول

## المرحلة 8: مراجعة شاملة للوحة المورد (نسق)

- [ ] الدخول كمورد على لوحة نسق
- [ ] مراقبة الثيم العام والألوان
- [ ] مراقبة التصميم والتناسق
- [ ] مراقبة التوجيه التلقائي
- [ ] توثيق جميع المشاكل المكتشفة
- [ ] إصلاح جميع المشاكل

## المرحلة 9: اختبار يدوي كامل - إضافة خدمة كمورد

- [ ] تسجيل الدخول كمورد
- [ ] التنقل بين الصفحات الداخلية (الخدمات، الحجوزات، العملاء، إلخ)
- [ ] إضافة خدمة جديدة يدوياً بشكل كامل
- [ ] توثيق جميع المشاكل المكتشفة
- [ ] إصلاح المشاكل

## المرحلة 10: إصلاح تصميم صفحة الخدمات

- [ ] إزالة Bottom Navigation من صفحة الخدمات
- [ ] تطبيق NasaqEnterpriseLayout على صفحة الخدمات
- [ ] تطبيق ألوان وهوية نسق الزرقاء
- [ ] توحيد التصميم مع باقي صفحات نسق
- [ ] إضافة زر "إضافة خدمة" في المكان الصحيح

### المرحلة 11: الحل الجذري - توحيد تصميم نسق مركزياً
- [x] تحديث AutoAppShell (الدستور) لتطبيق NasaqEnterpriseLayout على جميع مسارات /nasaq/dashboard و /vendor/*
- [x] إزالة NasaqEnterpriseLayout المكرر من App.tsx
- [x] تحديث PortalHeader و PortalFooter ليقبل nasaq-enterprise
- [x] تبسيط VendorServices - إزالة NasaqLayout
- [x] تبسيط VendorMore - إزالة NasaqLayout
- [x] اختبار صفحة الخدمات بعد التوحيد
- [x] توثيق التغييرات في CHANGELOG


## المرحلة 12: رفع مستوى تصميم نسق ليطابق الصفحة التعريفية
- [x] تحليل https://getnasaq.com/nasaq واستخراج الهوية البصرية الكاملة
- [x] استخراج الألوان الدقيقة والتدرجات (#5B9BD5)
- [x] استخراج Typography والخطوط المستخدمة (IBM Plex Sans Arabic)
- [x] تطبيق الألوان والتدرجات على index.css
- [x] تطبيق الخطوط على النظام (موجود مسبقاً)
- [x] تحسين NasaqEnterpriseLayout ليطابق المستوى (spacing, shadows, border radius, transitions)
- [x] إضافة animations ومؤثرات بصرية ناعمة
- [x] تحسين spacing و visual hierarchy
- [x] اختبار شامل للتصميم الجديد
- [x] حفظ checkpoint


## المرحلة 13: تطبيق هوية نسق على كل الصفحات بشكل احترافي ومركزي (متوافق مع AutoAppShell)
- [ ] إنشاء `client/src/lib/nasaq-theme.ts` - ملف الهوية المركزي (يعمل مع index.css وAutoAppShell)
- [ ] إنشاء shared components قابلة لإعادة الاستخدام:
  - [ ] `NasaqCard` - بطاقات بهوية نسق
  - [ ] `NasaqButton` - أزرار بهوية نسق
  - [ ] `NasaqBadge` - شارات بهوية نسق
  - [ ] `NasaqStat` - إحصائيات بهوية نسق
- [ ] تطبيق الهوية على صفحة لوحة التحكم (VendorDashboardEnterprise)
- [ ] تطبيق الهوية على صفحة الخدمات (VendorServices)
- [ ] تطبيق الهوية على صفحة الحجوزات (VendorBookings)
- [ ] تطبيق الهوية على صفحة العملاء (VendorCustomers)
- [ ] تطبيق الهوية على صفحة الفواتير (VendorInvoices)
- [ ] تطبيق الهوية على صفحة المحفظة (VendorWallet)
- [ ] تطبيق الهوية على صفحة التقارير (VendorReports)
- [ ] تطبيق الهوية على صفحة الرسائل (VendorMessages)
- [ ] تطبيق الهوية على صفحة الإعدادات (VendorSettings)
- [ ] تطبيق animations (nasaq-fade-in, nasaq-card-hover) على جميع الصفحات
- [ ] اختبار شامل للتأكد من انعكاس التغييرات
- [ ] حفظ checkpoint


## المرحلة 14: تنفيذ نظام Tokens مركزي لنسق (إلزامي ونهائي)
- [x] إنشاء CSS Variables في index.css تحت [data-portal="nasaq"]
- [x] إنشاء nasaq-theme.ts كـ Contract/Mapping
- [x] تحديث AutoAppShell لإضافة data-portal
- [x] تحديث NasaqEnterpriseLayout لإزالة الألوان الصريحة
- [ ] إصلاح VendorsInfo.tsx - استبدال #5B9BD5 بـ var(--nasaq-primary)
- [ ] إصلاح NasaqLogin.tsx - استبدال #5B9BD5 بـ var(--nasaq-primary)
- [ ] حذف nasaq.theme.ts (قديم ويخالف الدستور)
- [ ] تحديث themes.ts - استبدال Hex بـ CSS Variables
- [ ] Test B: No Duplication - إعادة الاختبار
- [ ] Test C: Cross-Portal Isolation
- [ ] إنشاء تقرير التسليم
- [ ] حفظ checkpoint
