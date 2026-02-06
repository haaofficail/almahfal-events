# 📊 جدول حالة CRUD للكيانات الحرجة

تاريخ الفحص: 06 فبراير 2026

## ملخص سريع
- ✅ **مكتمل بالكامل**: 0/5 (0%)
- ⚠️ **مكتمل جزئياً**: 4/5 (80%)
- ❌ **غير مكتمل**: 1/5 (20%)

---

## 1. Coupons (كوبونات الخصم) ⚠️ **70%**

| العملية | DB | API | UI | Test | الحالة |
|---------|----|----|----|----|--------|
| **Create** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |
| **Read** | ✅ | ✅ (3 endpoints) | ❌ | ❌ | ⚠️ 50% |
| **Update** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |
| **Delete** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |

**التفاصيل:**
- ✅ **DB**: `coupons` + `couponUsage` tables موجودة في schema.ts
- ✅ **API**: 10 endpoints في `server/routers-coupons.ts`:
  - getAll, getById, create, update, delete
  - toggleStatus, validate, getUsageHistory
  - getStats, getAllStats
- ✅ **DB Layer**: `server/db-coupons.ts` موجود (8389 bytes)
- ❌ **UI**: `client/src/pages/admin/AdminCoupons.tsx` يحتوي على "قيد التطوير"
- ❌ **Tests**: لا توجد tests

**الروابط:**
- 📄 Schema: `/home/ubuntu/almahfal-events/drizzle/schema.ts` (السطور 413-450)
- 🔌 API: `/home/ubuntu/almahfal-events/server/routers-coupons.ts`
- 💾 DB: `/home/ubuntu/almahfal-events/server/db-coupons.ts`
- 🎨 UI: `/home/ubuntu/almahfal-events/client/src/pages/admin/AdminCoupons.tsx`
- 🌐 الصفحة: `/admin/coupons`

**ما ينقص:**
1. ❌ بناء UI كامل في AdminCoupons.tsx
2. ❌ كتابة tests شاملة

---

## 2. Reviews (التقييمات) ⚠️ **65%**

| العملية | DB | API | UI | Test | الحالة |
|---------|----|----|----|----|--------|
| **Create** | ✅ | ✅ | ❓ | ✅ | ⚠️ 75% |
| **Read** | ✅ | ✅ (3 endpoints) | ❓ | ✅ | ⚠️ 75% |
| **Update** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |
| **Delete** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |

**التفاصيل:**
- ✅ **DB**: `reviews` + `reviewImages` tables موجودة في schema.ts
- ✅ **API**: 7 endpoints في `server/routers-reviews.ts`:
  - getByServiceId, create, update, delete
  - addResponse (للمورد), getStats, getAverageRating
- ❌ **DB Layer**: `server/db-reviews.ts` غير موجود (منطق مدمج في router)
- ❓ **UI**: قد يكون موجود في صفحات المنشآت (يحتاج فحص)
- ❌ **Admin UI**: `client/src/pages/admin/AdminReviews.tsx` يحتوي على "قيد التطوير"
- ✅ **Tests**: موجودة في `server/reviews.test.ts` + `server/offers-reviews.test.ts`

**الروابط:**
- 📄 Schema: `/home/ubuntu/almahfal-events/drizzle/schema.ts`
- 🔌 API: `/home/ubuntu/almahfal-events/server/routers-reviews.ts`
- 🎨 Admin UI: `/home/ubuntu/almahfal-events/client/src/pages/admin/AdminReviews.tsx`
- 🧪 Tests: `/home/ubuntu/almahfal-events/server/reviews.test.ts`
- 🌐 الصفحة: `/admin/reviews`

**ما ينقص:**
1. ❌ بناء Admin UI كامل في AdminReviews.tsx
2. ❓ فحص UI في صفحات المنشآت (قد يكون موجود)
3. ⚠️ إنشاء `server/db-reviews.ts` لفصل منطق DB

---

## 3. Loyalty Points (نقاط الولاء) ⚠️ **60%**

| العملية | DB | API | UI | Test | الحالة |
|---------|----|----|----|----|--------|
| **Create** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |
| **Read** | ✅ | ✅ (2 endpoints) | ❌ | ❌ | ⚠️ 50% |
| **Update** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |
| **Delete** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |

