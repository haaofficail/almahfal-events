# مواصفات الثيم المركزي والسايدبار المؤسسي

> هذا المستند يُكمّل `InstitutionalPageModel.md` ويُحدد النظام البصري المركزي
> والسايدبار الموحّد لكل بوابات النظام (نسق، سوق، محفل، الإدارة).

---

## 1. فلسفة التصميم

> **راقية، بسيطة، فاخرة** — كل عنصر يخدم هدفاً، لا شيء زائد.

المبادئ الأساسية:

| المبدأ | التطبيق |
|--------|---------|
| **الأناقة الهادئة** | ألوان محايدة مع لمسات لونية دقيقة — بدون صراخ بصري |
| **البساطة الذكية** | أقل عناصر ممكنة لتحقيق الهدف — كل بكسل له سبب |
| **الفخامة المؤسسية** | مسافات واسعة، ظلال خفيفة، خطوط نظيفة |
| **الاتساق المطلق** | نفس اللغة البصرية في كل بوابة — يختلف اللون فقط |

---

## 2. نظام الألوان المركزي (Central Color System)

### 2.1 الألوان الأساسية لكل بوابة

| البوابة | Primary | Primary Dark | Primary Light | الهوية |
|---------|---------|-------------|---------------|--------|
| **نسق** | `oklch(0.63 0.12 250)` | `oklch(0.53 0.14 250)` | `oklch(0.73 0.10 250)` | أزرق مهني هادئ |
| **سوق** | `oklch(0.65 0.18 300)` | `oklch(0.55 0.18 300)` | `oklch(0.75 0.14 300)` | بنفسجي أنيق |
| **محفل** | `oklch(0.35 0.14 350)` | `oklch(0.28 0.14 350)` | `oklch(0.45 0.12 350)` | عنابي فاخر |
| **الإدارة** | `oklch(0.40 0.08 260)` | `oklch(0.30 0.10 260)` | `oklch(0.50 0.06 260)` | رمادي-أزرق محايد |

### 2.2 الألوان المشتركة (Portal-Agnostic)

هذه الألوان ثابتة في كل البوابات:

| المتغير | القيمة | الاستخدام |
|---------|--------|-----------|
| `--color-background` | `oklch(1 0 0)` | خلفية بيضاء نقية |
| `--color-foreground` | `oklch(0.15 0.02 280)` | نص أساسي |
| `--color-muted-foreground` | `oklch(0.50 0.01 280)` | نص ثانوي |
| `--color-border` | `oklch(0.91 0.006 60)` | حدود خفيفة |
| `--color-card` | `oklch(1 0 0)` | خلفية البطاقات |
| `--color-destructive` | `oklch(0.55 0.22 27)` | أحمر — فقط للحذف وفشل الدفع |

### 2.3 قواعد استخدام الألوان

| القاعدة | التفصيل |
|---------|---------|
| **ممنوع** ألوان Tailwind المباشرة | لا `bg-blue-500` ولا `text-indigo-600` — استخدم CSS variables فقط |
| **ممنوع** الأحمر إلا للخطأ الحقيقي | الحذف النهائي، فشل الدفع، خطأ أمني |
| **التحذير** بـ amber | `text-amber-600` + `border-amber-400` — للتحقق والتنبيهات |
| **النجاح** بـ toast فقط | لا ألوان خضراء في الواجهة — toast خفيف أعلى الشاشة |
| **الأيقونات** محايدة | `text-muted-foreground` أو `text-foreground` — بدون ألوان |

---

## 3. نظام الخطوط (Typography System)

### 3.1 الخط الأساسي

```css
--font-sans: 'IBM Plex Sans Arabic', system-ui, sans-serif;
```

### 3.2 سلم الأحجام

| الاسم | الحجم | الوزن | الاستخدام |
|-------|-------|-------|-----------|
| **page-title** | `text-lg` (18px) | `font-bold` (700) | عنوان الصفحة في الهيدر |
| **section-title** | `text-base` (16px) | `font-semibold` (600) | عنوان القسم داخل البطاقة |
| **label** | `text-sm` (14px) | `font-medium` (500) | تسمية الحقل |
| **body** | `text-sm` (14px) | `font-normal` (400) | النص العادي |
| **caption** | `text-xs` (12px) | `font-normal` (400) | التلميحات والملاحظات |
| **hint** | `text-xs` (12px) | `font-normal` (400) | `text-muted-foreground/70` |

