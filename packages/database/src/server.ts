import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseEnv } from "./env";
import type { Database } from "./types";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers,
 * acting as the signed-in user (official @supabase/ssr pattern).
 * Create a new client per request; never store it in a module-level variable.
 */
export async function createClient() {
  // Signed-in data is always request-time: exclude it from prerendering before the
  // auth client reads the clock (Next.js Cache Components requirement).
  await connection();
  const cookieStore = await cookies();
  const { url, publishableKey } = supabaseEnv();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component. Safe to ignore: the proxy refreshes sessions.
        }
      },
    },
  });
}
