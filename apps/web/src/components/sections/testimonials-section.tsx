import Image from "next/image";
import { Quote } from "lucide-react";
import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { Surface } from "@salora/ui/components/surface";
import { cn } from "@salora/ui/lib/cn";
import type { SectionProps } from "./types";

/**
 * Real customer quotes. Renders nothing until the first review is added in the
 * dashboard, so the page never shows placeholder or invented praise.
 */
export function TestimonialsSection({ data, media }: SectionProps<"testimonials">) {
  if (data.items.length === 0) return null;
  const inverted = data.tone === "brand";
  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <SectionHeader kicker={data.kicker} heading={data.heading} inverted={inverted} />
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item, i) => {
          const photo = item.photo ? media[item.photo] : undefined;
          return (
            <Surface as="li" key={i} tone={data.tone === "default" ? "sand" : "white"} padding="lg" className="flex h-full flex-col">
              <Quote aria-hidden="true" className="size-7 text-brand/30" strokeWidth={1.75} />
              <blockquote className="mt-4 flex-1 text-body text-ink">{item.quote}</blockquote>
              <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                {photo ? (
                  <Image src={photo.url} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className={cn("flex size-11 items-center justify-center rounded-full bg-brand text-subheading text-on-brand")}>
                    {item.name.charAt(0)}
                  </span>
                )}
                <div>
                  <p className="text-subheading text-ink">{item.name}</p>
                  {item.detail ? <p className="text-small text-ink-muted">{item.detail}</p> : null}
                </div>
              </div>
            </Surface>
          );
        })}
      </ul>
    </SectionShell>
  );
}
