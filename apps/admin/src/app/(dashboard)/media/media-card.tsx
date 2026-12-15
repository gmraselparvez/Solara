"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { deleteMediaAction, updateMediaAltAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";
import { MediaThumb, type MediaItem } from "@/components/media/media-picker";

export function MediaCard({ item }: { item: MediaItem }) {
  const [alt, setAlt] = useState(item.alt);
  const [status, setStatus] = useState<SaveState>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();

  return (
    <div className="overflow-hidden rounded-card border border-line bg-white">
      <div className="relative aspect-[4/3] bg-sand">
        <MediaThumb item={item} />
      </div>
      <div className="space-y-3 p-3">
        <TextInput label="Description (alt text)" value={alt} onChange={setAlt} width="100%" />
        <div className="flex flex-wrap gap-2">
          <Button
            label="Save"
            size="sm"
            isDisabled={alt === item.alt}
            isLoading={pending}
            onClick={() =>
              start(async () => {
                const r = await updateMediaAltAction(item.id, alt);
                setStatus(r.ok ? { type: "success", message: "Saved." } : { type: "error", message: r.error });
              })
            }
          />
          {confirm ? (
            <>
              <Button
                label="Confirm delete"
                size="sm"
                variant="destructive"
                onClick={() =>
                  start(async () => {
                    const r = await deleteMediaAction(item.id);
                    if (!r.ok) setStatus({ type: "error", message: r.error });
                  })
                }
              />
              <Button label="Cancel" size="sm" variant="ghost" onClick={() => setConfirm(false)} />
            </>
          ) : (
            <Button label="Delete" size="sm" variant="ghost" onClick={() => setConfirm(true)} />
          )}
          <a className="ml-auto self-center text-caption text-brand underline" href={item.url} target="_blank" rel="noopener noreferrer">
            Open
          </a>
        </div>
        <SaveStatus state={status} />
      </div>
    </div>
  );
}
