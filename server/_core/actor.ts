import type { User } from "../../drizzle/schema";
import { hasPermission } from "./rbac";

export type ActorRole = "admin" | "moderator" | "provider" | "user";

/**
 * Resolve actor role for audit/logging ONLY.
 * Decisions (allow/deny) must use permissions.
 */
export async function resolveActorRole(user: User): Promise<ActorRole> {
  if (await hasPermission(user, "core.admin")) return "admin";
  if (await hasPermission(user, "core.moderator")) return "moderator";
  if (await hasPermission(user, "vendor.portal.access")) return "provider";
  return "user";
}
