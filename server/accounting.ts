/**
 * Accounting Ledger (Double-Entry) — نظام محاسبي مؤسسي
 *
 * هذا نظام محاسبة حقيقي (دفتر أستاذ + قيود مزدوجة) مبني كطبقة مستقلة.
 *
 * نطاقه الحالي (Enterprise-ready Foundation):
 * - Chart of Accounts (حسابات نظامية لكل منشأة)
 * - Journal Entries + Lines (قيود يومية)
 * - Posting من الفواتير والمدفوعات (Idempotent)
 *
 * ملاحظة مهمة:
 * - ما نهدف هنا نبني ERP كامل، لكن نبني “محرك محاسبة” صحيح يقدر يتوسع.
 */

import { TRPCError } from "@trpc/server";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  accountingAccounts,
  accountingJournalEntries,
  accountingJournalLines,
  accountingSettings,
  invoices,
  payments,
  bookings,
  services,
} from "../drizzle/schema";

export type AccountingSourceType = "invoice" | "payment" | "refund";

type SystemAccountKey =
  | "CASH"
  | "AR"
  | "REVENUE"
  | "REFUNDS"
  | "TAX_PAYABLE";

const DEFAULT_SYSTEM_ACCOUNTS: Record<
  SystemAccountKey,
  { code: string; nameAr: string; type: "asset" | "liability" | "equity" | "income" | "expense"; normal: "debit" | "credit" }
> = {
  CASH: { code: "1010", nameAr: "النقد / البنك", type: "asset", normal: "debit" },
  AR: { code: "1100", nameAr: "ذمم العملاء (AR)", type: "asset", normal: "debit" },
  REVENUE: { code: "4000", nameAr: "الإيرادات", type: "income", normal: "credit" },
  REFUNDS: { code: "5100", nameAr: "مصروفات الاسترجاع", type: "expense", normal: "debit" },
  TAX_PAYABLE: { code: "2100", nameAr: "ضريبة مستحقة", type: "liability", normal: "credit" },
};

function toMoney(v: unknown): string {
  const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : 0;
  if (!Number.isFinite(n)) return "0.00";
  return n.toFixed(2);
}

function moneyGtZero(v: unknown): boolean {
  const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : 0;
  return Number.isFinite(n) && n > 0;
}

/**
 * يضمن وجود شجرة حسابات أساسية لكل منشأة + حفظ الـ Settings.
 */
export async function ensureFacilityAccounting(facilityId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
  if (!facilityId || facilityId <= 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "facilityId غير صالح للمحاسبة" });
  }

  // 1) إنشاء الحسابات النظامية إن لم تكن موجودة
  for (const key of Object.keys(DEFAULT_SYSTEM_ACCOUNTS) as SystemAccountKey[]) {
    const def = DEFAULT_SYSTEM_ACCOUNTS[key];
    const existing = await db
      .select({ id: accountingAccounts.id })
      .from(accountingAccounts)
      .where(and(eq(accountingAccounts.facilityId, facilityId), eq(accountingAccounts.code, def.code)))
      .limit(1);

    if (!existing[0]) {
      await db.insert(accountingAccounts).values({
        facilityId,
        code: def.code,
        nameAr: def.nameAr,
        type: def.type,
        normalBalance: def.normal,
        isSystem: true,
      });
    }
  }

  // 2) تأكيد settings (mapping للحسابات الأساسية)
  const [settings] = await db
    .select()
    .from(accountingSettings)
    .where(eq(accountingSettings.facilityId, facilityId))
    .limit(1);

  if (!settings) {
    const idsByCode: Record<string, number> = {};
    const rows = await db
      .select({ id: accountingAccounts.id, code: accountingAccounts.code })
      .from(accountingAccounts)
      .where(eq(accountingAccounts.facilityId, facilityId));

    for (const r of rows) idsByCode[r.code] = r.id;

    await db.insert(accountingSettings).values({
      facilityId,
      currency: "SAR",
      cashAccountId: idsByCode[DEFAULT_SYSTEM_ACCOUNTS.CASH.code],
      receivablesAccountId: idsByCode[DEFAULT_SYSTEM_ACCOUNTS.AR.code],
      revenueAccountId: idsByCode[DEFAULT_SYSTEM_ACCOUNTS.REVENUE.code],
      refundsAccountId: idsByCode[DEFAULT_SYSTEM_ACCOUNTS.REFUNDS.code],
      taxPayableAccountId: idsByCode[DEFAULT_SYSTEM_ACCOUNTS.TAX_PAYABLE.code],
    });
  }

  return true;
}

