# System Map - منصة محفل SaaS Multi-Tenant

## نظرة عامة

منصة SaaS متعددة المستأجرين تخدم قطاع الفعاليات والمناسبات بنموذج 2 في 1:
1. **اشتراك أساسي**: إدارة وتشغيل النشاط بشكل خاص
2. **ترقية اختيارية**: دخول سوق المنصة (Marketplace)

---

## الوحدات الرئيسية (Modules)

```
┌─────────────────────────────────────────────────────────────────┐
│                        منصة محفل                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────┐│
│  │   Tenants   │  │   Catalog   │  │  Bookings   │  │ Events  ││
│  │  (الأنشطة)  │  │ (الكتالوج)  │  │ (الحجوزات)  │  │(الأحداث)││
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────┘│
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────┐│
│  │Availability │  │  Invoices   │  │ Marketplace │  │Templates││
│  │  (التوفر)   │  │ (الفواتير)  │  │   (السوق)   │  │(القوالب)││
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────┘│
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────┐│
│  │    Users    │  │Notifications│  │   Reports   │  │  Audit  ││
│  │(المستخدمين)│  │ (الإشعارات) │  │ (التقارير)  │  │ (السجل) ││
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## الكيانات الأساسية (Entities)

### 1. Tenant (النشاط/المستأجر)
```
Tenant
├── id
├── name (اسم النشاط)
├── type (صالون/قاعة/كوش/متجر/تأجير)
├── owner_id
├── plan_id (الباقة)
├── feature_flags
│   ├── private_mode (إدارة خاصة)
│   ├── marketplace_enabled (ظهور في السوق)
│   ├── events_enabled (دعم الأحداث)
│   └── sell_enabled (بيع منتجات)
├── settings
│   ├── cities_served (المدن المخدومة)
│   ├── auto_accept (قبول تلقائي)
│   ├── cancellation_policy
│   └── working_hours
└── status (active/suspended)
```

### 2. Catalog (الكتالوج الموحد)
```
CatalogItem
├── id
├── tenant_id
├── type (service/product/rental/venue)
├── name
├── description
├── price
├── duration (للخدمات)
├── capacity (للقاعات)
├── stock (للمنتجات)
├── setup_time (وقت التركيب)
├── teardown_time (وقت الفك)
├── images[]
├── visibility (private/marketplace/both)
└── status (active/inactive)
```

### 3. Availability (التوفر)
```
Availability
├── id
├── catalog_item_id
├── type (working_hours/blackout/slot)
├── day_of_week (للساعات العمل)
├── start_time
├── end_time
├── date (للتواريخ المحددة)
├── max_bookings (الحد الأقصى)
└── is_available
```

### 4. Booking (الحجز)
```
Booking
├── id
├── tenant_id
├── customer_id
├── source (private/marketplace/event)
├── catalog_items[]
│   ├── item_id
│   ├── quantity
│   ├── price
│   ├── start_time
│   └── end_time
├── total_price
├── deposit_amount
├── deposit_paid
├── status (pending/confirmed/completed/cancelled)
├── timeline
│   ├── setup_time
│   ├── event_time
│   └── teardown_time
└── notes
```

### 5. Event (الحدث/المشروع)
```
Event
├── id
├── customer_id
├── type (wedding/birthday/corporate/graduation)
├── name
├── date
├── location
├── guest_count
├── budget
│   ├── total
│   ├── spent
│   └── remaining
├── items[]
│   ├── booking_id
│   ├── category (venue/service/product/rental)
│   └── status
├── timeline[]
│   ├── time
│   ├── activity
│   └── vendor_id
├── guestlist[]
│   ├── name
│   ├── phone
│   ├── status (invited/confirmed/declined)
│   └── table_number
└── status (planning/confirmed/completed)
```

### 6. Invoice (الفاتورة)
```
Invoice
├── id
├── tenant_id
├── booking_id / event_id
├── customer_id
├── items[]
├── subtotal
├── tax
├── total
├── payments[]
│   ├── amount
│   ├── method
│   ├── date
│   └── status
├── status (draft/sent/paid/partial/overdue)
└── pdf_url
```

---

## البوابات (Portals)

### Client Portal (بوابة العميل)
```
المسارات:
├── / (الصفحة الرئيسية)
├── /marketplace (السوق)
├── /events (مناسباتي)
│   ├── /events/new (إنشاء مناسبة)
│   └── /events/:id (تفاصيل المناسبة)
├── /bookings (حجوزاتي)
├── /profile (ملفي الشخصي)
└── /invoices (فواتيري)
```

### Business Portal (بوابة صاحب النشاط)
```
المسارات:
├── /business (لوحة التحكم)
├── /business/catalog (الكتالوج)
│   ├── /services (الخدمات)
│   ├── /products (المنتجات)
│   ├── /rentals (التأجير)
│   └── /venues (القاعات)
├── /business/calendar (التقويم)
├── /business/bookings (الحجوزات)
├── /business/customers (العملاء)
├── /business/invoices (الفواتير)
├── /business/reports (التقارير)
├── /business/settings (الإعدادات)
│   ├── /availability (التوفر)
│   ├── /marketplace (إعدادات السوق)
│   └── /team (الفريق)
└── /business/booking-page (صفحة الحجز الخاصة)
```

### Vendor Portal (بوابة المورد/المنفذ)
```
المسارات:
├── /vendor (لوحة التحكم)
├── /vendor/tasks (مهامي)
├── /vendor/calendar (جدولي)
├── /vendor/invoices (فواتيري)
└── /vendor/profile (ملفي)
```

### Admin Portal (بوابة الإدارة)
```
المسارات:
├── /admin (لوحة التحكم)
├── /admin/tenants (إدارة الأنشطة)
├── /admin/users (المستخدمين)
├── /admin/plans (الباقات)
├── /admin/marketplace (إدارة السوق)
├── /admin/reports (التقارير)
├── /admin/settings (الإعدادات)
└── /admin/audit (سجل التدقيق)
```

---

## التدفقات الرئيسية (Flows)

### Flow 1: تسجيل نشاط جديد
```
1. صاحب النشاط يسجل → اختيار نوع النشاط
2. اختيار الباقة (أساسي/سوق)
3. إكمال بيانات النشاط
4. إضافة الخدمات/المنتجات
5. تحديد التوفر
6. تفعيل صفحة الحجز الخاصة
```

### Flow 2: ترقية للسوق
```
1. صاحب النشاط يختار ترقية الباقة
2. تحديد المدن المخدومة
3. تحديد سياسة القبول
4. تحديد سياسة الإلغاء
5. marketplace_enabled = true
6. الكتالوج يظهر في السوق
```

### Flow 3: حجز من السوق
```
1. العميل يتصفح السوق
2. اختيار خدمة/منتج
3. اختيار التاريخ والوقت
4. التحقق من التوفر
5. إنشاء الحجز
6. إشعار صاحب النشاط
7. قبول/رفض (أو تلقائي)
8. إصدار الفاتورة
9. الدفع
```

### Flow 4: إنشاء حدث
```
1. العميل ينشئ حدث جديد
2. اختيار قالب أو بدء من الصفر
3. تحديد التاريخ والميزانية
4. إضافة عناصر (قاعة/خدمات/منتجات)
5. لكل عنصر: تحديد الوقت والتوفر
6. بناء Timeline
7. إدارة الميزانية
8. تأكيد الحجوزات
9. إدارة المدعوين
10. تنفيذ الحدث
```

### Flow 5: حجز خاص (Private)
```
1. العميل يدخل رابط الحجز الخاص
2. اختيار الخدمة
3. اختيار التاريخ
4. إكمال البيانات
5. إنشاء الحجز
6. الفاتورة والدفع
```

### Flow 6: مهام المورد
```
1. المورد يستلم إشعار بمهمة جديدة
2. عرض تفاصيل المهمة
3. قبول/رفض المهمة
4. تنفيذ المهمة
5. رفع الفاتورة
6. تأكيد الإكمال
```

---

## Feature Flags

| Flag | الوصف | الباقة الأساسية | باقة السوق |
|------|-------|-----------------|------------|
| private_mode | إدارة خاصة | ✅ | ✅ |
| marketplace_enabled | ظهور في السوق | ❌ | ✅ |
| events_enabled | دعم الأحداث | ✅ | ✅ |
| sell_enabled | بيع منتجات | ✅ | ✅ |
| rental_enabled | تأجير | ✅ | ✅ |
| venue_enabled | قاعات | ✅ | ✅ |
| team_enabled | فريق عمل | ❌ | ✅ |
| reports_advanced | تقارير متقدمة | ❌ | ✅ |
| api_access | وصول API | ❌ | ✅ |

---

## قواعد العمل (Business Rules)

1. **عزل البيانات**: كل Tenant يرى بياناته فقط
2. **منع التعارض**: لا يمكن حجز نفس العنصر في نفس الوقت
3. **الكتالوج الموحد**: نفس العنصر يستخدم في (خاص + سوق + حدث)
4. **التوفر الموحد**: نفس التقويم لجميع القنوات
5. **الفواتير الموحدة**: نفس نظام الفوترة لجميع الحجوزات
6. **الإشعارات الموحدة**: نفس نظام الإشعارات لجميع الأحداث

