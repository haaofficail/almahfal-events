# نظام الثيم — منصة محفل
## Theme System Documentation

**الإصدار:** 2.0  
**التاريخ:** فبراير 2026  
**المؤلف:** Manus AI

---

## 1. الفلسفة والمبادئ التصميمية

نظام الثيم في منصة محفل مبني على ثلاثة مبادئ أساسية مرتبة حسب الأولوية:

**الأولوية الأولى — سهولة الاستخدام:** كل عنصر مرئي يخدم وظيفة واضحة. التصميم يوجّه المستخدم بدون تعقيد، مع تركيز 80% على تجربة الهاتف المحمول (Mobile-First) في بوابة محفل، وتجربة متوازنة بين سطح المكتب والهاتف في بوابة نسق.

**الأولوية الثانية — الاكتمال المطلق:** نظام تصميم موحّد يغطي كل عنصر من الألوان والخطوط والظلال والأبعاد والحركات والحالات، بحيث لا يحتاج المطور لاختراع أنماط جديدة خارج النظام.

**الأولوية الثالثة — الأناقة الذكية:** تصميم **راقٍ، بسيط، فاخر** — بدون ألوان صارخة أو أيقونات ملونة أو رموز تعبيرية تخلّ بالجمالية العامة. كل تفصيلة مدروسة لتوفير راحة بصرية وإحساس بالفخامة.

> **القاعدة الذهبية:** كل بوابة هوية مستقلة تماماً — محفل هوية ونسق هوية مختلفة والسوق هوية مختلفة. لا يجوز خلط ألوان أو عناصر بوابة مع أخرى.

---

## 2. البنية المعمارية لنظام الثيم

نظام الثيم يعمل على **ثلاث طبقات** متكاملة:

### 2.1 الطبقة الأولى — المتغيرات العامة (CSS Custom Properties)

ملف `client/src/index.css` يحتوي على جميع المتغيرات العامة المشتركة بين البوابات، مقسمة إلى فئات:

| الفئة | عدد المتغيرات | الوصف |
|-------|---------------|-------|
| ألوان النظام (shadcn) | 26 متغير | primary, secondary, accent, muted, destructive, card, popover, sidebar |
| ألوان العلامة التجارية | 11 متغير | brand-primary (5 درجات), brand-secondary (3), brand-accent (3) |
| ألوان البوابات | 12 متغير | mahfal (5), souq (3), nasaq (3), admin (3) |
| ألوان الحالات | 8 متغيرات | success, error, warning, info (لون + خلفية لكل حالة) |
| التدرجات اللونية | 12 تدرج | mahfal, nasaq, souq, gold, glass, mesh, dark-glass |
| المسافات | 7 متغيرات | من xs (0.25rem) إلى 3xl (4rem) |
| الاستدارة | 9 متغيرات | من xs (4px) إلى full (9999px) |
| الخطوط | 3 عائلات + 10 أحجام | primary, english, mono + من xs إلى 6xl |
| الظلال | 15 مستوى | من shadow-0 إلى shadow-7 + ظلال خاصة |
| الحركات | 9 متغيرات | سرعات (5) + منحنيات (6) |
| الزجاج (Glass) | 5 متغيرات | bg, bg-heavy, border, blur, blur-heavy |
| الحاوية | 3 متغيرات | max-width, padding (mobile/tablet/desktop) |
| الحدود | 4 متغيرات | hairline (0.5px) إلى thick (2px) |

### 2.2 الطبقة الثانية — ملفات الثيم لكل بوابة (TypeScript Objects)

كل بوابة لها ملف ثيم مستقل في `client/src/themes/`:

| الملف | البوابة | اللون الأساسي | الفلسفة |
|-------|---------|---------------|---------|
| `mahfal.theme.ts` | محفل | بنفسجي فاخر `#8B5CF6` | أنيق، عصري، غير تقليدي |
| `mahfal-theme.ts` | محفل (مبسط) | عنابي `#8B1538` | ThemeConfig للـ Provider |
| `nasaq.theme.ts` | نسق | وردي-بنفسجي `#EC4899` | جذاب، مريح للعين |
| `nasaq-theme.ts` | نسق (مبسط) | بنفسجي `#8B5CF6` | ThemeConfig للـ Provider |
| `marketplace.theme.ts` | السوق | برتقالي `#F59E0B` | نشط، تجاري، محفّز |
| `admin.theme.ts` | الإدارة | أزرق `#3B82F6` | محايد، احترافي |
| `admin-theme.ts` | الإدارة (مبسط) | أزرق داكن | ThemeConfig للـ Provider |
| `neutral-theme.ts` | محايد | رمادي `#1F2937` | لصفحات التوجيه والدخول |

