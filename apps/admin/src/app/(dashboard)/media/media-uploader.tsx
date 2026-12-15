"use client";

import { useState, useTransition } from "react";
import { FileInput } from "@astryxdesign/core/FileInput";
import { createClient } from "@salora/database/client";
import { createMediaAction } from "@/actions/content";
import { SaveStatus, type SaveState } from "@/components/forms/save-status";

const MAX_BYTES = 50 * 1024 * 1024;

/** Read width/height in the browser so the website can reserve space (no layout shift). */
async function dimensions(file: File): Promise<{ width: number | null; height: number | null }> {
  const url = URL.createObjectURL(file);
  try {
    if (file.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.src = url;
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = reject;
      });
      return { width: video.videoWidth || null, height: video.videoHeight || null };
    }
    const img = new Image();
    img.src = url;
    await img.decode();
    return { width: img.naturalWidth || null, height: img.naturalHeight || null };
  } catch {
    return { width: null, height: null };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Uploads straight from the browser to Supabase Storage (row level security
 * allows editors only), then registers the file in the media library.
 */
export function MediaUploader() {
  const [status, setStatus] = useState<SaveState>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [pending, start] = useTransition();

  const upload = (files: File[]) =>
    start(async () => {
      const supabase = createClient();
      let done = 0;
      for (const file of files) {
        if (file.size > MAX_BYTES) {
          setStatus({ type: "error", message: `${file.name} is larger than 50 MB.` });
          continue;
        }
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
        const path = `uploads/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (error) {
          setStatus({ type: "error", message: `${file.name}: ${error.message}` });
          continue;
        }
        const size = await dimensions(file);
        const result = await createMediaAction({
          kind: file.type.startsWith("video/") ? "video" : "image",
          path,
          alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          mime_type: file.type || null,
          size_bytes: file.size,
          ...size,
        });
        if (!result.ok) setStatus({ type: "error", message: result.error });
        else done += 1;
      }
      setFiles([]);
      if (done) setStatus({ type: "success", message: `${done} file${done > 1 ? "s" : ""} uploaded. Check the descriptions below.` });
    });

  return (
    <div className="space-y-3">
      <FileInput
        label="Upload photos or videos"
        description="JPG, PNG, WebP, AVIF, GIF, MP4 or WebM, up to 50 MB each"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm"
        isMultiple
        mode="dropzone"
        isLoading={pending}
        value={files}
        onChange={(next) => {
          const list = Array.isArray(next) ? next : next ? [next] : [];
          setFiles(list);
          if (list.length) upload(list);
        }}
        width="100%"
      />
      <SaveStatus state={status} />
    </div>
  );
}
