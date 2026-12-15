"use client";

import { Banner } from "@astryxdesign/core/Banner";

export type SaveState = { type: "success" | "warning" | "error"; message: string } | null;

/** Result message after saving, announced to screen readers. */
export function SaveStatus({ state }: { state: SaveState }) {
  if (!state) return null;
  return (
    <div role="status" aria-live="polite">
      <Banner
        status={state.type === "error" ? "error" : state.type === "warning" ? "warning" : "success"}
        title={state.type === "error" ? "Not saved" : state.type === "warning" ? "Saved with a warning" : "Saved"}
        description={state.message}
      />
    </div>
  );
}
