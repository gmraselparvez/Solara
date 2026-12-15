import "server-only";

/**
 * Ask the public website to refresh cached content after a save.
 * Failure never blocks the save: the content is stored either way, and the
 * website will pick it up on its next revalidation.
 */
export async function revalidateWebsite(tags: string[]): Promise<{ ok: boolean; error?: string }> {
  const siteUrl = process.env.WEB_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!tags.length) return { ok: true };
  if (!siteUrl || !secret) return { ok: false, error: "WEB_URL or REVALIDATE_SECRET is not set" };
  try {
    const res = await fetch(new URL("/api/revalidate", siteUrl), {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: JSON.stringify({ tags: [...new Set(tags)] }),
      cache: "no-store",
    });
    return res.ok ? { ok: true } : { ok: false, error: `Website answered ${res.status}` };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Website unreachable" };
  }
}
