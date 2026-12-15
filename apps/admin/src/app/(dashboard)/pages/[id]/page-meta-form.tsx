"use client";

import { useState, useTransition } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Switch } from "@astryxdesign/core/Switch";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { deletePageAction, updatePageMetaAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";
import { MediaPicker, type MediaItem } from "@/components/media/media-picker";

interface PageMeta {
  id: string;
  slug: string;
  title: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_id: string | null;
  is_published: boolean;
}

export function PageMetaForm({ page, media }: { page: PageMeta; media: MediaItem[] }) {
  const [value, setValue] = useState(page);
  const [status, setStatus] = useState<SaveState>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const set = <K extends keyof PageMeta>(key: K, v: PageMeta[K]) => setValue((prev) => ({ ...prev, [key]: v }));
  const isHome = page.slug === "home";

  return (
    <form
      className="space-y-4 rounded-card border border-line bg-white p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const { id, ...meta } = value;
          const result = await updatePageMetaAction(id, meta);
          setStatus(result.ok ? { type: result.warning ? "warning" : "success", message: result.warning ?? "Saved." } : { type: "error", message: result.error });
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Page title" value={value.title} onChange={(v) => set("title", v)} isRequired width="100%" />
        <TextInput
          label="Web address"
          value={value.slug}
          onChange={(v) => set("slug", v)}
          isDisabled={isHome}
          description={isHome ? "The home page is always /" : "Lowercase letters, numbers and dashes"}
          width="100%"
        />
      </div>
      <TextInput label="Search title" description="Shown in Google results and browser tabs" value={value.seo_title ?? ""} onChange={(v) => set("seo_title", v || null)} width="100%" />
      <TextArea label="Search description" value={value.seo_description ?? ""} onChange={(v) => set("seo_description", v || null)} rows={2} width="100%" />
      <MediaPicker label="Share image" accept="image" media={media} value={value.og_image_id} onChange={(id) => set("og_image_id", id)} />
      <Switch label="Published" description="Draft pages are not visible on the website" value={value.is_published} onChange={(v) => set("is_published", v)} />
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <Button label="Save page settings" type="submit" variant="primary" isLoading={pending} />
        {!isHome ? (
          confirm ? (
            <>
              <Button label="Delete this page" variant="destructive" onClick={() => start(async () => {
                const result = await deletePageAction(page.id);
                if (result && !result.ok) setStatus({ type: "error", message: result.error });
              })} />
              <Button label="Cancel" variant="ghost" onClick={() => setConfirm(false)} />
            </>
          ) : (
            <Button label="Delete page" variant="ghost" onClick={() => setConfirm(true)} />
          )
        ) : null}
      </div>
      <SaveStatus state={status} />
    </form>
  );
}