async function getFacilitySettingsOrThrow(facilityId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
  await ensureFacilityAccounting(facilityId);

  const [settings] = await db
    .select()
    .from(accountingSettings)
    .where(eq(accountingSettings.facilityId, facilityId))
    .limit(1);
  if (!settings) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Accounting settings missing" });
  return settings;
}

/**
 * إنشاء قيد يومية Idempotent.
 */
export async function createJournalEntryIdempotent(params: {
  facilityId: number;
  entryDate: Date;
  description: string;
  sourceType: AccountingSourceType;
  sourceId: number;
  sourceEvent: string; // e.g. invoice_issued, payment_completed
  createdById?: number | null;
  lines: Array<{ accountId: number; debit?: string; credit?: string; memo?: string | null }>;
}) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

  const {
    facilityId,
    entryDate,
    description,
    sourceType,
    sourceId,
    sourceEvent,
    createdById,
    lines,
  } = params;

  // تحقق ميزان القيد
  const debitSum = lines.reduce((a, l) => a + parseFloat(l.debit || "0"), 0);
  const creditSum = lines.reduce((a, l) => a + parseFloat(l.credit || "0"), 0);
  if (Math.abs(debitSum - creditSum) > 0.005) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `قيد غير متزن: debit=${debitSum.toFixed(2)} credit=${creditSum.toFixed(2)}`,
    });
  }

  // Idempotency: نفس المصدر + الحدث
  const existing = await db
    .select({ id: accountingJournalEntries.id })
    .from(accountingJournalEntries)
    .where(
      and(
        eq(accountingJournalEntries.facilityId, facilityId),
        eq(accountingJournalEntries.sourceType, sourceType),
        eq(accountingJournalEntries.sourceId, sourceId),
        eq(accountingJournalEntries.sourceEvent, sourceEvent)
      )
    )
    .limit(1);

  if (existing[0]) {
    return { entryId: existing[0].id, alreadyExists: true as const };
  }

  const entryNumber = `JE-${facilityId}-${Date.now()}`;
  const ins = await db
    .insert(accountingJournalEntries)
    .values({
      facilityId,
      entryNumber,
      entryDate,
      description,
      sourceType,
      sourceId,
      sourceEvent,
      status: "posted",
      createdById: createdById ?? null,
    })
    .$returningId();

  const entryId = ins[0]?.id;
  if (!entryId) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create journal entry" });

  for (const l of lines) {
    await db.insert(accountingJournalLines).values({
      entryId,
      accountId: l.accountId,
      debit: l.debit ?? "0.00",
      credit: l.credit ?? "0.00",
      memo: l.memo ?? null,
    });
  }

  return { entryId, alreadyExists: false as const };
}

/**
 * Posting: إصدار فاتورة (Invoice Issued) -> DR AR / CR Revenue (+ Tax Payable)
 */