---

## 4. نظام المسافات (Spacing System)

| السياق | القيمة | الملاحظة |
|--------|--------|----------|
| **بين الأقسام** | `space-y-4` (16px) | المسافة بين بطاقات الأقسام |
| **داخل البطاقة** | `p-5` موبايل / `p-6` ديسكتوب | حشوة داخلية |
| **بين الحقول** | `space-y-4` (16px) | داخل القسم الواحد |
| **بين التسمية والحقل** | `space-y-1.5` (6px) | label → input |
| **هامش الصفحة** | `px-4` موبايل / `px-6` ديسكتوب | الهوامش الجانبية |
| **فوق الفوتر** | `pb-24` (96px) | مسافة لتجنب تغطية الفوتر الثابت |

---

## 5. نظام الظلال والحدود (Elevation)

| المستوى | القيمة | الاستخدام |
|---------|--------|-----------|
| **Level 0** | بدون ظل | العناصر المسطحة |
| **Level 1** | `shadow-[0_1px_3px_rgba(0,0,0,0.04)]` | بطاقات الأقسام |
| **Level 2** | `shadow-sm` | السايدبار، الهيدر |
| **Level 3** | `shadow-md` | القوائم المنسدلة، الـ modals |

| الحدود | القيمة |
|--------|--------|
| **الافتراضي** | `border border-gray-200` |
| **الخفيف** | `border border-slate-100` |
| **المُركّز** | `border-[var(--portal-primary)] ring-2 ring-[var(--portal-primary)]/10` |
| **التحذير** | `border-amber-400` |

---

## 6. نظام الزوايا (Border Radius)

| العنصر | القيمة |
|--------|--------|
| **البطاقات** | `rounded-2xl` (16px) |
| **الأزرار** | `rounded-xl` (12px) |
| **الحقول** | `rounded-xl` (12px) |
| **الأيقونات المربعة** | `rounded-xl` (12px) |
| **الصور الشخصية** | `rounded-full` |
| **الشارات (badges)** | `rounded-full` |

---

## 7. مواصفات السايدبار المؤسسي (Enterprise Sidebar Spec)

### 7.1 البنية العامة

```
┌──────────────────────────┐
│  ① Logo Section          │  h-16, border-b
│     شعار + اسم + زر طي  │
├──────────────────────────┤
│  ② Navigation Section    │  flex-1, overflow-y-auto
│     عناصر التنقل الرئيسية│
│     مجمّعة بفواصل        │
├──────────────────────────┤
│  ③ User Section          │  border-t, p-4
│     اسم + إيميل + صورة  │
└──────────────────────────┘
```

### 7.2 عناصر التنقل — Sidebar Registry

كل بوابة لها عناصر تنقل محددة. يتم تعريفها مركزياً في `sidebarRegistry`:

#### بوابة نسق (Vendor)

| المجموعة | الأيقونة | التسمية | المسار | الحالة |
|----------|----------|---------|--------|--------|
| **الرئيسية** | LayoutDashboard | لوحة التحكم | `/nasaq/dashboard` | active |
| | Package | الخدمات | `/vendor/services` | active |
| | Calendar | الحجوزات | `/vendor/bookings` | active |
| | Users | العملاء | `/vendor/customers` | active |
| **المالية** | CreditCard | الفواتير | `/vendor/invoices` | active |
| | Wallet | المحفظة | `/vendor/wallet` | active |
| | BarChart3 | التقارير | `/vendor/reports` | active |
| **التواصل** | MessageSquare | الرسائل | `/vendor/messages` | active |
| | Bell | التنبيهات | `/vendor/alerts` | active |
| **الإعدادات** | Settings | الإعدادات | `/vendor/settings` | active |

**ملاحظة:** الصفحات الفرعية (إضافة خدمة، تفاصيل حجز، إلخ) لا تظهر في السايدبار — يتم الوصول إليها من داخل الصفحات الرئيسية.

### 7.3 سلوك السايدبار

| السلوك | التفصيل |
|--------|---------|
| **العرض الكامل** | `w-64` (256px) — يظهر الأيقونة + النص |
| **العرض المطوي** | `w-16` (64px) — يظهر الأيقونة فقط |
| **الموبايل** | drawer من اليمين مع overlay |
| **العنصر النشط** | `bg-gradient-to-l from-[portal-primary]/5 to-transparent` + `border-r-2 border-[portal-primary]` + `text-[portal-primary]` |
| **العنصر العادي** | `text-slate-600` + `hover:bg-slate-50` + `hover:text-[portal-primary]` |
| **الانتقال** | `transition-all duration-200` |
| **الفواصل بين المجموعات** | `border-b border-slate-100` مع `py-2` |

