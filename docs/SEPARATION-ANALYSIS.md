# تحليل المكونات الحالية وخطة الفصل

## الوضع الحالي

المشروع حالياً يحتوي على **164 ملف TypeScript** في مجلد `server/` مع خلط بين منطق محفل ونسق.

---

## تصنيف المكونات حسب السياق

### 1. مكونات نسق (Core Business) - يجب أن تبقى في نسق فقط

| الملف | الوظيفة | الأولوية |
|-------|---------|----------|
| `booking-logic.ts` | منطق الحجوزات | عالية |
| `pricing.test.ts` | التسعير | عالية |
| `permissions-service.ts` | الصلاحيات | عالية |
| `permissions.ts` | نظام الصلاحيات | عالية |
| `subscription-middleware.ts` | الاشتراكات | عالية |
| `feature-gating.ts` | تقييد الميزات | عالية |
| `vendor-logic.ts` | منطق المورد | عالية |
| `task-logic.ts` | منطق المهام | عالية |
| `project-logic.ts` | منطق المشاريع | عالية |
| `cancellationPolicies.ts` | سياسات الإلغاء | متوسطة |
| `smart-offers-algorithm.ts` | خوارزمية العروض | متوسطة |

### 2. مكونات البنية التحتية (Infrastructure) - مشتركة

| الملف | الوظيفة | ملاحظة |
|-------|---------|--------|
| `db.ts` | قاعدة البيانات | يحتاج فصل |
| `storage.ts` | التخزين | يمكن مشاركته |
| `queue.ts` | الطوابير | يبقى في نسق |
| `otp-system.ts` | نظام OTP | محفل (Customer) |
| `sms-whatsapp-system.ts` | الرسائل | مشترك |
| `email-service.ts` | البريد | مشترك |

### 3. مكونات محفل (Presentation) - للعميل فقط

| الملف | الوظيفة | ملاحظة |
|-------|---------|--------|
| `routers-catalog.ts` | كتالوج الخدمات | عرض فقط |
| `routers-favorites.ts` | المفضلة | عميل |
| `routers-suggestions.ts` | الاقتراحات | عميل |
| `routers-reviews.ts` | التقييمات | عميل |
| `routers-mahfal-auth.ts` | تسجيل دخول محفل | عميل |

### 4. مكونات نسق (Vendor/Admin) - للمورد والأدمن

| الملف | الوظيفة |
|-------|---------|
| `routers-vendor.ts` | إجراءات المورد |
| `routers-vendor-*.ts` | جميع إجراءات المورد |
| `routers-admin-*.ts` | جميع إجراءات الأدمن |
| `routers-facilities.ts` | إدارة المنشآت |
| `routers-availability.ts` | إدارة التوفر |

---

## خطة الفصل التفصيلية

### المرحلة 1: إنشاء API Gateway (أسبوع 1-2)

```
/api/mahfal/*  → محفل APIs (Read-only للعميل)
/api/nasaq/*   → نسق APIs (Full CRUD للمورد/الأدمن)
```

**الملفات المطلوب إنشاؤها:**
- `server/gateways/mahfal-gateway.ts`
- `server/gateways/nasaq-gateway.ts`

### المرحلة 2: فصل Authentication (أسبوع 2-3)

| السياق | نوع المصادقة | الجداول |
|--------|-------------|---------|
| محفل | OTP + Customer Session | `customers`, `customer_sessions` |
| نسق | RBAC + Vendor/Admin Session | `users`, `sessions`, `roles` |

**الملفات المطلوب تعديلها:**
- `routers-mahfal-auth.ts` → محفل فقط
- `routers-auth-custom.ts` → نسق فقط
- `auth-security.ts` → فصل إلى ملفين

### المرحلة 3: فصل Business Logic (أسبوع 3-4)

**نقل إلى `server/core/` (نسق فقط):**
```
server/core/
├── pricing/
│   ├── pricing-engine.ts
│   └── pricing-rules.ts
├── availability/
│   ├── availability-engine.ts
│   └── conflict-detection.ts
├── bookings/
│   ├── booking-engine.ts
│   └── booking-rules.ts
└── subscriptions/
    ├── subscription-engine.ts
    └── feature-access.ts
```

### المرحلة 4: فصل قاعدة البيانات (أسبوع 4-5)

**الخيار المفضل:** Views + Read Replicas

```sql
-- محفل يقرأ من Views فقط
CREATE VIEW mahfal_services AS
SELECT id, name, price, images, rating
FROM services
WHERE is_active = true AND is_visible = true;

-- نسق يكتب في الجداول الأصلية
-- services, bookings, etc.
```

---

## البنية المستهدفة

```
almahfal-events/
├── server/
│   ├── _core/           # البنية التحتية المشتركة
│   ├── gateways/        # API Gateways
│   │   ├── mahfal/      # APIs للعميل
│   │   └── nasaq/       # APIs للمورد/الأدمن
│   ├── core/            # Business Logic (نسق فقط)
│   │   ├── pricing/
│   │   ├── availability/
│   │   ├── bookings/
│   │   └── subscriptions/
│   └── routers/         # tRPC Routers
│       ├── mahfal/      # Routers للعميل
│       └── nasaq/       # Routers للمورد/الأدمن
├── client/
│   ├── mahfal/          # واجهة العميل
│   └── nasaq/           # واجهة المورد/الأدمن
└── shared/              # Types مشتركة فقط
```

---

## الجدول الزمني المقترح

| المرحلة | المدة | المخرجات |
|---------|-------|----------|
| 1. API Gateway | أسبوعان | فصل المسارات |
| 2. فصل Auth | أسبوع | نظامي مصادقة منفصلين |
| 3. فصل Logic | أسبوعان | Business Logic في نسق |
| 4. فصل DB | أسبوع | Views للقراءة |
| 5. اختبار | أسبوع | اختبارات الفصل |

**المجموع: 7 أسابيع**

---

## معايير النجاح

1. ✅ لو بعت نسق لشركة ثانية - لا يحتاج محفل
2. ✅ لو سكرت موقع محفل - النظام شغال
3. ✅ أقدر أغير شكل محفل 100% بدون لمس منطق النظام

