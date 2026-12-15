import Link from "next/link";
import Image from "next/image";
import { Container } from "@salora/ui/components/container";
import { KitchenIcon, KITCHEN_ICON_NAMES, type KitchenIconName } from "@salora/ui/components/kitchen-icons";
import { SplitWords } from "@salora/ui/components/split-words";
import type { SectionProps } from "./types";

/**
 * "How we cook": the SALORA kitchen card as a responsive, editable section.
 * Geometry: circled icons 80px on phones / 112px from tablet, on a 2-column grid
 * (3 from desktop), 16/24px from icon to title, 8px title to text; the green band
 * and footer rules span the full content width.
 */
export function KitchenSection({ data, media }: SectionProps<"kitchen">) {
  const background = data.background ? media[data.background] : undefined;
  const iconFor = (name: string): KitchenIconName => (KITCHEN_ICON_NAMES.includes(name as KitchenIconName) ? (name as KitchenIconName) : "olive-oil");

  return (
    <section id={data.anchor || undefined} data-tone="cream" className="relative isolate overflow-clip bg-cream py-section">
      {background ? (
        <Image src={background.url} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-60" aria-hidden="true" />
      ) : null}
      <Container>
        <header className="text-center">
          <h2 className="salora-title text-title uppercase tracking-[0.04em] text-gold"><SplitWords text={data.heading} /></h2>
          {/* The founder's kitchen card is set in capitals by design; keep it as drawn. */}
          {data.subheading ? <p className="mt-3 text-caption font-semibold uppercase tracking-[0.18em] text-gold/90">{data.subheading}</p> : null}
        </header>

        {data.band ? (
          <div className="mt-10 flex h-14 items-center gap-6 bg-brand px-6 md:h-16" role="presentation">
            <span className="h-0.5 flex-1 bg-white/90" aria-hidden="true" />
            <p className="shrink-0 text-center font-heading text-xl font-semibold uppercase tracking-[0.04em] text-on-brand md:text-2xl">{data.band}</p>
            <span className="h-0.5 flex-1 bg-white/90" aria-hidden="true" />
          </div>
        ) : null}

        <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 sm:gap-y-14 md:mt-14 lg:grid-cols-3">
          {data.items.map((item, i) => (
            <li key={i} className="flex flex-col items-center text-center">
              <KitchenIcon name={iconFor(item.icon)} className="size-20 text-brand sm:size-28" />
              <h3 className="mt-4 text-subheading text-brand sm:mt-6">{item.title}</h3>
              {item.body ? <p className="mt-2 max-w-xs text-small text-ink">{item.body}</p> : null}
            </li>
          ))}
        </ul>

        {data.footerHeading || data.footerText ? (
          <div className="mt-16 border-y border-brand/70 py-8 text-center">
            {data.footerHeading ? <p className="text-heading text-gold">{data.footerHeading}</p> : null}
            {data.footerText ? <p className="mt-2 text-small text-ink">{data.footerText}</p> : null}
          </div>
        ) : null}

        {data.cta.label || data.note ? (
          <div className="mt-8 text-center">
            {data.cta.label ? (
              data.cta.href ? (
                <Link href={data.cta.href} className="text-subheading text-brand underline-offset-4 hover:underline">
                  {data.cta.label}
                </Link>
              ) : (
                <p className="text-subheading text-brand">{data.cta.label}</p>
              )
            ) : null}
            {data.note ? <p className="mt-3 text-small text-ink-muted">{data.note}</p> : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
