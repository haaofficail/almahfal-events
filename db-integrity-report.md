# تقرير فحص سلامة قاعدة البيانات - نظام نسق/محفل

**التاريخ:** 2026-02-09  
**الحالة:** تحليل Schema + إصلاحات كود (قاعدة البيانات كانت غير متاحة مؤقتاً أثناء الفحص)

---

## A) خريطة العلاقات (Schema Map)

### إجمالي الجداول: 195 جدول

### الجداول الرئيسية وعلاقاتها

| الجدول | عمود الربط | يشير إلى | نوع العلاقة |
|--------|-----------|----------|-------------|
| facilities | ownerId | users.id | مالك المنشأة |
| services | userId | users.id | مقدم الخدمة |
| services | facilityId | facilities.id | المنشأة |
| bookings | userId | users.id | العميل |
| bookings | serviceId | services.id | الخدمة المحجوزة |
| reviews | userId | users.id | كاتب التقييم |
| payments | bookingId | bookings.id | الحجز المدفوع |
| products | facility_id | facilities.id | المنشأة |
| products | user_id | users.id | المورد |
| subscription_products | facility_id | facilities.id | المنشأة |
| subscription_products | user_id | users.id | المورد |
| vendor_profiles | user_id | users.id | المورد |
| vendor_balances | vendor_id | users.id | المورد |
| vendor_transactions | vendor_id | users.id | المورد |
| invoices | facilityId | facilities.id | المنشأة |
| flower_inventory | facility_id | facilities.id | المنشأة |
| bouquet_templates | facility_id | facilities.id | المنشأة |
| flower_orders | facility_id | facilities.id | المنشأة |
| flower_orders | user_id | users.id | العميل |
| marketplace_subscriptions | facilityId | facilities.id | المنشأة |
| payment_transactions | facility_id | facilities.id | المنشأة |
| inquiries | vendor_id | users.id | التاجر |
| facilityEmployees | facilityId | facilities.id | المنشأة |
| facilityServices | facilityId | facilities.id | المنشأة |

### Foreign Keys الموجودة: **0** (لا يوجد أي Foreign Key معرّف!)

### الفهارس الموجودة: ~22 فهرس فقط (معظمها PRIMARY KEY)

---

## B) مشاكل مكتشفة من تحليل الكود

### B1: عدم تناسق أسماء الأعمدة (Column Naming Inconsistency)

| المشكلة | التفاصيل |
|---------|---------|
| services.title vs services.name | الجدول يستخدم `title` لكن بعض الـ queries تبحث عن `name` |
| vendor_profiles.userId vs vendor_id | الـ schema يستخدم `user_id` لكن بعض الكود يبحث عن `vendor_id` |
| products.facilityId vs facility_id | الـ schema يستخدم `facility_id` |
| facilityEmployees vs facility_employees | اسم الجدول في schema هو `facilityEmployees` (camelCase) |
| facilityServices vs facility_services | اسم الجدول في schema هو `facilityServices` (camelCase) |

### B2: حقول nullable حرجة

| الجدول | الحقل | المشكلة |
|--------|-------|---------|
| services | userId | nullable - يمكن أن تكون خدمة بدون مالك |
| services | facilityId | nullable - يمكن أن تكون خدمة بدون منشأة |
| invoices | facilityId | nullable في بعض الحالات |
| quotes | facilityId | nullable |

### B3: لا يوجد Foreign Keys = لا حماية من Orphan Records

بدون Foreign Keys، يمكن حذف مستخدم وتبقى خدماته وحجوزاته ومنتجاته معلقة بدون مالك.

### B4: لا يوجد Indexes كافية على أعمدة الربط

أعمدة مثل `userId`, `facilityId`, `vendor_id`, `serviceId` تُستخدم في JOINs لكن بدون فهارس = queries بطيئة.

---

## C) الإصلاحات المطلوبة

### C1: إصلاحات فورية (في الكود)
1. تأمين API من تسريب أخطاء SQL
2. إرجاع 200 + [] بدل crash عند عدم وجود بيانات
3. Error codes داخلية بدل رسائل SQL

### C2: إصلاحات Schema (تحتاج migration)
1. إضافة Indexes على أعمدة الربط الرئيسية
2. إضافة Unique constraints حيث لازم

### C3: إصلاحات بيانات (تحتاج DB متاح)
1. فحص وإصلاح Orphan records
2. فحص وإصلاح Null critical fields
3. فحص وإصلاح Duplicates

---

## D) حالة قاعدة البيانات أثناء الفحص

**خطأ:** `no available peers, region: {id:786074 ...}`  
**السبب:** TiDB cluster nodes غير متاحة مؤقتاً  
**التأثير:** لم نتمكن من تنفيذ فحوصات البيانات المباشرة  
**الإجراء:** سيتم إعادة الفحص عند عودة الاتصال
