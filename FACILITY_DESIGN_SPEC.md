# 🏢 Facility (نسق) Design Specification

**النظام:** نسق - نظام إدارة المنشآت والموردين  
**الجمهور المستهدف:** الموردون وأصحاب المنشآت  
**الفلسفة:** احترافي، أنيق، جذاب، يشجع على الاشتراك

---

## 1️⃣ Color Tokens

### Primary Colors
```css
--nasaq-primary: #3B82F6;        /* أزرق أساسي */
--nasaq-primary-dark: #2563EB;   /* أزرق داكن */
--nasaq-primary-light: #60A5FA;  /* أزرق فاتح */
```

### Secondary Colors
```css
--nasaq-secondary: #8B5CF6;      /* بنفسجي ثانوي */
--nasaq-accent: #10B981;         /* أخضر للنجاح */
--nasaq-warning: #F59E0B;        /* برتقالي للتحذير */
--nasaq-error: #EF4444;          /* أحمر للأخطاء */
```

### Neutral Colors
```css
--nasaq-gray-50: #F9FAFB;
--nasaq-gray-100: #F3F4F6;
--nasaq-gray-200: #E5E7EB;
--nasaq-gray-300: #D1D5DB;
--nasaq-gray-400: #9CA3AF;
--nasaq-gray-500: #6B7280;
--nasaq-gray-600: #4B5563;
--nasaq-gray-700: #374151;
--nasaq-gray-800: #1F2937;
--nasaq-gray-900: #111827;
```

### Gradients
```css
/* Hero Gradient */
background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%);

/* Card Gradient */
background: linear-gradient(to bottom right, #EFF6FF, #F5F3FF);

/* Button Gradient */
background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
```

---

## 2️⃣ Typography

### Font Family
```css
font-family: 'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
```

### Font Sizes
```css
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
```

### Font Weights
```css
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Line Heights
```css
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

---

## 3️⃣ Spacing

### Compact Layout (نسق)
```css
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-5: 1.25rem;  /* 20px */
--spacing-6: 1.5rem;   /* 24px */
--spacing-8: 2rem;     /* 32px */
```

### Padding Standards
```css
/* Cards */
padding: var(--spacing-5);  /* p-5 */

/* Sections */
padding: var(--spacing-6) 0;  /* py-6 */

/* Containers */
padding: var(--spacing-4);  /* p-4 */
```

### Gap Standards
```css
/* Grid/Flex */
gap: var(--spacing-5);  /* gap-5 */

/* Tight */
gap: var(--spacing-3);  /* gap-3 */
```

---

## 4️⃣ Components

### Buttons

#### Primary Button
```tsx
<Button className="bg-gradient-to-r from-nasaq-primary to-nasaq-primary-dark hover:from-nasaq-primary-dark hover:to-nasaq-primary text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
  النص
</Button>
```

#### Secondary Button
```tsx
<Button className="bg-white text-nasaq-primary border-2 border-nasaq-primary hover:bg-nasaq-primary hover:text-white font-semibold px-6 py-2.5 rounded-lg transition-all duration-300">
  النص
</Button>
```

#### Icon Button
```tsx
<Button className="p-2 rounded-full hover:bg-nasaq-primary/10 transition-colors">
  <Icon />
</Button>
```

### Cards

#### Standard Card
```tsx
<Card className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 p-5">
  {/* Content */}
</Card>
```

#### Gradient Card
```tsx
<Card className="bg-gradient-to-br from-blue-50 to-violet-50 rounded-xl shadow-md p-5 border border-nasaq-primary/20">
  {/* Content */}
</Card>
```

### Inputs

#### Text Input
```tsx
<Input 
  className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:border-nasaq-primary focus:ring-2 focus:ring-nasaq-primary/20 transition-all"
  placeholder="أدخل النص"
/>
```

#### Select
```tsx
<Select className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:border-nasaq-primary focus:ring-2 focus:ring-nasaq-primary/20 transition-all">
  <option>الخيار 1</option>
</Select>
```

### Tables

