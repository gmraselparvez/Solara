"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@salora/database/server";
import { setDayPaused } from "@salora/cms/orders";

export type ActionState = { ok?: boolean; error?: string; step?: "email" | "code"; email?: string };

const NEXT_PREFIXES = ["/account", "/order", "/plans", "/calculator"];

/** Only same-site paths under known sections; anything else (//evil.com,
 * /\evil.com, control characters) falls back to /account. */
function safeNext(value: unknown): string {
  if (typeof value !== "string" || value.length > 512) return "/account";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/account";
  if ([...value].some((c) => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f)) return "/account";
  const path = value.split(/[?#]/)[0];
  const known = path === "/" || NEXT_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
  return known ? value : "/account";
}

/** Step 1: email a 6-digit sign-in code (creates the account on first use). */
export async function sendCodeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = z.email().safeParse(String(formData.get("email") ?? "").trim());
  if (!email.success) return { step: "email", error: "Enter a valid email address." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email: email.data, options: { shouldCreateUser: true } });
  if (error) return { step: "email", email: email.data, error: error.message };
  return { step: "code", email: email.data };
}

/** Step 2: verify the code and start the session. */
export async function verifyCodeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "");
  const token = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(token)) return { step: "code", email, error: "Enter the 6-digit code from the email." };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) return { step: "code", email, error: "That code is wrong or has expired. Tap Send a new code." };
  redirect(safeNext(formData.get("next")));
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function pauseDayAction(dayId: string, paused: boolean): Promise<{ ok: boolean; error?: string }> {
  try {
    const supabase = await createClient();
    await setDayPaused(supabase, dayId, paused);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not change this day." };
  }
}
