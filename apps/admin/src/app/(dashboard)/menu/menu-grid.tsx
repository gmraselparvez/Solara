"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Selector } from "@astryxdesign/core/Selector";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { WEEKDAYS } from "@salora/core/format";
import { setMenuSlotAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

const DELIVERY_DAYS = [0, 1, 2, 3, 4, 5];
const NONE = "__none__";

export function MenuGrid({
  week,
  weeks,
  slots,
  dishes,
}: {
  week: number;
  weeks: number[];
  slots: { weekday: number; meal: "lunch" | "dinner"; dishId: string }[];
  dishes: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<SaveState>(null);
  const [, start] = useTransition();
  const current = (weekday: number, meal: "lunch" | "dinner") => slots.find((s) => s.weekday === weekday && s.meal === meal)?.dishId ?? NONE;
  const choices = [{ value: NONE, label: "No dish" }, ...dishes];

  const save = (weekday: number, meal: "lunch" | "dinner", dishId: string) =>
    start(async () => {
      const r = await setMenuSlotAction({ week, weekday, meal, dish_id: dishId === NONE ? null : dishId });
      setStatus(r.ok ? { type: r.warning ? "warning" : "success", message: r.warning ?? `${WEEKDAYS[weekday]} ${meal} saved.` } : { type: "error", message: r.error });
    });

  return (
    <div>
      <TabList value={String(week)} onChange={(v) => router.push(`/menu?week=${v}`)}>
        {weeks.map((w) => (
          <Tab key={w} value={String(w)} label={`Week ${w}`} />
        ))}
      </TabList>
      <div className="mt-6 divide-y divide-line rounded-card border border-line bg-white">
        {DELIVERY_DAYS.map((d) => (
          <div key={d} className="grid items-end gap-3 p-4 md:grid-cols-[120px_1fr_1fr]">
            <p className="font-semibold text-brand md:pb-2">{WEEKDAYS[d]}</p>
            {(["lunch", "dinner"] as const).map((meal) => (
              <Selector
                key={meal}
                label={meal === "lunch" ? "Lunch" : "Dinner"}
                value={current(d, meal)}
                onChange={(v) => save(d, meal, v)}
                options={choices}
                hasSearch
                width="100%"
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4">
        <SaveStatus state={status} />
      </div>
    </div>
  );
}
