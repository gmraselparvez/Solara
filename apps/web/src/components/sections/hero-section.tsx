import { Button } from "@astryxdesign/core/Button";
import { Container } from "@salora/ui/components/container";
import { Icon, IconBadge } from "@salora/ui/components/icon";
import { MediaView } from "@salora/ui/components/media-view";
import { cn } from "@salora/ui/lib/cn";
import { loadMenuWeek, loadOptions } from "@/lib/content";
import { HeroDishCard } from "./hero-dish-card";
import type { SectionProps } from "./types";

const TONE = { default: "bg-white", cream: "bg-cream", muted: "bg-sand", brand: "bg-brand text-on-brand" } as const;

/** The hero dish photo (Velvet Garden Delight, chicken) and the option whose numbers it shows. */
const HERO_DISH = { name: "Velvet Garden Delight – Chicken", week: 1, option: "lean" } as const;

/** Calories and protein come from the menu in the dashboard, so they always match the Menu section. */
async function loadHeroDish() {
  const [menu, options] = await Promise.all([loadMenuWeek(HERO_DISH.week), loadOptions()]);
  const dish = menu.days.flatMap((d) => [d.lunch, d.dinner]).find((d) => d?.name === HERO_DISH.name);
  const nutrition = dish?.nutrition[HERO_DISH.option];
  return {
    dishName: dish?.name ?? HERO_DISH.name,
    optionName: options.find((o) => o.slug === HERO_DISH.option)?.name ?? "Lean",
    kcal: nutrition?.kcal ?? null,
    proteinG: nutrition?.proteinG ?? null,
  };
}

/**
 * Hero. Research-led structure (meal-kit and ready-meal leaders): product photo
 * first, one clear promise, one main action, and the "will this trap me?" worry
 * answered right under the buttons (reassurance chips). Two floating cards on
 * the photo carry the proof a skimmer needs: a real dish with its numbers and
 * the entry price.
 *
 * Geometry: 12-column feel via 1.05fr / 0.95fr columns, 64px gap from desktop;
 * the photo is 4:5 and capped at 560px wide; floating cards overhang the photo
 * by 32px on desktop and sit inside it on phones so nothing overflows.
 */
export async function HeroSection({ data, media, isFirst }: SectionProps<"hero">) {
  const animated = data.visual === "tenders";
  const asset = !animated && data.media ? media[data.media] : undefined;
  const hasVisual = animated || Boolean(asset);
  const heroDish = animated ? await loadHeroDish() : null;
  const tone = data.tone ?? "cream";
  const inverted = tone === "brand";
  const hasPrimary = Boolean(data.primaryCta.label && data.primaryCta.href);
  const hasSecondary = Boolean(data.secondaryCta.label && data.secondaryCta.href);
  const hasCard = Boolean(data.card.title);
  const hasBadge = Boolean(data.badge.value);

  return (
    <section data-tone={tone} className={cn(heroDish ? "salora-hero-paper" : TONE[tone], "relative isolate overflow-hidden")}>
      <Container
        className={cn(
          "grid items-center gap-8 pt-6 pb-section sm:gap-14 sm:pt-14",
          hasVisual && "lg:min-h-[min(760px,calc(100svh-var(--salora-header-h)))] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16",
        )}
      >
        <div className={cn("relative z-10 max-w-xl", hasVisual && "salora-hero-copy", !hasVisual && "mx-auto text-center")}>
          {data.kicker ? (
            <p className={cn("text-eyebrow", inverted ? "text-on-brand/80" : "text-gold")}>{data.kicker}</p>
          ) : null}

          <h1 className={cn("mt-6 text-display text-balance", inverted ? "text-on-brand" : "text-brand")}>{data.heading}</h1>
          {data.body ? (
            <p className={cn("mt-6 max-w-lg text-lead text-pretty", !hasVisual && "mx-auto", inverted ? "text-on-brand/85" : "text-ink/75")}>
              {data.body}
            </p>
          ) : null}

          {hasPrimary || hasSecondary ? (
            <div className={cn("mt-8 flex flex-wrap gap-3", !hasVisual && "justify-center")}>
              {hasPrimary ? <Button label={data.primaryCta.label} href={data.primaryCta.href} variant="primary" size="lg" /> : null}
              {hasSecondary ? <Button label={data.secondaryCta.label} href={data.secondaryCta.href} variant="secondary" size="lg" /> : null}
            </div>
          ) : null}

          {data.proofs.length > 0 ? (
            <ul
              className={cn(
                "mt-10 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 border-t pt-6",
                inverted ? "border-white/15" : "border-line",
                !hasVisual && "mx-auto",
              )}
            >
              {data.proofs.map((proof, i) => (
                <li key={i} className={cn("flex items-center gap-2 text-small font-medium", inverted ? "text-on-brand" : "text-ink")}>
                  <Icon name={proof.icon} className={cn("size-[18px]", inverted ? "text-on-brand/80" : "text-brand")} />
                  {proof.text}
                </li>
              ))}
            </ul>
          ) : null}

          {data.note ? <p className={cn("mt-5 text-small", inverted ? "text-on-brand/75" : "text-ink-muted")}>{data.note}</p> : null}
        </div>

        {/* Velvet Garden Delight scene + numbers (Dashboard → Hero → Right side). Desktop: it bleeds off the
            top and right edges of the hero; phones: it comes first, above the headline. */}
        {heroDish ? (
          <div className="salora-hero-scene relative order-first -mx-5 sm:-mx-8 lg:mx-0">
            <HeroDishCard
              {...heroDish}
              price={hasBadge ? { label: data.badge.label, value: data.badge.value } : null}
              priority={isFirst}
            />
          </div>
        ) : null}

        {/* Phones: the food comes first, in a shorter 4:3 crop, so the first screen shows a meal and the headline. */}
        {asset ? (
          <div className="relative order-first mx-auto w-full max-w-[460px] lg:order-none lg:max-w-[520px] lg:justify-self-end">
            <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5] rounded-media bg-sand shadow-raised">
              <div className="salora-hero-photo absolute inset-0">
                <MediaView media={asset} fill priority={isFirst} sizes="(min-width: 1024px) 520px, (min-width: 640px) 460px, 100vw" />
              </div>
            </div>

            {hasBadge ? (
              <div className="absolute top-4 right-4 rounded-card bg-brand px-4 py-3 text-on-brand shadow-raised lg:top-8 lg:-right-8">
                {data.badge.label ? <p className="text-caption font-medium text-on-brand/75">{data.badge.label}</p> : null}
                <p className="text-heading leading-tight text-on-brand">{data.badge.value}</p>
              </div>
            ) : null}

            {hasCard ? (
              <div className="absolute right-4 bottom-4 left-4 hidden items-center sm:flex gap-3 rounded-card bg-white/95 p-4 shadow-raised backdrop-blur sm:right-auto sm:max-w-[320px] lg:bottom-10 lg:-left-10">
                <IconBadge name="flame" />
                <div className="min-w-0">
                  {data.card.eyebrow ? <p className="text-caption font-medium text-gold">{data.card.eyebrow}</p> : null}
                  <p className="truncate text-subheading text-ink">{data.card.title}</p>
                  {data.card.stats ? <p className="text-small font-medium text-brand">{data.card.stats}</p> : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
