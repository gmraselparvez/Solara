import type { Metadata } from "next";
import type { PageView } from "@salora/cms/queries";
import { loadPage, loadSettings } from "./content";

/** Page metadata from the page's SEO fields, falling back to site defaults. */
export async function pageMetadata(slug: string): Promise<Metadata> {
  const [page, { settings, media }] = await Promise.all([loadPage(slug), loadSettings()]);
  if (!page) return {};
  const ogImage =
    (page.ogImageId ? page.media[page.ogImageId]?.url : undefined) ??
    (settings.seo.ogImage ? media[settings.seo.ogImage]?.url : undefined) ??
    heroImage(page);
  return buildMetadata(page, settings.brand.name, settings.seo.description, ogImage);
}

/** The first hero photo on the page, used when no share image is set. */
function heroImage(page: PageView): string | undefined {
  for (const section of page.sections) {
    if (section.type !== "hero" || !section.data.media) continue;
    const asset = page.media[section.data.media];
    if (asset?.kind === "image") return asset.url;
  }
  return undefined;
}

function buildMetadata(page: PageView, siteName: string, fallbackDescription: string, ogImage: string | undefined): Metadata {
  const description = page.seoDescription || fallbackDescription;
  const title = page.seoTitle || page.title;
  const path = page.slug === "home" ? "/" : `/${page.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    // Metadata merges shallowly, so siteName and type from the layout are repeated here.
    openGraph: { title, description, url: path, siteName, type: "website", images: ogImage ? [{ url: ogImage }] : undefined },
    twitter: { card: ogImage ? "summary_large_image" : "summary" },
  };
}
