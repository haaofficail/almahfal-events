# 📋 جرد شامل للنواقص + جدول الأولويات

**التاريخ:** 06 فبراير 2026  
**الحالة:** قيد التنفيذ

---

## 🎯 منهجية التقييم

### مستويات الأولوية
- **P0 (حرج):** يمنع الإطلاق - يجب إصلاحه فوراً
- **P1 (عالي):** يؤثر على تجربة المستخدم بشكل كبير
- **P2 (متوسط):** تحسينات مهمة لكن غير حرجة
- **P3 (منخفض):** Nice to have

### معايير التقييم
- **DB:** قاعدة البيانات (Schema, Relations, Indexes)
- **UI:** واجهة المستخدم (Design, Layout, Components)
- **Logic:** المنطق (Backend APIs, Business Rules)
- **Tests:** الاختبارات (Unit, Integration, E2E)

---

## 1️⃣ نظام المصادقة (Authentication)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 1 | **OTP إجباري** | النظام يتطلب OTP دائماً | إضافة Feature Flag `AUTH_VERIFICATION_ENABLED` + تسجيل بدون OTP |
| 2 | **لا يوجد تسجيل بالبريد/كلمة المرور** | فقط OTP متاح | إضافة Email/Password auth مع bcrypt |
| 3 | **Admin لا يمكنه إنشاء حسابات** | يجب على المستخدمين التسجيل بأنفسهم | إضافة Admin Panel لإنشاء حسابات |

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 4 | **لا يوجد Password Reset** | المستخدم لا يمكنه استعادة كلمة المرور | إضافة Forgot Password flow |
| 5 | **لا يوجد Email Verification** | البريد غير مؤكد | إضافة Email verification (اختياري) |

---

## 2️⃣ نظام الصلاحيات (RBAC)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 6 | **RBAC غير مكتمل** | فقط `admin` و `user` | إضافة `vendor`, `customer`, `staff` |
| 7 | **لا يوجد Permissions** | فقط Roles بدون Permissions | إضافة جدول `permissions` و `role_permissions` |
| 8 | **Admin Panel غير محمي** | أي مستخدم يمكنه الوصول | إضافة `adminProcedure` middleware |

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 9 | **لا يوجد Role Management UI** | Admin لا يمكنه إدارة الأدوار | إضافة صفحة Roles Management |

---

## 3️⃣ نظام محفل (Mahfal)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 10 | **33 خطأ TypeScript** | EventDetail.tsx يحتوي على `any` types | إضافة Type annotations |
| 11 | **الثيم غير مطبق** | الألوان خاطئة على الموقع الحي | تطبيق CSS variables (تم!) |
| 12 | **Header كبير جداً** | h-16 بدلاً من h-12 | تطبيق Compact Layout |

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 13 | **لا يوجد Countdown Timer** | المستخدم لا يرى العد التنازلي | إضافة Countdown component |
| 14 | **Task Cards كبيرة** | تأخذ مساحة كبيرة | تطبيق Compact Task Cards |
| 15 | **لا يوجد Empty States** | صفحات فارغة بدون رسائل | إضافة Empty States |

### P2 - متوسط

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 16 | **لا يوجد Mobile Optimization** | التصميم غير محسن للموبايل | تطبيق Mobile-First (80%) |
| 17 | **لا يوجد Loading States** | لا يوجد مؤشرات تحميل | إضافة Skeletons |

---

## 4️⃣ نظام السوق (Souq)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 18 | **لا يوجد Search** | المستخدم لا يمكنه البحث | إضافة Search functionality |
| 19 | **لا يوجد Filters** | لا يمكن فلترة النتائج | إضافة Filters Panel |
| 20 | **لا يوجد Pagination** | جميع النتائج تحمل مرة واحدة | إضافة Pagination |

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 21 | **لا يوجد Sort** | لا يمكن ترتيب النتائج | إضافة Sort options |
| 22 | **لا يوجد Favorites** | لا يمكن حفظ المفضلة | إضافة Favorites system |
| 23 | **لا يوجد Reviews** | لا يمكن قراءة التقييمات | إضافة Reviews system |

### P2 - متوسط

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 24 | **لا يوجد Map View** | لا يمكن رؤية الموقع | إضافة Google Maps integration |
| 25 | **لا يوجد Compare** | لا يمكن مقارنة الخدمات | إضافة Compare feature |

---

