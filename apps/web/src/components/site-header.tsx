import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@astryxdesign/core/Button";
import { Container } from "@salora/ui/components/container";
import { MediaView, type MediaAsset } from "@salora/ui/components/media-view";
import type { SiteSettingsView } from "@salora/cms/queries";
import { loadOptions, loadPage } from "@/lib/content";
import { MobileNav } from "./mobile-nav";
import { NavDropdown } from "./nav-dropdown";

const NAV_LINK = "text-small font-medium text-ink transition-colors hover:text-brand";
const PANEL_LINK = "text-small font-medium text-brand underline-offset-4 hover:underline";
const OPTION_LABELS: Record<string, string> = { lean: "Lean", cut: "Cut", balance: "Balance", build: "Build" };

/** The first three dishes from the home page's "Our most hyped items", with their numbers. */
async function loadNavDishes() {
  const home = await loadPage("home");
  const hyped = home?.sections.find((s) => s.type === "hyped");
  if (!home || hyped?.type !== "hyped") return [];
  return hyped.data.items
    .flatMap((item) => {
      const media: MediaAsset | undefined = item.media ? home.media[item.media] : undefined;
      if (!media || media.kind !== "image") return [];
      const option = item.option !== "none" ? OPTION_LABELS[item.option] : undefined;
      const numbers = typeof item.kcal === "number" ? `${item.kcal} kcal` : undefined;
      return [{ name: item.name, media, line: [option, numbers].filter(Boolean).join(" · ") }];
    })
    .slice(0, 3);
}

export async function SiteHeader({ settings, media }: SiteSettingsView) {
  const { brand, navigation } = settings;
  const logo = brand.logo ? media[brand.logo] : undefined;
  const [options, dishes] = await Promise.all([loadOptions(), loadNavDishes()]);
  const fromPerDay = Math.min(...options.flatMap((o) => o.prices.map((p) => p.perDay)));

  // Panels for the links that have something worth previewing; the rest stay plain links.
  const panels: Record<string, ReactNode> = {};
  if (dishes.length > 0) {
    panels["/#menu"] = (
      <div className="w-[34rem]">
        <ul className="grid grid-cols-3 gap-4">
          {dishes.map((dish) => (
            <li key={dish.name}>
              <Link href="/#hyped" className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-card bg-sand">
                  <MediaView media={dish.media} fill sizes="170px" className="transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none" />
                </span>
                <span className="mt-2.5 block text-small font-medium text-ink group-hover:text-brand">{dish.name}</span>
                {dish.line ? <span className="block text-caption text-ink-muted tabular-nums">{dish.line}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <p className="text-caption text-ink-muted">36 dishes over a 3-week menu</p>
          <Link href="/#menu" className={PANEL_LINK}>
            See the full menu
          </Link>
        </div>
      </div>
    );
  }
  if (options.length > 0) {
    panels["/plans"] = (
      <div className="w-[30rem]">
        <ul className="grid grid-cols-2 gap-2">
          {options.map((o) => (
            <li key={o.id}>
              <Link href="/plans" className="block rounded-card px-3 py-2.5 transition-colors hover:bg-cream">
                <span className="block text-subheading text-brand">{o.name}</span>
                <span className="block text-caption text-ink tabular-nums">
                  {o.kcalPerMeal} kcal · {o.proteinG} g protein a meal
                </span>
                {o.tagline ? <span className="block text-caption text-ink-muted">{o.tagline}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-line px-3 pt-4">
          {Number.isFinite(fromPerDay) ? (
            <p className="text-caption text-ink-muted">
              Lunch + dinner from <span className="font-medium text-ink">Tk {fromPerDay.toLocaleString("en-US")}/day</span>
            </p>
          ) : (
            <span />
          )}
          <Link href="/calculator" className={PANEL_LINK}>
            Not sure? Find my option
          </Link>
        </div>
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      {brand.announcement ? (
        <p className="bg-brand px-4 py-2 text-center text-caption font-medium text-on-brand">{brand.announcement}</p>
      ) : null}
      <Container className="flex h-header items-center justify-between gap-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${brand.name} home`}>
          {logo ? (
            <Image src={logo.url} alt={brand.name} width={logo.width ?? 300} height={logo.height ?? 100} priority sizes="160px" className="h-9 w-auto" />
          ) : (
            <span className="text-heading tracking-wide text-brand">{brand.name}</span>
          )}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {navigation.items.map((item) =>
            panels[item.href] ? (
              <NavDropdown key={item.href} label={item.label} href={item.href} className={NAV_LINK}>
                {panels[item.href]}
              </NavDropdown>
            ) : (
              <Link key={item.href} href={item.href} className={NAV_LINK}>
                {item.label}
              </Link>
            ),
          )}
          <Link href="/account" className={NAV_LINK}>
            My SALORA
          </Link>
          {navigation.cta.label && navigation.cta.href ? (
            <Button label={navigation.cta.label} href={navigation.cta.href} variant="primary" />
          ) : null}
        </nav>

        <MobileNav items={navigation.items} cta={navigation.cta} />
      </Container>
    </header>
  );
}
