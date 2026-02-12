/**
 * Permission keys (RBAC)
 *
 * قاعدة ذهبية:
 * - ممنوع نعتمد على user.role لاتخاذ قرار صلاحية.
 * - القرار يكون على permissions فقط.
 */

export const PERMISSIONS = [
  // Core / Platform
  "core.admin",
  "core.moderator",
  "core.users.read",
  "core.users.write",

  // Vendor portal
  "vendor.portal.access",
  "vendor.facilities.manage",
  "vendor.services.manage",
  "vendor.bookings.manage",
  "vendor.employees.manage",

  // Marketplace / Souq
  "market.offers.read",
  "market.offers.write",
  "market.facilities.moderate",
  "market.reviews.moderate",

  // Mahfal (customer)
  "mahfal.events.manage",
  "mahfal.tasks.manage",
  "mahfal.messages.manage",
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];
