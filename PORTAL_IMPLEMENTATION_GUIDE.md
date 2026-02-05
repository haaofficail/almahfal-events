# دليل تطبيق نظام البوابات المنفصلة

## نظرة عامة

تم إنشاء نظام ثيمات مركزي يدعم فصل البوابات الأربع بشكل كامل:
1. **بوابة العميل** (Client Portal) - ثيم محفل
2. **بوابة السوق** (Marketplace Portal) - ثيم محفل
3. **بوابة نسق** (Nasaq Portal) - ثيم نسق
4. **بوابة الأدمن** (Admin Portal) - ثيم أدمن

---

## الملفات التي تم إنشاؤها

### 1. Theme System
```
client/src/themes/
├── types.ts                 # تعريفات الثيمات
├── mahfal-theme.ts          # ثيم محفل (العميل + السوق)
├── nasaq-theme.ts           # ثيم نسق
├── admin-theme.ts           # ثيم الأدمن
├── neutral-theme.ts         # ثيم محايد
├── ThemeProvider.tsx        # مزود الثيمات المركزي
└── index.ts                 # تصدير جميع الملفات
```

### 2. Layouts
```
client/src/layouts/
├── ClientLayout.tsx         # Layout بوابة العميل
├── MarketplaceLayout.tsx    # Layout بوابة السوق
├── NasaqLayout.tsx          # Layout بوابة نسق
├── AdminLayout.tsx          # Layout بوابة الأدمن
└── NeutralLayout.tsx        # Layout محايد
```

### 3. صفحة التوجيه
```
client/src/pages/portal/
└── PortalSelector.tsx       # صفحة التوجيه الرئيسية (/)
```

---

## كيفية التطبيق في App.tsx

### الخطوة 1: إضافة imports

```typescript
// في بداية App.tsx
import PortalSelector from "@/pages/portal/PortalSelector";
import ClientLayout from "@/layouts/ClientLayout";
import MarketplaceLayout from "@/layouts/MarketplaceLayout";
import NasaqLayout from "@/layouts/NasaqLayout";
import AdminLayout from "@/layouts/AdminLayout";
import NeutralLayout from "@/layouts/NeutralLayout";
```

### الخطوة 2: إضافة صفحة التوجيه كصفحة رئيسية

```typescript
<Switch>
  {/* صفحة التوجيه الرئيسية */}
  <Route path="/">
    <NeutralLayout>
      <PortalSelector />
    </NeutralLayout>
  </Route>

  {/* باقي المسارات... */}
</Switch>
```

### الخطوة 3: تطبيق Layouts على المسارات

#### بوابة العميل (Client Portal)
```typescript
{/* بوابة العميل - محفل */}
<Route path="/client">
  <ClientLayout>
    <Home />
  </ClientLayout>
</Route>

<Route path="/client/services">
  <ClientLayout>
    <Services />
  </ClientLayout>
</Route>

<Route path="/client/booking/:id">
  <ClientLayout>
    <Booking />
  </ClientLayout>
</Route>

{/* ... جميع مسارات العميل */}
```

#### بوابة السوق (Marketplace Portal)
```typescript
{/* بوابة السوق - محفل السوق */}
<Route path="/marketplace">
  <MarketplaceLayout>
    <Marketplace />
  </MarketplaceLayout>
</Route>

<Route path="/marketplace/offers">
  <MarketplaceLayout>
    <OffersMarketplace />
  </MarketplaceLayout>
</Route>

{/* ... جميع مسارات السوق */}
```

#### بوابة نسق (Nasaq Portal)
```typescript
{/* بوابة نسق - للموردين */}
<Route path="/nasaq">
  <NasaqLayout>
    <NasaqLanding />
  </NasaqLayout>
</Route>

<Route path="/nasaq/dashboard">
  <NasaqLayout>
    <VendorDashboard />
  </NasaqLayout>
</Route>

<Route path="/nasaq/services">
  <NasaqLayout>
    <VendorServices />
  </NasaqLayout>
</Route>

{/* ... جميع مسارات نسق */}
```