```tsx
<Table className="w-full">
  <TableHeader className="bg-gradient-to-r from-nasaq-primary to-nasaq-primary-dark text-white">
    <TableRow>
      <TableHead className="text-right py-3 px-4">العمود</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow className="hover:bg-nasaq-primary/5 transition-colors">
      <TableCell className="py-3 px-4">البيانات</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Modals

```tsx
<Dialog>
  <DialogContent className="max-w-2xl bg-white rounded-2xl shadow-2xl p-6">
    <DialogHeader>
      <DialogTitle className="text-2xl font-bold text-nasaq-primary">
        العنوان
      </DialogTitle>
    </DialogHeader>
    {/* Content */}
  </DialogContent>
</Dialog>
```

---

## 5️⃣ Layout Rules

### Header
```tsx
<header className="h-14 bg-gradient-to-r from-nasaq-primary to-nasaq-primary-dark text-white shadow-lg sticky top-0 z-50">
  <div className="container mx-auto h-full flex items-center justify-between px-4">
    {/* Logo + Nav */}
  </div>
</header>
```

### Sidebar (إذا وجد)
```tsx
<aside className="w-64 bg-white border-l border-gray-200 h-screen sticky top-0">
  {/* Navigation */}
</aside>
```

### Content Area
```tsx
<main className="flex-1 bg-gradient-to-br from-blue-50 via-white to-violet-50 min-h-screen p-5">
  <div className="container mx-auto max-w-7xl">
    {/* Content */}
  </div>
</main>
```

### Footer
```tsx
<footer className="bg-gray-900 text-white py-6 mt-auto">
  <div className="container mx-auto text-center">
    <p className="text-sm">© 2026 نسق. جميع الحقوق محفوظة.</p>
  </div>
</footer>
```

---

## 6️⃣ Interaction States

### Hover
```css
/* Buttons */
hover:shadow-lg hover:scale-105 transition-all duration-300

/* Cards */
hover:shadow-xl hover:-translate-y-1 transition-all duration-300

/* Links */
hover:text-nasaq-primary hover:underline transition-colors
```

### Focus
```css
focus:ring-2 focus:ring-nasaq-primary focus:ring-offset-2 focus:outline-none
```

### Active
```css
active:scale-95 transition-transform
```

### Disabled
```css
disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
```

---

## 7️⃣ RTL Rules

### Text Alignment
```css
text-align: right;
direction: rtl;
```

### Padding/Margin
```css
/* استخدم pl/pr بدلاً من left/right */
padding-right: var(--spacing-4);  /* pr-4 */
margin-left: auto;                /* mr-auto */
```

### Icons
```css
/* عكس الأيقونات إذا لزم الأمر */
transform: scaleX(-1);
```

---

## 8️⃣ Animations

### Fade In
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
animation: fadeIn 0.3s ease-in-out;
```

### Slide In
```css
@keyframes slideIn {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
animation: slideIn 0.4s ease-out;
```

### Pulse
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
animation: pulse 2s infinite;
```

---

## 9️⃣ Responsive Breakpoints

```css
/* Mobile First */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

---

## 🔟 Empty States

```tsx
<div className="flex flex-col items-center justify-center py-12 text-center">
  <div className="w-24 h-24 bg-nasaq-primary/10 rounded-full flex items-center justify-center mb-4">
    <Icon className="w-12 h-12 text-nasaq-primary" />
  </div>
  <h3 className="text-xl font-semibold text-gray-800 mb-2">
    لا توجد بيانات
  </h3>
  <p className="text-gray-500 mb-6">
    ابدأ بإضافة عنصر جديد
  </p>
  <Button className="bg-nasaq-primary text-white">
    إضافة الآن
  </Button>
</div>
```

---

## ✅ Checklist للمطورين

- [ ] استخدام CSS variables من `--nasaq-*`
- [ ] تطبيق Compact Layout (p-5, gap-5, h-14)
- [ ] تطبيق Gradients في Hero و Buttons
- [ ] تطبيق RTL بشكل صحيح
- [ ] إضافة Hover/Focus states
- [ ] إضافة Loading states
- [ ] إضافة Empty states
- [ ] اختبار على Mobile
- [ ] اختبار على Desktop
- [ ] مراجعة الألوان مع https://getnasaq.com/nasaq?locale=ar

---

**آخر تحديث:** 06 فبراير 2026  
**الحالة:** ✅ معتمد
