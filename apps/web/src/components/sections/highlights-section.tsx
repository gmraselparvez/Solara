import { Container } from "@salora/ui/components/container";
import { IconBadge } from "@salora/ui/components/icon";
import { cn } from "@salora/ui/lib/cn";
import type { SectionProps } from "./types";

const TONE = { default: "bg-white", cream: "bg-cream", muted: "bg-sand", brand: "bg-brand text-on-brand" } as const;

/**
 * A slim band of key facts right under the hero: the answers a visitor scans
 * for before scrolling on (delivery, cut-off, nutrition, flexibility).
 * Deliberately shorter than a full section (40/48px padding) so it reads as a
 * strip, with hairline dividers between items from tablet up.
 */
export function HighlightsSection({ data }: SectionProps<"highlights">) {
  if (data.items.length === 0) return null;
  const tone = data.tone ?? "default";
  const inverted = tone === "brand";
  return (
    <section data-tone={tone} aria-label="Highlights" className={cn(TONE[tone], "border-y", inverted ? "border-transparent" : "border-line")}>
      <Container>
        <ul
          className={cn(
            "grid grid-cols-1 gap-6 py-10 sm:grid-cols-2 md:py-12 lg:gap-0",
            data.items.length >= 4 ? "lg:grid-cols-4" : data.items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
            inverted ? "lg:divide-white/15" : "lg:divide-line",
            "lg:divide-x",
          )}
        >
          {data.items.map((item, i) => (
            <li key={i} className="flex items-start gap-4 lg:px-8 lg:first:pl-0 lg:last:pr-0">
              <IconBadge name={item.icon} tone={inverted ? "light" : "brand"} />
              <div className="min-w-0 pt-0.5">
                <p className={cn("text-subheading", inverted ? "text-on-brand" : "text-ink")}>{item.title}</p>
                {item.body ? <p className={cn("mt-1 text-small", inverted ? "text-on-brand/75" : "text-ink-muted")}>{item.body}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
