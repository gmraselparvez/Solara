import { createPublicClient } from "@salora/database/public";

/**
 * Published page slugs for the Proxy's 404 check.
 *
 * With Cache Components, a page that calls notFound() after its shell has been
 * sent keeps a 200 status (Next adds noindex). The official way to send a real
 * 404 is to answer in Proxy before rendering (docs: guides/streaming, "The HTTP
 * contract"). The Proxy can't use 'use cache', so the list is kept in memory for
 * a short time: a page published in the dashboard is reachable within a minute.
 */
const TTL_MS = 60_000;
// On globalThis, not a module variable: Proxy and route handlers are separate
// bundles, and only the global object is shared between them in one process.
const store = globalThis as typeof globalThis & { __saloraSlugs?: { slugs: Set<string>; at: number } | null };

/** Routes that live in apps/web/src/app, not in the dashboard's Pages. */
export const APP_ROUTES = new Set(["account", "order", "sign-in", "api"]);

/** Single-segment files the site really serves: app/robots.ts, app/sitemap.ts,
 * app/favicon.ico. Add any file you put in apps/web/public/ here, or the Proxy
 * answers it with a 404. */
export const STATIC_FILES = new Set(["robots.txt", "sitemap.xml", "favicon.ico"]);

/** Returns null if the list can't be loaded, so the caller can fail open. */
export async function publishedSlugs(): Promise<Set<string> | null> {
  const cache = store.__saloraSlugs;
  if (cache && Date.now() - cache.at < TTL_MS) return cache.slugs;
  const { data, error } = await createPublicClient().from("pages").select("slug").eq("is_published", true);
  if (error) {
    console.warn("Proxy could not load page slugs:", error.message);
    return cache?.slugs ?? null;
  }
  // "home" is served at "/", never at "/home".
  const slugs = new Set(data.map((p) => p.slug).filter((s) => s !== "home"));
  store.__saloraSlugs = { slugs, at: Date.now() };
  return slugs;
}

/** Called by /api/revalidate when pages change, so a newly published page works
 * at once where the Proxy shares the server's memory (self-hosted, dev). */
export function clearPublishedSlugs() {
  store.__saloraSlugs = null;
}
