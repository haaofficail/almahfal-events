# 🛍️ Souq (السوق) Design Specification

**النظام:** السوق - سوق الخدمات والمنتجات للحفلات  
**الجمهور المستهدف:** العملاء الباحثون عن خدمات الحفلات  
**الفلسفة:** فاخر، ساحر، جذاب، يحفز على الشراء

---

## 1️⃣ Color Tokens

### Primary Colors
```css
--souq-primary: #7C3AED;         /* بنفسجي أساسي */
--souq-primary-dark: #6D28D9;    /* بنفسجي داكن */
--souq-primary-light: #A78BFA;   /* بنفسجي فاتح */
```

### Secondary Colors
```css
--souq-secondary: #EC4899;       /* وردي ثانوي */
--souq-accent: #F59E0B;          /* ذهبي للمميزين */
--souq-success: #10B981;         /* أخضر للنجاح */
--souq-error: #EF4444;           /* أحمر للأخطاء */
```

### Neutral Colors
```css
--souq-gray-50: #FAFAF9;
--souq-gray-100: #F5F5F4;
--souq-gray-200: #E7E5E4;
--souq-gray-300: #D6D3D1;
--souq-gray-400: #A8A29E;
--souq-gray-500: #78716C;
--souq-gray-600: #57534E;
--souq-gray-700: #44403C;
--souq-gray-800: #292524;
--souq-gray-900: #1C1917;
```

### Gradients
```css
/* Hero Gradient */
background: linear-gradient(135deg, #7C3AED 0%, #EC4899 100%);

/* Card Gradient */
background: linear-gradient(to bottom right, #FAF5FF, #FDF2F8);

/* Button Gradient */
background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%);

/* Premium Badge */
background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
```

---

## 2️⃣ Typography

### Font Family
```css
font-family: 'Tajawal', 'Cairo', 'Segoe UI', sans-serif;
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
--text-5xl: 3rem;      /* 48px */
```

### Font Weights
```css
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
```

---

## 3️⃣ Spacing

### Standard Layout (السوق)
```css
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-5: 1.25rem;  /* 20px */
--spacing-6: 1.5rem;   /* 24px */
--spacing-8: 2rem;     /* 32px */
--spacing-10: 2.5rem;  /* 40px */
--spacing-12: 3rem;    /* 48px */
```

### Padding Standards
```css
/* Hero Section */
padding: var(--spacing-12) 0;  /* py-12 */

/* Cards */
padding: var(--spacing-6);  /* p-6 */

/* Sections */
padding: var(--spacing-8) 0;  /* py-8 */
```

---

## 4️⃣ Components

### Buttons

#### Primary Button (فاخر)
```tsx
<Button className="bg-gradient-to-r from-souq-primary to-souq-primary-dark hover:from-souq-primary-dark hover:to-souq-primary text-white font-bold px-8 py-3 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300">
  احجز الآن
</Button>
```

#### Premium Button (ذهبي)
```tsx
<Button className="bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-white font-bold px-8 py-3 rounded-xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300">
  <Crown className="w-5 h-5 ml-2" />
  مميز
</Button>
```

#### Secondary Button
```tsx
<Button className="bg-white text-souq-primary border-2 border-souq-primary hover:bg-souq-primary hover:text-white font-semibold px-6 py-2.5 rounded-xl transition-all duration-300">
  عرض التفاصيل
</Button>
```

### Cards

#### Facility Card (فاخر)
```tsx
<Card className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
  {/* Image */}
  <div className="relative h-64 overflow-hidden">
    <img 
      src={image} 
      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
    />
    {isPremium && (
      <Badge className="absolute top-4 right-4 bg-gradient-to-r from-amber-400 to-amber-600 text-white px-3 py-1 rounded-full shadow-lg">
        <Crown className="w-4 h-4 ml-1" />
        مميز
      </Badge>
    )}
  </div>
  
  {/* Content */}
  <div className="p-6">
    <h3 className="text-xl font-bold text-gray-900 mb-2">{name}</h3>
    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
      <MapPin className="w-4 h-4" />
      <span>{city}</span>
      {distance && (
        <>
          <span>•</span>
          <span>{distance} كم</span>
        </>
      )}
    </div>
    <div className="flex items-center gap-2 mb-4">
      <div className="flex items-center text-amber-500">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`w-4 h-4 ${i < rating ? 'fill-current' : ''}`} />
        ))}
      </div>
      <span className="text-sm text-gray-600">({reviewsCount})</span>
    </div>
    <div className="flex items-center justify-between">
      <div>
        <span className="text-2xl font-bold text-souq-primary">{price} ر.س</span>
        <span className="text-sm text-gray-500 mr-2">/ الحجز</span>
      </div>
      <Button className="bg-souq-primary text-white px-6 py-2 rounded-lg hover:bg-souq-primary-dark transition-colors">
        احجز
      </Button>
    </div>
  </div>
</Card>
```

