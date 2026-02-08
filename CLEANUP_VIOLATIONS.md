# 🚨 تقرير المخالفات - Cleanup Violations Report

**التاريخ:** 2026-02-08  
**المرجع:** التنفيذ الإلزامي - Single Source of Truth

---

## 📊 الإحصائيات

- **عدد الملفات المخالفة:** 98 ملف
- **نوع المخالفة:** ألوان Hex (#) خارج `/themes/portals`
- **الحالة:** 🔴 **CRITICAL - يجب الإصلاح فوراً**

---

## 🎯 القاعدة المخالفة

**القاعدة الدستورية:**  
> الألوان لا تكون إلا داخل `/themes/portals/*`  
> أي ألوان داخل components/layouts يجب استبدالها بـ `var(--tokens)`

---

## 📋 الملفات المخالفة (عينة)

### Components المخالفة

1. **VendorsInfo.tsx** - يحتوي على `#5B9BD5` (نسق)
2. **NasaqLogin.tsx** - يحتوي على `#5B9BD5` (نسق)
3. **PortalHeader.tsx** - يحتوي على:
   - `#7e001c` (محفل)
   - `#b57edc` (سوق)
   - `#5B9BD5` (نسق)
4. **Onboarding.tsx** - يحتوي على:
   - `#7e001c` (محفل)
   - `#5B9BD5` (نسق)
   - `#4A8AC5` (نسق hover)
   - `#722F37` (محفل gradient)
5. **ServiceComparison.tsx** - يحتوي على `#A91D45`
6. **SmartBudgetPanel.tsx** - يحتوي على `#D4A574`
7. **PaymentMethodIcons.tsx** - يحتوي على عشرات الألوان الصريحة
8. **PaymentMethodsIcons.tsx** - يحتوي على عشرات الألوان الصريحة
9. **ManusDialog.tsx** - يحتوي على:
   - `#34322d`
   - `#858481`
   - `#1a1a19`
10. **NotificationDropdown.tsx** - يحتوي على `#6d1029`

### Pages المخالفة

- **98 ملف** إجمالاً يحتوي على ألوان Hex صريحة

---

## 🔍 أنواع المخالفات

### 1. ألوان Hex مباشرة
```tsx
// ❌ مخالف
<div className="bg-[#5B9BD5]">

// ✅ صحيح
<div className="bg-[var(--nasaq-primary)]">
```

### 2. ألوان في inline styles
```tsx
// ❌ مخالف
<div style={{ color: '#7e001c' }}>

// ✅ صحيح
<div style={{ color: 'var(--mahfal-primary)' }}>
```

### 3. ألوان في constants
```tsx
// ❌ مخالف
const MAHFAL_COLOR = "#7e001c";

// ✅ صحيح
// يجب أن تكون في /themes/portals/mahfal.ts فقط
```

---

## 📝 خطة الإصلاح

### المرحلة 1: الأولوية القصوى (Portal-specific)
- [ ] VendorsInfo.tsx
- [ ] NasaqLogin.tsx
- [ ] PortalHeader.tsx
- [ ] Onboarding.tsx

### المرحلة 2: Components المشتركة
- [ ] PaymentMethodIcons.tsx
- [ ] PaymentMethodsIcons.tsx
- [ ] ManusDialog.tsx
- [ ] NotificationDropdown.tsx
- [ ] ServiceComparison.tsx
- [ ] SmartBudgetPanel.tsx

### المرحلة 3: الباقي (98 ملف)
- [ ] استبدال جماعي باستخدام script

---

## 🛠️ الأدوات المطلوبة

### 1. Script التنظيف التلقائي
```bash
# استبدال جماعي للألوان الشائعة
yarn cleanup:colors
```

### 2. ESLint Rule
```json
{
  "no-hardcoded-colors": "error"
}
```

### 3. Pre-commit Hook
```bash
yarn lint:theme
```

---

## ⚠️ التحذيرات

1. **لا تنشئ ملفات جديدة** - عدّل الملفات المعتمدة فقط
2. **لا تنسخ الألوان** - استخدم `var(--tokens)` دائماً
3. **لا تترك ملفين يعملان لنفس الغرض**

---

## 📊 الحالة الحالية

```
✅ /themes/portals/* - نظيف 100%
❌ Components - 98 ملف مخالف
❌ Pages - عدد غير محدد
❌ Layouts - عدد غير محدد
```

---

## 🎯 الهدف النهائي

```
✅ /themes/portals/* - المرجع الوحيد
✅ Components - 0 ألوان صريحة
✅ Pages - 0 ألوان صريحة
✅ Layouts - 0 ألوان صريحة
✅ lint:theme - نظيف 100%
```

---

**الحالة:** 🔴 **CRITICAL - يتطلب إصلاح فوري**  
**الأولوية:** **P0 - أعلى أولوية**
