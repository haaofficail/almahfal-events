# 📱 دليل المكونات Responsive - Responsive Components Guide

## 🎯 الهدف

هذا الدليل يوفر مكونات جاهزة تضمن:
- ✅ توافق كامل على جميع الأجهزة (جوال، تابلت، كمبيوتر)
- ✅ منع تمدد الكروت بشكل غير مرغوب
- ✅ صور بدون تشويه
- ✅ Grid مرن يتكيف تلقائياً
- ✅ توحيد التصميم عبر الموقع

---

## 📦 المكونات المتاحة

### 1. ResponsiveGrid - شبكة مرنة

#### الاستخدام الأساسي

```tsx
import { ResponsiveGrid, ThreeColumnGrid } from "@/components/responsive";

// Grid بثلاثة أعمدة (الأكثر شيوعاً)
<ThreeColumnGrid gap="md">
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
  <Card>محتوى 3</Card>
</ThreeColumnGrid>

// Grid مخصص
<ResponsiveGrid cols={4} gap="lg">
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
  <Card>محتوى 3</Card>
  <Card>محتوى 4</Card>
</ResponsiveGrid>
```

#### الخيارات المتاحة

| الخاصية | النوع | القيمة الافتراضية | الوصف |
|---------|------|-------------------|-------|
| `cols` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | عدد الأعمدة على الشاشات الكبيرة |
| `gap` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | المسافة بين العناصر |
| `className` | `string` | `""` | CSS classes إضافية |

#### المكونات الجاهزة

```tsx
import { TwoColumnGrid, ThreeColumnGrid, FourColumnGrid } from "@/components/responsive";

// عمودين
<TwoColumnGrid>
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
</TwoColumnGrid>

// ثلاثة أعمدة (الأكثر شيوعاً)
<ThreeColumnGrid>
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
  <Card>محتوى 3</Card>
</ThreeColumnGrid>

// أربعة أعمدة
<FourColumnGrid>
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
  <Card>محتوى 3</Card>
  <Card>محتوى 4</Card>
</FourColumnGrid>
```

#### سلوك الشاشات

| حجم الشاشة | عمودين | ثلاثة أعمدة | أربعة أعمدة |
|------------|--------|-------------|-------------|
| جوال (< 640px) | 1 عمود | 1 عمود | 1 عمود |
| تابلت (640-1023px) | 2 عمود | 2 عمود | 2 عمود |
| كمبيوتر (≥ 1024px) | 2 عمود | 3 أعمدة | 4 أعمدة |

---

### 2. ResponsiveCard - بطاقة مرنة

#### الاستخدام الأساسي

```tsx
import { ResponsiveCard, StandardCard, CompactCard } from "@/components/responsive";

// بطاقة قياسية
<StandardCard>
  <h3>عنوان البطاقة</h3>
  <p>محتوى البطاقة</p>
</StandardCard>

// بطاقة تفاعلية (hover effect)
<StandardCard interactive>
  <h3>عنوان البطاقة</h3>
  <p>محتوى البطاقة</p>
</StandardCard>

// بطاقة قابلة للنقر
<StandardCard interactive onClick={() => console.log("تم النقر")}>
  <h3>عنوان البطاقة</h3>
  <p>محتوى البطاقة</p>
</StandardCard>
```

#### الخيارات المتاحة

| الخاصية | النوع | القيمة الافتراضية | الوصف |
|---------|------|-------------------|-------|
| `variant` | `"compact" \| "standard" \| "spacious"` | `"standard"` | حجم البطاقة |
| `interactive` | `boolean` | `false` | تفعيل hover effect |
| `fixedHeight` | `boolean` | `true` | منع تمدد البطاقة |
| `className` | `string` | `""` | CSS classes إضافية |
| `onClick` | `() => void` | - | دالة عند النقر |

#### المكونات الجاهزة

```tsx
import { CompactCard, StandardCard, SpaciousCard } from "@/components/responsive";

// بطاقة مضغوطة (للقوائم الكثيفة)
<CompactCard>
  <div className="flex items-center gap-2">
    <Icon />
    <span>محتوى مضغوط</span>
  </div>
</CompactCard>

// بطاقة قياسية (الأكثر شيوعاً)
<StandardCard interactive>
  <h3 className="text-lg font-semibold mb-2">عنوان</h3>
  <p className="text-muted-foreground">وصف البطاقة</p>
</StandardCard>

// بطاقة واسعة (للمحتوى الغني)
<SpaciousCard>
  <h2 className="text-2xl font-bold mb-4">عنوان كبير</h2>
  <p className="mb-4">محتوى غني بالتفاصيل</p>
  <button className="btn-primary">إجراء</button>
</SpaciousCard>
```