### 2.3 الطبقة الثالثة — مزوّد الثيم (ThemeProvider)

مكون `ThemeProvider.tsx` يقوم بـ:
1. اكتشاف البوابة الحالية من المسار (URL path)
2. تحميل ملف الثيم المناسب
3. تطبيق المتغيرات على `document.documentElement` عبر `style.setProperty`
4. إضافة class `portal-{name}` على `<body>`
5. توفير `usePortalTheme()` hook للمكونات

---

## 3. لوحة الألوان التفصيلية

### 3.1 بوابة محفل — الهوية العنابية الفاخرة

محفل يستخدم هوية عنابية-ذهبية تعكس الفخامة والأناقة في عالم المناسبات.

| الدور | المتغير | القيمة OKLCH | القيمة HEX التقريبية | الاستخدام |
|-------|---------|-------------|---------------------|-----------|
| الأساسي | `--mahfal-primary` | `oklch(0.42 0.16 15)` | `#8B1538` | Header, أزرار رئيسية, عناصر التمييز |
| الثانوي | `--mahfal-secondary` | `oklch(0.50 0.14 20)` | `#A91D42` | خلفيات متدرجة, عناصر ثانوية |
| التمييز | `--mahfal-accent` | `oklch(0.78 0.12 75)` | `#D4A853` | عناوين مميزة, أيقونات ذهبية |
| الذهبي | `--mahfal-gold` | `oklch(0.80 0.12 85)` | `#D4B060` | شارات VIP, عناصر فاخرة |
| لمعان ذهبي | `--mahfal-gold-shimmer` | `oklch(0.88 0.08 85)` | `#E8D090` | تأثيرات لمعان |

**التدرجات اللونية لمحفل:**

```css
--gradient-mahfal: linear-gradient(135deg, 
  oklch(0.42 0.16 15 / 0.7),   /* عنابي */
  oklch(0.50 0.14 20 / 0.6),   /* عنابي فاتح */
  oklch(0.78 0.12 75 / 0.5)    /* ذهبي */
);

--gradient-mahfal-subtle: linear-gradient(135deg, 
  oklch(0.98 0.005 15),         /* عنابي شفاف جداً */
  oklch(0.97 0.008 20),
  oklch(0.98 0.005 75)
);

--gradient-gold: linear-gradient(135deg, 
  oklch(0.78 0.14 75),          /* ذهبي */
  oklch(0.84 0.10 85),          /* ذهبي فاتح */
  oklch(0.78 0.14 75)
);

--gradient-gold-shimmer: linear-gradient(105deg, 
  oklch(0.78 0.14 75),
  oklch(0.88 0.08 85),
  oklch(0.92 0.04 85),          /* لمعان */
  oklch(0.88 0.08 85),
  oklch(0.78 0.14 75)
);
```

**ملف الثيم التفصيلي (`mahfal.theme.ts`)** يحتوي على تعريفات إضافية:

```typescript
colors: {
  primary: { gradient: "linear-gradient(135deg, #8B5CF6, #A78BFA)", solid: "#8B5CF6", light: "#A78BFA", dark: "#7C3AED" },
  secondary: { gradient: "linear-gradient(135deg, #EC4899, #F472B6)", solid: "#EC4899", light: "#F472B6", dark: "#DB2777" },
  accent: { gradient: "radial-gradient(circle, #F59E0B, #FBBF24)", solid: "#F59E0B", light: "#FBBF24", dark: "#D97706" },
  background: { primary: "#FFFFFF", secondary: "#FAFAFA", tertiary: "#F5F5F5" },
  text: { primary: "#1F2937", secondary: "#6B7280", tertiary: "#9CA3AF", inverse: "#FFFFFF" },
}
```

### 3.2 بوابة نسق — الهوية الوردية-البنفسجية المريحة

نسق يستخدم تدرج وردي-بنفسجي مبتكر مريح للعين، مصمم لجذب الموردين وتشجيعهم على التسجيل.

| الدور | المتغير | القيمة OKLCH | القيمة HEX التقريبية | الاستخدام |
|-------|---------|-------------|---------------------|-----------|
| الأساسي | `--nasaq-primary` | `oklch(0.56 0.16 250)` | `#6366F1` | Header, أزرار, عناصر التمييز |
| الثانوي | `--nasaq-secondary` | `oklch(0.50 0.14 240)` | `#4F46E5` | خلفيات, عناصر ثانوية |
| التمييز | `--nasaq-accent` | `oklch(0.68 0.12 260)` | `#818CF8` | عناصر تفاعلية |

