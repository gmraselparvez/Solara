import { SectionShell } from "@salora/ui/components/section-shell";
import { MediaView } from "@salora/ui/components/media-view";
import { SplitWords } from "@salora/ui/components/split-words";
import type { SectionProps } from "./types";

export function MediaSection({ data, media }: SectionProps<"media">) {
  const asset = data.media ? media[data.media] : undefined;
  if (!asset) return null;
  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      {data.heading ? <h2 className="salora-title mb-10 text-title text-brand md:mb-12"><SplitWords text={data.heading} /></h2> : null}
      <figure>
        <div className="overflow-hidden rounded-media shadow-raised">
          <MediaView media={asset} sizes="(min-width: 1152px) 1088px, 100vw" />
        </div>
        {data.caption ? <figcaption className="mt-4 text-small text-ink-muted">{data.caption}</figcaption> : null}
      </figure>
    </SectionShell>
  );
}
