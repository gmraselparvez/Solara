"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Selector } from "@astryxdesign/core/Selector";
import { addSectionAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

export function AddSection({ pageId, types }: { pageId: string; types: { value: string; label: string; description: string }[] }) {
  const [type, setType] = useState(types[0]?.value ?? "");
  const [status, setStatus] = useState<SaveState>(null);
  const [pending, start] = useTransition();
  const selected = types.find((t) => t.value === type);

  return (
    <div className="mt-4 rounded-card border border-dashed border-line bg-sand/60 p-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-60 flex-1">
          <Selector label="Add a section" value={type} onChange={setType} options={types.map(({ value, label }) => ({ value, label }))} width="100%" />
        </div>
        <Button
          label="Add section"
          variant="primary"
          isLoading={pending}
          onClick={() =>
            start(async () => {
              const result = await addSectionAction(pageId, type);
              setStatus(result.ok ? { type: "success", message: "Section added at the end. Open it to edit." } : { type: "error", message: result.error });
            })
          }
        />
      </div>
      {selected ? <p className="mt-2 text-small text-ink-muted">{selected.description}</p> : null}
      <div className="mt-2">
        <SaveStatus state={status} />
      </div>
    </div>
  );
}
