# 🔴 ERROR_CATALOG.md — كتالوج الأخطاء المؤسسي

> المرجع الرسمي لجميع أكواد الأخطاء في منصة محفل.
> المصدر البرمجي: `shared/errors/errorCatalog.ts`

---

## تنسيق الكود

```
{PORTAL}-{CATEGORY}-{HTTP_STATUS}-{SEQ}
```

| الجزء | القيم | الوصف |
|-------|-------|-------|
| PORTAL | `SYS`, `NSQ`, `SOQ`, `MHF` | البوابة |
| CATEGORY | `AUTH`, `NAV`, `FEATURE`, `UI`, `DB`, `API`, `THEME`, `RBAC`, `IMPORT`, `SYSTEM` | التصنيف |
| HTTP_STATUS | `400`, `401`, `403`, `404`, `408`, `409`, `429`, `500`, `503` | كود HTTP |
| SEQ | `001`-`999` | الرقم التسلسلي |

---

## الإحصائيات

| المقياس | العدد |
|---------|-------|
| إجمالي الأكواد | 225+ |
| AUTH (مصادقة) | 35 |
| NAV (تنقل) | 25 |
| FEATURE (ميزات) | 25 |
| UI (واجهة) | 20 |
| DB (قاعدة بيانات) | 25 |
| API (برمجة) | 25 |
| THEME (ثيم) | 15 |
| RBAC (صلاحيات) | 20 |
| IMPORT (استيراد) | 15 |
| SYSTEM (نظام) | 20 |

---

## الأولويات

| الأولوية | الوصف | وقت الاستجابة |
|----------|-------|---------------|
| **P0** — حرج | يوقف النظام بالكامل | فوري |
| **P1** — عالي | يؤثر على وظائف أساسية | < 4 ساعات |
| **P2** — متوسط | يؤثر على تجربة المستخدم | < 24 ساعة |
| **P3** — منخفض | تحسينات وتجميل | الأسبوع القادم |

---

## الملفات البرمجية

| الملف | الوظيفة |
|-------|---------|
| `shared/errors/errorCatalog.ts` | كتالوج 225+ كود خطأ مع وصف عربي كامل |
| `shared/errors/AppError.ts` | كلاس الأخطاء الموحد + sanitizer |
| `shared/errors/routeResolver.ts` | محرك قرارات التنقل الذكي |
| `shared/errors/index.ts` | barrel export |

---

## الدوال المساعدة

```typescript
// البحث عن خطأ بالكود
getError("SYS-AUTH-401-001") → ErrorEntry | undefined

// البحث بالتصنيف
getErrorsByCategory("AUTH") → ErrorEntry[]

// البحث بالبوابة
getErrorsByPortal("NSQ") → ErrorEntry[]

// البحث بالأولوية
getErrorsBySeverity("P0") → ErrorEntry[]

// البحث بكلمة مفتاحية
searchErrors("جلسة") → ErrorEntry[]

// إحصائيات الكتالوج
getErrorStats() → { total, byCategory, byPortal, bySeverity }

// التحقق من سلامة الكتالوج
validateCatalog() → { valid: boolean, issues: string[] }
```

---

## كيفية إضافة كود خطأ جديد

1. افتح `shared/errors/errorCatalog.ts`
2. أضف entry جديد في المصفوفة `ERROR_CATALOG` باستخدام الدالة `e()`
3. تأكد من أن الكود فريد (لا يتكرر)
4. اكتب الوصف بالعربية
5. حدد الملفات المرتبطة
6. شغّل `validateCatalog()` للتأكد من السلامة

---

## واجهة المستخدم

صفحة مركز مساعدة الأخطاء متاحة في لوحة الأدمن:
- المسار: `/admin/errors`
- تعرض جميع الأكواد مع بحث وتصفية
- تعرض إحصائيات حسب البوابة والتصنيف والأولوية

---

*آخر تحديث: فبراير 2026*
