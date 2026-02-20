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
- `EXPECT_COMMIT_SHA` (اختياري: Prefix للـ commit المتوقع على الإنتاج)
- `EXPECT_APP_VERSION` (اختياري: نسخة التطبيق المتوقعة)

مثال:
```bash
TARGET_BASE_URL=https://getnasaq.com MAHFAL_NAME=سعد MAHFAL_PASSWORD='Saad@123' npm run auth:mahfal:flow
```

مثال تحقق إصدار/نشر:
```bash
TARGET_BASE_URL=https://getnasaq.com EXPECT_COMMIT_SHA=dae6edf3 EXPECT_APP_VERSION=1.0.0 npm run auth:mahfal:flow
```

## المخرجات
- JSON يحتوي:
  - رقم جوال مولد ديناميكيًا
  - نتيجة `health`
  - نتيجة `version`
  - نتيجة `deployment_fingerprint` (مطابقة النسخة/الـcommit المنشور)
  - نتيجة `register`
  - نتيجة `login`
  - `success: true/false`

## ملاحظة
إذا ظهر `DB_QUERY_ERROR` فهذا يعني أن العطل في بيئة الإنتاج/قاعدة البيانات وليس في الواجهة.

## ملاحظة أمان
- تجاوز OTP في `mahfalAuth.verifyOTP` أصبح **مقيدًا** بمتغير البيئة:
  - `MAHFAL_DEV_MODE=1` **فقط خارج** `NODE_ENV=production`.
  - في الإنتاج لن يتم تخطي التحقق حتى لو نُسي العلم دون بيئة مناسبة.
