import "server-only";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import type { Db } from "@salora/cms/db";
import type { MutationResult } from "@salora/cms/mutations";
import { requireEditor } from "./auth";
import { revalidateWebsite } from "./revalidate";

export type ActionResult<T = undefined> =
  | { ok: true; data: T; warning?: string }
  | { ok: false; error: string };

/**
 * Standard wrapper for every dashboard Server Action:
 * check the user is an editor → run the validated mutation → refresh the
 * dashboard view → tell the website to refresh → return a plain result the
 * form can show (never throws to the client).
 */
export async function runMutation<T>(
  mutate: (db: Db) => Promise<MutationResult<T>>,
  revalidate: string | string[] = [],
): Promise<ActionResult<T>> {
  try {
    const { db } = await requireEditor();
    const result = await mutate(db);
    for (const path of Array.isArray(revalidate) ? revalidate : [revalidate]) revalidatePath(path);
    const site = await revalidateWebsite(result.tags);
    return { ok: true, data: result.data, warning: site.ok ? undefined : `Saved. The website could not be refreshed yet (${site.error}).` };
  } catch (error) {
    if (error instanceof ZodError) {
      const issue = error.issues[0];
      return { ok: false, error: issue ? `${issue.path.join(" › ") || "Value"}: ${issue.message}` : "Invalid input" };
    }
    // Next.js redirects are thrown errors; let them through.
    if (error && typeof error === "object" && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    return { ok: false, error: error instanceof Error ? error.message : "Something went wrong" };
  }
}
