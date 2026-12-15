"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { KITCHEN_STAGES, KITCHEN_STAGE_LABELS, type KitchenStage, type SubscriptionView } from "@salora/cms/orders";
import { formatDay, isDayLocked } from "@salora/core/dates";
import { formatMoney, type CurrencyConfig } from "@salora/core/format";
import { cn } from "@salora/ui/lib/cn";
import { pauseDayAction } from "@/actions/account";

const STATUS: Record<SubscriptionView["status"], { label: string; variant: "warning" | "success" | "neutral" | "error" }> = {
  pending_payment: { label: "Confirming payment", variant: "warning" },
  active: { label: "Active", variant: "success" },
  completed: { label: "Completed", variant: "neutral" },
  cancelled: { label: "Cancelled", variant: "error" },
};

export function MyPlans({
  plans,
  today,
  progress,
  cutoffHour,
  currency,
}: {
  plans: SubscriptionView[];
  today: string;
  progress: Partial<Record<"lunch" | "dinner", KitchenStage>>;
  cutoffHour: number;
  currency: CurrencyConfig;
}) {
  if (plans.length === 0) {
    return (
      <div className="mt-8 rounded-card bg-cream p-8 text-center">
        <h2 className="text-heading text-brand">No plans yet</h2>
        <p className="mt-2 text-ink-muted">Find your option with the calculator, then choose 3, 7 or 21 days.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button label="Find my option" href="/calculator" variant="primary" size="lg" />
          <Button label="See plans" href="/plans" variant="secondary" size="lg" />
        </div>
      </div>
    );
  }

  const deliveringToday = plans.some((p) => p.status === "active" && p.days.some((d) => d.date === today && d.status === "scheduled"));

  return (
    <div className="mt-8 space-y-8">
      {deliveringToday ? <MealTracker progress={progress} /> : null}
      {plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} today={today} cutoffHour={cutoffHour} currency={currency} />
      ))}
    </div>
  );
}

