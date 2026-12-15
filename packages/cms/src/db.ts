import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@salora/database/types";

/** The Supabase client type every repository function receives (dependency injection). */
export type Db = SupabaseClient<Database>;

/** Throw a readable error when a Supabase call fails. */
export function unwrap<T>(result: { data: T; error: { message: string } | null }, what: string): NonNullable<T> {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  if (result.data === null || result.data === undefined) throw new Error(`${what}: no data`);
  return result.data as NonNullable<T>;
}
