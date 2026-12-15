"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Switch } from "@astryxdesign/core/Switch";
import { TextInput } from "@astryxdesign/core/TextInput";
import { deleteAreaAction, saveAreaAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

interface AreaValue {
  name: string;
  route: string;
  position: number;
  is_active: boolean;
}

export function AreaRow({ id, initial }: { id: string | null; initial: AreaValue }) {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<SaveState>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="rounded-card border border-line bg-white p-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveAreaAction(id, value);
          setStatus(r.ok ? null : { type: "error", message: r.error });
          if (r.ok && !id) setValue({ ...initial, position: initial.position + 1 });
        });
      }}
    >
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_120px_100px_auto_auto]">
        <TextInput label={id ? "Area" : "New area"} value={value.name} onChange={(v) => setValue({ ...value, name: v })} width="100%" />
        <TextInput label="Route" value={value.route} onChange={(v) => setValue({ ...value, route: v })} width="100%" />
        <NumberInput label="Order" value={value.position} onChange={(v) => setValue({ ...value, position: v })} min={0} max={500} isIntegerOnly />
        <Switch label="Active" value={value.is_active} onChange={(v) => setValue({ ...value, is_active: v })} />
        <div className="flex gap-1">
          <Button label={id ? "Save" : "Add"} type="submit" size="sm" variant="primary" isLoading={pending} isDisabled={!value.name} />
          {id ? (
            <Button
              label="Delete"
              size="sm"
              variant="ghost"
              onClick={() =>
                start(async () => {
                  const r = await deleteAreaAction(id);
                  if (!r.ok) setStatus({ type: "error", message: r.error });
                })
              }
            />
          ) : null}
        </div>
      </div>
      <SaveStatus state={status} />
    </form>
  );
}
