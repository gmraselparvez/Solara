"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import type { FieldDef } from "@salora/cms/fields";
import type { ActionResult } from "@/lib/action";
import type { MediaItem } from "../media/media-picker";
import { FieldList } from "./field-input";
import { SaveStatus, type SaveState } from "./save-status";

/**
 * Generic editor for any CMS field list (page sections, settings groups).
 * The server validates again with the same field definitions before saving.
 */
export function FieldsForm({
  fields,
  initialValue,
  media,
  onSave,
  submitLabel = "Save changes",
}: {
  fields: readonly FieldDef[];
  initialValue: Record<string, unknown>;
  media: MediaItem[];
  onSave: (value: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  submitLabel?: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SaveState>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await onSave(value);
          setStatus(result.ok ? { type: result.warning ? "warning" : "success", message: result.warning ?? "Saved. The website is updated." } : { type: "error", message: result.error });
          if (result.ok) setDirty(false);
        });
      }}
    >
      <FieldList
        fields={fields}
        value={value}
        onChange={(next) => {
          setValue(next);
          setDirty(true);
          setStatus(null);
        }}
        media={media}
      />
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Button label={submitLabel} type="submit" variant="primary" isLoading={pending} isDisabled={!dirty && !pending} />
        {dirty ? <span className="text-small text-ink-muted">Unsaved changes</span> : null}
      </div>
      <SaveStatus state={status} />
    </form>
  );
}
