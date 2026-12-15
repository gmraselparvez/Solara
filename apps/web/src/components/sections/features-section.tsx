import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { Surface } from "@salora/ui/components/surface";
import { MediaView } from "@salora/ui/components/media-view";
import { cn } from "@salora/ui/lib/cn";
import type { SectionProps } from "./types";

/** Photo and text in two equal columns; the photo matches the text block's height. */
export function FeaturesSection({ data, media }: SectionProps<"features">) {
  const asset = data.media ? media[data.media] : undefined;
  const inverted = data.tone === "brand";
  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <div className={cn("grid items-stretch gap-10 lg:gap-16", asset && "lg:grid-cols-2")}>
        {asset ? (
          <div
            className={cn(
              "relative aspect-[4/5] overflow-hidden rounded-media shadow-raised lg:aspect-auto lg:min-h-[560px]",
              data.mediaPosition === "right" && "lg:order-2",
            )}
          >
            <div className="salora-drift absolute inset-0">
              <MediaView media={asset} fill sizes="(min-width: 1024px) 544px, 100vw" />
            </div>
          </div>
        ) : null}
        <div className="flex flex-col justify-center">
          <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} inverted={inverted} className="mb-8 md:mb-10" />
          <ul className="grid gap-4 sm:grid-cols-2">
            {data.items.map((item, i) => (
              <Surface as="li" key={i} tone={inverted ? "glass" : "white"} padding="sm" className={cn("h-full", !inverted && "border-transparent")}>
                <p className="text-subheading">{item.title}</p>
                {item.body ? <p className={cn("mt-1 text-small", inverted ? "text-on-brand/80" : "text-ink-muted")}>{item.body}</p> : null}
              </Surface>
            ))}
          </ul>
          {data.note ? <p className={cn("mt-6 text-small", inverted ? "text-on-brand/75" : "text-ink-muted")}>{data.note}</p> : null}
        </div>
      </div>
    </SectionShell>
  );
}
