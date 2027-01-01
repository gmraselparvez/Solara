import { formatDay } from "@salora/core/dates";

export interface HistoryDay {
  id: string;
  date: string;
  option: string;
  meals: { meal: "lunch" | "dinner"; name: string; kcal: number }[];
}

/** What the customer has received from SALORA, day by day, with calories. */
export function MealHistory({ days, today }: { days: HistoryDay[]; today: string }) {
  if (days.length === 0) return null;
  return (
    <section aria-labelledby="meal-history" className="mt-8 rounded-card border border-line bg-white p-5">
      <h2 id="meal-history" className="text-heading text-brand">
        My SALORA calories
      </h2>
      <ul className="mt-3 divide-y divide-line">
        {days.map((d) => (
          <li key={d.id} className="py-3">
            <p className="flex items-baseline justify-between gap-3 font-semibold text-ink">
              <span>
                {d.date === today ? "Today, " : ""}
                {formatDay(d.date)} <span className="text-small font-normal text-ink-muted">{d.option}</span>
              </span>
              <span className="text-brand tabular-nums">{d.meals.reduce((sum, m) => sum + m.kcal, 0).toLocaleString("en-US")} kcal</span>
            </p>
            {d.meals.map((m) => (
              <p key={m.meal} className="mt-1 flex justify-between gap-3 text-small text-ink-muted">
                <span>
                  <span className="capitalize">{m.meal}</span>: {m.name}
                </span>
                <span className="tabular-nums">{m.kcal} kcal</span>
              </p>
            ))}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-caption text-ink-muted">Estimates from our recipes. The menu may vary slightly.</p>
    </section>
  );
}