/** Live view of today's meals in the kitchen ("food processing animation"). */
function MealTracker({ progress }: { progress: Partial<Record<"lunch" | "dinner", KitchenStage>> }) {
  return (
    <section aria-labelledby="tracker" className="rounded-card border border-line bg-white p-5">
      <h2 id="tracker" className="text-heading text-brand">
        Today&apos;s meals
      </h2>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        {(["lunch", "dinner"] as const).map((meal) => {
          const stage = progress[meal] ?? "received";
          const index = KITCHEN_STAGES.indexOf(stage);
          return (
            <div key={meal}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className={cn("relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-sand text-xl", stage === "cooking" && "salora-steam")}>
                  {stage === "on_the_way" ? "🛵" : stage === "delivered" ? "✓" : "🥗"}
                </span>
                <div>
                  <p className="text-small font-semibold capitalize text-ink">{meal}</p>
                  <p className="text-small text-brand" aria-live="polite">
                    {KITCHEN_STAGE_LABELS[stage]}
                  </p>
                </div>
              </div>
              <ol className="mt-3 grid grid-cols-6 gap-1" aria-label={`${meal} progress`}>
                {KITCHEN_STAGES.map((s, i) => (
                  <li key={s} title={KITCHEN_STAGE_LABELS[s]} className={cn("h-1.5 rounded-full transition-colors duration-700", i <= index ? "bg-brand" : "bg-line")}>
                    <span className="sr-only">{KITCHEN_STAGE_LABELS[s]}</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PlanCard({ plan, today, cutoffHour, currency }: { plan: SubscriptionView; today: string; cutoffHour: number; currency: CurrencyConfig }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busyDay, setBusyDay] = useState<string | null>(null);
  const [, start] = useTransition();
  const meals = plan.days.filter((d) => d.status === "scheduled" || d.status === "delivered");
  const left = plan.days.filter((d) => d.status === "scheduled" && d.date >= today).length;
  const paused = plan.days.filter((d) => d.status === "paused").length;
  const ends = meals.at(-1)?.date;
  const status = STATUS[plan.status];

  const toggle = (dayId: string, pause: boolean) =>
    start(async () => {
      setBusyDay(dayId);
      setError(null);
      const result = await pauseDayAction(dayId, pause);
      if (!result.ok) setError(result.error ?? "Could not change this day.");
      router.refresh();
      setBusyDay(null);
    });

  return (
    <section className="rounded-card border border-line bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
        <div>
          <p className="text-eyebrow text-gold">Order {plan.code}</p>
          <h2 className="text-heading text-brand">
            {plan.optionName} · {plan.planDays} days
          </h2>
          <p className="text-small text-ink-muted">
            {plan.kcalPerMeal} kcal a meal · {formatMoney(plan.priceTotal, currency)}
            {plan.basmati ? " · basmati" : ""}
          </p>
        </div>
        <Badge variant={status.variant} label={status.label} />
      </header>

      {plan.cashOwed > 0 && (plan.status === "pending_payment" || plan.status === "active") ? (
        <p className="border-b border-line bg-sand px-5 py-3 text-small text-ink">
          Please keep <strong>{formatMoney(plan.cashOwed, currency)}</strong> in cash ready for your first delivery.
        </p>
      ) : null}

      {plan.status === "pending_payment" ? (
        <p className="p-5 text-small text-ink-muted">
          We&apos;re checking your payment. Your delivery days appear here once it&apos;s confirmed (usually within 1 hour). Starts {formatDay(plan.startDate)}.
        </p>
      ) : (
        <div className="p-5">
          <dl className="mb-4 grid grid-cols-3 gap-3 text-center">
            <Stat label="Days left" value={String(left)} />
            <Stat label="Paused" value={String(paused)} />
            <Stat label="Ends" value={ends ? formatDay(ends) : "-"} />
          </dl>
          {error ? (
            <div className="mb-3">
              <Banner status="error" title="Not changed" description={error} />
            </div>
          ) : null}
          <ul className="divide-y divide-line">
            {plan.days.map((day) => {
              const locked = isDayLocked(day.date, cutoffHour);
              const canChange = plan.status === "active" && !locked && (day.status === "scheduled" || day.status === "paused");
              return (
                <li key={day.id} className={cn("flex items-center justify-between gap-3 py-2.5", day.status === "paused" && "opacity-60")}>
                  <div className="flex items-center gap-3">
                    <span className="w-28 font-medium text-ink">{formatDay(day.date)}</span>
                    <DayBadge status={day.status} today={day.date === today} />
                  </div>
                  {canChange ? (
                    <Button
                      label={day.status === "paused" ? "Resume" : "Pause"}
                      size="lg"
                      variant={day.status === "paused" ? "primary" : "secondary"}
                      isLoading={busyDay === day.id}
                      onClick={() => toggle(day.id, day.status !== "paused")}
                    />
                  ) : day.status === "scheduled" && locked ? (
                    <span className="text-caption text-ink-muted">Locked: being prepared</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-caption text-ink-muted">
            Pause before {cutoffHour % 12 || 12} {cutoffHour < 12 ? "am" : "pm"} the evening before. A paused day is added to the end of your plan.
          </p>
        </div>
      )}
    </section>
  );
}

function DayBadge({ status, today }: { status: SubscriptionView["days"][number]["status"]; today: boolean }) {
  if (status === "paused") return <Badge variant="neutral" label="Paused" />;
  if (status === "delivered") return <Badge variant="success" label="Delivered" />;
  if (status === "missed") return <Badge variant="error" label="Missed" />;
  return today ? <Badge variant="info" label="Today" /> : null;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-tile bg-sand p-3">
      <dt className="text-caption text-ink-muted">{label}</dt>
      <dd className="text-heading text-brand">{value}</dd>
    </div>
  );
}
