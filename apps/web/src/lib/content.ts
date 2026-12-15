import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@salora/database/public";
import { CACHE_TAGS } from "@salora/cms/cache-tags";
import { getCalorieOptions, getDeliveryAreas, getMenuWeek, getPage, getSiteSettings } from "@salora/cms/queries";

/**
 * Cached content loaders for the public site. Each is cached until the dashboard
 * revalidates its tag (see /api/revalidate), so pages are fast and edits appear
 * on the next visit. The public client reads no cookies, so it is safe in
 * `'use cache'` scopes.
 */

export async function loadSettings() {
  "use cache";
  cacheTag(CACHE_TAGS.settings, CACHE_TAGS.media);
  cacheLife("max");
  return getSiteSettings(createPublicClient());
}

export async function loadPage(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.page(slug), CACHE_TAGS.pages, CACHE_TAGS.media);
  cacheLife("max");
  return getPage(createPublicClient(), slug);
}

export async function loadOptions() {
  "use cache";
  cacheTag(CACHE_TAGS.options);
  cacheLife("max");
  const { settings } = await loadSettings();
  return getCalorieOptions(createPublicClient(), settings.calculator.mealsPerDay ?? 2);
}

export async function loadMenuWeek(week: number) {
  "use cache";
  cacheTag(CACHE_TAGS.menu, CACHE_TAGS.options, CACHE_TAGS.media);
  cacheLife("max");
  return getMenuWeek(createPublicClient(), week);
}

export async function loadAreas() {
  "use cache";
  cacheTag(CACHE_TAGS.areas);
  cacheLife("max");
  return getDeliveryAreas(createPublicClient());
}

/** Slugs and last edit times of published pages, for the sitemap. */
export async function loadPublishedPages() {
  "use cache";
  cacheTag(CACHE_TAGS.pages);
  cacheLife("max");
  const { data, error } = await createPublicClient().from("pages").select("slug, updated_at").eq("is_published", true).order("slug");
  if (error) throw new Error(`Loading published pages: ${error.message}`);
  return data;
}