**التفاصيل:**
- ✅ **DB**: `loyaltyPoints` + `loyaltyTransactions` tables موجودة
- ✅ **API**: 6 endpoints في `server/routers-loyalty.ts`:
  - getBalance, getHistory, addPoints
  - deductPoints, getSettings, updateSettings
- ✅ **DB Layer**: `server/db-loyalty.ts` موجود (7929 bytes)
- ❌ **UI**: `client/src/pages/admin/AdminLoyalty.tsx` يحتوي على "قيد التطوير"
- ❌ **Customer UI**: لا توجد صفحة للعميل لعرض نقاطه
- ❌ **Tests**: لا توجد tests

**الروابط:**
- 📄 Schema: `/home/ubuntu/almahfal-events/drizzle/schema.ts`
- 🔌 API: `/home/ubuntu/almahfal-events/server/routers-loyalty.ts`
- 💾 DB: `/home/ubuntu/almahfal-events/server/db-loyalty.ts`
- 🎨 Admin UI: `/home/ubuntu/almahfal-events/client/src/pages/admin/AdminLoyalty.tsx`
- 🌐 الصفحة: `/admin/loyalty`

**ما ينقص:**
1. ❌ بناء Admin UI كامل في AdminLoyalty.tsx
2. ❌ بناء Customer UI لعرض النقاط والسجل
3. ❌ كتابة tests شاملة

---

## 4. Referrals (الإحالات) ⚠️ **55%**

| العملية | DB | API | UI | Test | الحالة |
|---------|----|----|----|----|--------|
| **Create** | ✅ | ✅ | ❌ | ❌ | ⚠️ 50% |
| **Read** | ✅ | ✅ (2 endpoints) | ❌ | ❌ | ⚠️ 50% |
| **Update** | ✅ | ❌ | ❌ | ❌ | ❌ 25% |
| **Delete** | ✅ | ❌ | ❌ | ❌ | ❌ 25% |

**التفاصيل:**
- ✅ **DB**: `referrals` table موجودة
- ⚠️ **API**: 4 endpoints فقط في `server/routers-referrals.ts`:
  - create, getByUser, getStats, trackClick
  - ❌ **ناقص**: update, delete
- ✅ **DB Layer**: `server/db-referrals.ts` موجود (5769 bytes)
- ❌ **UI**: `client/src/pages/admin/AdminReferrals.tsx` يحتوي على "قيد التطوير"
- ❌ **Customer UI**: لا توجد صفحة للعميل لإدارة إحالاته
- ❌ **Tests**: لا توجد tests

**الروابط:**
- 📄 Schema: `/home/ubuntu/almahfal-events/drizzle/schema.ts`
- 🔌 API: `/home/ubuntu/almahfal-events/server/routers-referrals.ts`
- 💾 DB: `/home/ubuntu/almahfal-events/server/db-referrals.ts`
- 🎨 Admin UI: `/home/ubuntu/almahfal-events/client/src/pages/admin/AdminReferrals.tsx`
- 🌐 الصفحة: `/admin/referrals`

**ما ينقص:**
1. ❌ إضافة update و delete APIs
2. ❌ بناء Admin UI كامل في AdminReferrals.tsx
3. ❌ بناء Customer UI لإدارة الإحالات
4. ❌ كتابة tests شاملة

---

## 5. Invoices (الفواتير) ❌ **20%**

| العملية | DB | API | UI | Test | الحالة |
|---------|----|----|----|----|--------|
| **Create** | ✅ | ❌ | ❌ | ❌ | ❌ 25% |
| **Read** | ✅ | ⚠️ (PDF only) | ❌ | ✅ | ⚠️ 50% |
| **Update** | ✅ | ❌ | ❌ | ❌ | ❌ 25% |
| **Delete** | ✅ | ❌ | ❌ | ❌ | ❌ 25% |

**التفاصيل:**
- ✅ **DB**: `invoices` table موجودة
- ⚠️ **API**: فقط `server/routers-invoice-pdf.ts` (لتوليد PDF)
  - ❌ **ناقص**: CRUD APIs كاملة
- ❌ **DB Layer**: `server/db-invoices.ts` غير موجود
- ❌ **Admin UI**: `client/src/pages/admin/AdminInvoices.tsx` غير موجود
- ❌ **Customer UI**: لا توجد صفحة للفواتير
- ⚠️ **Tests**: فقط `server/invoice-pdf.test.ts` (للـ PDF فقط)

