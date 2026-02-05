# 🎉 Mahfal (محفل) Design Specification

**النظام:** محفل - نظام تخطيط وإدارة المناسبات  
**الجمهور المستهدف:** العملاء المخططون للمناسبات  
**الفلسفة:** فاخر، أنيق، يمنح إحساساً بالسيطرة والتحكم، Mobile-First (80%)

---

## 1️⃣ Color Tokens

### Primary Colors
```css
--mahfal-primary: #8B1538;       /* عنابي أساسي */
--mahfal-primary-dark: #6B0F2A;  /* عنابي داكن */
--mahfal-primary-light: #B91C4C; /* عنابي فاتح */
```

### Secondary Colors
```css
--mahfal-secondary: #F59E0B;     /* ذهبي ثانوي */
--mahfal-accent: #DC2626;        /* أحمر داكن */
--mahfal-success: #10B981;       /* أخضر للنجاح */
--mahfal-warning: #F59E0B;       /* برتقالي للتحذير */
--mahfal-error: #EF4444;         /* أحمر للأخطاء */
```

### Neutral Colors
```css
--mahfal-gray-50: #FAFAF9;
--mahfal-gray-100: #F5F5F4;
--mahfal-gray-200: #E7E5E4;
--mahfal-gray-300: #D6D3D1;
--mahfal-gray-400: #A8A29E;
--mahfal-gray-500: #78716C;
--mahfal-gray-600: #57534E;
--mahfal-gray-700: #44403C;
--mahfal-gray-800: #292524;
--mahfal-gray-900: #1C1917;
```

### Gradients
```css
/* Hero Gradient */
background: linear-gradient(135deg, #8B1538 0%, #DC2626 100%);

/* Card Gradient */
background: linear-gradient(to bottom right, #FEF2F2, #FFF7ED);

/* Button Gradient */
background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);

/* Premium Gradient */
background: linear-gradient(135deg, #8B1538 0%, #6B0F2A 100%);
```

---

## 2️⃣ Typography

### Font Family
```css
font-family: 'Cairo', 'Tajawal', 'Segoe UI', sans-serif;
```

### Font Sizes (Compact)
```css
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px - محدود */
--text-3xl: 1.875rem;  /* 30px - نادر */
```

### Font Weights
```css
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

---

## 3️⃣ Spacing (Compact Layout)

### Mahfal Compact Standards
```css
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-5: 1.25rem;  /* 20px - أساسي */
--spacing-6: 1.5rem;   /* 24px */
```

### Padding Standards
```css
/* Cards - Compact */
padding: var(--spacing-5);  /* p-5 */

/* Sections */
padding: var(--spacing-5) 0;  /* py-5 */

/* Containers */
padding: var(--spacing-4);  /* p-4 */
```

### Gap Standards
```css
/* Grid/Flex - Compact */
gap: var(--spacing-5);  /* gap-5 */

/* Tight */
gap: var(--spacing-3);  /* gap-3 */
```

---

## 4️⃣ Components

### Buttons

#### Primary Button (ذهبي)
```tsx
<Button className="bg-gradient-to-r from-mahfal-secondary to-amber-600 hover:from-amber-600 hover:to-mahfal-secondary text-white font-bold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
  إنشاء مناسبة
</Button>
```

#### Secondary Button (عنابي)
```tsx
<Button className="bg-gradient-to-r from-mahfal-primary to-mahfal-primary-dark hover:from-mahfal-primary-dark hover:to-mahfal-primary text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
  عرض التفاصيل
</Button>
```

#### Outline Button
```tsx
<Button className="bg-transparent text-mahfal-primary border-2 border-mahfal-primary hover:bg-mahfal-primary hover:text-white font-semibold px-6 py-2.5 rounded-lg transition-all duration-300">
  إلغاء
