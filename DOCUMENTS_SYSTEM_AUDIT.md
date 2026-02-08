# 🔍 Audit Report - نظام وثائق المنشآت

**التاريخ:** 2026-02-09  
**الهدف:** تحليل النظام الحالي وتحديد ما هو ناقص

---

## 📊 **1. ما هو موجود حالياً**

### **Database Schema ✅**

#### **A. جدول `facilities` (المنشآت)**
**الموقع:** `drizzle/schema.ts` (lines 700-750)

**حقول التوثيق الموجودة:**
```typescript
// البيانات القانونية
commercialRegister: varchar
commercialRegisterFile: varchar(500)
activityLicense: varchar
activityLicenseFile: varchar(500)
taxNumber: varchar
taxCertificateFile: varchar(500)
ownerIdNumber: varchar(20)
ownerIdFile: varchar(500)

// حالة التوثيق القانوني
legalVerificationStatus: enum("pending", "verified", "rejected")
verifiedAt: timestamp
verifiedBy: int
rejectionReason: text

// نظام الوثائق الذكي
documentType: enum("commercial_register", "freelance_document")
commercialRegisterExpiryDate: date
freelanceDocumentNumber: varchar(50)
freelanceDocumentExpiryDate: date
isTemporarilyClosed: boolean
closureReason: text

// حالة التوثيق العامة
isVerified: boolean
isFeatured: boolean
marketplaceEnabled: boolean
```

**✅ النتيجة:** نظام توثيق موجود في جدول `facilities` مع 3 حالات (pending/verified/rejected)

---

#### **B. جدول `vendorDocuments` (وثائق المورد)**
**الموقع:** `drizzle/schema.ts` (lines 2116-2156)

**الحقول:**
```typescript
id: int (PK)
userId: int (FK)

// نوع الوثيقة (9 أنواع)
documentType: enum([
  "commercial_register",
  "municipal_license",
  "vat_certificate",
  "national_id",
  "freelance_certificate",
  "insurance_certificate",
  "health_certificate",
  "civil_defense_certificate",
  "other"
])

// معلومات الوثيقة
documentName: varchar(200)
documentNumber: varchar(50)
issueDate: timestamp
expiryDate: timestamp
issuingAuthority: varchar(200)

// الملف
fileUrl: text
fileType: varchar(50)
fileSize: int

// الحالة
status: enum("pending", "approved", "rejected", "expired")
rejectionReason: text
reviewedBy: int
reviewedAt: timestamp

createdAt: timestamp
updatedAt: timestamp
```

**✅ النتيجة:** جدول مستقل للوثائق مع 4 حالات (pending/approved/rejected/expired)

---

### **API (tRPC Procedures) ⚠️ جزئي**

#### **Vendor Side ✅ موجود**
**الموقع:** `server/routers-vendor.ts` + `server/routers-profiles.ts`

**Procedures موجودة:**

1. **`vendor.uploadLegalDocuments`** (routers-vendor.ts, line 1242)
   - Input: commercialRegisterFile, activityLicense, etc.
   - يحفظ في جدول `facilities`
   - يغير `legalVerificationStatus` إلى "pending"
   - ✅ **يعمل**

2. **`vendor.getLegalVerificationStatus`** (routers-vendor.ts, line 1280)
   - يجلب حالة التوثيق من `facilities`
   - يعيد: status, verifiedAt, rejectionReason, documents
   - ✅ **يعمل**

3. **`vendor.requestReVerification`** (routers-vendor.ts, line 1304)
   - يسمح بإعادة المراجعة بعد الرفض
   - يغير status من "rejected" إلى "pending"
   - ✅ **يعمل**

4. **`profiles.getDocuments`** (routers-profiles.ts, line 296)
   - يجلب الوثائق من جدول `vendorDocuments`
   - ✅ **يعمل**

5. **`profiles.uploadDocument`** (routers-profiles.ts, line 309)
   - يرفع وثيقة إلى جدول `vendorDocuments`
   - status = "pending"
   - ✅ **يعمل**

6. **`profiles.deleteDocument`** (routers-profiles.ts, line 353)
   - يحذف وثيقة من `vendorDocuments`
   - ✅ **يعمل**

---

#### **Admin Side ❌ ناقص تماماً**

**Procedures مفقودة:**
- ❌ `admin.getPendingDocuments` - جلب الوثائق المعلقة
- ❌ `admin.getDocumentById` - تفاصيل وثيقة واحدة
- ❌ `admin.approveDocument` - قبول وثيقة
- ❌ `admin.rejectDocument` - رفض وثيقة (مع سبب إلزامي)
- ❌ `admin.getPendingFacilities` - جلب المنشآت المعلقة
- ❌ `admin.approveFacility` - قبول منشأة
- ❌ `admin.rejectFacility` - رفض منشأة

**⚠️ النتيجة:** لا يوجد أي API للأدمن لمراجعة الوثائق

---