### 7.4 الهيدر العلوي (Top Bar)

| العنصر | الموقع | التفصيل |
|--------|--------|---------|
| **زر القائمة (موبايل)** | يسار | يفتح الـ drawer |
| **زر الرجوع** | يسار | أيقونة سهم + "رجوع" — واحد فقط |
| **الإشعارات** | يمين | `NotificationDropdown` |
| **قائمة المستخدم** | يمين | dropdown: الملف الشخصي، الإعدادات، تسجيل الخروج |

---

## 8. مواصفات الـ Top Bar المؤسسي

```
┌──────────────────────────────────────────────────┐
│  [☰ موبايل]  [← رجوع]          [🔔] [👤 ▾]     │
│                                                    │
│  h-16, bg-white/95, backdrop-blur-md              │
│  border-b border-slate-100, shadow-sm             │
│  sticky top-0 z-30                                │
└──────────────────────────────────────────────────┘
```

| القاعدة | التفصيل |
|---------|---------|
| **ممنوع** | breadcrumbs، عناوين صفحات في الـ top bar، أزرار إجراء |
| **ممنوع** | أكثر من زر رجوع واحد |
| **الخلفية** | `bg-white/95 backdrop-blur-md` — شفافة قليلاً مع blur |
| **الارتفاع** | `h-16` (64px) ثابت |

---

## 9. نظام الـ Portal Scoping

كل بوابة تُعرّف بـ `data-portal` attribute على العنصر الجذري:

```html
<div data-portal="nasaq">...</div>
<div data-portal="souq">...</div>
<div data-portal="mahfal">...</div>
<div data-portal="admin">...</div>
```

### CSS Variables per Portal

```css
[data-portal="nasaq"] {
  --portal-primary: var(--nasaq-primary);
  --portal-primary-dark: var(--nasaq-primary-dark);
  --portal-primary-light: var(--nasaq-primary-light);
  --portal-gradient: var(--nasaq-gradient);
}

[data-portal="souq"] {
  --portal-primary: var(--souq-primary);
  --portal-primary-dark: var(--souq-primary-dark);
  --portal-primary-light: var(--souq-primary-light);
  --portal-gradient: var(--souq-gradient);
}

[data-portal="mahfal"] {
  --portal-primary: var(--mahfal-primary);
  --portal-primary-dark: var(--mahfal-primary-dark);
  --portal-primary-light: var(--mahfal-primary-light);
  --portal-gradient: var(--mahfal-gradient);
}

[data-portal="admin"] {
  --portal-primary: var(--admin-primary);
  --portal-primary-dark: var(--admin-primary-dark);
  --portal-primary-light: var(--admin-primary-light);
  --portal-gradient: var(--admin-gradient);
}
```

### قاعدة الاستخدام

> **كل مكون يستخدم `var(--portal-primary)` بدلاً من `var(--nasaq-primary)` مباشرة.**
> هذا يجعل المكون يعمل في أي بوابة تلقائياً.

---

## 10. قائمة التحقق للتطبيق

عند تطبيق الثيم على أي صفحة أو مكون:

- [ ] هل يستخدم `var(--portal-primary)` بدلاً من ألوان مباشرة؟
- [ ] هل الخلفية بيضاء نقية (`bg-white`)؟
- [ ] هل الأيقونات بلون `text-muted-foreground` أو `text-foreground`؟
- [ ] هل الظلال خفيفة (Level 1 أو 2 فقط)؟
- [ ] هل الزوايا `rounded-xl` أو `rounded-2xl`؟
- [ ] هل المسافات تتبع النظام (space-y-4, p-5/p-6)؟
- [ ] هل الخط `IBM Plex Sans Arabic`؟
- [ ] هل لا يوجد لون أحمر إلا عند الخطأ الحقيقي؟
- [ ] هل السايدبار يتبع مواصفات الـ Registry؟
- [ ] هل الـ Top Bar يحتوي زر رجوع واحد فقط؟

---

*هذا المستند يُقرأ مع `InstitutionalPageModel.md` — الأول يحدد بنية الصفحة، وهذا يحدد الهوية البصرية.*