</Button>
```

### Cards (Compact)

#### Event Card
```tsx
<Card className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-5">
  <div className="flex items-start justify-between mb-3">
    <div className="flex-1">
      <h3 className="text-lg font-bold text-gray-900 mb-1">{eventName}</h3>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar className="w-4 h-4" />
        <span>{eventDate}</span>
      </div>
    </div>
    <Badge className="bg-gradient-to-r from-mahfal-primary to-mahfal-primary-dark text-white px-3 py-1 rounded-full text-xs">
      {status}
    </Badge>
  </div>
  
  <div className="grid grid-cols-3 gap-3 mb-3">
    <div className="text-center p-2 bg-gray-50 rounded-lg">
      <Users className="w-4 h-4 mx-auto mb-1 text-mahfal-primary" />
      <p className="text-xs text-gray-600">{guestsCount} ضيف</p>
    </div>
    <div className="text-center p-2 bg-gray-50 rounded-lg">
      <CheckCircle className="w-4 h-4 mx-auto mb-1 text-green-600" />
      <p className="text-xs text-gray-600">{completedTasks} مهمة</p>
    </div>
    <div className="text-center p-2 bg-gray-50 rounded-lg">
      <DollarSign className="w-4 h-4 mx-auto mb-1 text-amber-600" />
      <p className="text-xs text-gray-600">{budget} ر.س</p>
    </div>
  </div>
  
  <Button className="w-full bg-mahfal-secondary text-white py-2 rounded-lg hover:bg-amber-600 transition-colors text-sm">
    إدارة المناسبة
  </Button>
</Card>
```

#### Task Card (Compact)
```tsx
<Card className="bg-gradient-to-br from-red-50 to-orange-50 rounded-lg shadow-sm p-4 border-r-4 border-mahfal-primary">
  <div className="flex items-start justify-between mb-2">
    <div className="flex items-center gap-2">
      <Checkbox 
        checked={completed}
        className="border-mahfal-primary data-[state=checked]:bg-mahfal-primary"
      />
      <h4 className="font-semibold text-gray-900 text-sm">{taskName}</h4>
    </div>
    <Badge className={`text-xs px-2 py-1 ${priorityColor}`}>
      {priority}
    </Badge>
  </div>
  
  <div className="flex items-center gap-3 text-xs text-gray-600 mr-6">
    <div className="flex items-center gap-1">
      <Clock className="w-3 h-3" />
      <span>{dueDate}</span>
    </div>
    {assignee && (
      <div className="flex items-center gap-1">
        <User className="w-3 h-3" />
        <span>{assignee}</span>
      </div>
    )}
  </div>
</Card>
```

### Header (Compact)

```tsx
<header className="h-12 bg-gradient-to-r from-mahfal-primary to-mahfal-primary-dark text-white shadow-lg sticky top-0 z-50">
  <div className="container mx-auto h-full flex items-center justify-between px-4">
    <div className="flex items-center gap-4">
      <Logo className="h-8" />
      <nav className="hidden md:flex gap-4 text-sm">
        <a href="/mahfal" className="hover:text-mahfal-secondary transition-colors font-semibold">
          مناسباتي
        </a>
        <a href="/mahfal/plan" className="hover:text-mahfal-secondary transition-colors">
          تخطيط جديد
        </a>
      </nav>
    </div>
    <div className="flex items-center gap-3">
      <Button className="bg-mahfal-secondary hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg text-sm transition-colors">
        <Plus className="w-4 h-4 ml-1" />
        إنشاء
      </Button>
      <Avatar className="w-8 h-8" />
    </div>
  </div>
