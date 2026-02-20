# Booking & Tenancy Hardening — Handover (2026-02-20)

## Scope Completed
- Enforced `orgId` scope in booking status/finalization paths.
- Routed vendor booking completion to unified finalize flow (financial + invoice + export logic).
- Propagated org context through finalize addon/export router.
- Added direct unit tests for org guard behavior.

## Code Changes
1. `server/finalize-order.ts`
   - Added `orgId` to `FinalizeOrderParams`.
   - Enforced booking/service org checks before finalize execution.
2. `server/booking-logic.ts`
   - Added `orgId` to `UpdateBookingStatusParams`.
   - Enforced org checks for booking/service in `updateBookingStatus`.
   - Forwarded `orgId` into `finalizeOrderAndExportService` on `completed` status.
3. `server/routers-booking.ts`
   - Passed `ctx.orgId` into `updateBookingStatus` mutation.
4. `server/finalize-order-addon.ts`
   - Added and propagated `orgId` through addon pipeline.
5. `server/routers-finalize-export.ts`
   - Added DB/org guard check via `assertBookingInOrg` when org context exists.
   - Passed `ctx.orgId` into addon call.
6. `server/routers-vendor-booking.ts`
   - Replaced `vendorCompleteBooking` call with unified `updateBookingStatus(..., status: "completed")`.
7. `server/orgGuards.test.ts` (new)
   - Added focused tests for org guard enforcement and legacy bridge behavior.

## Validation Results
- `npm run check` ✅
- `npx vitest run server/booking-logic.test.ts server/e2e-tests.test.ts` ✅ (52 tests)
- `npx vitest run server/orgGuards.test.ts` ✅ (5 tests)
- `npm run test:unit` ✅ (33 files / 623 tests)
- `npm run test:e2e` ✅ (2 files / 53 tests)

## Security/Tenancy Outcome
- Cross-tenant finalize/update paths now reject mismatched org context when `orgId` exists.
- Vendor completion now uses canonical finalize path, reducing divergence and persistence inconsistencies.

## Remaining Operational Note
- Integration suite still requires DB env (`TEST_DATABASE_URL` or `DATABASE_URL`) in runtime environment to execute.