### **UI (Frontend Pages) ⚠️ جزئي**

#### **Vendor Side ✅ موجود جزئياً**
**الموقع:** `client/src/pages/nasaq/NasaqLegalDocuments.tsx`

**ما يعمل:**
- ✅ رفع الوثائق (commercialRegister, activityLicense, tax, ownerId)
- ✅ عرض حالة التوثيق (pending/verified/rejected)
- ✅ عرض سبب الرفض
- ✅ طلب إعادة المراجعة
- ✅ Loading/Error states

**ما ناقص:**
- ⚠️ رفع الملفات محاكاة (mock) - لا يستخدم S3 الحقيقي
- ⚠️ لا يستخدم جدول `vendorDocuments` (يستخدم `facilities` فقط)
- ⚠️ لا يعرض قائمة الوثائق المطلوبة بشكل واضح
- ⚠️ لا يعرض حالة كل وثيقة على حدة

**Route:** `/nasaq/legal-documents` ✅ موجود في App.tsx (line 300)

---

#### **Admin Side ❌ غير موجود**

**صفحات مفقودة:**
- ❌ لا توجد صفحة لمراجعة الوثائق
- ❌ لا توجد صفحة لعرض قائمة الوثائق المعلقة
- ❌ لا توجد صفحة لتفاصيل الوثيقة
- ❌ لا توجد أزرار Approve/Reject

**⚠️ النتيجة:** Admin لا يستطيع مراجعة الوثائق حالياً

---

## 🔴 **2. ما هو ناقص بالضبط**

### **A. Database ✅ مكتمل**
- ✅ جدول `facilities` يحتوي على حقول التوثيق
- ✅ جدول `vendorDocuments` موجود ومكتمل
- ✅ Enums للحالات موجودة

**لا يحتاج تعديل**

---

### **B. API - Admin Side ❌ ناقص تماماً**

**يجب إضافة:**

1. **`admin.getPendingDocuments`**
   - Input: filter (status, documentType), pagination
   - Output: قائمة الوثائق المعلقة من `vendorDocuments`

2. **`admin.getDocumentDetails`**
   - Input: documentId
   - Output: تفاصيل الوثيقة + بيانات المورد + المنشأة

3. **`admin.approveDocument`**
   - Input: documentId
   - Action: تغيير status إلى "approved", حفظ reviewedBy + reviewedAt

4. **`admin.rejectDocument`**
   - Input: documentId, rejectionReason (required)
   - Action: تغيير status إلى "rejected", حفظ السبب

5. **`admin.getPendingFacilities`**
   - Input: filter, pagination
   - Output: قائمة المنشآت ذات legalVerificationStatus = "pending"

6. **`admin.approveFacility`**
   - Input: facilityId
   - Action: تغيير legalVerificationStatus إلى "verified", تحديث isVerified

7. **`admin.rejectFacility`**
   - Input: facilityId, rejectionReason (required)
   - Action: تغيير legalVerificationStatus إلى "rejected", حفظ السبب

---

### **C. UI - Vendor Side ⚠️ يحتاج تحسين**

**يجب إضافة/تحسين:**

1. **قائمة الوثائق المطلوبة**
   - عرض جميع الوثائق (9 أنواع من `vendorDocuments`)
   - حالة كل وثيقة (pending/approved/rejected/not_uploaded)
   - Progress bar (مثلاً: 5/9 وثائق مكتملة)

2. **Upload حقيقي**
   - استخدام `storagePut` من `server/storage.ts`
   - حفظ في `vendorDocuments` بدلاً من `facilities` فقط

3. **عرض سبب الرفض لكل وثيقة**
   - عند رفض وثيقة: عرض `rejectionReason` بوضوح
   - زر "إعادة الرفع" لكل وثيقة مرفوضة

4. **Loading/Empty/Error States**
   - ✅ موجودة لكن يجب تحسينها

---

### **D. UI - Admin Side ❌ غير موجود**

**يجب إنشاء:**

1. **صفحة قائمة الوثائق المعلقة**
   - Path: `/admin/documents/pending`
   - Table: Document Type, Vendor Name, Facility, Upload Date, Actions
   - Filters: documentType, status, date range
   - Pagination

2. **صفحة تفاصيل الوثيقة**
   - Path: `/admin/documents/:id`
   - عرض: الملف (PDF/Image viewer), بيانات المورد, بيانات المنشأة
   - Actions: Approve, Reject (مع حقل سبب إلزامي)

3. **صفحة قائمة المنشآت المعلقة**
   - Path: `/admin/facilities/verification`
   - Table: Facility Name, Owner, City, Status, Upload Date, Actions
   - Filters: legalVerificationStatus, city, date range

4. **Dialog لرفض الوثيقة**
   - حقل `rejectionReason` (required)
   - زر Confirm Rejection

---

### **E. Facility Verification Status ⚠️ موجود جزئياً**

**الموجود:**
- ✅ `legalVerificationStatus` في `facilities` (pending/verified/rejected)
- ✅ `isVerified` boolean في `facilities`

