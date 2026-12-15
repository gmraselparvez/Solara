import type { NextRequest } from "next/server";
import { updateSession } from "@salora/database/proxy";

/** Refresh the Supabase session on every request and send signed-out users to /login. */
export async function proxy(request: NextRequest) {
  return updateSession(request, {
    isProtected: (pathname) => !pathname.startsWith("/login") && !pathname.startsWith("/auth"),
    loginPath: "/login",
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
