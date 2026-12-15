"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { cn } from "@salora/ui/lib/cn";

export interface MediaItem {
  id: string;
  kind: "image" | "video";
  url: string;
  alt: string;
}

/** Choose a photo or video from the media library. */
export function MediaPicker({
  label,
  accept,
  media,
  value,
  onChange,
}: {
  label: string;
  accept: "image" | "video" | "any";
  media: MediaItem[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const choices = media.filter((m) => accept === "any" || m.kind === accept);
  const selected = media.find((m) => m.id === value);

  return (
    <div>
      <p className="mb-1.5 text-small font-semibold">{label}</p>
      <div className="flex items-center gap-3">
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-line bg-sand">
          {selected ? <MediaThumb item={selected} /> : <span className="flex h-full items-center justify-center text-caption text-ink-muted">None</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button label={selected ? "Change" : "Choose"} size="sm" onClick={() => setOpen(true)} />
          {selected ? <Button label="Remove" size="sm" variant="ghost" onClick={() => onChange(null)} /> : null}
        </div>
      </div>

      <Dialog isOpen={open} onOpenChange={setOpen} width={760}>
        <DialogHeader title={`Choose ${accept === "video" ? "a video" : accept === "image" ? "a photo" : "a photo or video"}`} />
        {choices.length === 0 ? (
          <p className="p-4 text-small text-ink-muted">The media library is empty. Upload files on the Media page first.</p>
        ) : (
          <ul className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-4">
            {choices.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "relative block aspect-[4/3] w-full overflow-hidden rounded-md border-2",
                    item.id === value ? "border-brand" : "border-transparent hover:border-line",
                  )}
                >
                  <MediaThumb item={item} />
                  <span className="sr-only">{item.alt || "Untitled"}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Dialog>
    </div>
  );
}

export function MediaThumb({ item }: { item: MediaItem }) {
  return item.kind === "video" ? (
    <video src={item.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
  ) : (
    <Image src={item.url} alt={item.alt} fill sizes="200px" className="object-cover" />
  );
}
