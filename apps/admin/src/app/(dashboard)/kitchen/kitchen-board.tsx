"use client";

import { useState, useTransition } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { KITCHEN_STAGES, KITCHEN_STAGE_LABELS, type KitchenRow, type KitchenStage } from "@salora/cms/orders";
import { cn } from "@salora/ui/lib/cn";
import { formatMoney, type CurrencyConfig } from "@salora/core/format";
import { setCashReceivedAction, setDeliveredAction, setKitchenStageAction } from "@/actions/operations";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

const ALLERGEN_NAMES: Record<string, string> = { D: "Dairy", E: "Egg", F: "Fish", G: "Gluten", S: "Soy", Se: "Sesame", Sh: "Shellfish", N: "Nuts" };

/**
 * One screen for the family kitchen: portions to cook per option, allergy alerts,
 * the stage buttons that drive customers' live meal tracker, and route lists.
 * Large buttons so it works on a phone in the kitchen.
 */
export function KitchenBoard({
  date,
  prevDate,
  nextDate,
  today,
  rows,
  progress,
  dishes,
  canSeeContacts,
  currency,
}: {
  date: string;
  prevDate: string;
  nextDate: string;
  today: string;
  rows: KitchenRow[];
  progress: Partial<Record<"lunch" | "dinner", KitchenStage>>;
  dishes: { lunch: string; dinner: string };
  canSeeContacts: boolean;
  currency: CurrencyConfig;
}) {
  const [status, setStatus] = useState<SaveState>(null);
  const [, start] = useTransition();
  const counts = rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.option]: (acc[r.option] ?? 0) + 1 }), {});
  const alerts = rows.filter((r) => r.allergies.length > 0);
  const routes = [...new Set(rows.map((r) => r.route || "-"))];

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const r = await fn();
      setStatus(r.ok ? null : { type: "error", message: r.error ?? "Failed" });
    });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Button label="← Previous day" href={`/kitchen?date=${prevDate}`} size="sm" />
        {date !== today ? <Button label="Today" href={`/kitchen?date=${today}`} size="sm" variant="ghost" /> : null}
        <Button label="Next day →" href={`/kitchen?date=${nextDate}`} size="sm" />
      </div>
      <SaveStatus state={status} />

      <section className="grid gap-4 md:grid-cols-2">
        {(["lunch", "dinner"] as const).map((meal) => {
          const stage = progress[meal] ?? "received";
          return (
            <div key={meal} className="rounded-card border border-line bg-white p-4">
              <p className="text-eyebrow text-gold">{meal}</p>
              <h2 className="text-heading text-brand">{dishes[meal]}</h2>
              <ul className="mt-2 flex flex-wrap gap-2 text-small">
                {Object.entries(counts).map(([option, n]) => (
                  <li key={option} className="rounded-full bg-sand px-3 py-1">
                    <strong>{n}</strong> × {option}
                  </li>
                ))}
                {rows.length === 0 ? <li className="text-ink-muted">No deliveries</li> : null}
              </ul>
              <p className="mt-4 mb-2 text-small font-semibold">Tell customers where their {meal} is</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {KITCHEN_STAGES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => act(() => setKitchenStageAction(date, meal, s))}
                    aria-pressed={s === stage}
                    className={cn(
                      "min-h-12 rounded-lg border px-2 text-small font-medium transition-colors",
                      s === stage ? "border-brand bg-brand text-on-brand" : "border-line bg-white text-ink hover:border-brand",
                    )}
                  >
                    {KITCHEN_STAGE_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="allergies">
        <h2 id="allergies" className="mb-2 text-heading">
          Allergy alerts
        </h2>
        {alerts.length === 0 ? (
          <p className="text-small text-ink-muted">No allergies today.</p>
        ) : (
          <ul className="space-y-2">
            {alerts.map((r) => (
              <li key={r.dayId} className="rounded-lg border border-[var(--color-border-error)] bg-[var(--color-error-muted)] p-3 text-small">
                <strong>{r.name}</strong> ({r.option}) avoids {r.allergies.map((a) => ALLERGEN_NAMES[a] ?? a).join(", ")}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="packing">
        <h2 id="packing" className="mb-2 text-heading">
          Packing and delivery
        </h2>
        {routes.map((route) => (
          <div key={route} className="mb-4">
            <p className="mb-1 text-small font-semibold text-gold">Route {route}</p>
            <ul className="divide-y divide-line rounded-card border border-line bg-white">
              {rows
                .filter((r) => (r.route || "-") === route)
                .map((r) => (
                  <li key={r.dayId} className="flex flex-wrap items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        {r.name} <span className="font-normal text-ink-muted">· {r.option} · {r.protein}{r.basmati ? " · basmati" : ""}</span>
                      </p>
                      <p className="text-small text-ink-muted">
                        {r.area}
                        {canSeeContacts ? ` · ${r.address} · ${r.phone}` : ""}
                      </p>
                      <p className="text-small text-ink">
                        Lunch: {dishes.lunch} · Dinner: {dishes.dinner}
                      </p>
                      {r.notes ? <p className="text-small text-ink">Note: {r.notes}</p> : null}
                      {r.cashOwed > 0 ? (
                        <p className="mt-1 text-small font-semibold text-ink">Collect {formatMoney(r.cashOwed, currency)} cash</p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {r.allergies.length ? <Badge variant="error" label={r.allergies.join(" ")} /> : null}
                      {r.cashOwed > 0 ? (
                        <Button label="Cash received" size="sm" variant="primary" onClick={() => act(() => setCashReceivedAction(r.subscriptionId, true))} />
                      ) : null}
                      {r.status === "delivered" ? (
                        <Button label="Delivered ✓" size="sm" variant="ghost" onClick={() => act(() => setDeliveredAction(r.dayId, false))} />
                      ) : (
                        <Button label="Mark delivered" size="sm" onClick={() => act(() => setDeliveredAction(r.dayId, true))} />
                      )}
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {rows.length === 0 ? <p className="text-small text-ink-muted">Nobody is scheduled for this day.</p> : null}
      </section>
    </div>
  );
}