#### أحجام Padding

| Variant | جوال | كمبيوتر |
|---------|------|---------|
| `compact` | 12px | 12px |
| `standard` | 16px | 20px |
| `spacious` | 24px | 32px |

---

### 3. ResponsiveImage - صورة مرنة

#### الاستخدام الأساسي

```tsx
import { ResponsiveImage, SquareImage, VideoImage } from "@/components/responsive";

// صورة مربعة (1:1)
<SquareImage 
  src="/image.jpg" 
  alt="وصف الصورة"
  fit="cover"
/>

// صورة بنسبة الفيديو (16:9)
<VideoImage 
  src="/banner.jpg" 
  alt="بانر"
/>

// صورة مخصصة
<ResponsiveImage 
  src="/photo.jpg" 
  alt="صورة"
  aspect="portrait"
  fit="contain"
/>
```

#### الخيارات المتاحة

| الخاصية | النوع | القيمة الافتراضية | الوصف |
|---------|------|-------------------|-------|
| `aspect` | `"square" \| "video" \| "portrait" \| "auto"` | `"auto"` | نسبة العرض إلى الارتفاع |
| `fit` | `"cover" \| "contain"` | `"cover"` | طريقة ملء الصورة |
| `className` | `string` | `""` | CSS classes إضافية |

#### المكونات الجاهزة

```tsx
import { SquareImage, VideoImage, PortraitImage } from "@/components/responsive";

// صورة مربعة (1:1) - للأفاتار والأيقونات
<SquareImage src="/avatar.jpg" alt="صورة شخصية" />

// صورة بنسبة الفيديو (16:9) - للبانرات
<VideoImage src="/banner.jpg" alt="بانر" />

// صورة عمودية (3:4) - للصور الشخصية
<PortraitImage src="/portrait.jpg" alt="صورة عمودية" />
```

#### نسب الأبعاد

| Aspect | النسبة | الاستخدام المثالي |
|--------|--------|-------------------|
| `square` | 1:1 | أفاتار، أيقونات، منتجات |
| `video` | 16:9 | بانرات، فيديوهات، عروض |
| `portrait` | 3:4 | صور شخصية، بطاقات |
| `auto` | تلقائي | صور عامة |

---

## 🎨 أمثلة عملية

### مثال 1: قائمة خدمات

```tsx
import { ThreeColumnGrid, StandardCard, SquareImage } from "@/components/responsive";

function ServicesGrid() {
  return (
    <ThreeColumnGrid gap="lg">
      {services.map((service) => (
        <StandardCard key={service.id} interactive>
          <SquareImage 
            src={service.image} 
            alt={service.name}
            className="mb-4 rounded-lg"
          />
          <h3 className="text-xl font-semibold mb-2">{service.name}</h3>
          <p className="text-muted-foreground mb-4">{service.description}</p>
          <button className="btn-primary w-full">احجز الآن</button>
        </StandardCard>
      ))}
    </ThreeColumnGrid>
  );
}
```

### مثال 2: لوحة إحصائيات

```tsx
import { FourColumnGrid, CompactCard } from "@/components/responsive";

function StatsGrid() {
  return (
    <FourColumnGrid gap="md">
      <CompactCard>
        <div className="text-center">
          <div className="text-3xl font-bold text-primary">1,234</div>
          <div className="text-sm text-muted-foreground">إجمالي الحجوزات</div>
        </div>
      </CompactCard>
      
      <CompactCard>
        <div className="text-center">
          <div className="text-3xl font-bold text-primary">567</div>
          <div className="text-sm text-muted-foreground">العملاء النشطين</div>
        </div>
      </CompactCard>
      
      <CompactCard>
        <div className="text-center">
          <div className="text-3xl font-bold text-primary">89</div>
          <div className="text-sm text-muted-foreground">الخدمات المتاحة</div>
        </div>
      </CompactCard>
      
      <CompactCard>
        <div className="text-center">
          <div className="text-3xl font-bold text-primary">12</div>
          <div className="text-sm text-muted-foreground">الموردين</div>
        </div>
      </CompactCard>
    </FourColumnGrid>
  );
}
```

