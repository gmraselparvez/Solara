"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@salora/database/server";

const credentials = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(6, "Password is too short"),
  next: z.string().startsWith("/").default("/"),
});

export type SignInState = { error?: string };

export async function signInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = credentials.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error) return { error: "Email or password is incorrect." };
  // Only allow same-site paths after login.
  redirect(parsed.data.next.startsWith("//") ? "/" : parsed.data.next);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
