"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Switch } from "@astryxdesign/core/Switch";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { DishInput } from "@salora/cms/mutations";
import { deleteDishAction, saveDishAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";
import { MediaPicker, type MediaItem } from "@/components/media/media-picker";

const ALLERGENS = [
  ["D", "Dairy"],
  ["E", "Egg"],
  ["F", "Fish"],
  ["G", "Gluten"],
  ["S", "Soy"],
  ["Se", "Sesame"],
  ["Sh", "Shellfish"],
  ["N", "Nuts"],
] as const;

type Allergen = (typeof ALLERGENS)[number][0];
type DishValue = Omit<DishInput, "allergens"> & { allergens: string[] };

const toSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function DishForm({
  id,
  initial,
  options,
  media,
}: {
  id: string | null;
  initial: DishValue;
  options: { id: string; name: string; target: number }[];
  media: MediaItem[];
}) {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<SaveState>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const set = <K extends keyof DishValue>(k: K, v: DishValue[K]) => setValue((p) => ({ ...p, [k]: v }));

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const result = await saveDishAction(id, { ...value, slug: value.slug || toSlug(value.name), allergens: value.allergens as Allergen[] });
          if (result && !result.ok) setStatus({ type: "error", message: result.error });
          else if (result?.ok) setStatus({ type: result.warning ? "warning" : "success", message: result.warning ?? "Saved. The menu is updated." });
        });
      }}
    >
      <section className="space-y-4 rounded-card border border-line bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Dish name" value={value.name} onChange={(v) => set("name", v)} isRequired width="100%" />
          <TextInput label="Short id" description="Used internally; created from the name if empty" value={value.slug} onChange={(v) => set("slug", toSlug(v))} width="100%" />
        </div>
        <TextArea label="Menu description" description="Ingredients in menu style, e.g. Grilled chicken, herbed brown rice, lemon-herb olive oil" value={value.description} onChange={(v) => set("description", v)} rows={3} width="100%" />
        <MediaPicker label="Photo" accept="image" media={media} value={value.image_id ?? null} onChange={(v) => set("image_id", v)} />
        <fieldset>
          <legend className="mb-2 text-small font-semibold">Allergens</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ALLERGENS.map(([code, label]) => (
              <CheckboxInput
                key={code}
                label={`${label} (${code})`}
                value={value.allergens.includes(code)}
                onChange={(checked) => set("allergens", checked ? [...value.allergens, code] : value.allergens.filter((a) => a !== code))}
              />
            ))}
          </div>
        </fieldset>
        <Switch label="Show on the website" value={value.is_active ?? true} onChange={(v) => set("is_active", v)} />
      </section>

      <section className="rounded-card border border-line bg-white p-6">
        <h2 className="font-semibold">Calories and protein per option</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {options.map((o) => {
            const n = value.nutrition.find((x) => x.option_id === o.id)!;
            const off = Math.abs(n.kcal - o.target) > 30;
            const update = (patch: Partial<typeof n>) =>
              set("nutrition", value.nutrition.map((x) => (x.option_id === o.id ? { ...x, ...patch } : x)));
            return (
              <div key={o.id} className="rounded-lg bg-sand p-3">
                <p className="mb-2 font-semibold">
                  {o.name} <span className="text-small font-normal text-ink-muted">target {o.target} kcal</span>
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <NumberInput label="kcal" value={n.kcal} onChange={(v) => update({ kcal: v })} min={0} max={3000} isIntegerOnly />
                  <NumberInput label="Protein" units="g" value={n.protein_g} onChange={(v) => update({ protein_g: v })} min={0} max={300} isIntegerOnly />
                </div>
                {off ? <p className="mt-2 text-caption text-[var(--color-text-warning)]">More than 30 kcal from this option&apos;s target.</p> : null}
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button label={id ? "Save dish" : "Create dish"} type="submit" variant="primary" isLoading={pending} />
        {id ? (
          confirm ? (
            <>
              <Button label="Confirm delete" variant="destructive" onClick={() => start(async () => {
                const r = await deleteDishAction(id);
                if (r && !r.ok) setStatus({ type: "error", message: r.error });
              })} />
              <Button label="Cancel" variant="ghost" onClick={() => setConfirm(false)} />
            </>
          ) : (
            <Button label="Delete dish" variant="ghost" onClick={() => setConfirm(true)} />
          )
        ) : null}
      </div>
      <SaveStatus state={status} />
    </form>
  );
}
