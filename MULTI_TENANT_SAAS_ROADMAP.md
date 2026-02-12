# خارطة طريق SaaS Multi-Tenant (الأولوية: البيع بدون صداع)

هذا الملف يحدد "أهم فالأهم" للوصول لنظام قابل للبيع والتوسع.

## المرحلة 4 (اللي بدأناها هنا): Tenancy Foundation
✅ أضيفت جداول:
- organizations
- organization_members
- organization_invites
- organization_domains

✅ أضيفت أعمدة توافقية:
- users.currentOrgId
- services.orgId
- facilities.orgId

✅ أضيفت طبقة Tenancy:
- server/_core/tenancy.ts
- server/_core/context.ts (orgId)
- server/_core/procedures.ts (orgScopedProcedure, vendorOrgProcedure)

✅ Router لإدارة المنشآت:
- server/routers-organizations.ts

## الأهم بعد هذا (ترتيب تنفيذي)
1) **تطبيق org scope على Vendor/Admin routers**
   - أي كتابة/تعديل (create/update/delete) لازم تستخدم vendorOrgProcedure
   - أي قراءة حساسة تعتمد orgId (حتى ما يطلع بيانات عميل لعميل)

2) **فصل البيانات القديمة (backfill)**
   - ترحيل facilities/services القديمة إلى orgId حسب ownerId
   - تثبيت users.currentOrgId تلقائيًا لأول منشأة

3) **سياسات البيع (Plans + Limits) على org**
   - نقل حدود الباقة من user -> organization
   - استهلاك limits: facilities/services/employees

4) **Domain/Subdomain routing**
   - orgDomains: التحقق من الدومين
   - ربط subdomain -> orgId في السياق

5) **واجهة Admin لإدارة الشركات**
   - Suspend/Activate Org
   - Impersonation + Org switch

6) **Auditing + Data partition tests**
   - اختبارات تمنع data leakage بين tenants