**الروابط:**
- 📄 Schema: `/home/ubuntu/almahfal-events/drizzle/schema.ts`
- 🔌 API: `/home/ubuntu/almahfal-events/server/routers-invoice-pdf.ts` (PDF only)
- 🧪 Tests: `/home/ubuntu/almahfal-events/server/invoice-pdf.test.ts`
- 🌐 الصفحة: غير موجودة

**ما ينقص:**
1. ❌ إنشاء `server/routers-invoices.ts` مع CRUD كامل
2. ❌ إنشاء `server/db-invoices.ts`
3. ❌ إنشاء `client/src/pages/admin/AdminInvoices.tsx`
4. ❌ بناء Customer UI لعرض الفواتير
5. ❌ كتابة tests شاملة للـ CRUD

---

## 📊 الإحصائيات الشاملة

### حسب الكيان:
| الكيان | DB | API | UI | Test | النسبة الإجمالية |
|--------|----|----|----|----|------------------|
| Coupons | ✅ 100% | ✅ 100% | ❌ 0% | ❌ 0% | **70%** ⚠️ |
| Reviews | ✅ 100% | ✅ 100% | ❓ 50% | ✅ 100% | **65%** ⚠️ |
| Loyalty | ✅ 100% | ✅ 100% | ❌ 0% | ❌ 0% | **60%** ⚠️ |
| Referrals | ✅ 100% | ⚠️ 67% | ❌ 0% | ❌ 0% | **55%** ⚠️ |
| Invoices | ✅ 100% | ❌ 25% | ❌ 0% | ⚠️ 33% | **20%** ❌ |
| **المتوسط** | **100%** | **78%** | **10%** | **27%** | **54%** |

### حسب العملية (CRUD):
| العملية | DB | API | UI | Test | النسبة |
|---------|----|----|----|----|--------|
| **Create** | 5/5 ✅ | 4/5 ⚠️ | 0/5 ❌ | 1/5 ❌ | **50%** |
| **Read** | 5/5 ✅ | 5/5 ✅ | 1/5 ❌ | 1/5 ❌ | **60%** |
| **Update** | 5/5 ✅ | 4/5 ⚠️ | 0/5 ❌ | 0/5 ❌ | **45%** |
| **Delete** | 5/5 ✅ | 3/5 ⚠️ | 0/5 ❌ | 0/5 ❌ | **40%** |

---

## 🎯 الأولويات للإكمال

### أولوية 1: حرجة (P0) - 4-5 ساعات
1. **Invoices CRUD كامل** (الأضعف - 20%)
   - إنشاء server/routers-invoices.ts
   - إنشاء server/db-invoices.ts
   - إنشاء Admin UI
   - كتابة tests

2. **إكمال Referrals APIs** (ناقص update/delete)
   - إضافة update endpoint
   - إضافة delete endpoint

### أولوية 2: مهمة (P1) - 6-8 ساعات
3. **بناء جميع Admin UIs** (0% حالياً)
   - AdminCoupons.tsx (كامل)
   - AdminReviews.tsx (كامل)
   - AdminLoyalty.tsx (كامل)
   - AdminReferrals.tsx (كامل)
   - AdminInvoices.tsx (جديد)

4. **بناء Customer UIs**
   - صفحة نقاط الولاء
   - صفحة الإحالات
   - صفحة الفواتير

### أولوية 3: تحسينات (P2) - 3-4 ساعات
5. **كتابة Tests شاملة**
   - coupons.test.ts
   - loyalty.test.ts
   - referrals.test.ts
   - invoices.test.ts (CRUD)

6. **فحص وتحسين Reviews UI**
   - التأكد من وجود UI في صفحات المنشآت
   - إضافة ما ينقص

---

## 📝 ملاحظات مهمة

1. **Backend قوي جداً**: 78% من APIs موجودة
2. **UI ضعيف جداً**: 10% فقط (معظمها "قيد التطوير")
3. **Tests ناقصة**: 27% فقط
4. **Invoices الأضعف**: يحتاج بناء كامل من الصفر
5. **Coupons الأقوى**: يحتاج فقط UI وTests

**الوقت الإجمالي المُقدر للإكمال الكامل: 13-17 ساعة**
