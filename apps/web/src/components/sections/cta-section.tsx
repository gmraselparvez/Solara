import { Button } from "@astryxdesign/core/Button";
import { SectionShell } from "@salora/ui/components/section-shell";
import { Kicker } from "@salora/ui/components/section-header";
import { MediaView } from "@salora/ui/components/media-view";
import { cn } from "@salora/ui/lib/cn";
import { SplitWords } from "@salora/ui/components/split-words";
import { ReadReveal } from "@salora/ui/components/read-reveal";
import type { SectionProps } from "./types";

/**
 * Closing call to action. With a photo: a rounded panel split text / photo.
 * Without one: a centred statement. Either way one main action and one
 * low-commitment second action.
 */
export function CtaSection({ data, media }: SectionProps<"cta">) {
  const asset = data.media ? media[data.media] : undefined;
  const inverted = data.tone === "brand";
  const hasMain = Boolean(data.button.label && data.button.href);
  const hasSecond = Boolean(data.secondaryButton.label && data.secondaryButton.href);

  const text = (
    <div className={cn("max-w-xl", !asset && "mx-auto text-center")}>
      {data.kicker ? <Kicker inverted={inverted}>{data.kicker}</Kicker> : null}
      <h2 className={cn("salora-title text-title text-balance", inverted ? "text-on-brand" : "text-brand")}><SplitWords text={data.heading} /></h2>
      {data.body ? <ReadReveal text={data.body} className={cn("mt-4 text-lead", inverted ? "text-on-brand/85" : "text-ink-muted")} /> : null}
      {hasMain || hasSecond ? (
        <div className={cn("mt-8 flex flex-wrap gap-3", !asset && "justify-center")}>
          {hasMain ? <Button label={data.button.label} href={data.button.href} variant="primary" size="lg" /> : null}
          {hasSecond ? <Button label={data.secondaryButton.label} href={data.secondaryButton.href} variant="secondary" size="lg" /> : null}
        </div>
      ) : null}
    </div>
  );

  if (!asset) return <SectionShell tone={data.tone}>{text}</SectionShell>;

  return (
    <SectionShell tone={data.tone}>
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {text}
        <div className="relative aspect-[4/3] overflow-hidden rounded-media shadow-raised lg:aspect-[5/4]">
          <div className="salora-drift absolute inset-0">
            <MediaView media={asset} fill sizes="(min-width: 1024px) 480px, 100vw" />
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
