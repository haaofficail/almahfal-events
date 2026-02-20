# 📘 RUNBOOK — دليل التشغيل المؤسسي لمنصة محفل

> المرجع الرسمي لتشخيص وحل المشكلات التشغيلية في النظام.

[![Tests](https://github.com/haaofficail/almahfal-events/actions/workflows/tests.yml/badge.svg)](https://github.com/haaofficail/almahfal-events/actions/workflows/tests.yml)

---

## 1. نظرة عامة على البنية

| المكون | التقنية | الملف الرئيسي |
|--------|---------|---------------|
| Frontend | React 19 + Tailwind 4 + shadcn/ui | `client/src/App.tsx` |
| Backend | Express 4 + tRPC 11 | `server/routers.ts` |
| Database | MySQL/TiDB + Drizzle ORM | `drizzle/schema.ts` |
| Auth | Manus OAuth + JWT | `server/_core/auth.ts` |
| Storage | S3 | `server/storage.ts` |
| Error System | Enterprise Error Catalog | `shared/errors/` |

---

## 2. البوابات الثلاث

| البوابة | المسار | الدور المطلوب | الوصف |
|---------|--------|---------------|-------|
| محفل (Mahfal) | `/mahfal/*` | `user` | بوابة العملاء — إدارة الفعاليات والحجوزات |
| نسق (Nasaq) | `/nasaq/*`, `/vendor/*` | `provider` | بوابة الموردين — إدارة الخدمات والمنشآت |
| سوق (Souq) | `/souq/*` | عام | السوق العام — تصفح وحجز الخدمات |
| لوحة التحكم | `/admin/*` | `admin` | إدارة النظام والمستخدمين |

---

## 3. تشخيص المشكلات الشائعة

### 3.1 المصادقة (AUTH)

**المشكلة: جلسة منتهية (SYS-AUTH-401-001)**
1. تحقق من أن JWT_SECRET لم يتغير
2. تحقق من أن الكوكيز لم تُحذف
3. أعد تسجيل الدخول من البوابة المناسبة

**المشكلة: بوابة خاطئة (SYS-AUTH-403-002)**
1. تحقق من دور المستخدم في قاعدة البيانات
2. وجّه المستخدم للبوابة الصحيحة حسب `portal-utils.ts`

**المشكلة: خطأ OAuth (SYS-AUTH-500-001)**
1. تحقق من `OAUTH_SERVER_URL` و `VITE_APP_ID`
2. تأكد من أن خادم OAuth يعمل
3. راجع logs في `server/_core/auth.ts`

### 3.2 قاعدة البيانات (DB)

**المشكلة: اتصال مرفوض (SYS-DB-500-001)**
1. تحقق من `DATABASE_URL` في متغيرات البيئة
2. تأكد من أن قاعدة البيانات تعمل
3. تحقق من firewall rules

**المشكلة: migration فاشل (SYS-DB-500-003)**
1. شغّل `pnpm db:push` يدوياً
2. تحقق من `drizzle/schema.ts` لأخطاء syntax
3. راجع الـ migration files في `drizzle/`

### 3.3 التنقل (NAV)

**المشكلة: صفحة 404 (SYS-NAV-404-001)**
1. تحقق من أن الـ route مسجل في `App.tsx`
2. تحقق من أن الـ feature مسجل في `feature-registry.ts`
3. استخدم `routeResolver.ts` لتشخيص السبب

**المشكلة: صفحة "قريباً" تظهر (SYS-FEAT-503-001/002)**
1. هذا طبيعي — الميزة في حالة `draft` أو `stub`
2. لتحويلها لـ `ready`، حدّث `feature-registry.ts`

### 3.4 الثيم (THEME)

**المشكلة: ألوان غير متسقة (SYS-UI-500-003)**
1. تحقق من أن جميع الألوان تأتي من CSS Variables
2. راجع `client/src/index.css` للتأكد من تعريف المتغيرات
3. لا تستخدم ألوان hex مباشرة — استخدم `var(--portal-primary)` إلخ

---

## 4. نظام الأخطاء المؤسسي

### تنسيق كود الخطأ
```
{PORTAL}-{CATEGORY}-{HTTP_STATUS}-{SEQ}
مثال: NSQ-AUTH-401-001
```

### البوابات
- `SYS` — مشترك بين جميع البوابات
- `NSQ` — نسق (المورد)
- `SOQ` — سوق
- `MHF` — محفل (العميل)

### التصنيفات
- `AUTH` — المصادقة والحسابات
- `NAV` — التنقل والمسارات
- `FEATURE` — الميزات
- `UI` — واجهة المستخدم
- `DB` — قاعدة البيانات
- `API` — واجهة البرمجة
- `THEME` — الثيم والتصميم
- `RBAC` — الصلاحيات
- `IMPORT` — الاستيراد
- `SYSTEM` — النظام العام

### الأولويات
- `P0` — حرج (يوقف النظام)
- `P1` — عالي (يؤثر على وظائف أساسية)
- `P2` — متوسط (يؤثر على تجربة المستخدم)
- `P3` — منخفض (تحسينات)

### الملفات المرجعية
- `shared/errors/errorCatalog.ts` — كتالوج 225+ كود خطأ
- `shared/errors/AppError.ts` — كلاس الأخطاء الموحد
- `shared/errors/routeResolver.ts` — محرك قرارات التنقل

---

## 5. Feature Registry

### القواعد
1. كل feature يجب أن يكون مسجل في `client/src/shared/feature-registry.ts`
2. لا يُسمح بإضافة routes يدوية خارج الـ registry
3. الحالات: `ready` (جاهز) | `draft` (قريباً) | `stub` (تحت الإعداد)
4. السايدبار يُبنى تلقائياً من الـ registry

### تحويل feature من draft إلى ready
1. أنشئ الصفحة في `client/src/pages/`
2. أضف الـ route في `App.tsx`
3. حدّث `status` في `feature-registry.ts` إلى `"ready"`
4. أضف الـ API endpoint في `server/routers.ts` إذا لزم
5. اكتب اختبار Vitest

---

## 6. حوكمة الثيم

### القواعد الصارمة
1. **ممنوع** استخدام ألوان hex مباشرة في المكونات
2. **مطلوب** استخدام CSS Variables فقط: `var(--portal-primary)`, `bg-primary`, `text-foreground`
3. كل بوابة لها متغيرات خاصة تُعرّف في `index.css` تحت `[data-portal]`
4. الـ badges والحالات تستخدم semantic classes فقط

### المتغيرات المتاحة
```css
--portal-primary       /* اللون الأساسي للبوابة */
--portal-primary-light /* اللون الأساسي الفاتح */
--portal-gradient      /* التدرج اللوني */
--nasaq-primary        /* لون نسق الأساسي */
--mahfal-primary       /* لون محفل الأساسي */
--souq-primary         /* لون سوق الأساسي */
```

---

## 7. إجراءات الطوارئ

### النظام لا يعمل بالكامل
1. تحقق من حالة الخادم: `webdev_check_status`
2. أعد تشغيل الخادم: `webdev_restart_server`
3. تحقق من متغيرات البيئة
4. راجع `.manus-logs/devserver.log`

### قاعدة البيانات لا تستجيب
1. تحقق من `DATABASE_URL`
2. تحقق من حالة TiDB/MySQL
3. شغّل `pnpm db:push` لإعادة المزامنة

### خطأ في الـ build
1. شغّل `npx tsc --noEmit` لفحص TypeScript
2. راجع `.manus-logs/devserver.log`
3. أعد تشغيل الخادم

---

## 8. الصيانة الدورية

| المهمة | التكرار | الأمر |
|--------|---------|-------|
| فحص TypeScript | قبل كل checkpoint | `npx tsc --noEmit` |
| تشغيل الاختبارات | قبل كل checkpoint | `pnpm test` |
| تحديث todo.md | بعد كل تغيير | يدوي |
| مراجعة feature-registry | أسبوعياً | يدوي |
| فحص الألوان المباشرة | أسبوعياً | `grep -rn "bg-\[#" client/src/` |
| تحديث INVENTORY.md | بعد كل ميزة جديدة | يدوي |

---

## 8.1 تشغيل الاختبارات (Unit + Integration)

### محليًا
1. اختبارات الوحدة فقط (الافتراضي): `npm run test` أو `npm run test:unit`
2. تجهيز قاعدة اختبار التكامل:
	- أنشئ ملف `.env.test` من `.env.test.example`
	- اضبط `TEST_DATABASE_URL` على قاعدة اختبارية
	- شغّل `npm run test:db:prepare`
3. اختبارات التكامل: `npm run test:integration`

### ملاحظة منافذ (خطأ 502 الشائع)
- منفذ `3306` خاص بقاعدة البيانات (MySQL) وليس واجهة ويب.
- واجهة التطبيق تعمل عادة على `http://localhost:3000/` بعد `npm run dev`.
- إذا ظهرت `HTTP ERROR 502` على رابط codespace، تحقق أن الرابط موجّه إلى منفذ التطبيق وليس منفذ DB.

### في CI (GitHub Actions)
1. Pipeline الوحدة يعمل دائمًا: `check` + `build` + `test:unit`
2. Pipeline التكامل يعمل تلقائيًا عبر MySQL service مدمجة داخل workflow
3. Pipeline التكامل مشروط بتغييرات المسارات المرتبطة بالـ backend/tests لتقليل زمن CI
4. يمكن (اختياريًا) تجاوز الرابط الافتراضي عبر متغير بيئة/secret باسم `TEST_DATABASE_URL` عند الحاجة
5. في التكامل يتم تشغيل:
	- `npm run test:db:prepare`
	- `npm run test:integration`

> ملاحظة أمان: reset في سكربت قاعدة الاختبار مقيّد بقواعد حماية لتجنب استهداف قواعد غير اختبارية.

---

## 9. جهات الاتصال

| الدور | المسؤولية |
|-------|-----------|
| مالك النظام | القرارات الاستراتيجية والموافقات |
| مطور Backend | tRPC procedures, DB, Auth |
| مطور Frontend | React pages, UI components |
| مدير النظام | Deployment, monitoring, secrets |

---

*آخر تحديث: فبراير 2026*
