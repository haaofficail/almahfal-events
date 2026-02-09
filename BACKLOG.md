# 📋 BACKLOG — قائمة المهام المولّدة تلقائياً

> هذه القائمة مولّدة من تحليل feature-registry و error-catalog.
> تُحدّث عند كل إعادة بناء مؤسسي.

---

## 🔴 P0 — حرج (يوقف النظام)

| # | المهمة | المصدر | البوابة | الملفات |
|---|--------|--------|---------|---------|
| 1 | إصلاح خطأ ER_BAD_FIELD_ERROR في قاعدة البيانات | devserver.log | SYS | `drizzle/schema.ts` |
| 2 | التأكد من أن جميع الـ migrations مطبّقة | DB-500-003 | SYS | `drizzle/` |

---

## 🟠 P1 — عالي (ميزات أساسية ناقصة)

| # | المهمة | الحالة | البوابة | التبعيات |
|---|--------|--------|---------|----------|
| 1 | تحويل "إدارة العملاء" من draft إلى ready | draft | NSQ | DB + API |
| 2 | تحويل "الفواتير" من draft إلى ready | draft | NSQ | DB + API + PDF |
| 3 | تحويل "المحفظة" من draft إلى ready | draft | NSQ | DB + API + Payment |
| 4 | تحويل "التقارير" من draft إلى ready | draft | NSQ | DB + Charts |
| 5 | تحويل "الإشعارات" من draft إلى ready | draft | NSQ | DB + Push |
| 6 | تحويل "سجل النشاط" من draft إلى ready | draft | Admin | DB + Logging |
| 7 | تحويل "إدارة الحجوزات" (أدمن) من draft إلى ready | draft | Admin | DB + API |
| 8 | تحويل "إدارة التقييمات" (أدمن) من draft إلى ready | draft | Admin | DB + API |
| 9 | تحويل "إدارة الكوبونات" (أدمن) من draft إلى ready | draft | Admin | DB + API |
| 10 | تحويل "إدارة الاشتراكات" (أدمن) من draft إلى ready | draft | Admin | DB + API + Payment |
| 11 | تحويل "إدارة السحوبات" (أدمن) من draft إلى ready | draft | Admin | DB + API + Payment |
| 12 | تحويل "برنامج الولاء" (أدمن) من draft إلى ready | draft | Admin | DB + API |
| 13 | تحويل "الإحالات" (أدمن) من draft إلى ready | draft | Admin | DB + API |
| 14 | تحويل "الإشعارات" (أدمن) من draft إلى ready | draft | Admin | DB + Push |

---

## 🟡 P2 — متوسط (ميزات مخطط لها)

| # | المهمة | الحالة | البوابة | التبعيات |
|---|--------|--------|---------|----------|
| 1 | بناء صفحة "فعالياتي" في محفل | stub | MHF | DB + API |
| 2 | بناء صفحة "حجوزاتي" في محفل | stub | MHF | DB + API |
| 3 | بناء صفحة "المفضلة" في محفل | stub | MHF | DB + API |
| 4 | بناء صفحة "المحفظة" في محفل | stub | MHF | DB + Payment |
| 5 | بناء صفحة "الإشعارات" في محفل | stub | MHF | DB + Push |
| 6 | بناء صفحة "الملف الشخصي" في محفل | stub | MHF | DB + API |
| 7 | بناء صفحة "تفاصيل الخدمة" في سوق | stub | SOQ | DB + API |
| 8 | بناء صفحة "تفاصيل المورد" في سوق | stub | SOQ | DB + API |
| 9 | بناء صفحة "المقارنة" في سوق | stub | SOQ | Frontend |
| 10 | بناء صفحة "العروض" في سوق | stub | SOQ | DB + API |
| 11 | تفعيل نظام RBAC الكامل | stub | SYS | DB + Auth |
| 12 | تفعيل Feature Flags الديناميكية | stub | SYS | DB + Admin UI |

---

## 🔵 P3 — منخفض (تحسينات)

| # | المهمة | النوع | البوابة |
|---|--------|-------|---------|
| 1 | إضافة micro-interactions للسايدبار | UX | All |
| 2 | تحسين أداء تحميل الصفحات (lazy loading) | Performance | All |
| 3 | إضافة dark mode toggle لكل بوابة | Theme | All |
| 4 | تحسين responsive design للموبايل | UX | All |
| 5 | إضافة keyboard shortcuts | UX | NSQ, Admin |
| 6 | تحسين SEO لصفحات سوق | SEO | SOQ |
| 7 | إضافة breadcrumbs لجميع الصفحات | UX | All |
| 8 | تحسين empty states بأيقونات مخصصة | UX | All |

---

## 📊 ملخص الجاهزية

| البوابة | جاهز | قريباً | تحت الإعداد | نسبة الجاهزية |
|---------|------|--------|-------------|---------------|
| نسق (NSQ) | ~15 | ~6 | ~2 | ~65% |
| الأدمن | ~8 | ~8 | ~2 | ~44% |
| محفل (MHF) | ~2 | ~2 | ~6 | ~20% |
| سوق (SOQ) | ~3 | ~2 | ~4 | ~33% |

---

## 🔄 كيفية تحديث هذا الملف

هذا الملف يُحدّث تلقائياً عند:
1. تغيير حالة feature في `feature-registry.ts`
2. إضافة أكواد خطأ جديدة في `errorCatalog.ts`
3. إعادة بناء مؤسسي شامل

للتحديث اليدوي:
1. راجع `feature-registry.ts` لاستخراج features بحالة `draft` و `stub`
2. راجع `errorCatalog.ts` لاستخراج الأخطاء الشائعة
3. راجع `.manus-logs/` للأخطاء الحية

---

*آخر تحديث: فبراير 2026*
*مولّد من: feature-registry.ts + errorCatalog.ts + devserver.log*
