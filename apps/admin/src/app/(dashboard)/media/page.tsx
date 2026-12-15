import { listMedia } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { MediaUploader } from "./media-uploader";
import { MediaCard } from "./media-card";

export default async function MediaPage() {
  const { db } = await requireEditor();
  const items = await listMedia(db);
  return (
    <>
      <PageHeader title="Media library" description="Photos and videos used anywhere on the website. Write a short description of each photo for screen readers and Google." />
      <MediaUploader />
      {items.length === 0 ? (
        <p className="mt-8 text-ink-muted">No files yet.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <MediaCard item={{ id: item.id, kind: item.kind, url: item.url, alt: item.alt }} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