</header>
```

### Dashboard Layout (Compact)

```tsx
<div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
  <Header />
  
  <main className="container mx-auto px-4 py-5">
    {/* Stats Cards - Compact */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      {stats.map(stat => (
        <Card key={stat.id} className="bg-white rounded-lg shadow-sm p-4 text-center">
          <stat.icon className="w-6 h-6 mx-auto mb-2 text-mahfal-primary" />
          <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          <p className="text-xs text-gray-600">{stat.label}</p>
        </Card>
      ))}
    </div>
    
    {/* Main Content */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Events List */}
      <div className="lg:col-span-2 space-y-3">
        {events.map(event => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>
      
      {/* Sidebar */}
      <aside className="space-y-3">
        <CountdownTimer />
        <UpcomingTasks />
      </aside>
    </div>
  </main>
</div>
```

### Countdown Timer (Compact)

```tsx
<Card className="bg-gradient-to-br from-mahfal-primary to-mahfal-primary-dark text-white rounded-xl shadow-lg p-5">
  <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
    <Clock className="w-5 h-5" />
    العد التنازلي
  </h3>
  
  <div className="text-center mb-3">
    <p className="text-sm opacity-90 mb-2">{eventName}</p>
    <div className="grid grid-cols-4 gap-2">
      {[
        { value: days, label: 'يوم' },
        { value: hours, label: 'ساعة' },
        { value: minutes, label: 'دقيقة' },
        { value: seconds, label: 'ثانية' }
      ].map((unit, i) => (
        <div key={i} className="bg-white/20 backdrop-blur-sm rounded-lg p-2">
          <p className="text-2xl font-bold">{unit.value}</p>
          <p className="text-xs opacity-80">{unit.label}</p>
        </div>
      ))}
    </div>
  </div>
  
  <div className="flex items-center justify-between text-sm">
    <span className="opacity-90">{eventDate}</span>
    <Badge className="bg-mahfal-secondary text-white px-2 py-1 rounded-full text-xs">
      {daysLeft} يوم متبقي
    </Badge>
  </div>
</Card>
```

---

## 5️⃣ Mobile-First (80%)

### Breakpoints Priority
```css
/* Mobile First - الأولوية */
@media (max-width: 767px) {
  /* 80% من التركيز هنا */
  .container { padding: 1rem; }
  .card { padding: 1rem; }
  .text-xl { font-size: 1.125rem; }
}

/* Desktop - ثانوي */
@media (min-width: 768px) {
  /* 20% من التركيز */
  .container { padding: 1.25rem; }
}
```

### Touch-Friendly
```css
/* الأزرار */
min-height: 44px;  /* iOS touch target */
min-width: 44px;

/* المسافات */
gap: 0.75rem;  /* سهل اللمس */

/* الخطوط */
font-size: 1rem;  /* قابل للقراءة */
```

---

## 6️⃣ Interaction States

### Hover (Desktop)
```css
hover:shadow-lg hover:scale-[1.02] transition-all duration-300
```

### Active (Touch)
```css
active:scale-95 transition-transform
```

### Focus
```css
focus:ring-2 focus:ring-mahfal-primary focus:ring-offset-2 focus:outline-none
```

---

## 7️⃣ Empty States

```tsx
<div className="flex flex-col items-center justify-center py-12 text-center">
  <div className="w-20 h-20 bg-gradient-to-br from-mahfal-primary/10 to-orange-100 rounded-full flex items-center justify-center mb-4">
    <Calendar className="w-10 h-10 text-mahfal-primary" />
  </div>
  <h3 className="text-xl font-bold text-gray-900 mb-2">
    لا توجد مناسبات بعد
  </h3>
  <p className="text-sm text-gray-600 mb-6 max-w-sm">
    ابدأ بإنشاء مناسبتك الأولى وخطط لحفلة مثالية
  </p>
  <Button className="bg-gradient-to-r from-mahfal-secondary to-amber-600 text-white px-6 py-2.5 rounded-lg">
    <Plus className="w-5 h-5 ml-2" />
    إنشاء مناسبة جديدة
  </Button>
</div>
```

---

## 8️⃣ RTL Rules

### Text Direction
```css
direction: rtl;
text-align: right;
```

### Icons
```tsx
/* الأيقونات على اليمين */
<Button>
  <Icon className="ml-2" />  {/* margin-left */}
  النص
</Button>
```

---

## ✅ Checklist للمطورين

- [ ] استخدام CSS variables من `--mahfal-*`
- [ ] تطبيق Compact Layout (p-5, gap-5, h-12)
- [ ] تطبيق Mobile-First (80%)
- [ ] تطبيق Touch-Friendly (44px min)
- [ ] تطبيق Gradients (عنابي + ذهبي)
- [ ] إضافة Countdown Timer
- [ ] إضافة Task Cards
- [ ] تطبيق RTL صحيح
- [ ] إضافة Empty states
- [ ] اختبار على iPhone/Android
- [ ] اختبار على Desktop

---

**آخر تحديث:** 06 فبراير 2026  
**الحالة:** ✅ معتمد
