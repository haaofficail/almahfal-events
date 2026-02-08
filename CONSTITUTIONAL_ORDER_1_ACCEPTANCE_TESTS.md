# 🏛️ اختبارات القبول - الأمر الدستوري رقم 1

**التاريخ**: 2026-02-08  
**الحالة**: قيد التنفيذ

---

## Test A: Token Change Propagation (انتشار التغييرات)

**الهدف**: التأكد من أن تغيير CSS Variable في index.css ينعكس فوراً على جميع المكونات

**الخطوات**:
1. تغيير `--nasaq-primary` في index.css من `oklch(0.63 0.12 250)` إلى لون اختباري
2. فحص الأزرار الأساسية
3. فحص الروابط
4. فحص hover states
5. فحص focus rings
6. فحص AutoAppShell
7. فحص NasaqEnterpriseLayout

**النتيجة المتوقعة**: جميع العناصر تتغير تلقائياً بدون تعديل أي ملف TSX

**الحالة**: ⏳ جاهز للاختبار

---

## Test B: No Duplication (عدم التكرار)

**الهدف**: التأكد من عدم وجود قيم Hex/RGB مكررة للألوان

**الخطوات**:
1. البحث عن `#5B9BD5` في جميع ملفات TSX
2. البحث عن `rgb(91, 155, 213)` في جميع ملفات TSX
3. البحث عن أي Hex colors في NasaqEnterpriseLayout
4. البحث عن أي Hex colors في AutoAppShell
5. التأكد من أن nasaq-theme.ts يحتوي فقط على `var(--nasaq-*)`

**النتيجة المتوقعة**: لا يوجد Hex/RGB مكرر في أي ملف TSX

**الحالة**: ⏳ جاهز للاختبار

---

## Test C: Cross-Portal Isolation (العزل بين البوابات)

**الهدف**: التأكد من أن كل بوابة تحتفظ بألوانها الخاصة بدون تسريب

**الخطوات**:
1. الدخول على `/nasaq/dashboard` - يجب أن يكون أزرق (#5B9BD5)
2. الدخول على `/mahfal` - يجب أن يكون أحمر/وردي
3. الدخول على `/souq` - يجب أن يكون بنفسجي
4. التأكد من أن `data-portal` attribute موجود على كل صفحة
5. التأكد من أن CSS Variables لا تتسرب بين البوابات

**النتيجة المتوقعة**: كل بوابة مستقلة تماماً عن الأخرى

**الحالة**: ⏳ جاهز للاختبار

---

## Test D: Consistency (الاتساق)

**الهدف**: التأكد من أن جميع الصفحات (قديمة/جديدة) تستخدم نفس الثيم

**الخطوات**:
1. الدخول على `/vendor/services`
2. الدخول على `/vendor/bookings`
3. الدخول على `/vendor/customers`
4. الدخول على `/vendor/dashboard`
5. التأكد من أن جميع الصفحات تستخدم نفس اللون الأزرق

**النتيجة المتوقعة**: جميع الصفحات متسقة في الألوان والأنماط

**الحالة**: ⏳ جاهز للاختبار

---

## ملخص التنفيذ

### ✅ المكتمل
1. ✅ إنشاء CSS Variables في index.css تحت `[data-portal="nasaq"]`
2. ✅ إنشاء nasaq-theme.ts كـ Contract/Mapping
3. ✅ تحديث AutoAppShell لإضافة `data-portal` attribute
4. ✅ تحديث NasaqEnterpriseLayout لإضافة `data-portal` attribute
5. ✅ إزالة الألوان الصريحة من NasaqEnterpriseLayout

### ⏳ قيد الاختبار
1. ⏳ Test A: Token Change Propagation
2. ⏳ Test B: No Duplication
3. ⏳ Test C: Cross-Portal Isolation
4. ⏳ Test D: Consistency

---

## الخطوات التالية

1. تنفيذ الاختبارات الأربعة
2. توثيق النتائج
3. إصلاح أي مشاكل مكتشفة
4. إنشاء تقرير التسليم النهائي
5. حفظ checkpoint