**الناقص:**
- ⚠️ لا يوجد حالة مجمّعة (Aggregated Status) من `vendorDocuments`
- ⚠️ لا يوجد logic لتحديث `isVerified` تلقائياً عند قبول جميع الوثائق

**يجب إضافة:**
- حالة مجمّعة: `unverified`, `in_review`, `verified`, `rejected_partial`
- Logic: إذا جميع الوثائق "approved" → `isVerified = true`

---

### **F. Trust Badge ❌ غير موجود**

**الناقص:**
- ❌ لا يوجد Badge في السوق (Marketplace)
- ❌ لا يوجد Badge في الملف التعريفي (Facility Profile)

**يجب إضافة:**
- Badge Component (مثلاً: `<VerifiedBadge status="verified" />`)
- عرض في:
  - صفحة السوق (Marketplace Services)
  - صفحة تفاصيل الخدمة (Service Details)
  - صفحة المنشأة (Facility Profile)

---

## ✅ **3. Checklist - ما يجب إكماله**

### **المرحلة 1: Audit ✅ مكتمل**
- [x] تحليل Database Schema
- [x] تحليل API Procedures
- [x] تحليل UI Pages
- [x] تحديد ما هو ناقص
- [x] إنشاء Checklist

---

### **المرحلة 2: إكمال Vendor Side**
- [ ] إصلاح Upload (استخدام S3 الحقيقي)
- [ ] إضافة قائمة الوثائق المطلوبة (9 أنواع)
- [ ] عرض حالة كل وثيقة (pending/approved/rejected)
- [ ] عرض سبب الرفض لكل وثيقة
- [ ] زر "إعادة الرفع" لكل وثيقة مرفوضة
- [ ] Progress bar (مثلاً: 5/9 وثائق مكتملة)
- [ ] تحسين Loading/Empty/Error States

---

### **المرحلة 3: إكمال Admin Side**

#### **API:**
- [ ] إضافة `admin.getPendingDocuments`
- [ ] إضافة `admin.getDocumentDetails`
- [ ] إضافة `admin.approveDocument`
- [ ] إضافة `admin.rejectDocument`
- [ ] إضافة `admin.getPendingFacilities`
- [ ] إضافة `admin.approveFacility`
- [ ] إضافة `admin.rejectFacility`

#### **UI:**
- [ ] إنشاء `/admin/documents/pending` (قائمة الوثائق)
- [ ] إنشاء `/admin/documents/:id` (تفاصيل الوثيقة)
- [ ] إنشاء `/admin/facilities/verification` (قائمة المنشآت)
- [ ] إضافة Dialog لرفض الوثيقة (مع سبب إلزامي)
- [ ] Filters + Pagination
- [ ] Loading/Empty/Error States

---

### **المرحلة 4: Facility Verification Status**
- [ ] إضافة حالة مجمّعة (unverified/in_review/verified/rejected_partial)
- [ ] Logic لتحديث `isVerified` تلقائياً
- [ ] عرض الحالة المجمّعة في Vendor Dashboard

---

### **المرحلة 5: Trust Badge**
- [ ] إنشاء `<VerifiedBadge>` Component
- [ ] إضافة Badge في Marketplace Services
- [ ] إضافة Badge في Service Details
- [ ] إضافة Badge في Facility Profile

---

### **المرحلة 6: Manual QA**
- [ ] سيناريو كامل: Vendor يرفع → Admin يراجع → Status يتحدث → Badge يظهر
- [ ] توثيق Blockers (إن وجدت)

---

### **المرحلة 7: التسليم**
- [ ] قائمة ما اكتمل
- [ ] ما تم تأجيله
- [ ] Blockers (إن وجدت)
- [ ] حفظ Checkpoint

---

## 📝 **4. ملخص الحالة**

| المكون | الحالة | النسبة |
|--------|--------|--------|
| **Database** | ✅ مكتمل | 100% |
| **API - Vendor** | ✅ مكتمل | 100% |
| **API - Admin** | ❌ غير موجود | 0% |
| **UI - Vendor** | ⚠️ جزئي | 60% |
| **UI - Admin** | ❌ غير موجود | 0% |
| **Facility Status** | ⚠️ جزئي | 50% |
| **Trust Badge** | ❌ غير موجود | 0% |

**إجمالي الجاهزية:** **~40%**

---

## 🎯 **5. الخطوات التالية**

**الأولوية 1 (Critical):**
1. إضافة Admin API (7 procedures)
2. إنشاء Admin UI (3 pages)

**الأولوية 2 (High):**
3. تحسين Vendor UI (قائمة الوثائق + Upload حقيقي)
4. إضافة Facility Verification Status

**الأولوية 3 (Medium):**
5. إضافة Trust Badge

**الأولوية 4 (Testing):**
6. Manual QA

---

**🎉 Audit مكتمل - جاهز للتنفيذ!**
