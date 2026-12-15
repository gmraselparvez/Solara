"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { createPageAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

const toSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function NewPageForm() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<SaveState>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="grid gap-4 rounded-card border border-line bg-white p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const result = await createPageAction({ title, slug: slug || toSlug(title) });
          if (result && !result.ok) setStatus({ type: "error", message: result.error });
        });
      }}
    >
      <TextInput label="Page title" value={title} onChange={setTitle} isRequired width="100%" />
      <TextInput label="Web address" description={`/${slug || toSlug(title) || "about-us"}`} value={slug} onChange={(v) => setSlug(toSlug(v))} width="100%" />
      <Button label="Create page" type="submit" variant="primary" isLoading={pending} isDisabled={!title} />
      <div className="sm:col-span-3">
        <SaveStatus state={status} />
      </div>
    </form>
  );
}
