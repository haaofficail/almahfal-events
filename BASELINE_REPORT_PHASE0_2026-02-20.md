# Baseline Report — Phase 0 (2026-02-20)

## 1) Build/Test Baseline

- **Frameworks**: `Vitest` (`vitest.config.ts`) + custom suite splitter `scripts/run-tests.mjs`.
- **Scripts**: `test:unit`, `test:integration`, `test:e2e`, `test:all`, و harness عبر `scripts/test-db-harness.mjs`.
- **Build status**: `npm run check` ✅, `npm run build` ✅.
- **Unit status**: `33/33` ملفات، `623` اختبار ✅.
- **Integration status (قبل الإصلاح)**: كان يتم **تخطيها** عند غياب `TEST_DATABASE_URL` برسالة skip.

## 2) Payment Flow Map (Current)

### A. Generic payments (legacy)
- `server/routers.ts` → `payments.create` ينشئ سجل دفع مباشرة `status=completed` ثم يحدّث الحجز إلى `paid`.

### B. HyperPay flow
- `server/routers-hyperpay.ts`
  - `createCheckout` → ينشئ checkout + payment pending.
  - `verifyPayment` → يقرأ حالة HyperPay ويحوّل `completed/failed`.
  - `processRefund` → refund + تحديث booking/payment.
- HyperPay SDK: `server/_core/hyperpay.ts`.

### C. Stripe webhook flow (subscriptions)
- المعالجة في `server/stripe-webhook.ts` مع idempotency عبر جدول `idempotency_keys`.
- ملاحظة: handler غير مربوط كـ Express route عام حاليًا (يُستخدم أساسًا عبر الاستدعاء البرمجي/الاختبارات).

### D. Flexible payment agreements
- `server/routers-payment-agreements.ts` + جداول:
  - `payment_agreements`
  - `agreement_installments`
  - `payment_proofs`
  - `payment_timeline`

## 3) Env Inventory (Runtime-referenced)

### Core / Server
- `DATABASE_URL`, `TEST_DATABASE_URL`, `NODE_ENV`, `PORT`
- `JWT_SECRET`, `OWNER_OPEN_ID`, `OAUTH_SERVER_URL`
- `MAHFAL_ENV`, `MAHFAL_DEV_MODE`
- `SENTRY_DSN`, `RESEND_API_KEY`
- `TAQNYAT_BEARER_TOKEN`, `TAQNYAT_SENDER_ID`
- `UNIFONIC_APP_SID`, `UNIFONIC_SENDER_ID`
- `HYPERPAY_ENTITY_ID`, `HYPERPAY_ACCESS_TOKEN`, `HYPERPAY_TEST_MODE`
- `SITE_URL`, `VITE_APP_URL`

### Client
- `VITE_ANALYTICS_ENDPOINT`, `VITE_ANALYTICS_WEBSITE_ID`
- `VITE_SENTRY_DSN`
- `VITE_FRONTEND_FORGE_API_KEY`, `VITE_FRONTEND_FORGE_API_URL`
- `MODE`, `DEV`

### Build/Release fingerprint
- `APP_VERSION`, `GIT_SHA`, `COMMIT_SHA`, `VERCEL_GIT_COMMIT_SHA`, `RENDER_GIT_COMMIT`, `RAILWAY_GIT_COMMIT_SHA`, `DEPLOYED_AT`, `BUILD_TIME`

## 4) UX Blockers (Commercial Paths)

### Confirmed launch blockers
- `client/src/pages/MarketplaceStores.tsx`
  - زر الاستفسار يعرض toast "قريباً" بدل flow فعلي.
- `client/src/pages/OfferDetail.tsx`
  - إجراء تجاري يعرض "ستتوفر هذه الميزة قريباً".
- `client/src/pages/vendor/settings/SecuritySettings.tsx`
  - رسالة ميزة "قيد التطوير".
- `client/src/pages/vendor/VendorSubscription.tsx`
  - ترقية الاشتراك "متاحة قريباً".
- `client/src/pages/Settings.tsx`
  - إجراءات تعرض "ستتوفر هذه الميزة قريباً".

### Draft/stub gating infra موجودة
- `client/src/shared/feature-registry.ts`
- `client/src/shared/feature-guard.tsx`
- `client/src/components/institutional/ComingSoonPage.tsx`

## 5) Baseline Risks

- integration كانت قابلة للتخطي محليًا بدون DB test مخصص.
- مسارات الدفع متفرقة بين legacy + HyperPay + Stripe webhook + payment agreements.
- لا يوجد gate موحد صارم للتحقق من env قبل التشغيل/النشر.
- placeholders في مسارات تجارية حرجة تؤدي dead-end.
