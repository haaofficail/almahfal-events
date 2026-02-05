# الأمر التنفيذي الشامل: Design System Recovery + Upgrade + Enforcement

## 📋 **Phase 1: Recovery (استرجاع الموجود)**

### 1.1 فحص المشروع
- [ ] البحث عن tokens (colors/spacing/typography/radius/shadow)
- [ ] البحث عن themes (ملفات theme قديمة/جديدة)
- [ ] البحث عن components (UI components)
- [ ] البحث عن layouts (shells/sidebars/headers)
- [ ] البحث عن legacy CSS/global overrides

### 1.2 تجميع في مسار واحد
- [ ] إنشاء مجلد `src/design-system`
- [ ] نقل جميع tokens/themes/components إلى المسار الجديد

---

## 📊 **Phase 2: Audit Report (تقرير الوضع الحالي - Before)**

### 2.1 تقرير الصفحات
- [ ] قائمة الصفحات التي لا تستخدم AppShell الصحيح
- [ ] قائمة الصفحات التي تستخدم CSS/Theme قديم
- [ ] قائمة المكوّنات غير المعتمدة
- [ ] قائمة الألوان الثابتة (HEX/RGB literals)

### 2.2 تقرير Routes
- [ ] قائمة Routes المكسورة (404)
- [ ] قائمة Routes بدون Theme صحيح

---

## 🔧 **Phase 3: Upgrade (إنشاء Tokens + Themes + Components)**

### 3.1 Tokens (Single Source) ✅
- [x] `design-system/tokens/colors.ts` ✅
- [x] `design-system/tokens/typography.ts` ✅
- [x] `design-system/tokens/spacing.ts` ✅
- [x] `design-system/tokens/radii.ts` ✅
- [x] `design-system/tokens/shadows.ts` ✅
- [ ] `design-system/tokens/zIndex.ts`
- [ ] `design-system/tokens/breakpoints.ts`

### 3.2 Themes (3 Themes فقط) ✅
- [x] `design-system/themes/theme.nasaq.ts` (أزرق) ✅
- [x] `design-system/themes/theme.souq.ts` (بنفسجي) ✅
- [x] `design-system/themes/theme.mahfal.ts` (عنابي + ذهبي) ✅
- [x] إضافة .theme-souq إلى index.css ✅

### 3.3 Component Library
- [ ] Button (primary/secondary/ghost/destructive + sizes + loading + icon)
- [ ] Input / Textarea
- [ ] Select / Combobox
- [ ] Checkbox / Radio / Switch
- [ ] Badge / Tag
- [ ] Card
- [ ] Tabs
- [ ] Modal + Drawer
- [ ] Toast/Notification
- [ ] Table/DataTable (فرز/فلترة/empty/loading)
- [ ] Pagination
- [ ] FiltersBar
- [ ] FormField wrapper (label, hint, error, required)

---

## 🎨 **Phase 4: Patterns (Templates / Layout Rules)**

### 4.1 Layout Patterns
- [ ] `design-system/patterns/AppShellLayout` (Sidebar + Header + Content)
- [ ] `design-system/patterns/AuthLayout`
- [ ] `design-system/patterns/PageHeader` (عنوان + وصف + Actions)
- [ ] `design-system/patterns/WizardLayout` (خطوات + Next/Back)
- [ ] `design-system/patterns/EmptyState`
- [ ] `design-system/patterns/LoadingState`
- [ ] `design-system/patterns/ErrorState`

---

## 🔄 **Phase 5: Migration Phase A (ربط Routes بـ AppShells)**

### 5.1 إنشاء AppShells
- [ ] `NasaqAppShell` - يفعّل ThemeProvider(nasaq)
- [ ] `SouqAppShell` - يفعّل ThemeProvider(souq)
- [ ] `MahfalAppShell` - يفعّل ThemeProvider(mahfal)

### 5.2 ربط Routes
- [ ] ربط جميع routes `/nasaq/*` بـ NasaqAppShell
- [ ] ربط جميع routes `/souq/*` بـ SouqAppShell
- [ ] ربط جميع routes `/mahfal/*` بـ MahfalAppShell
- [ ] إزالة تداخل ThemeProviders

---

## 🔄 **Phase 6: Migration Phase B (استبدال UI القديمة)**

### 6.1 استبدال Components
- [ ] استبدال جميع Buttons القديمة
- [ ] استبدال جميع Inputs القديمة
- [ ] استبدال جميع Cards القديمة
- [ ] استبدال جميع Modals القديمة
- [ ] استبدال جميع Tables القديمة

### 6.2 إزالة CSS القديم
- [ ] إزالة legacy CSS files
- [ ] إزالة inline styles
- [ ] إزالة ألوان ثابتة (HEX/RGB)

---

## 🛡️ **Phase 7: Enforcement (فحوصات Lint + CI)**

### 7.1 منع الاستيراد القديم
- [ ] إضافة ESLint rule لمنع import من theme/tokens القديمة
- [ ] إضافة ESLint rule لمنع CSS قديم

### 7.2 منع الألوان المباشرة
- [ ] إضافة ESLint rule لمنع HEX/RGB literals
- [ ] إضافة ESLint rule لمنع padding/margin literals

### 7.3 CI Checks
- [ ] إضافة CI check لفحص Design System compliance
- [ ] Build يفشل عند وجود خروقات

---

## 📖 **Phase 8: Final Audit + Documentation**

### 8.1 DESIGN_SYSTEM_REFERENCE.md
- [ ] كيف نستخدم الـ tokens
- [ ] كيف نبدّل بين الثيمات الثلاثة
- [ ] قائمة المكوّنات المعتمدة
- [ ] أنماط الصفحات (patterns) المعتمدة
- [ ] قواعد المنع (Governance)

### 8.2 Final Audit Report (After)
- [ ] تقرير Before/After
- [ ] صور/روابط لصفحات من كل نظام
- [ ] تأكيد 100% compliance

---

## ✅ **Definition of Done**

- [ ] `design-system` موجود كمجلد واحد
- [ ] `DESIGN_SYSTEM_REFERENCE.md` موجود ويشرح المرجع
- [ ] 3 ثيمات فقط تعمل بدون تداخل
- [ ] 100% من الصفحات تستخدم AppShell الصحيح
- [ ] لا يوجد استيراد للثيم القديم أو ألوان ثابتة
- [ ] Build يفشل عند وجود خروقات
- [ ] تقرير Before/After مع صور
