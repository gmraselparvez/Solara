"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { saveOptionAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

export interface OptionValue {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  goal: "lose" | "maintain" | "gain";
  kcal_per_meal: number;
  protein_g: number;
  daily_need_kcal: number;
  position: number;
  is_active: boolean;
  prices: { days: number; label: string; price_total: number; is_featured: boolean }[];
}

export function OptionForm({ id, initial }: { id: string | null; initial: OptionValue }) {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<SaveState>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof OptionValue>(k: K, v: OptionValue[K]) => setValue((p) => ({ ...p, [k]: v }));
  const setPrice = (index: number, patch: Partial<OptionValue["prices"][number]>) =>
    set("prices", value.prices.map((p, i) => (i === index ? { ...p, ...patch } : p)));

  return (
    <form
      className="space-y-4 rounded-card border border-line bg-white p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveOptionAction(id, value);
          setStatus(r.ok ? { type: r.warning ? "warning" : "success", message: r.warning ?? "Saved. Prices on the website are updated." } : { type: "error", message: r.error });
        });
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-heading text-brand">{value.name || "New option"}</h2>
        <Switch label="Visible on website" value={value.is_active} onChange={(v) => set("is_active", v)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput label="Name" value={value.name} onChange={(v) => set("name", v)} isRequired width="100%" />
        <TextInput label="Short id" value={value.slug} onChange={(v) => set("slug", v.toLowerCase())} isRequired width="100%" />
        <Selector
          label="Goal"
          value={value.goal}
          onChange={(v) => set("goal", v as OptionValue["goal"])}
          options={[
            { value: "lose", label: "Lose" },
            { value: "maintain", label: "Maintain" },
            { value: "gain", label: "Gain" },
          ]}
          width="100%"
        />
      </div>
      <TextInput label="Tagline" value={value.tagline} onChange={(v) => set("tagline", v)} width="100%" />
      <TextArea label="Who it's for" value={value.description} onChange={(v) => set("description", v)} rows={2} width="100%" />
      <div className="grid gap-4 sm:grid-cols-4">
        <NumberInput label="kcal per meal" value={value.kcal_per_meal} onChange={(v) => set("kcal_per_meal", v)} min={200} max={2000} isIntegerOnly />
        <NumberInput label="Protein per meal" units="g" value={value.protein_g} onChange={(v) => set("protein_g", v)} min={0} max={200} isIntegerOnly />
        <NumberInput label="Fits a day of" units="kcal" value={value.daily_need_kcal} onChange={(v) => set("daily_need_kcal", v)} min={800} max={6000} isIntegerOnly />
        <NumberInput label="Order" value={value.position} onChange={(v) => set("position", v)} min={0} max={100} isIntegerOnly />
      </div>

      <fieldset>
        <legend className="mb-2 font-semibold">Plan prices</legend>
        <div className="space-y-3">
          {value.prices.map((p, i) => (
            <div key={i} className="grid items-end gap-3 rounded-lg bg-sand p-3 sm:grid-cols-[100px_1fr_1fr_auto_auto]">
              <NumberInput label="Days" value={p.days} onChange={(v) => setPrice(i, { days: v })} min={1} max={60} isIntegerOnly />
              <TextInput label="Label" value={p.label} onChange={(v) => setPrice(i, { label: v })} width="100%" />
              <NumberInput label="Total price" units="Tk" value={p.price_total} onChange={(v) => setPrice(i, { price_total: v })} min={1} isIntegerOnly />
              <Switch label="Best value" value={p.is_featured} onChange={(v) => setPrice(i, { is_featured: v })} />
              <Button label="Remove" size="sm" variant="ghost" onClick={() => set("prices", value.prices.filter((_, j) => j !== i))} />
            </div>
          ))}
          <Button
            label="Add plan length"
            size="sm"
            onClick={() => set("prices", [...value.prices, { days: 14, label: "14-day", price_total: 0, is_featured: false }])}
          />
        </div>
      </fieldset>

      <Button label={id ? "Save option" : "Create option"} type="submit" variant="primary" isLoading={pending} />
      <SaveStatus state={status} />
    </form>
  );
}