### مثال 3: معرض صور

```tsx
import { ResponsiveGrid, VideoImage } from "@/components/responsive";

function ImageGallery() {
  return (
    <ResponsiveGrid cols={3} gap="sm">
      {images.map((image, index) => (
        <VideoImage 
          key={index}
          src={image.url} 
          alt={image.alt}
          className="rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => openLightbox(index)}
        />
      ))}
    </ResponsiveGrid>
  );
}
```

---

## 🔧 التكامل مع الكود الموجود

### قبل (Old Code)

```tsx
// ❌ قديم - grid صعب القراءة
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  <div className="bg-white rounded-lg shadow p-6">
    <img src="/image.jpg" className="w-full h-48 object-cover rounded" />
    <h3>عنوان</h3>
  </div>
</div>
```

### بعد (New Code)

```tsx
// ✅ جديد - واضح ومرن
<ThreeColumnGrid gap="md">
  <StandardCard>
    <SquareImage src="/image.jpg" alt="عنوان" className="mb-4 rounded-lg" />
    <h3>عنوان</h3>
  </StandardCard>
</ThreeColumnGrid>
```

---

## 📱 اختبار Responsive

### نقاط الاختبار

1. **جوال (375px)**: تأكد من ظهور عمود واحد
2. **تابلت (768px)**: تأكد من ظهور عمودين
3. **كمبيوتر (1024px)**: تأكد من ظهور العدد الكامل للأعمدة
4. **شاشة كبيرة (1440px)**: تأكد من عدم تمدد الكروت بشكل زائد

### أدوات الاختبار

```bash
# فتح DevTools في Chrome/Edge
F12 → Toggle Device Toolbar (Ctrl+Shift+M)

# أحجام الشاشات للاختبار
- iPhone SE: 375x667
- iPad: 768x1024
- Desktop: 1440x900
```

---

## ⚠️ ملاحظات مهمة

### ✅ افعل

```tsx
// ✅ استخدم المكونات الجاهزة
<ThreeColumnGrid>
  <StandardCard>محتوى</StandardCard>
</ThreeColumnGrid>

// ✅ استخدم الألوان من CSS Variables
<div className="bg-primary text-primary-foreground">

// ✅ استخدم spacing من النظام
<div className="p-4 md:p-6">
```

### ❌ لا تفعل

```tsx
// ❌ لا تستخدم grid يدوي معقد
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

// ❌ لا تستخدم ألوان مباشرة
<div className="bg-[#8B1538]">

// ❌ لا تستخدم padding ثابت
<div className="p-6">
```

---

## 🎯 Checklist للصفحات الجديدة

عند إنشاء صفحة جديدة، تأكد من:

- [ ] استخدام `<ThreeColumnGrid>` أو `<FourColumnGrid>` للقوائم
- [ ] استخدام `<StandardCard>` أو `<CompactCard>` للبطاقات
- [ ] استخدام `<SquareImage>` أو `<VideoImage>` للصور
- [ ] استخدام `container` للمحتوى الرئيسي
- [ ] استخدام الألوان من CSS Variables فقط
- [ ] اختبار على 3 أحجام شاشات على الأقل
- [ ] التأكد من عدم وجود تمدد غير مرغوب للكروت
- [ ] التأكد من عدم تشويه الصور

---

## 📚 موارد إضافية

### الملفات المرجعية

- **Design System**: `/client/src/index.css` - جميع الألوان والمتغيرات
- **Components**: `/client/src/components/responsive/` - المكونات الجاهزة
- **Migration Guide**: `/responsive-migration.md` - دليل التحويل

### الدعم

إذا واجهت أي مشكلة:
1. تحقق من `index.css` للألوان والمتغيرات
2. راجع الأمثلة في هذا الدليل
3. اختبر على أحجام شاشات مختلفة

---

## 🚀 الخطوات التالية

1. ✅ تم إنشاء Design System موحد
2. ✅ تم إنشاء مكونات Responsive جاهزة
3. ⏳ تطبيق المكونات على الصفحات الموجودة (تدريجياً)
4. ⏳ اختبار شامل على جميع الأجهزة

---

**تم إنشاء هذا الدليل في:** 2026-02-05  
**الإصدار:** 1.0.0
