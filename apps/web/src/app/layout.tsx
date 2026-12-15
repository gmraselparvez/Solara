import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BrandStyle } from "@salora/ui/brand-style";
import { DesignSystemProvider } from "@salora/ui/providers";
import { MobileCtaBar } from "@/components/mobile-cta-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { loadSettings } from "@/lib/content";
import "./globals.css";
import "./scroll-motion.css";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, media } = await loadSettings();
  const og = settings.seo.ogImage ? media[settings.seo.ogImage]?.url : undefined;
  return {
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
    title: { default: `${settings.brand.name} · ${settings.brand.tagline}`, template: settings.seo.titleTemplate || "%s" },
    description: settings.seo.description,
    openGraph: { siteName: settings.brand.name, type: "website", images: og ? [{ url: og }] : undefined },
    twitter: { card: og ? "summary_large_image" : "summary" },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const site = await loadSettings();
  return (
    <html lang="en-BD" data-scroll-behavior="smooth">
      <body>
        <BrandStyle tokens={site.settings.theme} />
        <SmoothScroll />
        <DesignSystemProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
            Skip to content
          </a>
          <SiteHeader {...site} />
          <main id="main">{children}</main>
          <SiteFooter {...site} />
          <MobileCtaBar text={site.settings.navigation.mobileBar} cta={site.settings.navigation.cta} />
        </DesignSystemProvider>
      </body>
    </html>
  );
}