### Hero Section

```tsx
<section className="relative min-h-[600px] bg-gradient-to-br from-purple-600 via-violet-600 to-pink-600 overflow-hidden">
  {/* Animated Background */}
  <div className="absolute inset-0 opacity-20">
    <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
    <div className="absolute top-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000"></div>
    <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-purple-300 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-4000"></div>
  </div>
  
  {/* Content */}
  <div className="relative container mx-auto px-4 py-20 text-center">
    <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 animate-fade-in">
      اكتشف عالم الحفلات المثالية
    </h1>
    <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto">
      آلاف الخدمات والمنتجات من أفضل الموردين في مكان واحد
    </p>
    
    {/* Search Bar */}
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-3">
      <div className="flex flex-col md:flex-row gap-3">
        <Input 
          placeholder="ابحث عن خدمة، منتج، أو مورد..."
          className="flex-1 border-0 text-lg"
        />
        <Select className="md:w-48 border-0">
          <option>جميع الفئات</option>
          <option>قاعات أفراح</option>
          <option>تصوير</option>
          <option>تجهيزات</option>
        </Select>
        <Button className="bg-gradient-to-r from-souq-primary to-souq-primary-dark text-white px-8 py-3 rounded-xl font-bold hover:shadow-xl transition-all">
          <Search className="w-5 h-5 ml-2" />
          بحث
        </Button>
      </div>
    </div>
    
    {/* Category Icons */}
    <div className="flex flex-wrap justify-center gap-4 mt-12">
      {categories.map(cat => (
        <Button 
          key={cat.id}
          className="bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-all"
        >
          <cat.icon className="w-5 h-5 ml-2" />
          {cat.name}
        </Button>
      ))}
    </div>
  </div>
</section>
```

### Tabs (التبويبات)

```tsx
<Tabs defaultValue="stores" className="w-full">
  <TabsList className="bg-white rounded-xl shadow-md p-2 mb-8">
    <TabsTrigger 
      value="stores"
      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-souq-primary data-[state=active]:to-souq-primary-dark data-[state=active]:text-white rounded-lg px-6 py-3 font-semibold transition-all"
    >
      <Store className="w-5 h-5 ml-2" />
      المتاجر
      <Badge className="mr-2 bg-souq-accent text-white">{storesCount}</Badge>
    </TabsTrigger>
    <TabsTrigger value="services">
      <Briefcase className="w-5 h-5 ml-2" />
      الخدمات
      <Badge className="mr-2">{servicesCount}</Badge>
    </TabsTrigger>
    <TabsTrigger value="products">
      <Package className="w-5 h-5 ml-2" />
      المنتجات
      <Badge className="mr-2">{productsCount}</Badge>
    </TabsTrigger>
  </TabsList>
</Tabs>
```

### Filters Panel

```tsx
<Card className="bg-white rounded-2xl shadow-lg p-6 sticky top-20">
  <h3 className="text-xl font-bold text-gray-900 mb-6">الفلاتر</h3>
  
  {/* Price Range */}
  <div className="mb-6">
    <label className="text-sm font-semibold text-gray-700 mb-3 block">
      نطاق السعر
    </label>
    <Slider 
      min={0}
      max={10000}
      step={100}
      value={priceRange}
      onValueChange={setPriceRange}
      className="mb-2"
    />
    <div className="flex justify-between text-sm text-gray-600">
      <span>{priceRange[0]} ر.س</span>
      <span>{priceRange[1]} ر.س</span>
    </div>
  </div>
  
  {/* Rating */}
  <div className="mb-6">
    <label className="text-sm font-semibold text-gray-700 mb-3 block">
      التقييم
    </label>
    {[5, 4, 3, 2, 1].map(rating => (
      <label key={rating} className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
        <input type="checkbox" className="rounded text-souq-primary" />
        <div className="flex items-center text-amber-500">
          {[...Array(rating)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-current" />
          ))}
        </div>
        <span className="text-sm text-gray-600">فأكثر</span>
      </label>
    ))}
  </div>
  
  {/* Distance */}
  <div className="mb-6">
    <label className="text-sm font-semibold text-gray-700 mb-3 block">
      المسافة
    </label>
    <Slider 
      min={0}
      max={50}
      step={5}
      value={[distance]}
      onValueChange={([v]) => setDistance(v)}
      className="mb-2"
    />
    <div className="text-sm text-gray-600">
      حتى {distance} كم
    </div>
  </div>
  
  <Button 
    onClick={resetFilters}
    className="w-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
  >
    إعادة تعيين
  </Button>
</Card>
```

