import { Button } from "@astryxdesign/core/Button";
import { SectionShell } from "@salora/ui/components/section-shell";
import { Kicker } from "@salora/ui/components/section-header";
import { IconBadge } from "@salora/ui/components/icon";
import { LazyVideo } from "@salora/ui/components/lazy-video";
import { MediaView } from "@salora/ui/components/media-view";
import { cn } from "@salora/ui/lib/cn";
import { SplitWords } from "@salora/ui/components/split-words";
import { ReadReveal } from "@salora/ui/components/read-reveal";
import type { SectionProps } from "./types";

/**
 * Photo or short video beside a heading, text and icon bullets. Used for the
 * kitchen clip and the packaging, so every image on the page has a job: it
 * shows the thing the copy next to it promises.
 *
 * Layout "film" (pattern: Skiper UI skiper29): heading on top, then the clip in
 * a big hand-cut frame that grows as it scrolls into view, waiting for a play
 * button like a film trailer; bullets run underneath.
 */
export function StorySection({ data, media }: SectionProps<"story">) {
  const asset = data.media ? media[data.media] : undefined;
  const poster = data.poster ? media[data.poster] : undefined;
  const inverted = data.tone === "brand";
  const mediaRight = data.mediaPosition === "right";
  const film = data.layout === "film" && Boolean(asset);

  const bullets =
    data.bullets.length > 0 ? (
      <ul className={cn(film ? "mx-auto mt-14 grid max-w-5xl gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 md:mt-16" : "mt-8 space-y-5")}>
        {data.bullets.map((bullet, i) => (
          <li key={i} className="flex items-start gap-4">
            <IconBadge name={bullet.icon} size="sm" tone={inverted ? "light" : "brand"} className="mt-0.5" />
            <p className={cn("text-body", inverted ? "text-on-brand/90" : "text-ink")}>{bullet.text}</p>
          </li>
        ))}
      </ul>
    ) : null;

  const cta =
    data.cta.label && data.cta.href ? (
      <div className={cn("mt-10", film && "flex justify-center")}>
        <Button label={data.cta.label} href={data.cta.href} variant="secondary" size="lg" />
      </div>
    ) : null;

  if (film && asset) {
    return (
      <SectionShell tone={data.tone} anchor={data.anchor}>
        <div className="mx-auto max-w-2xl text-center">
          {data.kicker ? <Kicker inverted={inverted}>{data.kicker}</Kicker> : null}
          <h2 className={cn("salora-title text-title text-balance", inverted ? "text-on-brand" : "text-brand")}><SplitWords text={data.heading} /></h2>
          {data.body ? <ReadReveal text={data.body} className={cn("mt-4 text-lead text-pretty", inverted ? "text-on-brand/85" : "text-ink-muted")} /> : null}
        </div>

        <div className="salora-film-track mt-12 md:mt-16">
          <div className="salora-film-frame relative mx-auto aspect-[4/5] w-full max-w-[1000px] overflow-hidden bg-deep sm:aspect-[4/3]">
            <div className="salora-film-media absolute inset-0">
              {asset.kind === "video" ? (
                <LazyVideo src={asset.url} poster={poster?.url} label={asset.alt} autoplay={false} centerPlay />
              ) : (
                <MediaView media={asset} fill sizes="(min-width: 1024px) 1000px, 100vw" />
              )}
            </div>
          </div>
        </div>

        {bullets}
        {cta}
      </SectionShell>
    );
  }

  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {asset ? (
          <div className={cn("relative mx-auto w-full max-w-[460px] lg:max-w-none", mediaRight && "lg:order-2")}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-media bg-sand shadow-raised">
              {asset.kind === "video" ? (
                <LazyVideo src={asset.url} poster={poster?.url} label={asset.alt} />
              ) : (
                <div className="salora-drift absolute inset-0">
                  <MediaView media={asset} fill sizes="(min-width: 1024px) 520px, 100vw" />
                </div>
              )}
            </div>
          </div>
        ) : null}

        <div className="max-w-xl">
          {data.kicker ? <Kicker inverted={inverted}>{data.kicker}</Kicker> : null}
          <h2 className={cn("salora-title text-title text-balance", inverted ? "text-on-brand" : "text-brand")}><SplitWords text={data.heading} /></h2>
          {data.body ? <ReadReveal text={data.body} className={cn("mt-4 text-lead", inverted ? "text-on-brand/85" : "text-ink-muted")} /> : null}
          {bullets}
          {cta}
        </div>
      </div>
    </SectionShell>
  );
}
