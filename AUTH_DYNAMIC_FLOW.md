# Mahfal Dynamic Auth Flow

## الهدف
تشغيل عملية ديناميكية متكاملة لتجربة:
1) فحص صحة الخدمة
2) إنشاء مستخدم جديد (افتراضيًا: سعد)
3) محاولة تسجيل الدخول مباشرة
4) إخراج تقرير JSON شامل (بما فيه `referenceId` عند الفشل)

## التشغيل
```bash
npm run auth:mahfal:flow
```

## متغيرات اختيارية
- `TARGET_BASE_URL` (الافتراضي: `https://getnasaq.com`)
- `MAHFAL_NAME` (الافتراضي: `سعد`)
- `MAHFAL_PASSWORD` (الافتراضي: `Saad@123`)

مثال:
```bash
TARGET_BASE_URL=https://getnasaq.com MAHFAL_NAME=سعد MAHFAL_PASSWORD='Saad@123' npm run auth:mahfal:flow
```

## المخرجات
- JSON يحتوي:
  - رقم جوال مولد ديناميكيًا
  - نتيجة `health`
  - نتيجة `register`
  - نتيجة `login`
  - `success: true/false`

## ملاحظة
إذا ظهر `DB_QUERY_ERROR` فهذا يعني أن العطل في بيئة الإنتاج/قاعدة البيانات وليس في الواجهة.