**التدرجات اللونية لنسق:**

```css
--gradient-nasaq: linear-gradient(135deg, 
  oklch(0.56 0.16 250 / 0.7),
  oklch(0.50 0.14 240 / 0.6),
  oklch(0.68 0.12 260 / 0.5)
);

/* Conic Gradient مبتكر (من ملف nasaq.theme.ts) */
primary.gradient: "conic-gradient(from 45deg, #EC4899 0%, #A855F7 50%, #EC4899 100%)"
```

> **المرجع الرسمي لهوية نسق:** [getnasaq.com/nasaq?locale=ar](https://getnasaq.com/nasaq?locale=ar) — يجب أن تتطابق جميع العناصر المرئية مع هذا المرجع.

### 3.3 بوابة السوق — الهوية البرتقالية النابضة

| الدور | المتغير | القيمة OKLCH | القيمة HEX التقريبية | الاستخدام |
|-------|---------|-------------|---------------------|-----------|
| الأساسي | `--souq-primary` | `oklch(0.62 0.18 285)` | `#7C3AED` | Header, أزرار |
| الثانوي | `--souq-secondary` | `oklch(0.56 0.16 300)` | `#6D28D9` | خلفيات |
| التمييز | `--souq-accent` | `oklch(0.72 0.14 285)` | `#A78BFA` | عناصر تفاعلية |

**ملف الثيم التفصيلي (`marketplace.theme.ts`):**

```typescript
colors: {
  primary: { gradient: "linear-gradient(135deg, #F59E0B, #FBBF24)", solid: "#F59E0B" },
  secondary: { gradient: "linear-gradient(90deg, #EF4444, #F87171)", solid: "#EF4444" },
  background: { secondary: "#FFFBF5", tertiary: "#FFF7ED" },  // برتقالي فاتح جداً
}
```

### 3.4 بوابة الإدارة — الهوية الزرقاء المحايدة

| الدور | المتغير | القيمة OKLCH | القيمة HEX التقريبية | الاستخدام |
|-------|---------|-------------|---------------------|-----------|
| الأساسي | `--admin-primary` | `oklch(0.52 0.16 250)` | `#3B82F6` | Sidebar, أزرار |
| الثانوي | `--admin-secondary` | `oklch(0.50 0.02 250)` | `#6B7280` | عناصر ثانوية |
| التمييز | `--admin-accent` | `oklch(0.62 0.16 160)` | `#10B981` | مؤشرات النجاح |

### 3.5 ألوان الحالات (مشتركة بين جميع البوابات)

| الحالة | اللون | الخلفية | الاستخدام |
|--------|-------|---------|-----------|
| نجاح | `oklch(0.62 0.18 155)` | `oklch(0.96 0.04 155)` | عمليات ناجحة, تأكيدات |
| خطأ | `oklch(0.58 0.22 25)` | `oklch(0.96 0.04 25)` | أخطاء, تحذيرات حرجة |
| تحذير | `oklch(0.78 0.14 75)` | `oklch(0.97 0.04 75)` | تنبيهات, معلومات مهمة |
| معلومات | `oklch(0.56 0.18 250)` | `oklch(0.96 0.04 250)` | إرشادات, نصائح |

### 3.6 الوضع الداكن (Dark Mode)

النظام يدعم الوضع الداكن بشكل كامل مع تعديلات لكل بوابة:

```css
.dark {
  --background: oklch(0.11 0.015 285);
  --foreground: oklch(0.94 0.005 285);
  --card: oklch(0.14 0.018 285);
  --primary: oklch(0.66 0.20 285);        /* أفتح من الوضع الفاتح */
  --border: oklch(0.22 0.015 285);
  --glass-bg: oklch(0.14 0.018 285 / 0.75);
}

/* تعديلات خاصة لكل بوابة في الوضع الداكن */
.dark.theme-nasaq  { --primary: oklch(0.72 0.18 340); }
.dark.theme-souq   { --primary: oklch(0.80 0.14 65); }
.dark.theme-admin  { --primary: oklch(0.64 0.14 250); }
```

---

## 4. نظام الخطوط (Typography)

### 4.1 عائلات الخطوط

| العائلة | المتغير | الاستخدام | التحميل |
|---------|---------|-----------|---------|
| **IBM Plex Sans Arabic** | `--font-family-primary` | النصوص العربية الرئيسية | Google Fonts (300-700) |
| **Inter** | `--font-family-english` | النصوص الإنجليزية | Google Fonts (300-700) |
| **Fira Code** | `--font-family-mono` | الأكواد والأرقام التقنية | النظام |

تحميل الخطوط في `client/index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
```

### 4.2 سلم الأحجام

| المستوى | المتغير | الحجم | الاستخدام |
|---------|---------|-------|-----------|
| xs | `--font-size-xs` | 0.75rem (12px) | تسميات صغيرة, شارات |
| sm | `--font-size-sm` | 0.875rem (14px) | نصوص ثانوية, تلميحات |
| base | `--font-size-base` | 1rem (16px) | النص الأساسي |
| lg | `--font-size-lg` | 1.25rem (20px) | عناوين فرعية |
| xl | `--font-size-xl` | 1.5rem (24px) | h5 |
| 2xl | `--font-size-2xl` | 1.875rem (30px) | h3 |
| 3xl | `--font-size-3xl` | 2.25rem (36px) | h2 |
| 4xl | `--font-size-4xl` | 3rem (48px) | h1 |
| 5xl | `--font-size-5xl` | 3.75rem (60px) | عناوين Hero |
| 6xl | `--font-size-6xl` | 4.5rem (72px) | عناوين Landing |

### 4.3 إعدادات الطباعة

```css
body {
  direction: rtl;
  font-family: var(--font-family-primary);
  letter-spacing: -0.01em;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1-h6 {
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.15;
}
```

---

## 5. نظام الظلال (Shadows)

النظام يستخدم **8 مستويات** من الظلال العامة بالإضافة إلى ظلال خاصة بالعلامة التجارية:

### 5.1 الظلال العامة

| المستوى | المتغير | القيمة | الاستخدام |
|---------|---------|--------|-----------|
| 0 | `--shadow-0` | none | بدون ظل |
| 1 | `--shadow-1` | `0 1px 3px ... 0.04` | بطاقات ساكنة |
| 2 | `--shadow-2` | `0 4px 12px ... 0.06` | بطاقات مرفوعة |
| 3 | `--shadow-3` | `0 8px 24px ... 0.08` | عناصر تفاعلية |
| 4 | `--shadow-4` | `0 16px 40px ... 0.10` | hover على البطاقات |
| 5 | `--shadow-5` | `0 24px 56px ... 0.14` | نوافذ منبثقة |
| 6 | `--shadow-6` | `0 32px 72px ... 0.18` | modals |
| 7 | `--shadow-7` | `0 48px 100px ... 0.22` | عناصر عائمة كبيرة |

### 5.2 الظلال الخاصة

| الظل | المتغير | الاستخدام |
|------|---------|-----------|
| Primary | `--shadow-primary` | أزرار رئيسية, عناصر مميزة |
| Primary LG | `--shadow-primary-lg` | hover على الأزرار الرئيسية |
| Secondary | `--shadow-secondary` | عناصر ثانوية مميزة |
| Accent | `--shadow-accent` | عناصر التمييز |
| Gold | `--shadow-gold` | عناصر ذهبية فاخرة |
| Inner Soft | `--shadow-inner-soft` | ظل داخلي ناعم |
| Inner Glow | `--shadow-inner-glow` | توهج داخلي (glass) |

جميع الظلال تستخدم لون العلامة التجارية `oklch(0.54 0.24 285)` بشفافية متدرجة، مما يعطي انسجاماً لونياً بدلاً من الظلال الرمادية التقليدية.

---

## 6. نظام المسافات والاستدارة

### 6.1 المسافات

| المستوى | المتغير | القيمة | البكسل |
|---------|---------|--------|--------|
| xs | `--spacing-xs` | 0.25rem | 4px |
| sm | `--spacing-sm` | 0.5rem | 8px |
| md | `--spacing-md` | 1rem | 16px |
| lg | `--spacing-lg` | 1.5rem | 24px |
| xl | `--spacing-xl` | 2rem | 32px |
| 2xl | `--spacing-2xl` | 3rem | 48px |
| 3xl | `--spacing-3xl` | 4rem | 64px |

### 6.2 الاستدارة

| المستوى | المتغير | القيمة | الاستخدام |
|---------|---------|--------|-----------|
| xs | `--radius-xs` | 4px | عناصر صغيرة جداً |
| sm | `--radius-sm` | 6px | شارات, أزرار صغيرة |
| md | `--radius-md` | 10px | حقول الإدخال, بطاقات صغيرة |
| lg | `--radius-lg` | 14px | بطاقات, أزرار رئيسية |
| xl | `--radius-xl` | 20px | بطاقات كبيرة, نوافذ |
| 2xl | `--radius-2xl` | 28px | عناصر مميزة |
| 3xl | `--radius-3xl` | 36px | عناصر Hero |
| full | `--radius-full` | 9999px | دوائر, شارات مستديرة |

---

## 7. نظام البطاقات (Cards)

النظام يوفر **7 أنواع** من البطاقات المعرّفة مسبقاً:

### 7.1 أنواع البطاقات

| النوع | الفئة CSS | الخصائص | الاستخدام |
|-------|-----------|---------|-----------|
| **Standard** | `.card-standard` | حدود رقيقة + shadow-1 + hover:shadow-2 | بطاقات المحتوى العامة |
| **Hover** | `.card-hover` | بدون حدود + shadow-2 + hover:translateY(-4px) + gradient overlay | بطاقات تفاعلية بارزة |
| **Compact** | `.card-compact` | padding صغير + shadow-1 | قوائم, عناصر مضغوطة |
| **Spacious** | `.card-spacious` | padding كبير + radius-xl + shadow-2 | أقسام رئيسية |
| **Gradient** | `.card-gradient` | خلفية gradient + نص أبيض + shimmer effect | بطاقات CTA, عروض مميزة |
| **Glass** | `.card-glass` | backdrop-filter:blur(20px) + شفافية | عناصر فوق صور, overlays |
| **Fixed Height** | `.card-fixed-height` | height:fit-content | منع التمدد غير المرغوب |

### 7.2 تأثيرات البطاقات

```css
/* Standard: توهج داخلي عند hover */
.card-standard:hover::after { opacity: 1; /* inner glow */ }

/* Hover: رفع + gradient overlay شفاف */
.card-hover:hover { transform: translateY(-4px); box-shadow: var(--shadow-4); }
.card-hover:hover::before { opacity: 0.03; /* gradient overlay */ }

/* Gradient: تأثير shimmer متحرك */
.card-gradient:hover::before { left: 100%; /* shimmer sweep */ }
```

---

## 8. نظام الأزرار (Buttons)

### 8.1 أنواع الأزرار

| النوع | الفئة CSS | المظهر | الاستخدام |
|-------|-----------|--------|-----------|
| **Primary** | `.btn-primary` | gradient + ظل + shimmer | الإجراء الرئيسي (حجز, إنشاء) |
| **Secondary** | `.btn-secondary` | شفاف + حدود ملونة | إجراءات ثانوية (إلغاء, تعديل) |
| **Ghost** | `.btn-ghost` | شفاف بالكامل | إجراءات خفيفة (إغلاق, تنقل) |
| **Gold** | `.btn-gold` | تدرج ذهبي + shimmer مستمر | عناصر VIP, ترقية |

### 8.2 تأثيرات الأزرار

```css
/* Primary: رفع + shimmer عند hover, ضغط عند active */
.btn-primary:hover { transform: translateY(-2px); box-shadow: var(--shadow-primary-lg); }
.btn-primary:active { transform: translateY(0) scale(0.98); }

/* Secondary: خلفية شفافة + ring عند hover */
.btn-secondary:hover { background: oklch(0.54 0.24 285 / 0.06); box-shadow: 0 0 0 4px oklch(0.54 0.24 285 / 0.06); }

/* Gold: shimmer مستمر (animation: goldShimmer 3s infinite) */
.btn-gold::before { animation: goldShimmer 3s ease-in-out infinite; }
```

---

## 9. تأثيرات الزجاج (Glass Morphism)

النظام يوفر 3 مستويات من تأثير الزجاج:

| المستوى | الفئة CSS | الشفافية | الضبابية | الاستخدام |
|---------|-----------|----------|----------|-----------|
| عادي | `.glass` | 65% | 20px | headers, overlays |
| ثقيل | `.glass-heavy` | 82% | 40px | modals, sidebars |
| ملوّن | `.glass-tinted` | 5% (primary) | 20px | عناصر مميزة |

```css
.glass {
  background: var(--glass-bg);           /* oklch(1 0 0 / 0.65) */
  backdrop-filter: blur(var(--glass-blur)); /* 20px */
  border: var(--border-hairline) solid var(--glass-border);
  box-shadow: var(--shadow-inner-glow);
}
```

---

## 10. نظام الحركات والأنيميشن

### 10.1 سرعات الانتقال

| السرعة | المتغير | القيمة | الاستخدام |
|--------|---------|--------|-----------|
| سريع | `--transition-fast` | 120ms | hover بسيط, toggle |
| عادي | `--transition-base` | 200ms | أزرار, روابط |
| بطيء | `--transition-slow` | 350ms | بطاقات, عناصر كبيرة |
| أبطأ | `--transition-slower` | 500ms | modals, sidebars |
| الأبطأ | `--transition-slowest` | 800ms | انتقالات صفحات |

### 10.2 منحنيات الحركة

| المنحنى | المتغير | القيمة | الاستخدام |
|---------|---------|--------|-----------|
| ease-in | `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | خروج |
| ease-out | `--ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | دخول |
| ease-in-out | `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | انتقال عام |
| bounce | `--ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | ارتداد (أزرار) |
| elastic | `--ease-elastic` | `cubic-bezier(0.175, 0.885, 0.32, 1.275)` | مرونة (scale) |
| **luxury** | `--ease-luxury` | `cubic-bezier(0.22, 1, 0.36, 1)` | **الافتراضي** — حركة فاخرة |

> **ملاحظة:** `--ease-luxury` هو المنحنى الافتراضي المستخدم في جميع عناصر المنصة. يعطي إحساساً بالسلاسة والفخامة.

### 10.3 الأنيميشن المعرّفة

| الاسم | الفئة CSS | الوصف | المدة |
|-------|-----------|-------|-------|
| fadeIn | `.animate-fade-in` | ظهور تدريجي | 350ms |
| slideUp | `.animate-slide-up` | انزلاق من الأسفل | 450ms |
| slideDown | `.animate-slide-down` | انزلاق من الأعلى | 450ms |
| slideRight | `.animate-slide-right` | انزلاق من اليسار | 450ms |
| scaleIn | `.animate-scale-in` | تكبير مع ظهور | 350ms (elastic) |
| float | `.animate-float` | طفو مستمر | 6s (infinite) |
| pulseGlow | `.animate-pulse-glow` | نبض توهج | 3s (infinite) |
| reveal | `.animate-reveal` | كشف مع blur | 600ms |
| blurIn | `.animate-blur-in` | إزالة ضبابية | 500ms |
| shimmer | `.shimmer` | لمعان متحرك | 2s (infinite) |
| shimmerGold | `.shimmer-gold` | لمعان ذهبي | 3s (infinite) |

### 10.4 تأخير متسلسل (Stagger)

```css
.stagger-1 { animation-delay: 50ms; }
.stagger-2 { animation-delay: 100ms; }
.stagger-3 { animation-delay: 150ms; }
.stagger-4 { animation-delay: 200ms; }
.stagger-5 { animation-delay: 250ms; }
.stagger-6 { animation-delay: 300ms; }
```

### 10.5 تأثيرات التفاعل

| التأثير | الفئة CSS | الوصف |
|---------|-----------|-------|
| ضغط | `.press-effect` | `scale(0.97)` عند active |
| رفع | `.hover-lift` | `translateY(-4px)` + shadow-4 |
| توهج | `.hover-glow` | shadow-primary عند hover |
| تكبير | `.hover-scale` | `scale(1.02)` عند hover |
| حدود متوهجة | `.hover-border-glow` | border + ring glow عند hover |

---

## 11. الخلفيات والأنماط

| النمط | الفئة CSS | الوصف |
|-------|-----------|-------|
| شبكة | `.bg-mesh` | gradient-mesh (3 طبقات radial) |
| ضوضاء | `.bg-noise` | SVG fractalNoise (شفافية 3%) |
| نقاط | `.bg-dots` | نقاط متكررة (24px) |
| خطوط | `.bg-grid` | شبكة خطوط (40px) |

---

## 12. النصوص المتدرجة والتوهج

| التأثير | الفئة CSS | الوصف |
|---------|-----------|-------|
| تدرج أساسي | `.text-gradient` | brand-primary → brand-primary-light |
| تدرج العلامة | `.text-brand-gradient` | gradient-mahfal |
| تدرج Hero | `.text-hero-gradient` | بنفسجي → وردي → فوشيا |
| تدرج ذهبي | `.text-gold-gradient` | gradient-gold |
| توهج | `.text-glow` | ظل نصي بنفسجي |
| توهج ذهبي | `.text-glow-gold` | ظل نصي ذهبي |

---

## 13. الفواصل (Dividers)

| النوع | الفئة CSS | الوصف |
|-------|-----------|-------|
| عادي | `.divider` | خط شفاف → border → شفاف |
| متدرج | `.divider-gradient` | شفاف → بنفسجي → وردي → شفاف |
| ذهبي | `.divider-gold` | شفاف → ذهبي → شفاف |

---

## 14. الشارات (Badges)

| النوع | الفئة CSS | المظهر |
|-------|-----------|--------|
| فاخر | `.badge-luxury` | خلفية بنفسجية شفافة + حدود |
| ذهبي | `.badge-gold` | خلفية ذهبية شفافة + حدود |

---

## 15. التخطيط المتجاوب (Responsive Layout)

### 15.1 الحاوية

```css
.container {
  max-width: var(--container-max-width);  /* 1200px */
  padding: var(--container-padding-mobile);   /* 1rem */
  /* tablet: 1.5rem, desktop: 2rem */
}
```

### 15.2 الشبكات المتجاوبة

| الفئة | الهاتف | التابلت | سطح المكتب |
|-------|--------|---------|------------|
| `.grid-responsive` | 1 عمود | 2 أعمدة | 3 أعمدة |
| `.grid-responsive-4` | 1 عمود | 2 أعمدة | 4 أعمدة |

### 15.3 المسافات المتجاوبة للأقسام

| الفئة | الهاتف | التابلت | سطح المكتب |
|-------|--------|---------|------------|
| `.section-spacing-sm` | 2rem | 3rem | 4rem |
| `.section-spacing` | 3rem | 4rem | 6rem |
| `.section-spacing-lg` | 4rem | 6rem | 8rem |

### 15.4 نقاط التوقف (Breakpoints)

| الاسم | القيمة | الاستخدام |
|-------|--------|-----------|
| xs | 320px | هواتف صغيرة |
| sm | 640px | هواتف كبيرة |
| md | 768px | تابلت |
| lg | 1024px | لابتوب |
| xl | 1280px | شاشات كبيرة |
| 2xl | 1536px | شاشات عريضة |

---

## 16. إمكانية الوصول (Accessibility)

النظام يراعي إمكانية الوصول من خلال:

**تقليل الحركة:** عند تفعيل `prefers-reduced-motion: reduce`، يتم إلغاء جميع الأنيميشن والانتقالات.

**التباين العالي:** عند تفعيل `prefers-contrast: high`، يتم تعزيز ألوان الحدود لتكون أكثر وضوحاً.

**عناصر إضافية:**

```css
.skip-link       /* رابط تخطي للمحتوى الرئيسي */
.focus-ring      /* حلقة تركيز مرئية */
.sr-only         /* عناصر مخفية بصرياً للقارئات */
.safe-area-top   /* مسافة أمان للأجهزة ذات النتوء */
.safe-area-bottom
```

---

## 17. المكونات المرئية

### 17.1 الرؤوس (Headers)

كل بوابة لها Header مستقل بهويتها:

| المكون | البوابة | اللون | الارتفاع | الخصائص |
|--------|---------|-------|----------|---------|
| `MahfalHeader` | محفل | عنابي gradient | 64px | شعار + تنقل + إشعارات + حساب |
| `NasaqHeader` | نسق | بنفسجي gradient | 64px | شعار + تنقل + إشعارات + حساب |
| `SouqHeader` | السوق | بنفسجي gradient | 64px | شعار + بحث + تنقل + حساب |

### 17.2 التذييلات (Footers)

| المكون | البوابة | الخصائص |
|--------|---------|---------|
| `MahfalFooter` | محفل | 4 أعمدة: عن المنصة + روابط + تواصل + اجتماعي |
| `NasaqFooter` | نسق | حقوق + إشارة لنسق كمشغّل |
| `SouqFooter` | السوق | حقوق + إشارة لنسق كمشغّل |
| `UnifiedFooter` | مشترك | footer موحد للصفحات العامة |

> **قاعدة:** التذييل يقتصر على معلومات الحقوق + إشارة ناعمة لنسق كمشغّل. لا أدوات تحكم في التذييل.

### 17.3 الشعارات

| الشعار | الملف | الاستخدام |
|--------|-------|-----------|
| محفل (ملون) | `/mahfal-logo.png` | Header, صفحات عامة |
| محفل (ملون بديل) | `/mahfal-logo-color.png` | بطاقات, عناصر مميزة |
| محفل (أبيض) | `/mahfal-logo-white.png` | على خلفيات داكنة |
| نسق | `/nasaq-logo.png` | Header نسق |
| نسق (أبيض) | `/nasaq-logo-white.png` | على خلفيات داكنة |
| نسق (رسمي CDN) | `cdn.manus.space/.../nasaq-logo-official-*.png` | الاستخدام الرسمي |
| السوق | `/souq-logo.png` | Header السوق |

> **قاعدة:** على البطاقات والأزرار ذات الخلفية الملونة، يُستخدم الشعار الأبيض دائماً.

### 17.4 الأيقونات

المنصة تستخدم مكتبة **Lucide React** حصرياً للأيقونات. القواعد:
- أيقونات أحادية اللون فقط (تتبع لون النص)
- لا أيقونات ملونة أو emojis في الواجهة
- الحجم الافتراضي: 20px (بطاقات), 24px (أزرار), 16px (شارات)

---

## 18. مكونات UI الأساسية (shadcn/ui)

المنصة تستخدم **53 مكون** من shadcn/ui مخصصة بالثيم:

| الفئة | المكونات |
|-------|----------|
| الإدخال | button, input, textarea, select, checkbox, radio-group, switch, slider, calendar, input-otp, arabic-number-input |
| العرض | card, badge, avatar, progress, skeleton, separator, aspect-ratio, table, carousel |
| التنقل | tabs, navigation-menu, breadcrumb, pagination, menubar, sidebar |
| التراكب | dialog, sheet, drawer, popover, tooltip, hover-card, dropdown-menu, context-menu, alert-dialog, command |
| الإشعارات | alert, sonner (toast) |
| التخطيط | accordion, collapsible, resizable, scroll-area |
| الرسوم | chart |
| المساعدة | form, field, label, toggle, toggle-group, button-group, input-group, kbd, spinner, empty, item |

---

## 19. نظام Z-Index

| الطبقة | القيمة | الاستخدام |
|--------|--------|-----------|
| base | 0 | المحتوى العادي |
| dropdown | 1000 | قوائم منسدلة |
| sticky | 1100 | عناصر لاصقة |
| fixed | 1200 | Headers ثابتة |
| modalBackdrop | 1300 | خلفية النوافذ |
| modal | 1400 | نوافذ حوار |
| popover | 1500 | عناصر منبثقة |
| tooltip | 1600 | تلميحات |

---

## 20. قواعد التصميم الملزمة

### 20.1 الفصل المطلق بين الهويات

- **محفل** = عنابي/ذهبي — لا يُستخدم أي لون من نسق أو السوق
- **نسق** = وردي/بنفسجي — هوية مستقلة تماماً عن محفل
- **السوق** = برتقالي/بنفسجي — هوية تجارية منفصلة
- **الإدارة** = أزرق/رمادي — محايد واحترافي

### 20.2 قواعد الحجم والكثافة

- **محفل:** عناصر مضغوطة (compact) — البطاقات والأزرار بحجم صغير يعطي المستخدم إحساس بالسيطرة على المحتوى
- **نسق:** عناصر متوازنة — جذابة بصرياً لتشجيع التسجيل
- **الإدارة:** كثافة عالية — أقل استدارة (`0.5rem` بدلاً من `0.75rem`)

### 20.3 قواعد الشعار

- الشعار واضح وبارز في كل بوابة
- على الخلفيات الملونة: شعار أبيض
- تطبيق مبتكر وأنيق للشعار — لا عرض بسيط

### 20.4 قواعد التذييل

- حقوق النشر فقط
- إشارة ناعمة لنسق كمشغّل في جميع البوابات
- لا أدوات تحكم في التذييل

### 20.5 قواعد الخط

- خطوط أنيقة وراقية فقط
- لا خطوط "كئيبة" أو عادية
- IBM Plex Sans Arabic كخط أساسي عربي

---

## 21. ملخص الملفات

| الملف | المسار | الوصف |
|-------|--------|-------|
| index.css | `client/src/index.css` | **المرجع الموحّد** — جميع المتغيرات والمكونات والأنيميشن |
| mahfal.theme.ts | `client/src/themes/mahfal.theme.ts` | ثيم محفل التفصيلي (414 سطر) |
| mahfal-theme.ts | `client/src/themes/mahfal-theme.ts` | ThemeConfig مبسط لمحفل |
| nasaq.theme.ts | `client/src/themes/nasaq.theme.ts` | ثيم نسق التفصيلي |
| nasaq-theme.ts | `client/src/themes/nasaq-theme.ts` | ThemeConfig مبسط لنسق |
| marketplace.theme.ts | `client/src/themes/marketplace.theme.ts` | ثيم السوق التفصيلي |
| admin.theme.ts | `client/src/themes/admin.theme.ts` | ثيم الإدارة التفصيلي |
| admin-theme.ts | `client/src/themes/admin-theme.ts` | ThemeConfig مبسط للإدارة |
| neutral-theme.ts | `client/src/themes/neutral-theme.ts` | ثيم محايد للتوجيه |
| types.ts | `client/src/themes/types.ts` | تعريفات TypeScript |
| ThemeProvider.tsx | `client/src/themes/ThemeProvider.tsx` | مزوّد الثيم |
| ThemeContext.tsx | `client/src/contexts/ThemeContext.tsx` | سياق الثيم (legacy) |
| index.html | `client/index.html` | تحميل الخطوط |

---

*هذه الوثيقة هي المرجع الموحّد لنظام الثيم في منصة محفل. أي تعديل على التصميم يجب أن ينطلق من هذه الوثيقة ويُحدّث فيها.*
