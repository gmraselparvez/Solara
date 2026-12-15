"use client";

import { useState, useTransition } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import type { FieldDef } from "@salora/cms/fields";
import type { SectionType } from "@salora/cms/sections";
import { deleteSectionAction, moveSectionAction, setSectionVisibleAction, updateSectionAction } from "@/actions/content";
import { FieldsForm } from "@/components/forms/fields-form";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";
import type { MediaItem } from "@/components/media/media-picker";

export function SectionEditor({
  pageId,
  section,
  label,
  description,
  fields,
  media,
  isFirst,
  isLast,
}: {
  pageId: string;
  section: { id: string; type: SectionType; isVisible: boolean; data: Record<string, unknown> };
  label: string;
  description: string;
  fields: readonly FieldDef[];
  media: MediaItem[];
  isFirst: boolean;
  isLast: boolean;
}) {
  const [status, setStatus] = useState<SaveState>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, start] = useTransition();
  const heading = typeof section.data.heading === "string" && section.data.heading ? section.data.heading : description;

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const result = await fn();
      setStatus(result.ok ? null : { type: "error", message: result.error ?? "Failed" });
    });

  return (
    <div className="rounded-card border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <Badge variant="neutral" label={label} />
          {!section.isVisible ? <Badge variant="warning" label="Hidden" /> : null}
          <span className="truncate text-small text-ink-muted">{heading}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          <Button label="Up" size="sm" variant="ghost" isDisabled={isFirst || pending} onClick={() => run(() => moveSectionAction(pageId, section.id, "up"))} />
          <Button label="Down" size="sm" variant="ghost" isDisabled={isLast || pending} onClick={() => run(() => moveSectionAction(pageId, section.id, "down"))} />
          <Button
            label={section.isVisible ? "Hide" : "Show"}
            size="sm"
            variant="ghost"
            isDisabled={pending}
            onClick={() => run(() => setSectionVisibleAction(pageId, section.id, !section.isVisible))}
          />
          {confirmDelete ? (
            <>
              <Button label="Confirm delete" size="sm" variant="destructive" isLoading={pending} onClick={() => run(() => deleteSectionAction(pageId, section.id))} />
              <Button label="Cancel" size="sm" variant="ghost" onClick={() => setConfirmDelete(false)} />
            </>
          ) : (
            <Button label="Delete" size="sm" variant="ghost" onClick={() => setConfirmDelete(true)} />
          )}
        </div>
      </div>
      <div className="px-5 py-3">
        <Collapsible defaultIsOpen={false} trigger={<span className="text-small font-semibold text-brand">Edit content</span>}>
          <div className="pb-4 pt-2">
            <FieldsForm
              fields={fields}
              initialValue={section.data}
              media={media}
              onSave={(value) => updateSectionAction(pageId, section.id, section.type, value)}
            />
          </div>
        </Collapsible>
        <SaveStatus state={status} />
      </div>
    </div>
  );
}
