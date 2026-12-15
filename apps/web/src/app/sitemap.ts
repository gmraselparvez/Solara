import type { MetadataRoute } from "next";
import { loadPublishedPages } from "@/lib/content";
import { SITE_URL } from "@/lib/site-url";

/** Home plus every published dashboard page ("home" is served at "/"). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await loadPublishedPages();
  const ordered = [...pages].sort((a, b) => Number(b.slug === "home") - Number(a.slug === "home"));
  return ordered.map((page) => ({
    url: page.slug === "home" ? SITE_URL : `${SITE_URL}/${page.slug}`,
    lastModified: new Date(page.updated_at),
    priority: page.slug === "home" ? 1 : 0.8,
  }));
}
