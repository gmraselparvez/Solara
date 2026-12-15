"use client";

import Image from "next/image";
import { useState } from "react";
import { WEEKDAYS } from "@salora/core/format";
import type { MediaMap } from "@salora/cms/media";
import type { MenuDayView, MenuDishView } from "@salora/cms/queries";
import { OptionSwitch } from "../option-switch";

/**
 * The week's menu as a table-like list: a fixed 136px day column and two equal
 * dish columns, 24px row padding, so every row has the same geometry.
 */
export function MenuWeek({ days, media, options }: { days: MenuDayView[]; media: MediaMap; options: { slug: string; name: string }[] }) {
  const [option, setOption] = useState(options[1]?.slug ?? options[0]?.slug ?? "");

  if (days.length === 0) {
    return <p className="text-body text-ink-muted">This week&apos;s menu is being finalised.</p>;
  }

  return (
    <div>
      <OptionSwitch label="Show calories for" options={options} value={option} onChange={setOption} />
      <div className="mt-8 divide-y divide-line border-y border-line">
        {days.map((day) => (
          <div key={day.weekday} className="grid gap-4 py-6 md:grid-cols-[136px_1fr_1fr] md:gap-8">
            <p className="text-subheading text-brand">{WEEKDAYS[day.weekday]}</p>
            <Dish meal="Lunch" dish={day.lunch} option={option} media={media} />
            <Dish meal="Dinner" dish={day.dinner} option={option} media={media} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Dish({ meal, dish, option, media }: { meal: string; dish: MenuDishView | null; option: string; media: MediaMap }) {
  if (!dish) return <div />;
  const nutrition = dish.nutrition[option];
  const image = dish.imageId ? media[dish.imageId] : undefined;
  return (
    <article className="flex gap-4">
      {image ? (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-tile">
          <Image src={image.url} alt={image.alt || dish.name} fill sizes="80px" className="object-cover" />
        </div>
      ) : null}
      <div className="min-w-0">
        <span className="inline-flex h-6 items-center rounded-chip bg-sand px-2 text-caption font-medium text-gold">{meal}</span>
        <h3 className="mt-2 text-subheading text-ink">{dish.name}</h3>
        {dish.description ? <p className="mt-1 text-small text-ink-muted">{dish.description}</p> : null}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {nutrition ? (
            <span className="mr-1 text-small font-semibold text-brand">
              {nutrition.kcal} kcal · {nutrition.proteinG} g protein
            </span>
          ) : null}
          {dish.allergens.map((a) => (
            <span key={a} title="Allergen" className="inline-flex h-5 min-w-5 items-center justify-center rounded-chip border border-line px-1 text-caption text-gold">
              {a}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
