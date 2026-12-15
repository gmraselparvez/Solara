"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import * as orders from "@salora/cms/orders";
import type { StaffRole } from "@salora/database/types";
import { requireRole, ALL_STAFF, CONTENT_ROLES, OWNER_ONLY } from "@/lib/auth";

type Result = { ok: true } | { ok: false; error: string };

/** Run an operations action for the given roles and return a plain result. */
async function run(roles: readonly StaffRole[], paths: string[], fn: (db: Awaited<ReturnType<typeof requireRole>>["db"]) => Promise<void>): Promise<Result> {
  try {
    const { db } = await requireRole(roles);
    await fn(db);
    for (const p of paths) revalidatePath(p);
    return { ok: true };
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw error;
    if (error instanceof ZodError) return { ok: false, error: error.issues[0]?.message ?? "Invalid input" };
    return { ok: false, error: error instanceof Error ? error.message : "Something went wrong" };
  }
}

export async function confirmPaymentAction(id: string) {
  return run(CONTENT_ROLES, ["/orders", "/sales", "/kitchen"], (db) => orders.confirmPayment(db, id));
}

export async function cancelOrderAction(id: string) {
  return run(CONTENT_ROLES, ["/orders", "/sales", "/kitchen"], (db) => orders.cancelSubscription(db, id));
}

/** Any staff member, so the delivery person can record the cash on the spot. */
export async function setCashReceivedAction(subscriptionId: string, received: boolean) {
  return run(ALL_STAFF, ["/kitchen", "/orders", "/sales"], (db) => orders.setCashReceived(db, subscriptionId, received));
}

export async function setDeliveredAction(dayId: string, delivered: boolean) {
  return run(ALL_STAFF, ["/kitchen"], (db) => orders.setDayDelivered(db, dayId, delivered));
}

export async function setKitchenStageAction(date: string, meal: "lunch" | "dinner", stage: orders.KitchenStage) {
  return run(ALL_STAFF, ["/kitchen"], (db) => orders.setKitchenStage(db, date, meal, stage));
}

export async function setStaffRoleAction(email: string, role: orders.StaffRoleKey | null) {
  return run(OWNER_ONLY, ["/staff"], (db) => orders.setStaffRole(db, email, role));
}
