"use client";

import { useMemo, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Accordion } from "@salora/ui/components/accordion";
import { Surface } from "@salora/ui/components/surface";
import { calculate, type CalculatorConfig, type GoalKey, type Sex } from "@salora/core/calculator";
import { formatMoney, formatNumber, type CurrencyConfig } from "@salora/core/format";
import { cn } from "@salora/ui/lib/cn";
import type { ContactLink } from "@/lib/contact-link";

interface CalculatorOption {
  slug: string;
  name: string;
  tagline: string;
  kcalPerMeal: number;
  proteinG: number;
  fromPerDay: number;
}

/** Labelled field group with the same label style as Astryx inputs. */
function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-small font-medium text-ink">{label}</p>
      {children}
    </div>
  );
}

export function CalorieCalculator({
  config,
  options,
  currency,
  copy,
  contact,
}: {
  config: CalculatorConfig;
  options: CalculatorOption[];
  currency: CurrencyConfig;
  copy: { resultHeading: string; ctaLabel: string; explainer: string; referralMessage: string };
  contact: ContactLink;
}) {
  // Nothing is preselected: the result only appears once the visitor has entered their own details.
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const [heightCm, setHeight] = useState<number | null>(null);
  const [weightKg, setWeight] = useState<number | null>(null);
  const [activity, setActivity] = useState(String(config.activityLevels[1]?.factor ?? config.activityLevels[0]?.factor ?? 1.375));
  const [goal, setGoal] = useState<GoalKey>(config.goals[0]?.key ?? "lose");
  const [medical, setMedical] = useState(false);

  const result = useMemo(
    () =>
      sex && age != null && heightCm != null && weightKg != null
        ? calculate({ sex, age, heightCm, weightKg, activityFactor: Number(activity), goal, hasMedicalFlag: medical }, config, options)
        : null,
    [sex, age, heightCm, weightKg, activity, goal, medical, config, options],
  );
  const option = result?.option ?? null;
  const needsReferral = result ? result.needsReferral : medical || (age != null && (age < config.minAge || age > config.maxAge));
  const n = (v: number) => formatNumber(v, currency.locale);
  const messageButton = (
    <Button label="Message us" href={contact.href} target="_blank" rel="noopener noreferrer" variant="primary" size="lg" width="100%" />
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
      <Surface as="form" tone="sand" padding="lg" className="space-y-6" onSubmit={(e: React.FormEvent) => e.preventDefault()}>
        <FieldGroup label="Sex">
          <SegmentedControl label="Sex" value={sex ?? ""} onChange={(v) => setSex(v as Sex)} layout="fill" size="lg" className="[&_[role=radio]]:min-h-10">
            <SegmentedControlItem value="female" label="Female" />
            <SegmentedControlItem value="male" label="Male" />
          </SegmentedControl>
        </FieldGroup>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberInput label="Age" value={age} onChange={setAge} min={10} max={100} isIntegerOnly placeholder="e.g. 30" width="100%" />
          <NumberInput label="Height" units="cm" value={heightCm} onChange={setHeight} min={120} max={230} placeholder="e.g. 165" width="100%" />
          <NumberInput label="Weight" units="kg" value={weightKg} onChange={setWeight} min={30} max={250} step={0.5} placeholder="e.g. 70" width="100%" />
        </div>
        <Selector
          label="How active are you?"
          value={activity}
          onChange={setActivity}
          options={config.activityLevels.map((a) => ({ value: String(a.factor), label: a.label }))}
          width="100%"
        />
        {/* Native radios rather than a segmented control: goal labels are long and
            must stay fully readable on phones, so they stack there. */}
        <fieldset>
          <legend className="mb-2 text-small font-medium text-ink">Your goal</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {config.goals.map((g) => (
              <label
                key={g.key}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-tile border bg-white px-3 py-2 text-small text-ink transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand",
                  goal === g.key ? "border-brand font-semibold ring-1 ring-brand" : "border-line hover:border-brand/40",
                )}
              >
                <input
                  type="radio"
                  name="goal"
                  value={g.key}
                  checked={goal === g.key}
                  onChange={() => setGoal(g.key)}
                  className="size-4 shrink-0 accent-[var(--salora-primary)] outline-none"
                />
                {g.label}
              </label>
            ))}
          </div>
        </fieldset>
        <CheckboxInput label="I'm pregnant, breastfeeding, or have a medical condition (diabetes, kidney, heart…)" value={medical} onChange={setMedical} />
      </Surface>

      <div className="space-y-4 lg:sticky lg:top-[calc(var(--salora-header-h)+1.5rem)]">
        <Surface padding="lg" raised className="border-2 border-brand" aria-live="polite">
          {needsReferral ? (
            <div className="mb-6">
              <Banner status="warning" title="Please check with your doctor first" description={copy.referralMessage} />
            </div>
          ) : null}
          {result ? (
            <dl className="divide-y divide-dashed divide-line">
              <Row label="Calories you burn in a day" value={`${n(result.burnKcal)} kcal`} />
              <Row label="Daily target for your goal" value={`${n(result.targetKcal)} kcal${result.floored ? " (safety floor)" : ""}`} />
              <Row label={`SALORA's ${config.mealsPerDay} meals (${Math.round(config.mealShare * 100)}%)`} value={`${n(result.mealsKcal)} kcal`} />
              <Row label="Your breakfast and snacks" value={`${n(result.remainderKcal)} kcal`} />
            </dl>
          ) : needsReferral ? null : (
            <p className="py-6 text-center text-body text-ink-muted">Answer the questions to see your option.</p>
          )}
          {result && option ? (
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-eyebrow text-gold">{copy.resultHeading}</p>
              <p className="mt-2 text-title text-brand">{option.name}</p>
              <p className="mt-3 text-body text-ink">
                <strong>{option.kcalPerMeal} kcal</strong> and about <strong>{option.proteinG} g protein</strong> per meal. {option.tagline}.
                {result.needsExtraPortion ? (
                  <>
                    {" "}
                    You need more than our largest option.{" "}
                    <a
                      href={contact.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${contact.label} (opens in a new tab)`}
                      className="font-semibold text-brand underline underline-offset-2 hover:no-underline"
                    >
                      Message us
                    </a>{" "}
                    and we&apos;ll work out your portions.
                  </>
                ) : null}
              </p>
              <p className="mt-1 text-small text-ink-muted">From {formatMoney(option.fromPerDay, currency)} a day.</p>
              <div className="mt-6">
                {needsReferral ? (
                  messageButton
                ) : (
                  <Button label={`${copy.ctaLabel} ${option.name}`} href={`/plans?option=${option.slug}`} variant="primary" size="lg" width="100%" />
                )}
              </div>
            </div>
          ) : needsReferral ? (
            <div className={result ? "mt-6" : undefined}>{messageButton}</div>
          ) : null}
        </Surface>
        {copy.explainer ? (
          <Accordion items={[{ id: "how", title: "How we calculate this", content: <p className="whitespace-pre-line text-small">{copy.explainer}</p> }]} />
        ) : null}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
      <dt className="text-small text-ink">{label}</dt>
      <dd className="text-small font-semibold tabular-nums text-brand">{value}</dd>
    </div>
  );
}
