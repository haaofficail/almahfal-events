import { adminProcedure } from "./_core/procedures";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Admin Accounting Router — نظام المحاسبة (دفتر الأستاذ)
 *
 * يقدم API للأدمن لإدارة شجرة الحسابات واستعراض القيود.
 * (Foundation) — قابل للتوسع لاحقاً إلى Trial Balance / Financial Statements.
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, eq, desc, gte, lte, sql } from "drizzle-orm";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  accountingAccounts,
  accountingJournalEntries,
  accountingJournalLines,
} from "../drizzle/schema";
import { ensureFacilityAccounting } from "./accounting";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "يجب أن تكون أدمن" });
  }
  return next({ ctx });
});

export const adminAccountingRouter = router({
  ensureFacility: adminProcedure
    .input(z.object({ facilityId: zLocalizedInt().positive() }))
    .mutation(async ({ input }) => {
      await ensureFacilityAccounting(input.facilityId);
      return { success: true };
    }),

  listAccounts: adminProcedure
    .input(z.object({ facilityId: zLocalizedInt().positive() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      await ensureFacilityAccounting(input.facilityId);

      const rows = await db
        .select()
        .from(accountingAccounts)
        .where(eq(accountingAccounts.facilityId, input.facilityId))
        .orderBy(sql`CAST(${accountingAccounts.code} AS UNSIGNED), ${accountingAccounts.code}`);

      return { accounts: rows };
    }),

  listJournalEntries: adminProcedure
    .input(
      z.object({
        facilityId: zLocalizedInt().positive(),
        from: z.date().optional(),
        to: z.date().optional(),
        limit: zLocalizedInt().min(1).max(200).default(50),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      await ensureFacilityAccounting(input.facilityId);

      const conditions = [eq(accountingJournalEntries.facilityId, input.facilityId)];
      if (input.from) conditions.push(gte(accountingJournalEntries.entryDate, input.from));
      if (input.to) conditions.push(lte(accountingJournalEntries.entryDate, input.to));

      const rows = await db
        .select()
        .from(accountingJournalEntries)
        .where(and(...conditions))
        .orderBy(desc(accountingJournalEntries.entryDate), desc(accountingJournalEntries.id))
        .limit(input.limit);

      return { entries: rows };
    }),

  getJournalEntry: adminProcedure
    .input(z.object({ entryId: zLocalizedInt().positive() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [entry] = await db
        .select()
        .from(accountingJournalEntries)
        .where(eq(accountingJournalEntries.id, input.entryId))
        .limit(1);
      if (!entry) throw new TRPCError({ code: "NOT_FOUND", message: "القيد غير موجود" });

      const lines = await db
        .select({
          id: accountingJournalLines.id,
          entryId: accountingJournalLines.entryId,
          accountId: accountingJournalLines.accountId,
          debit: accountingJournalLines.debit,
          credit: accountingJournalLines.credit,
          memo: accountingJournalLines.memo,
          accountCode: accountingAccounts.code,
          accountNameAr: accountingAccounts.nameAr,
        })
        .from(accountingJournalLines)
        .innerJoin(accountingAccounts, eq(accountingAccounts.id, accountingJournalLines.accountId))
        .where(eq(accountingJournalLines.entryId, input.entryId))
        .orderBy(accountingJournalLines.id);

      return { entry, lines };
    }),
});
