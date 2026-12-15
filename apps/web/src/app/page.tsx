import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SiteSettingsView } from "@salora/cms/queries";
import { PageSections } from "@/components/sections/page-sections";
import { loadPage, loadSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("home");
}

export default async function HomePage() {
  const [page, site] = await Promise.all([loadPage("home"), loadSettings()]);
  if (!page) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: businessJsonLd(site) }} />
      <PageSections page={page} />
    </>
  );
}

/** Structured data for search engines: the business, the areas it serves, its
 * socials. No street address (delivery only). "<" is escaped so content can't
 * close the script tag. */
function businessJsonLd({ settings, media }: SiteSettingsView): string {
  const { brand, contact, seo } = settings;
  const logo = brand.logo ? media[brand.logo]?.url : undefined;
  const sameAs = [contact.instagram, contact.facebook].filter((url) => Boolean(url));
  const data = {
    "@context": "https://schema.org",
    "@type": ["FoodEstablishment", "LocalBusiness"],
    name: brand.name,
    url: SITE_URL,
    ...(logo ? { logo, image: logo } : {}),
    description: seo.description,
    areaServed: ["Uttara", "Mirpur", "Gulshan", "Banani"].map((name) => ({
      "@type": "Place",
      name: `${name}, Dhaka`,
      address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
    })),
    servesCuisine: "Healthy",
    priceRange: "From Tk 760 a day",
    ...(sameAs.length ? { sameAs } : {}),
    ...(contact.phone ? { telephone: contact.phone } : {}),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
