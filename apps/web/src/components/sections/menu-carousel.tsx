"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Moon, Sun } from "lucide-react";
import { WEEKDAYS } from "@salora/core/format";
import type { MediaMap } from "@salora/cms/media";
import type { MenuDayView, MenuDishView } from "@salora/cms/queries";
import { cn } from "@salora/ui/lib/cn";
import { OptionSwitch } from "../option-switch";

type Card = { key: string; day: string; meal: "Lunch" | "Dinner"; dish: MenuDishView };

/**
 * The week as swipeable dish cards: the way leading meal services show a menu,
 * because a visitor decides on dishes, not on a table. Native scroll-snap (no
 * carousel library); arrow buttons scroll one card. Cards: 4:3 photo, 24px
 * body, kcal and protein for the chosen option as two stat cells.
 */
export function MenuCarousel({ days, media, options }: { days: MenuDayView[]; media: MediaMap; options: { slug: string; name: string }[] }) {
  const [option, setOption] = useState(options[1]?.slug ?? options[0]?.slug ?? "");
  const track = useRef<HTMLUListElement>(null);

  const cards: Card[] = days.flatMap((day) =>
    (
      [
        ["Lunch", day.lunch],
        ["Dinner", day.dinner],
      ] as const
    ).flatMap(([meal, dish]) => (dish ? [{ key: `${day.weekday}-${meal}`, day: WEEKDAYS[day.weekday] ?? "", meal, dish }] : [])),
  );

  if (cards.length === 0) {
    return <p className="text-body text-ink-muted">This week&apos;s menu is being finalised.</p>;
  }

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    el.scrollBy({ left: direction * (first.offsetWidth + 24), behavior: "smooth" });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <OptionSwitch label="Show calories for" options={options} value={option} onChange={setOption} />
        <div className="hidden gap-2 sm:flex">
          <ArrowButton label="Previous dishes" onClick={() => scroll(-1)}>
            <ChevronLeft aria-hidden="true" className="size-5" />
          </ArrowButton>
          <ArrowButton label="Next dishes" onClick={() => scroll(1)}>
            <ChevronRight aria-hidden="true" className="size-5" />
          </ArrowButton>
        </div>
      </div>

      <ul
        ref={track}
        aria-label="This week's dishes"
        className="-mx-5 mt-8 grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col gap-6 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] sm:-mx-8 sm:auto-cols-[44%] sm:scroll-px-8 sm:px-8 lg:mx-0 lg:auto-cols-[calc((100%-3rem)/3)] lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card) => (
          <DishCard key={card.key} card={card} option={option} media={media} />
        ))}
      </ul>
    </div>
  );
}

function DishCard({ card, option, media }: { card: Card; option: string; media: MediaMap }) {
  const { dish } = card;
  const image = dish.imageId ? media[dish.imageId] : undefined;
  const nutrition = dish.nutrition[option];
  const MealIcon = card.meal === "Lunch" ? Sun : Moon;

  const pill = (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white/95 px-3 text-caption font-semibold text-ink shadow-card">
      <MealIcon aria-hidden="true" className="size-3.5 text-gold" />
      {card.day} · {card.meal}
    </span>
  );

  // With a photo: 4:3 image on top, pill over it. Without one (dish photos are
  // added in the dashboard): a compact text card, never an empty grey box.
  return (
    <li className="flex snap-start flex-col overflow-hidden rounded-card border border-line bg-white">
      {image ? (
        <div className="relative aspect-[4/3] bg-sand">
          <Image src={image.url} alt={image.alt || dish.name} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 44vw, 82vw" quality={90} className="object-cover" />
          <div className="absolute top-3 left-3">{pill}</div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6">
        {image ? null : (
          <div className="mb-5">{pill}</div>
        )}
        <h3 className="text-subheading text-ink">{dish.name}</h3>
        {dish.description ? <p className="mt-2 line-clamp-2 text-small text-ink-muted">{dish.description}</p> : null}

        <div className="mt-auto pt-5">
          {nutrition ? (
            <dl className="grid grid-cols-2 divide-x divide-line rounded-tile bg-cream">
              <Stat label="Calories" value={`${nutrition.kcal}`} unit="kcal" />
              <Stat label="Protein" value={`${nutrition.proteinG}`} unit="g" />
            </dl>
          ) : null}
          {dish.allergens.length > 0 ? (
            <p className="mt-3 flex flex-wrap items-center gap-1.5 text-caption text-ink-muted">
              <span>Contains</span>
              {dish.allergens.map((a) => (
                <span key={a} className="inline-flex h-5 min-w-5 items-center justify-center rounded-chip border border-line px-1 text-caption text-gold">
                  {a}
                </span>
              ))}
            </p>
          ) : (
            // Same height as the allergen row, so every card's numbers line up.
            <p className="mt-3 h-5" aria-hidden="true" />
          )}
        </div>
      </div>
    </li>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="px-4 py-3">
      <dt className="text-caption text-ink-muted">{label}</dt>
      <dd className="text-subheading text-brand">
        {value} <span className="text-small font-normal text-ink-muted">{unit}</span>
      </dd>
    </div>
  );
}

function ArrowButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-brand transition-colors",
        "hover:border-brand hover:bg-brand hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
      )}
    >
      {children}
    </button>
  );
}
