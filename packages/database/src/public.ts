import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";
import type { Database } from "./types";

/**
 * Anonymous client with no cookies, for reading published content.
 * Safe to use inside `'use cache'` scopes because it never reads request data;
 * row level security limits it to published pages and active items.
 */
export function createPublicClient() {
  const { url, publishableKey } = supabaseEnv();
  return createSupabaseClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
