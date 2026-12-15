import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@salora/database/server";
import { getStaffProfile } from "@salora/cms/mutations";
import type { StaffRole } from "@salora/database/types";

export const ALL_STAFF: readonly StaffRole[] = ["owner", "editor", "kitchen", "packing", "delivery"];
export const CONTENT_ROLES: readonly StaffRole[] = ["owner", "editor"];
export const OWNER_ONLY: readonly StaffRole[] = ["owner"];

/** Signed-in staff member for this request (deduplicated per render with React cache). */
export const getSession = cache(async () => {
  const db = await createClient();
  const profile = await getStaffProfile(db);
  return { db, profile };
});

/**
 * Require a signed-in staff member with one of `allowed` roles.
 * Kitchen, packing and delivery staff are sent to the Kitchen screen; people
 * without any role see "no access". The database enforces the same rules.
 */
export async function requireRole(allowed: readonly StaffRole[] = ALL_STAFF) {
  const { db, profile } = await getSession();
  if (!profile) redirect("/login");
  if (!profile.role) redirect("/no-access");
  if (!allowed.includes(profile.role)) redirect(CONTENT_ROLES.includes(profile.role) ? "/" : "/kitchen");
  return { db, profile: { ...profile, role: profile.role } };
}

/** Owners and editors: website content, menu, prices, orders. */
export const requireEditor = () => requireRole(CONTENT_ROLES);