#### بوابة الأدمن (Admin Portal)
```typescript
{/* بوابة الأدمن */}
<Route path="/admin">
  <AdminLayout>
    <AdminDashboard />
  </AdminLayout>
</Route>

<Route path="/admin/users">
  <AdminLayout>
    <AdminUsersManagement />
  </AdminLayout>
</Route>

{/* ... جميع مسارات الأدمن */}
```

---

## أمثلة عملية

### مثال 1: تحويل مسار موجود إلى بوابة العميل

**قبل:**
```typescript
<Route path="/services">
  <Services />
</Route>
```

**بعد:**
```typescript
<Route path="/client/services">
  <ClientLayout>
    <Services />
  </ClientLayout>
</Route>
```

### مثال 2: تحويل مسار vendor إلى بوابة نسق

**قبل:**
```typescript
<Route path="/vendor/dashboard">
  {withVendorGuard(<VendorDashboard />)}
</Route>
```

**بعد:**
```typescript
<Route path="/nasaq/dashboard">
  <NasaqLayout>
    {withVendorGuard(<VendorDashboard />)}
  </NasaqLayout>
</Route>
```

### مثال 3: تحويل مسار admin إلى بوابة الأدمن

**قبل:**
```typescript
<Route path="/admin/users">
  {withAdminGuard(<AdminUsersManagement />)}
</Route>
```

**بعد:**
```typescript
<Route path="/admin/users">
  <AdminLayout>
    {withAdminGuard(<AdminUsersManagement />)}
  </AdminLayout>
</Route>
```

---

## خطوات التنفيذ التدريجي

### المرحلة 1: إضافة صفحة التوجيه (عاجل)
1. إضافة imports في App.tsx
2. إضافة مسار `/` مع PortalSelector
3. اختبار الصفحة

### المرحلة 2: تطبيق Layouts على البوابات (تدريجي)
1. **البدء بالأدمن** (أقل تعقيد):
   - تطبيق AdminLayout على جميع مسارات `/admin/*`
   - اختبار الثيم

2. **ثم نسق**:
   - تطبيق NasaqLayout على جميع مسارات `/vendor/*` → `/nasaq/*`
   - تحديث الروابط الداخلية
   - اختبار الثيم

3. **ثم السوق**:
   - تطبيق MarketplaceLayout على مسارات `/marketplace/*`
   - اختبار الثيم

4. **أخيراً العميل**:
   - تطبيق ClientLayout على جميع مسارات العميل
   - تحديث المسارات إلى `/client/*`
   - اختبار الثيم

### المرحلة 3: تحديث الروابط الداخلية
- البحث عن جميع `<Link>` و `useLocation()` في الكود
- تحديث المسارات للمسارات الجديدة
- مثال: `/services` → `/client/services`

### المرحلة 4: اختبار شامل
- اختبار التنقل بين البوابات
- اختبار تطبيق الثيمات
- اختبار Guards (withAdminGuard, withVendorGuard, etc.)
- اختبار على جميع الشاشات

---

## الفوائد

✅ **عزل كامل للألوان والستايل**: كل بوابة لها ثيم مستقل  
✅ **سهولة الصيانة**: تغيير ثيم بوابة من مكان واحد  
✅ **لا تكرار**: Theme System مركزي  
✅ **قابل للتوسع**: إضافة بوابات جديدة سهلة  
✅ **تجربة مستخدم أفضل**: كل بوابة لها هوية مميزة  

---

## ملاحظات مهمة

1. **Guards**: يمكن الاحتفاظ بـ Guards الحالية (withAdminGuard, withVendorGuard) داخل Layouts
2. **PublicLayout**: يمكن دمجه مع ClientLayout أو MarketplaceLayout حسب الحاجة
3. **الصفحات المشتركة**: مثل About, FAQ يمكن وضعها في ClientLayout أو NeutralLayout
4. **صفحات الدخول**: يفضل وضعها في NeutralLayout أو Layout البوابة المناسبة

---

## الخطوة التالية

**الأولوية:** تطبيق صفحة PortalSelector كصفحة رئيسية (/)

```typescript
// في App.tsx
<Route path="/">
  <NeutralLayout>
    <PortalSelector />
  </NeutralLayout>
</Route>
```

ثم التطبيق التدريجي للـ Layouts على البوابات الأخرى حسب الأولوية.
