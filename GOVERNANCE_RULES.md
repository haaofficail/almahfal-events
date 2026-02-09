# 🏛️ Governance Rules — منصة محفل

> قواعد الحوكمة المركزية الإلزامية لكل تطوير حالي ومستقبلي

---

## 1. قاعدة المصدر الواحد (Single Source of Truth)

### 1.1 الثيم والألوان

> **ممنوع** استخدام أي لون مباشر (hex, rgb, oklch) في الكود.
> كل الألوان تُستخدم عبر CSS Variables فقط.

| ✅ مسموح | ❌ ممنوع |
|----------|----------|
| `bg-[var(--portal-primary)]` | `bg-[#1a56db]` |
| `text-primary` | `text-[rgb(26,86,219)]` |
| `style={{ color: 'var(--portal-primary)' }}` | `style={{ color: '#1a56db' }}` |
| `border-border` | `border-[#e2e8f0]` |

### 1.2 الـ Feature Registry

> **كل صفحة/مسار** يجب أن يكون مسجلاً في `shared/feature-registry.ts`.
> أي مسار غير مسجل يُعتبر مخالفة حوكمة.

### 1.3 السايدبار

> **السايدبار يقرأ حصرياً** من `feature-registry.ts`.
> ممنوع إضافة عناصر ثابتة مباشرة في كود السايدبار.

---

## 2. قواعد الصفحات

### 2.1 النموذج المؤسسي الإلزامي

كل صفحة **يجب** أن تحتوي على:

| العنصر | الوصف | إلزامي |
|--------|-------|--------|
| **PageHeader** | عنوان + زر رجوع واحد فقط | ✅ |
| **PageLoading** | حالة تحميل بهوية نسق | ✅ |
| **PageEmpty** | حالة فراغ مع أيقونة + رسالة + CTA | ✅ |
| **PageError** | حالة خطأ غير تقنية + referenceId + إعادة محاولة | ✅ |
| **StickyFooterAction** | CTA أساسي واحد واضح (للصفحات التي تحتاج حفظ) | حسب النوع |
| **SmartValidation** | validation لا يظهر قبل تفاعل المستخدم | ✅ |

### 2.2 قواعد الأزرار

| القاعدة | التفصيل |
|---------|---------|
| **زر رجوع واحد فقط** | في PageHeader — لا يتكرر في أي مكان آخر |
| **CTA واحد أساسي** | في StickyFooterAction — واضح ومحدد |
| **لا أزرار حمراء** | إلا في حالة الحذف النهائي (destructive) |
| **لا أزرار بدون وظيفة** | كل زر يجب أن يعمل أو يعرض toast "قريباً" |

### 2.3 قواعد الألوان في الحالات

| الحالة | اللون | ❌ ممنوع |
|--------|-------|----------|
| **خطأ** | `var(--portal-error)` | `text-red-500` مباشرة |
| **تحذير** | `var(--portal-warning)` | `text-yellow-500` مباشرة |
| **نجاح** | `var(--portal-success)` | `text-green-500` مباشرة |
| **معلومة** | `var(--portal-info)` | `text-blue-500` مباشرة |
| **Validation** | `amber-600` (ذكي) | `red-500` قبل التفاعل |

---

## 3. قواعد الـ API

### 3.1 Error Handling

> **ممنوع** تسريب أخطاء SQL أو تقنية للمستخدم النهائي.

| ما يراه المستخدم | ما يُسجل في الـ logs |
|-----------------|---------------------|
| رسالة عربية واضحة | Stack trace كامل |
| referenceId فريد | SQL query + params |
| زر "إعادة المحاولة" | timestamp + userId |

### 3.2 Response Patterns

| الحالة | HTTP Status | الجسم |
|--------|------------|-------|
| نجاح مع بيانات | 200 | `{ data: [...] }` |
| نجاح بدون بيانات | 200 | `{ data: [] }` |
| خطأ validation | 400 | `{ error: "...", field: "..." }` |
| غير مصرح | 401 | `{ error: "يرجى تسجيل الدخول" }` |
| ممنوع | 403 | `{ error: "ليس لديك صلاحية" }` |
| خطأ سيرفر | 500 | `{ error: "حدث خطأ", referenceId: "..." }` |

---

## 4. قواعد قاعدة البيانات

### 4.1 مقفلة نهائياً

> مرحلة DB-first مقفلة. **ممنوع** أي تعديل على:
> - Schema (إضافة/حذف/تعديل أعمدة أو جداول)
> - Indexes
> - Foreign Keys
> - Migrations

### 4.2 استثناءات

| الاستثناء | الشرط |
|-----------|-------|
| إصلاح Drizzle casing bug | فقط إذا تم تأكيد الحل |
| إضافة بيانات (INSERT) | فقط بيانات تشغيلية |

