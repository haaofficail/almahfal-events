# Responsive Design Migration Guide

## الهدف
تحويل جميع الصفحات لاستخدام النظام التصميمي الموحد من `index.css` مع ضمان التوافق الكامل على جميع الأجهزة.

## التغييرات الرئيسية

### 1. Grid Layouts
**قبل:**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
```

**بعد:**
```tsx
<div className="grid-responsive">
  {/* للشبكة 3 أعمدة */}
</div>

<div className="grid-responsive-4">
  {/* للشبكة 4 أعمدة */}
</div>
```

### 2. Cards
**قبل:**
```tsx
<div className="bg-white rounded-lg shadow p-6">
```

**بعد:**
```tsx
<div className="card-standard">
  {/* محتوى البطاقة */}
</div>

<div className="card-hover">
  {/* بطاقة تفاعلية */}
</div>
```

### 3. Images
**قبل:**
```tsx
<img src="..." className="w-full h-48 object-cover" />
```

**بعد:**
```tsx
<img src="..." className="img-cover img-aspect-square" />
{/* أو */}
<img src="..." className="img-cover img-aspect-video" />
```

### 4. Buttons
**قبل:**
```tsx
<button className="bg-[#8B1538] text-white px-4 py-2 rounded-lg">
```

**بعد:**
```tsx
<button className="btn-primary">
  {/* نص الزر */}
</button>
```

### 5. Container
**قبل:**
```tsx
<div className="max-w-7xl mx-auto px-4">
```

**بعد:**
```tsx
<div className="container">
  {/* المحتوى */}
</div>
```

### 6. Responsive Utilities
**إخفاء/إظهار حسب الشاشة:**
```tsx
<div className="hide-mobile">عرض على الكمبيوتر فقط</div>
<div className="hide-desktop">عرض على الجوال فقط</div>
```

### 7. Status Colors
**قبل:**
```tsx
<span className="text-green-600 bg-green-100">
```

**بعد:**
```tsx
<span className="status-success">
  {/* نص الحالة */}
</span>
```

## الصفحات المحدثة

### المرحلة 1: الصفحات الرئيسية
- [ ] Home.tsx
- [ ] About.tsx
- [ ] Services.tsx
- [ ] Marketplace.tsx

### المرحلة 2: صفحات Admin
- [ ] Admin.tsx
- [ ] AdminServices.tsx
- [ ] AdminBookings.tsx
- [ ] AdminUsers.tsx

### المرحلة 3: صفحات Vendor/Nasaq
- [ ] VendorDashboard.tsx
- [ ] VendorDashboardGrid.tsx
- [ ] VendorDashboardNasaq.tsx
- [ ] NasaqLanding.tsx

### المرحلة 4: صفحات Business
- [ ] BusinessDashboard.tsx
- [ ] BusinessProfile.tsx

## Breakpoints المستخدمة
- **Mobile**: < 640px
- **Tablet**: 640px - 1023px
- **Desktop**: ≥ 1024px

## ملاحظات مهمة
1. جميع الألوان يجب أن تأتي من CSS Variables في `index.css`
2. لا تستخدم Tailwind colors مباشرة (مثل `bg-red-500`)
3. استخدم `card-fixed-height` لمنع تمدد الكروت
4. استخدم `img-cover` أو `img-contain` لجميع الصور
5. Container له max-width تلقائي (1200px)
