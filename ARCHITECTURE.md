# بنية منصة محفل - الفصل بين البوابات

## المبادئ الأساسية

### 1. نسق (بوابة المورد)
نظام إدارة مستقل للمورد يُباع باشتراكات.

**يشمل:**
- الحجوزات
- البيع
- المنتجات
- المخزون
- الفوترة

**لا يشمل:**
- السوق (Marketplace)
- المهام (Tasks)
- واجهات العميل

**المسارات:**
- `/vendor` - لوحة تحكم المورد
- `/vendor/bookings` - إدارة الحجوزات
- `/vendor/customers` - إدارة العملاء
- `/vendor/invoices` - الفواتير
- `/vendor/services` - الخدمات
- `/vendor/wallet` - المحفظة
- `/vendor/reports` - التقارير
- `/vendor/settings` - الإعدادات

---

### 2. محفل (بوابة العميل)
سوق + مهام للعميل فقط.

**يشمل:**
- السوق (تصفح الخدمات والمنشآت)
- الحجز والشراء
- المهام وتخطيط المناسبات
- حجوزاتي ومشاريعي

**لا يشمل:**
- واجهات إدارة المورد
- واجهات الأدمن

**المسارات:**
- `/` - الصفحة الرئيسية
- `/marketplace` - السوق
- `/services/:id` - تفاصيل الخدمة
- `/booking/:id` - الحجز
- `/my-bookings` - حجوزاتي
- `/my-projects` - مشاريعي (المهام)
- `/plan-event` - تخطيط مناسبة
- `/notifications` - الإشعارات

---

### 3. الأدمن (بوابة الإدارة)
يتحكم بالجميع (نسق + محفل) - إدارة فقط.

**يشمل:**
- إدارة النظام
- إدارة الصلاحيات
- إدارة الاشتراكات
- تفعيل/إيقاف الميزات
- إدارة الموردين
- إدارة المستخدمين
- التقارير والإحصائيات

**لا يشمل:**
- استخدام السوق كعميل
- واجهات الحجز

**المسارات:**
- `/admin/login` - دخول الأدمن
- `/admin/dashboard` - لوحة التحكم
- `/admin/vendors` - إدارة الموردين
- `/admin/users-management` - إدارة المستخدمين
- `/admin/subscriptions` - الاشتراكات
- `/admin/payments` - المدفوعات
- `/admin/reports` - التقارير
- `/admin/settings` - الإعدادات

---

## عرض منتجات المورد في السوق

عرض المنتجات في السوق يتم كخيار إضافي (Add-on):

1. **الأدمن يفعّل الميزة** للمورد
2. **الاشتراك يسمح** بذلك
3. **المنتجات تظهر في السوق** للعملاء
4. **المورد لا يرى واجهة السوق** نهائياً

---

## الخلاصة التقنية

| المكون | الوظيفة | المستخدم |
|--------|---------|----------|
| نسق | تشغيل وإدارة | المورد |
| محفل | عرض وتنفيذ | العميل |
| الأدمن | إدارة شاملة | المسؤول |

**النظام يعمل كامل بدون السوق**
**السوق لا يعمل بدون النظام**

---

## الملفات المتعلقة

### بوابة المورد (نسق)
```
client/src/pages/vendor/
├── VendorDashboard.tsx
├── VendorBookings.tsx
├── VendorCustomers.tsx
├── VendorInvoices.tsx
├── VendorServices.tsx
├── VendorWallet.tsx
├── VendorReports.tsx
├── VendorSettings.tsx
└── ...
```

### بوابة العميل (محفل)
```
client/src/pages/
├── Home.tsx
├── Marketplace.tsx
├── ServiceDetail.tsx
├── Booking.tsx
├── MyBookings.tsx
├── MyProjects.tsx
├── PlanEvent.tsx
└── ...
```

### بوابة الأدمن
```
client/src/pages/admin/
├── AdminDashboard.tsx
├── AdminVendorsManagement.tsx
├── AdminUsersManagement.tsx
├── AdminSubscriptions.tsx
├── AdminPayments.tsx
├── AdminReports.tsx
└── ...
```