## 5️⃣ نظام نسق (Facility/Nasaq)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 26 | **Vendor Dashboard فارغ** | لا يوجد محتوى | إضافة Dashboard content |
| 27 | **لا يوجد Bookings Management** | Vendor لا يمكنه إدارة الحجوزات | إضافة Bookings CRUD |
| 28 | **لا يوجد Calendar** | لا يمكن رؤية التوفر | إضافة Calendar component |

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 29 | **لا يوجد Analytics** | Vendor لا يرى الإحصائيات | إضافة Analytics dashboard |
| 30 | **لا يوجد Notifications** | لا يوجد تنبيهات | إضافة Notifications system |

---

## 6️⃣ Admin Panel

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 31 | **لا يوجد Users Management** | Admin لا يمكنه إدارة المستخدمين | إضافة Users CRUD |
| 32 | **لا يوجد Settings** | لا يمكن تغيير الإعدادات | إضافة Settings page |
| 33 | **لا يوجد Logs** | لا يمكن رؤية السجلات | إضافة Activity Logs |

---

## 7️⃣ قاعدة البيانات (Database)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 34 | **لا يوجد Indexes** | الاستعلامات بطيئة | إضافة Indexes على الأعمدة المهمة |
| 35 | **لا يوجد Soft Deletes** | الحذف نهائي | إضافة `deletedAt` column |
| 36 | **لا يوجد Audit Trail** | لا يمكن تتبع التغييرات | إضافة `audit_logs` table |

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 37 | **لا يوجد Full-Text Search** | البحث بطيء | إضافة Full-Text indexes |

---

## 8️⃣ الاختبارات (Tests)

### P0 - حرج

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 38 | **لا يوجد Unit Tests** | فقط 1 test موجود | إضافة Unit tests لجميع procedures |
| 39 | **لا يوجد Integration Tests** | لا يوجد اختبارات تكامل | إضافة Integration tests |
| 40 | **لا يوجد E2E Tests** | لا يوجد اختبارات شاملة | إضافة E2E tests مع Playwright |

---

## 9️⃣ UI/UX

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 41 | **RTL غير مكتمل** | بعض المكونات LTR | مراجعة جميع المكونات |
| 42 | **لا يوجد Dark Mode** | فقط Light mode | إضافة Dark mode (اختياري) |
| 43 | **لا يوجد Accessibility** | لا يوجد ARIA labels | إضافة Accessibility |

### P2 - متوسط

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 44 | **لا يوجد Animations** | الموقع ثابت | إضافة Micro-animations |
| 45 | **لا يوجد Tooltips** | لا يوجد تلميحات | إضافة Tooltips |

---

## 🔟 الأداء (Performance)

### P1 - عالي

| # | المشكلة | الوصف | الحل المطلوب |
|---|---------|-------|--------------|
| 46 | **لا يوجد Caching** | كل request يذهب للـ DB | إضافة Redis caching |
| 47 | **لا يوجد Image Optimization** | الصور كبيرة | إضافة Image optimization |
| 48 | **لا يوجد Lazy Loading** | جميع المكونات تحمل مرة واحدة | إضافة Lazy loading |

---

## 📊 ملخص الأولويات

| الأولوية | العدد | النسبة |
|----------|-------|--------|
| **P0 (حرج)** | 26 | 54% |
| **P1 (عالي)** | 17 | 35% |
| **P2 (متوسط)** | 5 | 11% |
| **المجموع** | 48 | 100% |

---

## ✅ خطة التنفيذ

### المرحلة 4: P0 (حرج) - 8-10 ساعات
1. ✅ إصلاح 33 خطأ TypeScript
2. ✅ Auth بدون تحقق + Email/Password
3. ✅ RBAC كامل + Permissions
4. ✅ Admin Panel محمي + Users Management
5. ✅ Mahfal Compact Layout
6. ✅ Souq Search + Filters + Pagination
7. ✅ Facility Vendor Dashboard + Bookings
8. ✅ Database Indexes + Soft Deletes

### المرحلة 5: P1 (عالي) - 6-8 ساعات
1. ✅ Mahfal Countdown Timer + Empty States
2. ✅ Souq Sort + Favorites + Reviews
3. ✅ Facility Analytics + Notifications
4. ✅ RTL مراجعة شاملة
5. ✅ Performance: Caching + Image Optimization

### المرحلة 6: Tests - 4-6 ساعات
1. ✅ Unit Tests (80% coverage)
2. ✅ Integration Tests
3. ✅ E2E Tests (Critical paths)

### المرحلة 7: UI Polish - 2-3 ساعات
1. ✅ Loading States
2. ✅ Empty States
3. ✅ Animations
4. ✅ Accessibility

---

**الحالة:** ✅ الجرد مكتمل - جاهز للتنفيذ