---

## 5. قواعد الثيم المركزي

### 5.1 Portal Scoping

كل بوابة لها CSS Variables خاصة تحت `[data-portal="..."]`:

```css
[data-portal="nasaq"] {
  --portal-primary: oklch(0.55 0.18 260);
  --portal-gradient: linear-gradient(135deg, ...);
}
[data-portal="admin"] {
  --portal-primary: oklch(0.45 0.15 280);
}
[data-portal="souq"] {
  --portal-primary: oklch(0.55 0.15 155);
}
[data-portal="mahfal"] {
  --portal-primary: oklch(0.55 0.12 30);
}
```

### 5.2 Semantic Tokens

| Token | الاستخدام |
|-------|-----------|
| `--portal-primary` | اللون الأساسي للبوابة |
| `--portal-primary-light` | خلفية خفيفة |
| `--portal-primary-dark` | hover/active |
| `--portal-gradient` | تدرج البوابة |
| `--portal-success` | نجاح |
| `--portal-warning` | تحذير |
| `--portal-error` | خطأ |
| `--portal-info` | معلومة |
| `--portal-text-primary` | نص أساسي |
| `--portal-text-secondary` | نص ثانوي |
| `--portal-text-muted` | نص خافت |
| `--portal-bg` | خلفية |
| `--portal-surface` | سطح (بطاقات) |
| `--portal-border` | حدود |
| `--portal-hover` | hover state |

### 5.3 Status Colors (موحدة)

| الحالة | Token | الاستخدام |
|--------|-------|-----------|
| مؤكد | `--status-confirmed` | حجز مؤكد |
| معلق | `--status-pending` | في الانتظار |
| ملغي | `--status-cancelled` | ملغي |
| مكتمل | `--status-completed` | منتهي |
| نشط | `--status-active` | نشط |
| متوقف | `--status-inactive` | متوقف |

---

## 6. قواعد الـ Components

### 6.1 إلزامية الاستخدام

| المكون | متى يُستخدم |
|--------|-------------|
| `InstitutionalPage` | كل صفحة جديدة |
| `PageHeader` | كل صفحة |
| `PageLoading` | كل صفحة تحمّل بيانات |
| `PageEmpty` | كل صفحة قد تكون فارغة |
| `PageError` | كل صفحة قد تفشل |
| `SectionCard` | كل قسم داخل صفحة |
| `FormField` | كل حقل إدخال |
| `StickyFooterAction` | كل صفحة فيها حفظ |

### 6.2 ممنوع

| ❌ ممنوع | ✅ البديل |
|----------|----------|
| بناء loading spinner مخصص | استخدام `PageLoading` |
| بناء empty state مخصص | استخدام `PageEmpty` |
| بناء error display مخصص | استخدام `PageError` |
| استخدام `alert()` أو `confirm()` | استخدام Dialog/AlertDialog |
| ألوان مباشرة في className | CSS Variables |

---

## 7. قواعد الاختبارات

### 7.1 إلزامية

| النوع | الحد الأدنى |
|-------|------------|
| كل procedure جديد | اختبار واحد على الأقل |
| كل صفحة مؤسسية | اختبار بنية (header, loading, empty, error) |
| كل feature flag | اختبار ظهور/إخفاء |

### 7.2 تشغيل

```bash
pnpm test              # كل الاختبارات
pnpm test -- server/   # اختبارات السيرفر فقط
```

---

## 8. قواعد التوثيق

### 8.1 الملفات المرجعية

| الملف | المحتوى | التحديث |
|-------|---------|---------|
| `INVENTORY.md` | جرد كامل لكل عناصر النظام | عند كل feature جديد |
| `FEATURE_REGISTRY.md` | تصنيف كل feature | عند تغيير حالة |
| `SIDEBAR_MODEL.md` | مواصفات السايدبار | عند تغيير بنية |
| `GOVERNANCE_RULES.md` | هذا الملف | عند تغيير قواعد |
| `InstitutionalPageModel.md` | النموذج المؤسسي | عند تغيير مكونات |
| `todo.md` | تتبع المهام | مستمر |

### 8.2 قاعدة التحديث

> عند إضافة أي feature جديد، **يجب** تحديث:
> 1. `feature-registry.ts` (إضافة الـ feature)
> 2. `INVENTORY.md` (إضافة في الجدول المناسب)
> 3. `FEATURE_REGISTRY.md` (تصنيف الحالة)
> 4. `todo.md` (إضافة المهمة)

---

## 9. ملخص القواعد في جملة واحدة

> **كل شيء من مصدر واحد، كل شيء ظاهر بحالته، كل شيء موثق، لا شيء مخفي.**
