import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "./env";
import type { Database } from "./types";

export interface UpdateSessionOptions {
  /** Return true for paths that require a signed-in user. */
  isProtected?: (pathname: string) => boolean;
  /** Where to send signed-out users who open a protected path. */
  loginPath?: string;
}

/**
 * Refreshes the Supabase session cookie on every request (official @supabase/ssr
 * proxy pattern for Next.js 16) and optionally redirects signed-out users.
 */
export async function updateSession(request: NextRequest, options: UpdateSessionOptions = {}) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, publishableKey } = supabaseEnv();

  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options: cookieOptions }) =>
          supabaseResponse.cookies.set(name, value, cookieOptions),
        );
      },
    },
  });

  // Do not run code between createServerClient and getClaims().
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  const { pathname } = request.nextUrl;
  if (!signedIn && options.isProtected?.(pathname)) {
    // Send the full original path (including ?query) as "next", so users land
    // back exactly where they were after signing in.
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = options.loginPath ?? "/login";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    const redirect = NextResponse.redirect(redirectUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  // Return supabaseResponse as-is so refreshed cookies reach the browser.
  return supabaseResponse;
}
