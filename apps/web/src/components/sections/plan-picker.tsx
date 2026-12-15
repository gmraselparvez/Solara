"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { Surface } from "@salora/ui/components/surface";
import { formatMoney, type CurrencyConfig } from "@salora/core/format";
import type { CalorieOptionView } from "@salora/cms/queries";
import { OptionSwitch } from "../option-switch";

export function PlanPicker({ options, currency }: { options: CalorieOptionView[]; currency: CurrencyConfig }) {
  const requested = useSearchParams().get("option");
  const initial = options.find((o) => o.slug === requested)?.slug ?? options[1]?.slug ?? options[0]?.slug ?? "";
  const [slug, setSlug] = useState(initial);
  const option = options.find((o) => o.slug === slug);

  if (!option) return <p className="text-body text-ink-muted">Plans are being updated. Please check back soon.</p>;

  return (
    <div>
      <OptionSwitch label="Your option" options={options} value={slug} onChange={setSlug} />
      <p className="mt-4 text-small text-ink-muted">
        {option.kcalPerMeal} kcal and about {option.proteinG} g protein per meal · {option.description}
      </p>
      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {option.prices.map((price) => (
          <Surface as="li" key={price.days} padding="lg" selected={price.isFeatured} raised={price.isFeatured} className="relative flex h-full flex-col">
            {price.isFeatured ? (
              <span className="absolute -top-3 left-6 inline-flex h-6 items-center rounded-full bg-brand px-3 text-caption font-medium text-on-brand">
                Best value
              </span>
            ) : null}
            <p className="text-eyebrow text-gold">{price.label}</p>
            <p className="mt-3 text-figure text-brand">{formatMoney(price.total, currency)}</p>
            <ul className="mt-3 space-y-1 text-small text-ink-muted">
              <li>{price.days * 2} meals</li>
              <li>
                {formatMoney(price.perDay, currency)} a day · {formatMoney(price.perMeal, currency)} a meal
              </li>
            </ul>
            <div className="mt-auto pt-6">
              <Button
                label="Order this plan"
                aria-label={`Order this plan: ${option.name}, ${price.label}`}
                href={`/order?option=${option.slug}&days=${price.days}`}
                variant={price.isFeatured ? "primary" : "secondary"}
                size="lg"
                width="100%"
              />
            </div>
          </Surface>
        ))}
      </ul>
    </div>
  );
}