export async function postInvoiceIssued(invoiceId: number, createdById?: number | null) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

  const [inv] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1);
  if (!inv) throw new TRPCError({ code: "NOT_FOUND", message: "الفاتورة غير موجودة" });

  const facilityId = inv.facilityId;
  if (!facilityId || facilityId <= 0) return { skipped: true as const, reason: "Missing facilityId" };

  const settings = await getFacilitySettingsOrThrow(facilityId);
  const total = toMoney(inv.total);
  const tax = toMoney(inv.tax);
  const netRevenue = (parseFloat(total) - parseFloat(tax)).toFixed(2);

  const lines: Array<{ accountId: number; debit?: string; credit?: string; memo?: string | null }> = [];
  lines.push({ accountId: settings.receivablesAccountId, debit: total, memo: "إثبات ذمم العميل" });
  lines.push({ accountId: settings.revenueAccountId, credit: netRevenue, memo: "إثبات الإيراد" });
  if (moneyGtZero(tax) && settings.taxPayableAccountId) {
    lines.push({ accountId: settings.taxPayableAccountId, credit: tax, memo: "ضريبة مستحقة" });
  }

  return await createJournalEntryIdempotent({
    facilityId,
    entryDate: inv.createdAt ?? new Date(),
    description: `إصدار فاتورة ${inv.invoiceNumber}`,
    sourceType: "invoice",
    sourceId: invoiceId,
    sourceEvent: "invoice_issued",
    createdById,
    lines,
  });
}

/**
 * Posting: دفع فاتورة/حجز -> DR Cash / CR AR
 * - يشتق facilityId عبر booking -> service.
 */
export async function postPaymentCompleted(paymentId: number, createdById?: number | null) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

  const [pay] = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1);
  if (!pay) throw new TRPCError({ code: "NOT_FOUND", message: "الدفعة غير موجودة" });
  if (pay.status !== "completed") {
    return { skipped: true as const, reason: "Payment not completed" };
  }

  const [bk] = await db.select().from(bookings).where(eq(bookings.id, pay.bookingId)).limit(1);
  if (!bk) return { skipped: true as const, reason: "Booking not found" };
  const [svc] = await db.select().from(services).where(eq(services.id, bk.serviceId)).limit(1);
  const facilityId = svc?.facilityId || 0;
  if (!facilityId) return { skipped: true as const, reason: "Missing facilityId" };

  const settings = await getFacilitySettingsOrThrow(facilityId);
  const amt = toMoney(pay.amount);

  return await createJournalEntryIdempotent({
    facilityId,
    entryDate: pay.createdAt ?? new Date(),
    description: `استلام دفعة #${paymentId} للحجز #${pay.bookingId}`,
    sourceType: "payment",
    sourceId: paymentId,
    sourceEvent: "payment_completed",
    createdById,
    lines: [
      { accountId: settings.cashAccountId, debit: amt, memo: "زيادة النقد" },
      { accountId: settings.receivablesAccountId, credit: amt, memo: "تسوية ذمم العميل" },
    ],
  });
}

/**
 * Posting: فاتورة مدفوعة مباشرة (بدون المرور على AR) -> DR Cash / CR Revenue (+Tax)
 * مفيد لحالات invoice.status = paid عند الإنشاء.
 */
export async function postPaidInvoiceDirect(invoiceId: number, createdById?: number | null) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

  const [inv] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1);
  if (!inv) throw new TRPCError({ code: "NOT_FOUND", message: "الفاتورة غير موجودة" });
  const facilityId = inv.facilityId;
  if (!facilityId || facilityId <= 0) return { skipped: true as const, reason: "Missing facilityId" };

  const settings = await getFacilitySettingsOrThrow(facilityId);
  const total = toMoney(inv.total);
  const tax = toMoney(inv.tax);
  const netRevenue = (parseFloat(total) - parseFloat(tax)).toFixed(2);

  const lines: Array<{ accountId: number; debit?: string; credit?: string; memo?: string | null }> = [];
  lines.push({ accountId: settings.cashAccountId, debit: total, memo: "استلام نقد" });
  lines.push({ accountId: settings.revenueAccountId, credit: netRevenue, memo: "إثبات الإيراد" });
  if (moneyGtZero(tax) && settings.taxPayableAccountId) {
    lines.push({ accountId: settings.taxPayableAccountId, credit: tax, memo: "ضريبة مستحقة" });
  }

  return await createJournalEntryIdempotent({
    facilityId,
    entryDate: inv.paidAt ?? inv.createdAt ?? new Date(),
    description: `فاتورة مدفوعة ${inv.invoiceNumber}`,
    sourceType: "invoice",
    sourceId: invoiceId,
    sourceEvent: "invoice_paid_direct",
    createdById,
    lines,
  });
}
