import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@salora/database/proxy";
import { APP_ROUTES, STATIC_FILES, publishedSlugs } from "@/lib/page-slugs";

/**
 * 1) Single-segment paths (/plans, /calculator, /llms.txt, ...): answer anything
 *    that is not a published page, an app route or a known file with a real 404
 *    before rendering, so search engines never see an empty page as "200 OK".
 * 2) Account pages: keep customer sessions fresh (official Supabase pattern) and
 *    send signed-out visitors to sign-in. Marketing pages stay public and cached.
 */
export async function proxy(request: NextRequest) {
  const segment = request.nextUrl.pathname.slice(1);

  if (!segment.includes("/") && !APP_ROUTES.has(segment)) {
    // Next.js internals (_next, __nextjs_* dev tools) and real files pass through.
    if (segment.startsWith("_") || STATIC_FILES.has(segment)) return NextResponse.next();
    // Dotted or odd paths (/llms.txt, /manifest.webmanifest) can never be a page slug.
    const slugs = /^[a-z0-9-]+$/i.test(segment) ? await publishedSlugs() : new Set<string>();
    if (slugs && !slugs.has(segment)) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
    }
    return NextResponse.next();
  }

  return updateSession(request, {
    isProtected: (pathname) => pathname.startsWith("/account") || pathname.startsWith("/order"),
    loginPath: "/sign-in",
  });
}

export const config = {
  // "/:slug" = any single-segment path (dashboard pages and root files like
  // /robots.txt); multi-segment paths such as /_next/static/... never match.
  matcher: ["/:slug", "/account/:path*", "/order/:path*"],
};
