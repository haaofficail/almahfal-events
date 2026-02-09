# 📐 Enterprise Sidebar Model — منصة محفل

> مواصفات السايدبار المؤسسي الديناميكي الذي يقرأ من feature-registry ويدعم كل البوابات

---

## 1. المبادئ الأساسية

1. **مصدر واحد للحقيقة**: السايدبار يقرأ من `feature-registry.ts` — لا عناصر ثابتة في الكود
2. **كل الأقسام تظهر**: حتى غير المكتملة — مع وسم حالة واضح
3. **تجميع ذكي**: العناصر مجمعة حسب `group` من الـ registry
4. **صلاحيات تلقائية**: العناصر تختفي تلقائياً حسب `owner` و `role`
5. **Feature flags**: العناصر المحكومة بـ flag تظهر/تختفي تلقائياً
6. **Badge حالة**: كل عنصر يحمل badge يوضح حالته (جاهز / قريباً / تحت الإعداد)

---

## 2. هيكل العنصر

```typescript
interface SidebarItem {
  key: string;           // من feature-registry
  label: string;         // النص العربي
  icon: LucideIcon;      // الأيقونة
  href: string;          // المسار
  group: string;         // المجموعة
  status: 'complete' | 'draft' | 'stub' | 'locked' | 'flagged';
  badge?: string;        // وسم إضافي (عدد، "جديد"، إلخ)
  statusLabel: string;   // "قريباً" | "تحت الإعداد" | ""
  visible: boolean;      // محسوب من role + flag
}
```

---

## 3. مجموعات السايدبار

### 3.1 بوابة المورد (Vendor)

| المجموعة | العناصر | الأيقونة |
|----------|---------|----------|
| **الرئيسية** | لوحة التحكم | LayoutDashboard |
| **إدارة المحتوى** | الخدمات، الحجوزات، العملاء، العروض، المشاريع، مقدمي الخدمات | Package, Calendar, Users, Tag, Briefcase, UserCheck |
| **المالية** | الفواتير، المحفظة، المالية، التقارير، الاشتراك | CreditCard, Wallet, DollarSign, BarChart3, Crown |
| **التواصل** | الرسائل، التقييمات | MessageSquare, Star |
| **أدوات** | مزامنة التقويم، سجل النشاط، التنبيهات، العمليات اليومية | CalendarSync, Activity, Bell, Clock |
| **الإعدادات** | الإعدادات، الملف الشخصي | Settings, User |
| **إضافة** | إضافة خدمة، اشتراك، منتج، بطاقة هدية، باقة | Plus, PlusCircle |
| **متقدم** | الموقع المصغر، حجوزات خارجية، إعدادات العربون | Globe, ExternalLink, Shield |

### 3.2 بوابة الأدمن (Admin)

| المجموعة | العناصر |
|----------|---------|
| **الرئيسية** | لوحة التحكم |
| **إدارة المحتوى** | المنشآت، الخدمات، الحجوزات |
| **إدارة المستخدمين** | المستخدمين، مقدمي الخدمات، التقييمات |
| **المالية والتقارير** | الاشتراكات، طلبات السحب، التقارير، الكوبونات |
| **التسويق** | برنامج الولاء، الإحالات |
| **النظام** | الإشعارات، سجل النشاط، الفئات، إعدادات الثيم |

---

## 4. Badge الحالة

| الحالة | اللون | النص | CSS Class |
|--------|-------|------|-----------|
| Complete | — | لا يظهر | — |
| Draft | `var(--portal-warning)` | قريباً | `badge-coming-soon` |
| Stub | `var(--portal-muted)` | تحت الإعداد | `badge-in-progress` |
| Locked | `var(--portal-muted)` | 🔒 | `badge-locked` |
| Flagged | `var(--portal-info)` | تجريبي | `badge-experimental` |

---

## 5. سلوك النقر حسب الحالة

| الحالة | السلوك عند النقر |
|--------|-----------------|
| **Complete** | انتقال عادي للصفحة |
| **Draft** | انتقال للصفحة مع banner "هذا القسم قيد التطوير" |
| **Stub** | toast "هذا القسم تحت الإعداد — سيتوفر قريباً" |
| **Locked** | toast "ليس لديك صلاحية الوصول لهذا القسم" |
| **Flagged** | حسب حالة الـ flag |

---

## 6. التصميم البصري

### 6.1 العنصر النشط

```css
.sidebar-item-active {
  background: linear-gradient(to-left, var(--portal-primary-light), transparent);
  color: var(--portal-primary);
  border-right: 2px solid var(--portal-primary);
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}
```

### 6.2 العنصر غير النشط

```css
.sidebar-item {
  color: var(--portal-text-secondary);
  transition: all 200ms;
}
.sidebar-item:hover {
  background: var(--portal-hover);
  color: var(--portal-primary);
}
```

### 6.3 عنوان المجموعة

```css
.sidebar-group-title {
  font-size: 0.65rem;
  font-weight: 600;
  color: var(--portal-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.5rem 1rem;
  margin-top: 0.75rem;
}
```

### 6.4 Badge الحالة

```css
.sidebar-badge {
  font-size: 0.6rem;
  padding: 0.1rem 0.4rem;
  border-radius: 9999px;
  font-weight: 500;
}
.badge-coming-soon {
  background: oklch(0.95 0.05 85);
  color: oklch(0.55 0.12 65);
}
.badge-in-progress {
  background: oklch(0.95 0.01 250);
  color: oklch(0.55 0.03 250);
}
```

---

## 7. Responsive Behavior

| الحجم | السلوك |
|-------|--------|
| **Desktop (md+)** | سايدبار ثابت يمين 256px، قابل للطي إلى 64px (أيقونات فقط) |
| **Mobile** | سايدبار مخفي، يظهر كـ drawer من اليمين عند النقر على hamburger |
| **Collapsed** | أيقونات فقط + tooltip عند hover، المجموعات تختفي |

---

## 8. الخوارزمية

```
1. قراءة features من feature-registry حسب owner (vendor/admin)
2. تصفية حسب role المستخدم الحالي
3. تصفية حسب feature flags النشطة
4. تجميع حسب group
5. ترتيب المجموعات حسب الأولوية المحددة
6. لكل عنصر: حساب status + badge + visible
7. عرض مع animations
```

---

## 9. التكامل مع feature-registry.ts

السايدبار يستخدم الدوال التالية من `feature-registry.ts`:

```typescript
// استخراج features حسب المالك
getFeaturesByOwner('vendor') → Feature[]

// تجميع حسب المجموعة
getNavigationGroups('vendor') → Record<string, Feature[]>

// فحص حالة feature
getFeatureByKey('vendor_services') → Feature | undefined
```

---

## 10. الفرق عن السايدبار الحالي

| الجانب | الحالي | المؤسسي الجديد |
|--------|--------|---------------|
| **المصدر** | مصفوفة ثابتة (9 عناصر) | feature-registry (50+ عنصر) |
| **التجميع** | بدون مجموعات | 8 مجموعات مسماة |
| **الحالة** | بدون badges | badge لكل عنصر |
| **الصلاحيات** | بدون فلترة | فلترة تلقائية |
| **Feature Flags** | بدون دعم | دعم كامل |
| **الأقسام المخفية** | 38 feature مخفية | كل الأقسام ظاهرة |
| **Collapsed** | أيقونات فقط | أيقونات + tooltip |
| **Mobile** | drawer بسيط | drawer مع مجموعات |
