import type { Request } from "express";
import { auditLogs } from "../drizzle/schema";
import { getDb } from "./db";
import { appLogger } from "./logger";

export interface CriticalAuditInput {
  organizationId?: number | null;
  actorId?: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  ipAddress?: string | null;
}

export function extractIpFromRequest(req?: Request): string | null {
  if (!req) return null;
  const xf = req.headers["x-forwarded-for"];
  const forwarded = Array.isArray(xf) ? xf[0] : xf;
  return (
    forwarded?.split(",")[0]?.trim() ||
    req.ip ||
    req.socket?.remoteAddress ||
    null
  );
}

export async function logCriticalAudit(input: CriticalAuditInput): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(auditLogs).values({
      organizationId: input.organizationId ?? null,
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      ipAddress: input.ipAddress ?? null,
      userId: input.actorId ?? null,
      userIp: input.ipAddress ?? null,
      resource: input.entityType,
      resourceId: input.entityId ?? null,
      success: true,
    });
  } catch (error: any) {
    appLogger.error("audit.insert_failed", {
      action: input.action,
      entityType: input.entityType,
      message: error?.message,
    });
  }
}
