# نظام الأدوار والصلاحيات (Roles & Permissions System)

## الأدوار المتاحة

### 1. **User** (عميل)
- **الوصف:** مستخدم عادي يمكنه حجز الخدمات
- **الصلاحيات:**
  - تصفح الخدمات والمنشآت
  - إنشاء حجوزات
  - إدارة الملف الشخصي
  - عرض التقييمات

---

### 2. **Provider** (مقدم خدمة / مورد)
- **الوصف:** مورد يقدم خدمات عبر المنصة
- **الصلاحيات:**
  - إدارة المنشآت والخدمات
  - قبول/رفض الحجوزات
  - عرض التقارير المالية
  - إدارة الموظفين
  - تحميل الوثائق القانونية

---

### 3. **Moderator** (مشرف)
- **الوصف:** مشرف محتوى بصلاحيات محدودة
- **الصلاحيات:**
  - **مراجعة المحتوى:**
    - الموافقة/رفض التقييمات
    - الموافقة/رفض الخدمات الجديدة
    - الموافقة/رفض الوثائق القانونية
  - **إدارة الشكاوى:**
    - عرض الشكاوى والنزاعات
    - الرد على الشكاوى
    - تصعيد النزاعات للأدمن
  - **إدارة المستخدمين (محدودة):**
    - عرض قائمة المستخدمين
    - تعليق/تفعيل الحسابات
    - **لا يمكن:** حذف المستخدمين أو تغيير الأدوار

**القيود:**
- ❌ لا يمكن الوصول للإعدادات المالية
- ❌ لا يمكن تعديل نسب العمولات
- ❌ لا يمكن الوصول لإعدادات النظام
- ❌ لا يمكن ترقية/تخفيض رتبة المستخدمين

---

### 4. **Admin** (مدير)
- **الوصف:** مدير النظام بصلاحيات كاملة
- **الصلاحيات:**
  - **كل صلاحيات Moderator +**
  - إدارة الباقات والاشتراكات
  - إدارة الإعدادات المالية
  - إدارة نسب العمولات
  - إدارة الأدوار والصلاحيات
  - الوصول لجميع التقارير
  - إدارة إعدادات النظام
  - ترقية/تخفيض رتبة المستخدمين

---

## استخدام Procedures في tRPC

### 1. **protectedProcedure**
```typescript
// أي مستخدم مسجل دخول
protectedProcedure.query(async ({ ctx }) => {
  // ctx.user متاح
});
```

### 2. **providerProcedure**
```typescript
import { providerProcedure } from "./_core/procedures";

// مقدمي الخدمة فقط
providerProcedure.query(async ({ ctx }) => {
  // ctx.user.role === "provider"
});
```

### 3. **moderatorProcedure**
```typescript
import { moderatorProcedure } from "./_core/procedures";

// المشرفين والأدمن فقط
moderatorProcedure.mutation(async ({ ctx, input }) => {
  // ctx.user.role === "moderator" || "admin"
});
```

### 4. **adminProcedure**
```typescript
import { adminProcedure } from "./_core/procedures";

// الأدمن فقط
adminProcedure.mutation(async ({ ctx, input }) => {
  // ctx.user.role === "admin"
});
```

---

## أمثلة عملية

### مثال 1: Moderator يوافق على تقييم
```typescript
// server/routers-admin-reviews.ts
import { moderatorProcedure } from "./_core/procedures";

export const adminReviewsRouter = router({
  approveReview: moderatorProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Moderator يمكنه الموافقة على التقييمات
      await db.update(reviews)
        .set({ status: "approved", approvedBy: ctx.user.id })
        .where(eq(reviews.id, input.id));
      
      return { success: true };
    }),
});
```

### مثال 2: Admin فقط يمكنه تعديل العمولات
```typescript
// server/routers-admin-finance.ts
import { adminProcedure } from "./_core/procedures";

export const adminFinanceRouter = router({
  updateGlobalCommission: adminProcedure
    .input(z.object({ rate: z.number().min(0).max(100) }))
    .mutation(async ({ ctx, input }) => {
      // Admin فقط يمكنه تعديل نسبة العمولة
      await db.update(commissionSettings)
        .set({ rate: input.rate })
        .where(eq(commissionSettings.id, 1));
      
      return { success: true };
    }),
});
```

---

## ترقية مستخدم إلى Moderator

### من Admin Panel:
```typescript
// server/routers-admin.ts
changeUserRole: adminProcedure
  .input(z.object({
    id: z.number(),
    role: z.enum(["user", "provider", "admin", "moderator"]),
  }))
  .mutation(async ({ input }) => {
    await db.update(users)
      .set({ role: input.role })
      .where(eq(users.id, input.id));
    
    return { success: true };
  }),
```

### من Database مباشرة:
```sql
UPDATE users 
SET role = 'moderator' 
WHERE id = 123;
```

---

## Best Practices

1. **استخدم Procedures المناسبة:**
   - لا تستخدم `adminProcedure` لعمليات يمكن للـ Moderator القيام بها
   - استخدم `moderatorProcedure` للعمليات المشتركة

2. **توثيق الصلاحيات:**
   - أضف تعليقات توضح من يمكنه الوصول للـ API

3. **Audit Logging:**
   - سجل جميع العمليات الحساسة (من قام بها، متى، ماذا)

4. **Frontend Guards:**
   - أخفِ الأزرار/الصفحات التي لا يملك المستخدم صلاحية الوصول لها
   ```typescript
   const { user } = useAuth();
   
   {user?.role === 'admin' && (
     <Button>تعديل العمولات</Button>
   )}
   
   {(user?.role === 'admin' || user?.role === 'moderator') && (
     <Button>مراجعة التقييمات</Button>
   )}
   ```

---

## Migration Guide

إذا كنت تريد تحويل API موجود ليدعم Moderators:

### قبل:
```typescript
approveReview: adminProcedure
  .input(z.object({ id: z.number() }))
  .mutation(async ({ ctx, input }) => {
    // ...
  }),
```

### بعد:
```typescript
approveReview: moderatorProcedure // ← تغيير هنا فقط
  .input(z.object({ id: z.number() }))
  .mutation(async ({ ctx, input }) => {
    // نفس الكود
  }),
```

---

## الخلاصة

| الدور | الوصول | Use Case |
|------|--------|----------|
| **User** | محدود | عملاء المنصة |
| **Provider** | منشآته فقط | مقدمي الخدمات |
| **Moderator** | مراجعة المحتوى | فريق الدعم |
| **Admin** | كامل | الإدارة العليا |