---

## 5️⃣ Layout Rules

### Header
```tsx
<header className="h-16 bg-gradient-to-r from-souq-primary to-souq-primary-dark text-white shadow-xl sticky top-0 z-50 backdrop-blur-sm">
  <div className="container mx-auto h-full flex items-center justify-between px-4">
    <div className="flex items-center gap-8">
      <Logo className="h-10" />
      <nav className="hidden md:flex gap-6">
        <a href="/souq" className="hover:text-souq-accent transition-colors font-semibold">
          السوق
        </a>
        <a href="/souq/stores" className="hover:text-souq-accent transition-colors">
          المتاجر
        </a>
        <a href="/souq/offers" className="hover:text-souq-accent transition-colors">
          العروض
        </a>
      </nav>
    </div>
    <div className="flex items-center gap-4">
      <Button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm">
        <Heart className="w-5 h-5" />
      </Button>
      <Button className="bg-souq-accent text-white px-6 py-2 rounded-lg hover:bg-amber-600 transition-colors">
        تسجيل الدخول
      </Button>
    </div>
  </div>
</header>
```

### Content Area
```tsx
<main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
  {/* Hero */}
  <HeroSection />
  
  {/* Content */}
  <div className="container mx-auto px-4 py-12">
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Filters Sidebar */}
      <aside className="lg:col-span-1">
        <FiltersPanel />
      </aside>
      
      {/* Main Content */}
      <div className="lg:col-span-3">
        {children}
      </div>
    </div>
  </div>
</main>
```

---

## 6️⃣ Interaction States

### Hover Effects
```css
/* Cards */
hover:shadow-2xl hover:-translate-y-2 hover:scale-[1.02] transition-all duration-300

/* Images */
group-hover:scale-110 transition-transform duration-500

/* Buttons */
hover:shadow-xl hover:scale-105 transition-all duration-300
```

### Loading States
```tsx
<div className="animate-pulse">
  <div className="h-64 bg-gray-200 rounded-t-2xl"></div>
  <div className="p-6 space-y-3">
    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
  </div>
</div>
```

---

## 7️⃣ Animations

```css
/* Blob Animation */
@keyframes blob {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(20px, -50px) scale(1.1); }
  50% { transform: translate(-20px, 20px) scale(0.9); }
  75% { transform: translate(50px, 50px) scale(1.05); }
}

.animate-blob {
  animation: blob 7s infinite;
}

.animation-delay-2000 {
  animation-delay: 2s;
}

.animation-delay-4000 {
  animation-delay: 4s;
}

/* Fade In */
@keyframes fade-in {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 0.6s ease-out;
}
```

---

## 8️⃣ Empty States

```tsx
<div className="flex flex-col items-center justify-center py-20 text-center">
  <div className="w-32 h-32 bg-gradient-to-br from-souq-primary/10 to-pink-100 rounded-full flex items-center justify-center mb-6">
    <SearchX className="w-16 h-16 text-souq-primary" />
  </div>
  <h3 className="text-2xl font-bold text-gray-900 mb-3">
    لم نجد نتائج مطابقة
  </h3>
  <p className="text-gray-600 mb-8 max-w-md">
    جرب تعديل الفلاتر أو البحث بكلمات مختلفة
  </p>
  <Button 
    onClick={resetSearch}
    className="bg-gradient-to-r from-souq-primary to-souq-primary-dark text-white px-8 py-3 rounded-xl"
  >
    إعادة البحث
  </Button>
</div>
```

---

## ✅ Checklist للمطورين

- [ ] استخدام CSS variables من `--souq-*`
- [ ] تطبيق Gradients الفاخرة
- [ ] تطبيق Hero Section مع animations
- [ ] تطبيق Hover effects على Cards
- [ ] إضافة Premium Badges للموردين المميزين
- [ ] تطبيق Filters Panel كامل
- [ ] تطبيق Tabs للتبويبات
- [ ] إضافة Loading states
- [ ] إضافة Empty states
- [ ] اختبار RTL
- [ ] اختبار Mobile

---

**آخر تحديث:** 06 فبراير 2026  
**الحالة:** ✅ معتمد
