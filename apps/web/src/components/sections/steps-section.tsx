import { SectionShell } from "@salora/ui/components/section-shell";
import { SectionHeader } from "@salora/ui/components/section-header";
import { IconBadge } from "@salora/ui/components/icon";
import { Surface } from "@salora/ui/components/surface";
import { cn } from "@salora/ui/lib/cn";
import type { SectionProps } from "./types";

/**
 * How it works: numbered cards with an icon each. On desktop a hairline joins
 * the icons so the four steps read as one journey, not four features.
 */
export function StepsSection({ data }: SectionProps<"steps">) {
  const inverted = data.tone === "brand";
  return (
    <SectionShell tone={data.tone} anchor={data.anchor}>
      <SectionHeader kicker={data.kicker} heading={data.heading} body={data.body} inverted={inverted} />
      <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <span aria-hidden="true" className={cn("absolute top-[46px] right-[12%] left-[12%] hidden h-px lg:block", inverted ? "bg-white/20" : "bg-line")} />
        {data.items.map((item, i) => (
          <Surface as="li" key={i} tone={data.tone === "muted" ? "white" : inverted ? "glass" : "sand"} className="relative flex h-full flex-col">
            <div className="flex items-center justify-between">
              <IconBadge name={item.icon} tone={inverted ? "light" : "brand"} className={inverted ? undefined : "bg-white"} />
              <span aria-hidden="true" className={cn("text-figure leading-none", inverted ? "text-white/50" : "text-brand/60")}>
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className={cn("mt-6 text-subheading", inverted ? "text-on-brand" : "text-ink")}>
              <span className="sr-only">Step {i + 1}: </span>
              {item.title}
            </h3>
            {item.body ? <p className={cn("mt-2 text-small", inverted ? "text-on-brand/80" : "text-ink-muted")}>{item.body}</p> : null}
          </Surface>
        ))}
      </ol>
    </SectionShell>
  );
}
