import type { CSSProperties } from "react";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { MediaView } from "@salora/ui/components/media-view";
import { cn } from "@salora/ui/lib/cn";
import { formatMoney, formatNumber } from "@salora/core/format";
import { loadOptions, loadSettings } from "@/lib/content";
import type { SectionProps } from "./types";

/** The biggest option fills its vessel to this share of the height, leaving a rim. */
const FULL = 86;

type Option = Awaited<ReturnType<typeof loadOptions>>[number];
type Settings = Awaited<ReturnType<typeof loadSettings>>["settings"];

/**
 * "Same dish. Your portion": one real dish photo beside the heading, then each
 * calorie option as a vessel filled to its calories (450 → 850 kcal), like a
 * portion being weighed. Phones show the four vessels side by side with the
 * details in a list underneath; wide screens put the details under each vessel.
 */
export async function OptionsSection({ data, media }: SectionProps<"options">) {
  const [options, { settings }] = await Promise.all([loadOptions(), loadSettings()]);
  const asset = data.media ? media[data.media] : undefined;
  const inverted = data.tone === "brand";
  const maxKcal = Math.max(...options.map((o) => o.kcalPerMeal));
  const vessel = inverted ? "bg-white/10" : data.tone === "cream" ? "bg-white" : "bg-cream";

  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <div className={cn("mb-10 grid gap-8 md:mb-12 lg:items-end lg:gap-16", asset && "lg:grid-cols-[minmax(0,1fr)_22rem]")}>
        <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} inverted={inverted} className="mb-0 md:mb-0" />
        {asset ? (
          <figure className="relative aspect-[16/10] overflow-hidden rounded-media shadow-raised sm:aspect-[5/2] lg:aspect-[4/3]">
            <div className="salora-drift absolute inset-0">
              <MediaView media={asset} fill sizes="(min-width: 1024px) 352px, 100vw" />
            </div>
          </figure>
        ) : null}
      </div>

      <ul className="grid grid-cols-4 gap-2 sm:gap-4 lg:gap-6">
        {options.map((option, i) => (
          <li key={option.id} className="flex h-full flex-col">
            <p className={cn("text-small font-semibold sm:text-subheading lg:text-heading", inverted ? "text-on-brand" : "text-brand")}>{option.name}</p>
            <div
              className={cn("salora-portion relative mt-2 h-44 overflow-hidden rounded-tile sm:h-56 lg:mt-3 lg:h-64 lg:rounded-media", vessel)}
              style={{ "--i": i } as CSSProperties}
            >
              <div
                className={cn("salora-portion-fill absolute inset-x-0 bottom-0 px-2 pt-2 sm:px-4 sm:pt-3 lg:px-5 lg:pt-4", inverted ? "bg-cream" : "bg-brand")}
                style={{ height: `${Math.round((option.kcalPerMeal / maxKcal) * FULL)}%` }}
              >
                {/* the top of the portion: a soft, uneven surface instead of a ruler-straight edge */}
                <svg
                  aria-hidden
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                  className={cn("absolute inset-x-0 bottom-full h-2 w-full sm:h-3", inverted ? "text-cream" : "text-brand", i % 2 === 1 && "-scale-x-100")}
                >
                  <path d="M0 10V6.5C9 3 17 2.2 27 4.2S45 9 57 6.8 77 1 88 2.6 97 5.6 100 5V10Z" fill="currentColor" />
                </svg>
                <p className={cn("text-figure max-sm:text-[1.625rem]", inverted ? "text-brand" : "text-on-brand")}>
                  {option.kcalPerMeal}
                  <span className={cn("block font-body text-caption font-normal sm:text-small", inverted ? "text-brand/75" : "text-on-brand/80")}>kcal / meal</span>
                </p>
              </div>
            </div>
            <div className="flex flex-1 flex-col max-lg:hidden">
              <Facts option={option} settings={settings} priceNote={data.priceNote} inverted={inverted} />
            </div>
          </li>
        ))}
      </ul>

      {/* Phones and tablets: the same details as a list, one row per option. */}
      <ul className={cn("mt-8 divide-y border-y lg:hidden", inverted ? "divide-on-brand/20 border-on-brand/20" : "divide-line border-line")}>
        {options.map((option) => (
          <li key={option.id} className="flex flex-col py-4">
            <Facts option={option} settings={settings} priceNote={data.priceNote} inverted={inverted} name={option.name} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

/** Goal, protein, daily calories and price for one option. `name` prefixes the goal in the phone list. */
function Facts({ option, settings, priceNote, inverted, name }: { option: Option; settings: Settings; priceNote: string; inverted: boolean; name?: string }) {
  const best = option.prices.find((p) => p.isFeatured) ?? option.prices.at(-1);
  const muted = inverted ? "text-on-brand/80" : "text-ink-muted";
  return (
    <>
      {/* room for two lines on wide screens, so the rows below line up across the four columns */}
      <p className={cn("text-subheading lg:mt-4 lg:min-h-[2lh]", inverted && "text-on-brand")}>
        {name ? <span className={cn("font-heading", inverted ? "text-on-brand" : "text-brand")}>{name}: </span> : null}
        {option.tagline}
      </p>
      <p className={cn("mt-1 text-small lg:mt-2 lg:mb-4", muted)}>
        About {option.proteinG} g protein a meal<span className="lg:hidden"> · </span>
        <br className="max-lg:hidden" />
        Fits a day of about {formatNumber(option.dailyNeedKcal, settings.currency.locale)} kcal
      </p>
      {best ? (
        <p className={cn("mt-1 text-small lg:mt-auto lg:border-t lg:pt-3", inverted ? "lg:border-on-brand/20" : "lg:border-line")}>
          <span className={cn("font-semibold", inverted ? "text-on-brand" : "text-ink")}>{formatMoney(best.perDay, settings.currency)}</span>{" "}
          <span className={muted}>{priceNote}</span>
        </p>
      ) : null}
    </>
  );
}
