import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { CACHE_TAGS } from "@salora/cms/cache-tags";
import { clearPublishedSlugs } from "@/lib/page-slugs";

const bodySchema = z.object({ tags: z.array(z.string().min(1).max(256)).min(1).max(50) });

/**
 * Called by the admin dashboard after a save so edited content appears on the
 * next visit. Protected by a shared secret (REVALIDATE_SECRET) sent as a bearer token.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !sameSecret(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Expected { tags: string[] }" }, { status: 400 });
  }

  // expire: 0 → the next visit fetches fresh content instead of serving stale data,
  // which is what editors expect right after pressing Save.
  for (const tag of parsed.data.tags) revalidateTag(tag, { expire: 0 });
  if (parsed.data.tags.some((t) => t === CACHE_TAGS.pages || t.startsWith("cms:page:"))) clearPublishedSlugs();
  return NextResponse.json({ revalidated: parsed.data.tags });
}

/** Constant-time comparison, so response timing doesn't reveal the secret. */
function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    // timingSafeEqual needs equal lengths; still do one comparison so timing stays similar.
    timingSafeEqual(b, b);
    return false;
  }
  return timingSafeEqual(a, b);
}
